import { useSyncExternalStore } from 'react';

/** Penanda "tawarkan 2FA sekali setelah mendaftar" (di memori; sengaja tidak disimpan, cukup untuk sesi pendaftaran ini). */
let offer = false;
const subs = new Set<() => void>();

export function setMfaOffer(v: boolean) {
  offer = v;
  subs.forEach((f) => f());
}

export const useMfaOffer = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => offer,
  );
