import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';

import { parseAuthUrl } from '@/lib/oauth-url';
import { supabase } from '@/lib/supabase';

WebBrowser.maybeCompleteAuthSession();

const redirectTo = () => Linking.createURL('auth-callback');

/** Buka halaman Google, lalu tukar balasannya jadi sesi. true = berhasil, false = dibatalkan pengguna. */
async function finish(authUrl: string): Promise<boolean> {
  const res = await WebBrowser.openAuthSessionAsync(authUrl, redirectTo());
  if (res.type !== 'success') return false;
  const p = parseAuthUrl(res.url);
  if (p.error) throw new Error(p.error);
  const r = p.code ? await supabase.auth.exchangeCodeForSession(p.code) : p.access_token && p.refresh_token ? await supabase.auth.setSession({ access_token: p.access_token, refresh_token: p.refresh_token }) : null;
  if (!r) throw new Error('oauth');
  if (r.error) throw r.error;
  return true;
}

/**
 * Masuk/daftar dengan Google. Email Google yang sama dengan akun email/sandi yang sudah ada otomatis tertaut ke akun itu
 * (pengaturan Supabase "automatic linking"), jadi pemilik akun lama bisa langsung masuk lewat Google.
 */
export async function signInWithGoogle(): Promise<boolean> {
  const { data, error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: redirectTo(), skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } } });
  if (error || !data.url) throw error ?? new Error('oauth');
  return finish(data.url);
}

/** Dari Profil: tautkan Google ke akun yang sedang masuk (butuh "manual linking" aktif di Supabase). */
export async function linkGoogle(): Promise<boolean> {
  const { data, error } = await supabase.auth.linkIdentity({ provider: 'google', options: { redirectTo: redirectTo(), skipBrowserRedirect: true, queryParams: { prompt: 'select_account' } } });
  if (error || !data.url) throw error ?? new Error('oauth');
  const ok = await finish(data.url);
  if (ok) await supabase.auth.refreshSession(); // muat ulang daftar identitas
  return ok;
}
