import { useSyncExternalStore } from 'react';

/**
 * Selama reset sandi atau OTP login, sesi belum boleh dianggap "masuk" (verifikasi OTP reset membuat sesi sungguhan). Penanda ini membuat router tetap menganggap
 * pengguna "belum masuk" sampai sandi baru tersimpan (atau alur dibatalkan).
 */
let recovering = false;
const subs = new Set<() => void>();

export function setRecovering(v: boolean) {
  recovering = v;
  subs.forEach((f) => f());
}

export const useRecovering = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => recovering,
  );
