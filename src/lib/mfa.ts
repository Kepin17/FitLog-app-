import type { Session } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';
import { qrToSvg } from '@/lib/totp';

export { isBackupCode, isTotpCode, normalizeBackupCode, qrToSvg, TOTP_LENGTH } from '@/lib/totp';

/** Faktor TOTP yang sudah terverifikasi milik pengguna (atau null). */
export async function verifiedFactor() {
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  return data.totp[0] ?? null; // `totp` hanya berisi faktor terverifikasi
}

/** Mulai pendaftaran: buang pendaftaran lama yang tak selesai, lalu minta rahasia + QR baru. */
export async function enrollTotp() {
  const { data: list, error: e0 } = await supabase.auth.mfa.listFactors();
  if (e0) throw e0;
  for (const f of list.all) if (f.factor_type === 'totp' && f.status === 'unverified') await supabase.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: `FitLog ${Date.now()}` });
  if (error) throw error;
  return { id: data.id, secret: data.totp.secret, svg: qrToSvg(data.totp.qr_code) };
}

/** Tantang + verifikasi kode; berhasil = sesi naik ke AAL2. */
export async function verifyTotp(factorId: string, code: string) {
  const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) throw error;
}

/** Matikan 2FA: wajib kode yang benar dulu (menaikkan sesi ke AAL2), baru faktor dihapus. */
export async function disableTotp(factorId: string, code: string) {
  await verifyTotp(factorId, code);
  const { error } = await supabase.auth.mfa.unenroll({ factorId });
  if (error) throw error;
}

/** Faktor yang masih harus diverifikasi agar sesi ini boleh masuk, atau null. */
async function pendingFactor(): Promise<string | null> {
  const { data } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (!data || data.nextLevel !== 'aal2' || data.currentLevel === 'aal2') return null;
  return (await verifiedFactor())?.id ?? null;
}

/**
 * Gerbang 2FA untuk router: setelah masuk dengan sandi, bila akun punya faktor TOTP maka sesi (AAL1) belum boleh membuka aplikasi.
 * `pending` = pengecekan pertama belum selesai; `needs` = harus memasukkan kode. Gagal cek (offline) = tidak menghalangi.
 */
export function useMfaGate(session: Session | null) {
  const key = session?.access_token ?? '';
  const [state, setState] = useState<{ needs: boolean } | null>(null);
  useEffect(() => {
    let live = true;
    if (!key) {
      Promise.resolve().then(() => live && setState(null)); // keluar: lupakan hasil lama (asinkron agar bukan setState sinkron di effect)
      return () => {
        live = false;
      };
    }
    pendingFactor()
      .then((f) => live && setState({ needs: !!f }))
      .catch(() => live && setState({ needs: false }));
    return () => {
      live = false;
    };
  }, [key]);
  return { pending: !!session && state === null, needs: !!session && !!state?.needs };
}
