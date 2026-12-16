import type { Session } from '@supabase/supabase-js';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { clearCache } from '@/lib/cache';
import { setMfaOffer } from '@/lib/mfa-offer';
import { registerDevice } from '@/lib/devices';
import { cancelReminders, restoreReminders } from '@/lib/notify';
import { flush } from '@/lib/outbox';
import { supabase } from '@/lib/supabase';

type AuthState = { session: Session | null; loading: boolean };
const Ctx = createContext<AuthState>({ session: null, loading: true });

/** Sesi masuk pengguna. Sumber kebenarannya Supabase Auth; ini hanya cermin untuk merender. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ session: null, loading: true });
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setState({ session: data.session, loading: false });
      registerDevice(data.session).catch(() => {});
    });
    const { data } = supabase.auth.onAuthStateChange((e, session) => {
      setState({ session, loading: false });
      if (e === 'SIGNED_OUT') {
        setMfaOffer(false);
        clearCache().catch(() => {});
        cancelReminders().catch(() => {}); // pengingat milik akun yang keluar
      } // jangan tinggalkan salinan data di perangkat bersama
      // Jangan memanggil Supabase langsung di dalam callback ini (bisa buntu); tunda satu tick.
      if (session)
        setTimeout(() => {
          registerDevice(session).catch(() => {});
          flush().catch(() => {});
          restoreReminders().catch(() => {});
        }, 0);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

/** Terjemahkan error Supabase Auth ke Bahasa Indonesia. */
export function authMessage(e: { code?: string; message?: string; status?: number } | null | undefined): string {
  switch (e?.code) {
    case 'invalid_credentials':
      return 'Email atau kata sandi salah.';
    case 'email_not_confirmed':
      return 'Email belum diverifikasi.';
    case 'user_already_exists':
    case 'email_exists':
      return 'Email ini sudah terdaftar. Silakan masuk.';
    case 'mfa_verification_failed':
    case 'mfa_challenge_expired':
    case 'otp_expired':
    case 'invalid_otp':
      return 'Kode salah atau sudah kedaluwarsa.';
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
    case 'weak_password':
      return 'Kata sandi terlalu lemah.';
    default:
      if (e?.message && /fetch|network/i.test(e.message)) return 'Tidak ada koneksi internet.';
      return 'Terjadi kesalahan. Coba lagi.';
  }
}
