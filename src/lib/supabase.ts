import { getLang } from '@/lib/i18n';
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_KEY;
if (!url || !key) throw new Error('EXPO_PUBLIC_SUPABASE_URL / EXPO_PUBLIC_SUPABASE_KEY belum diatur (lihat .env.example).');

/** Verifikasi OTP email saat daftar. Default mati; nyalakan dengan EXPO_PUBLIC_REQUIRE_OTP=true (dan aktifkan "Confirm email" di Supabase). */
export const REQUIRE_OTP = process.env.EXPO_PUBLIC_REQUIRE_OTP === 'true';

export const supabaseUrl: string = url;
export const supabaseKey: string = key;

export const supabase = createClient(url, key, {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// Token hanya di-refresh saat aplikasi aktif.
AppState.addEventListener('change', (s) => (s === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh()));

/** Lempar error bila query gagal; kembalikan data. */
export function ok<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

/** ID pengguna dari sesi lokal (tanpa jaringan). */
export async function userId(): Promise<string> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error('Belum masuk');
  return data.session.user.id;
}

/** Gagalkan bila `p` tidak selesai dalam `ms` (agar UI tidak menggantung). */
export function withTimeout<T>(p: PromiseLike<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}

/** Seperti withTimeout, tetapi pesan error menyebut tahap yang macet (untuk diagnosis). */
export function stage<T>(name: string, p: PromiseLike<T>, ms: number): Promise<T> {
  return withTimeout(p, ms).catch((e) => {
    throw new Error(`${name}: ${e instanceof Error ? e.message : 'gagal'}`);
  });
}

/**
 * Panggil Edge Function langsung dengan fetch (tanpa functions-js) agar tahap yang macet jelas:
 * "membaca sesi" (token lokal) vs "menghubungi server". Mengembalikan status HTTP + body JSON.
 */
export async function invokeFn(name: string, body: object, ms: number): Promise<{ status: number; data: unknown }> {
  const { data } = await stage('membaca sesi', supabase.auth.getSession(), 8000);
  const token = data.session?.access_token;
  if (!token) throw new Error('belum masuk');
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(`${url}/functions/v1/${name}`, {
      method: 'POST',
      signal: ctrl.signal,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, apikey: key as string },
      body: JSON.stringify({ ...body, lang: getLang() }),
    });
    return { status: res.status, data: await res.json().catch(() => null) };
  } catch (e) {
    throw new Error(`menghubungi server: ${(e as Error).name === 'AbortError' ? 'timeout' : (e as Error).message}`);
  } finally {
    clearTimeout(t);
  }
}
