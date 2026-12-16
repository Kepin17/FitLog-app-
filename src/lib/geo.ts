export type Pt = { lat: number; lng: number; t: number; acc: number | null };
export type Track = { pts: Pt[]; distance: number }; // distance dalam meter
export type Route = [number, number][]; // [lat, lng]

export const EMPTY_TRACK: Track = { pts: [], distance: 0 };
const MAX_ACC = 30; // m; titik kurang akurat dibuang
const MIN_STEP = 3; // m; gerakan lebih kecil dianggap diam / noise GPS
const MAX_SPEED = 15; // m/s (54 km/jam); lebih cepat dianggap lonjakan sinyal

/** Jarak lingkaran besar dua titik dalam meter. */
export function haversine(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const R = 6371000;
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Tambah satu titik GPS ke lintasan; titik buruk/noise/lonjakan diabaikan. `gap` = titik pertama setelah jeda (jarak selama jeda tidak dihitung). Murni (tidak mengubah `track`). */
export function addPoint(track: Track, p: Pt, gap = false): Track {
  if (p.acc != null && p.acc > MAX_ACC) return track;
  const last = track.pts[track.pts.length - 1];
  if (!last || gap) return { pts: [...track.pts, p], distance: track.distance }; // titik pertama / setelah jeda: tanpa jarak
  const d = haversine(last, p);
  const dt = (p.t - last.t) / 1000;
  if (d < MIN_STEP || dt <= 0 || d / dt > MAX_SPEED) return track;
  return { pts: [...track.pts, p], distance: track.distance + d };
}

/** Pace "5'30\"" per km; null bila jarak < 50 m (belum bermakna). */
export function formatPace(distanceM: number, seconds: number): string | null {
  if (distanceM < 50 || seconds <= 0) return null;
  const s = Math.round(seconds / (distanceM / 1000));
  return `${Math.floor(s / 60)}'${String(s % 60).padStart(2, '0')}"`;
}

/** "2,35 km" / "850 m". */
export const formatDistance = (m: number): string => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(2).replace('.', ',')} km`);

/** Kurangi titik hingga ≤ `max` (rata), selalu menyimpan titik awal & akhir; bulatkan ke 5 desimal (~1 m). */
export function simplifyRoute(pts: { lat: number; lng: number }[], max = 200): Route {
  const r = (n: number) => Math.round(n * 1e5) / 1e5;
  if (pts.length <= max) return pts.map((p) => [r(p.lat), r(p.lng)]);
  const out: Route = [];
  for (let i = 0; i < max; i++) {
    const p = pts[Math.round((i * (pts.length - 1)) / (max - 1))];
    out.push([r(p.lat), r(p.lng)]);
  }
  return out;
}

/** Proyeksikan rute ke koordinat kanvas w×h (rasio asli dijaga, lintang dikoreksi). Kosong bila < 2 titik. */
export function projectRoute(route: Route, w: number, h: number, pad = 16): { x: number; y: number }[] {
  if (route.length < 2) return [];
  const k = Math.cos((route[0][0] * Math.PI) / 180);
  const xs = route.map((p) => p[1] * k);
  const ys = route.map((p) => p[0]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const span = Math.max(x1 - x0, y1 - y0) || 1e-6;
  const scale = Math.min(w - 2 * pad, h - 2 * pad) / span;
  const ox = (w - (x1 - x0) * scale) / 2;
  const oy = (h - (y1 - y0) * scale) / 2;
  return route.map((_, i) => ({ x: ox + (xs[i] - x0) * scale, y: h - (oy + (ys[i] - y0) * scale) })); // y dibalik: utara di atas
}

export const STOP_AFTER_MS = 20000; // diam selama ini → dianggap berhenti
const MOVE_M = 8; // geser ≥ 8 m dari titik jangkar = bergerak (di atas noise GPS saat berdiri)

/** Deteksi gerak: jangkar hanya pindah bila bergeser ≥ MOVE_M, sehingga goyangan GPS saat berdiri tidak dihitung bergerak. Murni. */
export function stepMotion(anchor: Pt | null, p: Pt): { anchor: Pt; moved: boolean } {
  if (p.acc != null && p.acc > MAX_ACC) return { anchor: anchor ?? p, moved: false };
  if (!anchor || haversine(anchor, p) >= MOVE_M) return { anchor: p, moved: true };
  return { anchor, moved: false };
}

/** Berhenti bila tidak ada gerakan sejak `lastMoveAt` selama ≥ `after` ms. */
export const isStopped = (lastMoveAt: number, now: number, after = STOP_AFTER_MS): boolean => lastMoveAt > 0 && now - lastMoveAt >= after;
