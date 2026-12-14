import { createClient } from '@supabase/supabase-js';

import { supabaseKey, supabaseUrl } from '@/lib/supabase';

/** Klien sementara (tanpa menyimpan sesi) agar sesi utama tidak terganggu saat verifikasi. */
const temp = () => createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });

/** Benar bila sandi saat ini cocok (diperiksa di klien sementara). */
export async function checkPassword(email: string, password: string): Promise<boolean> {
  const c = temp();
  const { error } = await c.auth.signInWithPassword({ email, password });
  c.auth.signOut({ scope: 'local' }).catch(() => {});
  return !error;
}

/** Ganti sandi setelah OTP email benar: kode diverifikasi di klien sementara, lalu sandi diperbarui dengan sesi sementara itu. */
export async function changePasswordWithCode(email: string, code: string, newPassword: string): Promise<'ok' | 'bad_code' | 'same' | 'weak' | 'failed'> {
  const c = temp();
  try {
    const v = await c.auth.verifyOtp({ email, token: code, type: 'email' });
    if (v.error) return 'bad_code';
    const u = await c.auth.updateUser({ password: newPassword });
    if (!u.error) return 'ok';
    return u.error.code === 'same_password' ? 'same' : u.error.code === 'weak_password' ? 'weak' : 'failed';
  } catch {
    return 'failed';
  } finally {
    c.auth.signOut({ scope: 'local' }).catch(() => {});
  }
}
