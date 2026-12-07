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
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} menit`;
  const h = Math.floor(m / 60);
  const rest = m % 60;
  return rest ? `${h} j ${rest} mnt` : `${h} j`;
}
