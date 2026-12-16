export type Photo = { id: number; date: string; url: string; note: string | null; created_at: string };

const MSG: Record<string, string> = {
  not_configured: 'Penyimpanan foto belum diatur di server.',
  limit: 'Batas 200 foto tercapai. Hapus yang lama dulu.',
  too_large: 'Foto terlalu besar.',
  not_webp: 'Format foto tidak didukung di perangkat ini.',
  storage_failed: 'Gagal menyimpan foto. Coba lagi.',
};
/** Pesan Indonesia untuk kode galat edge function. */
export const photoError = (code: unknown): string => MSG[String(code)] ?? 'Gagal. Periksa koneksi lalu coba lagi.';

/** Urutkan sepasang foto: lama = "Sebelum", baru = "Sesudah". */
export const orderPair = (a: Photo, b: Photo): [Photo, Photo] => (a.date < b.date || (a.date === b.date && a.id < b.id) ? [a, b] : [b, a]);

export type Wt = { date: string; weight_kg: number };
const dayNum = (k: string) => Math.round(Date.UTC(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10)) / 86400000);

/** Berat terdekat dengan tanggal foto (maks 7 hari). `exact` = dicatat pada tanggal yang sama. */
export function weightNear(weights: Wt[], date: string, maxDays = 7): { kg: number; exact: boolean } | null {
  let best: Wt | null = null;
  let bd = maxDays + 1;
  for (const w of weights) {
    const d = Math.abs(dayNum(w.date) - dayNum(date));
    if (d < bd) (best = w), (bd = d);
  }
  return best ? { kg: Number(best.weight_kg), exact: bd === 0 } : null;
}

/** Perubahan berat antara dua foto (a lebih lama). delta null bila salah satu tanpa data berat. perWeek hanya bila jarak ≥ 7 hari. */
export function photoProgress(a: Photo, b: Photo, weights: Wt[]) {
  const wa = weightNear(weights, a.date);
  const wb = weightNear(weights, b.date);
  const days = dayNum(b.date) - dayNum(a.date);
  const delta = wa && wb ? Math.round((wb.kg - wa.kg) * 10) / 10 : null;
  const perWeek = delta !== null && days >= 7 ? Math.round(((delta / days) * 7) * 10) / 10 : null;
  return { from: wa, to: wb, days, delta, perWeek };
}
