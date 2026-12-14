import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';
import { AccessibilityInfo, Appearance } from 'react-native';

import { snapshotForFade } from '@/lib/theme-fade';

export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'fitlog.theme';
let pref: ThemePref = 'system';
const subs = new Set<() => void>();

const apply = (p: ThemePref) => Appearance.setColorScheme(p === 'system' ? 'unspecified' : p);

// Muat pilihan tersimpan sekali saat modul dibuka.
AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v === 'light' || v === 'dark' || v === 'system') {
      pref = v;
      apply(v);
      subs.forEach((f) => f());
    }
  })
  .catch(() => {});

export function setThemePref(p: ThemePref) {
  if (p === pref) return;
  const change = () => {
    pref = p;
    apply(p);
    subs.forEach((f) => f());
    AsyncStorage.setItem(KEY, p).catch(() => {});
  };
  // Tangkap layar lama dulu agar bisa di-crossfade ke tema baru (lihat ThemeFadeHost).
  AccessibilityInfo.isReduceMotionEnabled()
    .then((reduce) => (reduce ? undefined : snapshotForFade()))
    .catch(() => {})
    .then(change);
}

export function useThemePref(): ThemePref {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => pref,
  );
}
