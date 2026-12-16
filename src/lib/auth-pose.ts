import type { Mood } from '@/lib/mascot';

export type AuthState = {
  focus: 'text' | 'password' | null; // 'text' = email/kode, 'password' = kolom sandi
  textLen: number; // panjang isi kolom teks yang sedang diketik
  reveal: boolean; // sandi sedang ditampilkan
  busy: boolean;
  error: boolean;
  /** Kekuatan sandi 0–4 (0 = bukan layar daftar / kosong). */
  strength: number;
  /** Digit OTP terisi (0 bila bukan layar OTP). */
  otpFilled: number;
  otpLen: number;
  /** Sukses sesaat (melompat). */
  celebrate: boolean;
};

export const IDLE: AuthState = { focus: null, textLen: 0, reveal: false, busy: false, error: false, strength: 0, otpFilled: 0, otpLen: 6, celebrate: false };

export type Pose = { mood: Mood; lookX: number; cover: 0 | 0.5 | 1; effort: number };

/** Pose Nyala dari keadaan form. Prioritas: sukses > error > sibuk > menutup mata > reaksi sandi > mengikuti ketikan. */
export function poseFor(s: AuthState): Pose {
  const effort = s.otpLen > 0 ? Math.min(1, s.otpFilled / s.otpLen) : 0;
  const lookX = s.focus === 'text' ? Math.min(1, s.textLen / 24) * 2 - 1 : 0; // −1 (kiri) … 1 (kanan)
  const cover = s.focus === 'password' ? (s.reveal ? 0.5 : 1) : 0;
  if (s.celebrate) return { mood: 'cheer', lookX: 0, cover: 0, effort: 1 };
  if (s.error) return { mood: 'dizzy', lookX: 0, cover: 0, effort };
  if (s.busy) return { mood: 'think', lookX: 0, cover: 0, effort };
  if (cover) return { mood: s.strength >= 3 ? 'happy' : s.strength === 1 ? 'worry' : 'sleepy', lookX: 0, cover, effort };
  return { mood: s.focus ? 'happy' : 'sleepy', lookX, cover, effort };
}
