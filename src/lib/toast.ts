import { useSyncExternalStore } from 'react';

import { tr } from '@/lib/i18n';

export type Toast = { id: number; icon: string; title: string; message?: string };

let current: Toast | null = null;
const queue: Toast[] = [];
let seq = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Toast singkat di atas layar (perayaan lencana, level naik, klaim hadiah). Beberapa toast antre satu per satu. */
export function showToast(icon: string, title: string, message?: string) {
  const t = { id: ++seq, icon, title: tr(title), message: message && tr(message) };
  if (current) queue.push(t);
  else current = t;
  emit();
}

export function dismissToast() {
  current = queue.shift() ?? null;
  emit();
}

export const useToast = (): Toast | null =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
  );
