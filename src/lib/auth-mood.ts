import { useSyncExternalStore } from 'react';

import { IDLE, poseFor, type AuthState } from '@/lib/auth-pose';

let state: AuthState = IDLE;
let pose = poseFor(state);
let burstKey = 0;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const sub = (f: () => void) => (subs.add(f), () => void subs.delete(f));

/** Form memperbarui sebagian keadaan; pose dihitung ulang hanya bila berubah. */
export function setAuthState(p: Partial<AuthState>) {
  const next = { ...state, ...p };
  if ((Object.keys(next) as (keyof AuthState)[]).every((k) => next[k] === state[k])) return;
  state = next;
  pose = poseFor(state);
  emit();
}
export const resetAuthState = () => setAuthState(IDLE);

/** Sukses: melompat + konfeti. Padam sendiri setelah `ms`. */
export function celebrate(ms = 1100) {
  burstKey++;
  setAuthState({ celebrate: true });
  setTimeout(() => setAuthState({ celebrate: false }), ms);
}

export const useAuthPose = () => useSyncExternalStore(sub, () => pose);
export const useBurstKey = () => useSyncExternalStore(sub, () => burstKey);

/** Props fokus untuk TextField: Nyala menutup mata di kolom sandi, mengikuti ketikan di kolom teks. */
export const authField = (kind: 'text' | 'password') => ({
  onFocus: () => setAuthState({ focus: kind }),
  onBlur: () => setAuthState({ focus: null, reveal: false }),
});
