import { useSyncExternalStore } from 'react';
import { File } from 'expo-file-system';
import { Image } from 'react-native';

type Capture = () => Promise<string | null>;
let capture: Capture | null = null;
let shot: string | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

/** Didaftarkan root layout: menangkap tampilan layar sekarang jadi file gambar. */
export const registerCapture = (c: Capture | null) => {
  capture = c;
};

const after = <T>(ms: number, v: T) => new Promise<T>((r) => setTimeout(() => r(v), ms));

/** Tangkap layar + siapkan gambar agar saat dipasang langsung tampil (tanpa decode di tengah animasi). */
async function grab(): Promise<string | null> {
  if (!capture) return null;
  try {
    const uri = await Promise.race([capture(), after(400, null)]);
    if (uri) await Promise.race([Image.prefetch(uri), after(150, false)]);
    return uri;
  } catch {
    return null;
  }
}

let pending: Promise<string | null> | null = null;
/** Panggil saat sentuhan pertama pada saklar: tangkapan (yang membuat UI tersendat sesaat) selesai sebelum animasi dimulai. */
export function prepareSnapshot() {
  pending = grab();
}

/** Pakai tangkapan yang sudah disiapkan (atau ambil baru); gagal → null, tema tetap berganti tanpa transisi. */
export async function snapshotForFade(): Promise<void> {
  const p = pending ?? grab();
  pending = null;
  shot = await p;
  emit();
}

export const clearFade = () => {
  if (shot) {
    try {
      new File(shot).delete(); // buang file tmp tangkapan agar tidak menumpuk di cache
    } catch {}
  }
  shot = null;
  emit();
};

export const useFadeShot = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => shot,
  );
