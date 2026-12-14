import { createClient, type Session } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

import { ok, supabase, supabaseKey, supabaseUrl, withTimeout } from '@/lib/supabase';

export type DeviceRow = { id: string; name: string; platform: string | null; os: string | null; app: string | null; created_at: string; last_seen: string; current: boolean };

/** ID sesi dari klaim `session_id` di access token (JWT). null bila tidak terbaca. */
export function sessionIdOf(session: Session | null): string | null {
  try {
    const part = session?.access_token.split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    return (JSON.parse(globalThis.atob(b64)) as { session_id?: string }).session_id ?? null;
  } catch {
    return null;
  }
}

let registered: string | null = null;

/** Catat nama perangkat untuk sesi login ini (sekali per sesi). Gagal diam-diam: tidak boleh mengganggu masuk. */
export async function registerDevice(session: Session | null): Promise<void> {
  const sid = sessionIdOf(session);
  if (!sid || registered === sid) return;
  const os = [Device.osName && Device.osName.length <= 12 ? Device.osName : Platform.OS === 'ios' ? 'iOS' : 'Android', Device.osVersion].filter(Boolean).join(' ');
  const { error } = await supabase.rpc('register_device', {
    p_name: Device.modelName ?? Device.deviceName ?? 'Perangkat',
    p_platform: Platform.OS,
    p_os: os,
    p_app: Constants.expoConfig?.version ?? '',
  });
  if (!error) registered = sid;
}

export async function listDevices(): Promise<DeviceRow[]> {
  return ok(await withTimeout(Promise.resolve(supabase.rpc('my_devices')), 10000)) as DeviceRow[];
}

/** Kirim kode OTP ke email akun untuk mengonfirmasi tindakan sensitif. */
export async function sendConfirmCode(email: string) {
  return supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
}

/**
 * Keluarkan perangkat setelah OTP benar. Kode diverifikasi di klien terpisah (tanpa menyimpan sesi) sehingga sesi utama
 * tidak berubah; server hanya mau mencabut bila JWT klien itu hasil OTP (klaim `amr`), lalu menghapus sesi sementaranya.
 * `target` = id sesi, atau null untuk semua perangkat selain `keep` (perangkat ini). Mengembalikan jumlah yang dikeluarkan.
 */
export async function revokeWithCode(email: string, code: string, target: string | null, keep: string | null): Promise<number> {
  const proof = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const v = await proof.auth.verifyOtp({ email, token: code, type: 'email' });
  if (v.error) throw v.error;
  const res = await proof.rpc('revoke_device', { p_session: target, p_keep: keep });
  proof.auth.signOut({ scope: 'local' }).catch(() => {}); // sesi sementara sudah dihapus server; ini hanya membersihkan memori
  return ok(res) as number;
}
