/** 2100 → "2.100"; 72.5 → "72,5" (format id-ID tanpa Intl). */
export function formatNumber(n: number, maxDecimals = 0): string {
  const [int, dec] = n.toFixed(maxDecimals).split('.');
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const trimmed = dec?.replace(/0+$/, '');
  return trimmed ? `${grouped},${trimmed}` : grouped;
}

/** Selalu tampilkan desimal tetap: 72 → "72,0". */
export function formatFixed(n: number, decimals = 1): string {
  const [int, dec] = n.toFixed(decimals).split('.');
  return `${int.replace(/\B(?=(\d{3})+(?!\d))/g, '.')},${dec}`;
}

export const formatKcal = (n: number) => `${formatNumber(Math.round(n))} kkal`;

/** 35 menit → "35 menit"; 3900 dtk → "1 j 5 mnt". */
export function formatDuration(seconds: number): string {
  const m = Math.max(seconds > 0 ? 1 : 0, Math.round(seconds / 60));
  if (m < 60) return `${m} menit`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} j ${rest} mnt` : `${h} j`;
}

/** 768 dtk → "12 menit 48 detik"; 3600 → "1 jam". */
export function formatDurationLong(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return [h && `${h} jam`, m && `${m} menit`, s && `${s} detik`].filter(Boolean).join(' ') || '0 detik';
}

/** Stopwatch: 768 dtk → "00:12:48". */
export function formatClock(seconds: number): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(seconds / 3600))}:${p(Math.floor((seconds % 3600) / 60))}:${p(seconds % 60)}`;
}

/** Selisih berat: "−0,6 kg", "+0,1 kg", "0,0 kg" (tanda minus sebenarnya, tanpa warna baik/buruk). */
export function formatDelta(n: number): string {
  const r = Math.round(n * 10) / 10;
  const body = formatFixed(Math.abs(r), 1);
  return `${r < 0 ? '−' : r > 0 ? '+' : ''}${body} kg`;
}

/** Nilai hitung-naik pada langkah `i` dari `n` (ease-out), bulat dan berakhir tepat di `total`. */
export const countStep = (total: number, i: number, n: number): number => Math.round(total * (1 - Math.pow(1 - Math.min(1, i / n), 3)));
