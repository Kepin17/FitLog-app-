import { invokeFn, supabase } from '@/lib/supabase';

type Res = { error?: string; remaining?: number; codes?: string[]; ok?: boolean };
async function call(body: object): Promise<Res> {
  const { status, data } = await invokeFn('mfa-backup', body, 20000);
  const d = (data ?? {}) as Res;
  if (status !== 200) throw Object.assign(new Error(d.error ?? 'failed'), { code: d.error });
  return d;
}

export const backupRemaining = async () => (await call({ action: 'status' })).remaining ?? 0;
export const generateBackupCodes = async () => (await call({ action: 'generate' })).codes ?? [];

/** Pakai kode cadangan = 2FA dimatikan di server; segarkan sesi agar gerbang 2FA terbuka. */
export async function redeemBackupCode(code: string): Promise<void> {
  await call({ action: 'use', code });
  await supabase.auth.refreshSession();
}

/** Pesan Indonesia untuk galat kode cadangan. */
export const backupError = (e: unknown) => {
  const c = (e as { code?: string }).code;
  return c === 'locked' ? 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' : c === 'invalid' ? 'Kode cadangan salah.' : 'Gagal. Periksa koneksi lalu coba lagi.';
};
