import { useSyncExternalStore } from 'react';

import { tr } from '@/lib/i18n';

export type DialogButton = { text: string; style?: 'default' | 'cancel' | 'destructive'; onPress?: () => void };
export type DialogState = { id: number; title: string; message?: string; buttons: DialogButton[]; cancelable: boolean };

let current: DialogState | null = null;
const queue: DialogState[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Pengganti `Alert.alert` yang tampil sebagai dialog bertema (lihat DialogHost). Tanda tangan sama. */
export function appAlert(title: string, message?: string, buttons: DialogButton[] = [{ text: 'OK' }], options?: { cancelable?: boolean }) {
  const d = { id: ++seq, title: tr(title), message: message && tr(message), buttons: buttons.map((b) => ({ ...b, text: tr(b.text) })), cancelable: options?.cancelable ?? buttons.length < 2 };
  if (current) queue.push(d);
  else current = d;
  emit();
}

/** Tutup dialog aktif lalu jalankan aksi tombolnya (tombol null = ditutup tanpa memilih). */
export function closeDialog(b?: DialogButton) {
  current = queue.shift() ?? null;
  emit();
  b?.onPress?.();
}

export function useDialog(): DialogState | null {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
  );
}
