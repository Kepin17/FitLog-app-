const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const p2 = (n: number) => String(n).padStart(2, '0');

/** Tanggal lokal perangkat sebagai YYYY-MM-DD. */
export const dateKey = (d: Date = new Date()) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;

/** Waktu lokal ISO tanpa zona (YYYY-MM-DDTHH:mm:ss) untuk kolom created_at/updated_at/date. */
export const localIso = (d: Date = new Date()) => `${dateKey(d)}T${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`;

/** Senin 00:00 pada minggu `d` (minggu = Senin–Minggu). */
export function startOfWeek(d: Date = new Date()): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - ((s.getDay() + 6) % 7));
  return s;
}

/** Rentang minggu ini sebagai kunci tanggal: [Senin, Senin berikutnya). */
export function weekRange(d: Date = new Date()): { from: string; to: string } {
  const s = startOfWeek(d);
  const e = new Date(s);
  e.setDate(e.getDate() + 7);
  return { from: dateKey(s), to: dateKey(e) };
}

/** "Selasa, 24 November" */
export const formatDayMonth = (d: Date = new Date()) => `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`;

/** "23 Nov" dari YYYY-MM-DD */
export function formatShortDate(key: string): string {
  const [, m, day] = key.split('-').map(Number);
  return `${day} ${MONTHS[m - 1].slice(0, 3)}`;
}

/** "07.30" dari ISO lokal YYYY-MM-DDTHH:mm:ss */
export const formatTime = (iso: string) => iso.slice(11, 16).replace(':', '.');

/** Date lokal dari kunci YYYY-MM-DD (atau ISO lokal). */
export function parseDateKey(key: string): Date {
  const [y, m, d] = key.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}
