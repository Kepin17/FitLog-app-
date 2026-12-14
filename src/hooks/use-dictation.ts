import { requireOptionalNativeModule } from 'expo';
import { useCallback, useEffect, useRef, useState } from 'react';

type Sub = { remove: () => void };
type Mod = {
  addListener: (e: string, cb: (ev: never) => void) => Sub;
  requestPermissionsAsync: () => Promise<{ granted: boolean }>;
  start: (o: object) => void;
  stop: () => void;
  isRecognitionAvailable: () => boolean;
};

// Modul native tidak ada di Expo Go: dimuat malas dan aman, tombol mik disembunyikan bila tak tersedia.
let cached: Mod | null | undefined;
function mod(): Mod | null {
  if (cached === undefined) {
    try {
      // Cek modul native lebih dulu: memuat paketnya tanpa modul native memicu error fatal Metro (tak bisa di-catch).
      if (!requireOptionalNativeModule('ExpoSpeechRecognition')) throw new Error('no native module');
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const m = require('expo-speech-recognition').ExpoSpeechRecognitionModule as Mod;
      cached = m.isRecognitionAvailable() ? m : null;
    } catch {
      cached = null;
    }
  }
  return cached;
}

export type DictationError = 'denied' | 'failed' | null;

/** Mik → teks (bahasa Indonesia). `onText` menerima transkrip sementara/akhir dari satu sesi bicara. */
export function useDictation(onText: (transcript: string) => void) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<DictationError>(null);
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  });
  const m = mod();

  useEffect(() => {
    if (!m) return;
    const subs = [
      m.addListener('start', () => setListening(true)),
      m.addListener('end', () => setListening(false)),
      m.addListener('result', ((ev: { results: { transcript: string }[] }) => cb.current(ev.results[0]?.transcript ?? '')) as (ev: never) => void),
      m.addListener('error', ((ev: { error: string }) => {
        setListening(false);
        if (ev.error === 'not-allowed') setError('denied');
        else if (ev.error !== 'aborted' && ev.error !== 'no-speech') setError('failed');
      }) as (ev: never) => void),
    ];
    return () => {
      subs.forEach((s) => s.remove());
      m.stop();
    };
  }, [m]);

  const toggle = useCallback(async () => {
    if (!m) return;
    setError(null);
    if (listening) return m.stop();
    const p = await m.requestPermissionsAsync();
    if (!p.granted) return setError('denied');
    m.start({ lang: 'id-ID', interimResults: true, continuous: false });
  }, [m, listening]);

  return { available: m != null, listening, error, toggle };
}
