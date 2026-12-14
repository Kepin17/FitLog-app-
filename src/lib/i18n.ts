import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import { EN } from '@/lib/en';

/** Bahasa UI. Teks sumber ditulis dalam Bahasa Indonesia; kamus EN menerjemahkannya saat render. */
export type Lang = 'id' | 'en';
const KEY = 'lang';

let lang: Lang = 'id';
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

AsyncStorage.getItem(KEY)
  .then((v) => {
    if (v === 'en' && lang !== 'en') {
      lang = 'en';
      emit();
    }
  })
  .catch(() => {});

export const getLang = () => lang;
export function setLang(l: Lang) {
  lang = l;
  cache.clear();
  emit();
  AsyncStorage.setItem(KEY, l).catch(() => {});
}
export const useLang = (): Lang =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => lang,
  );

// Kunci berisi {0}, {1} = bagian dinamis → dicocokkan sebagai pola.
const exact = new Map<string, string>();
const patterns: { re: RegExp; to: string }[] = [];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
for (const [k, v] of Object.entries(EN)) {
  if (/\{\d\}/.test(k)) patterns.push({ re: new RegExp(`^${esc(k).replace(/\\\{\d\\\}/g, '(.+?)')}$`), to: v });
  else exact.set(k, v);
}
patterns.sort((a, b) => b.re.source.length - a.re.source.length); // pola paling spesifik dulu

const WORDS: Record<string, string> = {
  Minggu: 'Sunday', Senin: 'Monday', Selasa: 'Tuesday', Rabu: 'Wednesday', Kamis: 'Thursday', Jumat: 'Friday', Sabtu: 'Saturday',
  Januari: 'January', Februari: 'February', Maret: 'March', Mei: 'May', Juni: 'June', Juli: 'July', Agustus: 'August', Oktober: 'October', Desember: 'December',
  Agu: 'Aug', Okt: 'Oct', Des: 'Dec',
  // satuan (cadangan untuk teks gabungan seperti "12 menit 48 detik")
  kkal: 'kcal', menit: 'min', mnt: 'min', detik: 'sec', dtk: 's', jam: 'h',
};
const WORD_RE = /\b(Minggu|Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Januari|Februari|Maret|Mei|Juni|Juli|Agustus|Oktober|Desember|Agu|Okt|Des|kkal|menit|mnt|detik|dtk|jam)\b/g;

/** 2.000 → 2,000 ; 72,5 → 72.5 (angka yang tertangkap bagian dinamis). */
const num = (s: string) => (/^\d{1,3}(\.\d{3})+(,\d+)?$|^\d+,\d+$/.test(s) ? s.replace(/[.,]/g, (c) => (c === '.' ? ',' : '.')) : s);

const cache = new Map<string, string>();

/** Terjemahkan teks UI ke bahasa aktif. Bahasa Indonesia = teks apa adanya. */
export function tr(s: string, _lang?: Lang): string {
  if (lang === 'id' || !s) return s;
  const hit = cache.get(s);
  if (hit !== undefined) return hit;
  const core = s.replace(/\s+/g, ' ').trim();
  const pad = (t: string) => s.slice(0, s.length - s.trimStart().length) + t + s.slice(s.trimEnd().length);
  let out: string | undefined = exact.get(core);
  if (out === undefined) {
    for (const p of patterns) {
      const m = p.re.exec(core);
      if (m) {
        out = p.to.replace(/\{(\d)\}/g, (_, i) => tr(num(m[Number(i) + 1] ?? '')));
        break;
      }
    }
  }
  const res = out !== undefined ? pad(out) : s.replace(WORD_RE, (w) => WORDS[w]);
  if (cache.size < 3000) cache.set(s, res);
  return res;
}

