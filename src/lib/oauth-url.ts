import type { User } from '@supabase/supabase-js';

/** Ambil `code` (PKCE) atau token (implicit) dari URL balasan OAuth; query dan fragment sama-sama dibaca. */
export function parseAuthUrl(url: string): { code?: string; access_token?: string; refresh_token?: string; error?: string } {
  const q = new URLSearchParams(url.split('#')[1] ?? '');
  const s = url.split('#')[0].split('?')[1];
  if (s) new URLSearchParams(s).forEach((v, k) => q.has(k) || q.set(k, v));
  const g = (k: string) => q.get(k) ?? undefined;
  return { code: g('code'), access_token: g('access_token'), refresh_token: g('refresh_token'), error: g('error_description') ?? g('error') };
}

/**
 * Akun yang dibuat lewat Google tetapi belum menyelesaikan pendaftaran (belum setuju Syarat & Privasi).
 * Akun email/sandi memakai `provider: email`, jadi tidak terkena; akun email yang menautkan Google juga tidak.
 */
export const needsRegistration = (u: User | null | undefined): boolean => !!u && u.app_metadata?.provider === 'google' && !u.user_metadata?.terms_accepted_at;
