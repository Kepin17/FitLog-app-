import { haversine, type Route } from '@/lib/geo';

/** Jarak kumulatif (m) tiap titik rute; elemen pertama 0. */
export function cumulative(route: Route): number[] {
  const out = [0];
  for (let i = 1; i < route.length; i++) out.push(out[i - 1] + haversine({ lat: route[i - 1][0], lng: route[i - 1][1] }, { lat: route[i][0], lng: route[i][1] }));
  return out;
}

/** Posisi pada rute di pecahan jarak `f` (0–1): indeks segmen + interpolasi. Jarak sama tiap detik → kecepatan replay konstan. */
export function pointAt(cum: number[], f: number): { i: number; t: number; dist: number } {
  const total = cum[cum.length - 1];
  const dist = Math.min(1, Math.max(0, f)) * total;
  if (total <= 0 || cum.length < 2) return { i: 0, t: 0, dist: 0 };
  let i = 0;
  while (i < cum.length - 2 && cum[i + 1] < dist) i++;
  const seg = cum[i + 1] - cum[i];
  return { i, t: seg > 0 ? (dist - cum[i]) / seg : 0, dist };
}

/** Pecahan jarak (0–1) tempat tiap kilometer penuh berada. */
export function kmMarks(cum: number[]): { km: number; f: number }[] {
  const total = cum[cum.length - 1] ?? 0;
  const out: { km: number; f: number }[] = [];
  for (let k = 1; k * 1000 < total; k++) out.push({ km: k, f: (k * 1000) / total });
  return out;
}
