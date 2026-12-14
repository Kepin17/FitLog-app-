const DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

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

/** "24 November" dari YYYY-MM-DD */
export function formatDateLong(key: string): string {
  const [, m, d] = key.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

/** Tujuh kunci tanggal Senin–Minggu untuk minggu `d`. */
export function weekDays(d: Date = new Date()): string[] {
  const s = startOfWeek(d);
  return Array.from({ length: 7 }, (_, i) => dateKey(new Date(s.getFullYear(), s.getMonth(), s.getDate() + i)));
}

/** "23–29 November" atau "30 Nov – 6 Des" bila melewati bulan. */
export function formatWeekRange(d: Date = new Date()): string {
  const days = weekDays(d);
  const [, m1, d1] = days[0].split('-').map(Number);
  const [, m2, d2] = days[6].split('-').map(Number);
  return m1 === m2 ? `${d1}–${d2} ${MONTHS[m2 - 1]}` : `${d1} ${MONTHS[m1 - 1].slice(0, 3)} – ${d2} ${MONTHS[m2 - 1].slice(0, 3)}`;
}

/** `n` hari terakhir (terbaru dulu) sebagai opsi pilihan tanggal; `extra` ikut disertakan bila di luar rentang. */
export function recentDayOptions(n: number, extra?: string): { value: string; label: string }[] {
  const out: string[] = [];
  const t = new Date();
  for (let i = 0; i < n; i++) out.push(dateKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - i)));
  if (extra && !out.includes(extra)) out.push(extra);
  return out.map((k) => ({ value: k, label: k === out[0] ? `${formatDateLong(k)} (hari ini)` : formatDateLong(k) }));
}

/** Geser kunci tanggal YYYY-MM-DD sebanyak `n` hari (boleh negatif). */
export function addDays(key: string, n: number): string {
  const d = parseDateKey(key);
  return dateKey(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));
}

/** Selisih hari b − a (kunci tanggal), aman terhadap DST. */
export function diffDays(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  return Math.round((Date.UTC(by, bm - 1, bd) - Date.UTC(ay, am - 1, ad)) / 86400000);
}

/** Jam sekarang (ms). Dibungkus agar dipakai di event handler tanpa dianggap pemanggilan tak-murni saat render. */
export const nowMs = () => Date.now();

/** "Baru saja", "5 menit lalu", "3 jam lalu", "2 hari lalu" dari ISO; `now` bisa disuntik untuk tes. */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const m = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 60000));
  if (m < 2) return 'Baru saja';
  if (m < 60) return `${m} menit lalu`;
  if (m < 60 * 24) return `${Math.floor(m / 60)} jam lalu`;
  return `${Math.floor(m / 1440)} hari lalu`;
}

/** Kunci bulan "YYYY-MM" dari tanggal/kunci tanggal. */
export const monthKey = (d: Date | string = new Date()) => (typeof d === 'string' ? d.slice(0, 7) : `${d.getFullYear()}-${p2(d.getMonth() + 1)}`);

/** Geser kunci bulan sebanyak `n` bulan (boleh negatif). */
export function addMonths(key: string, n: number): string {
  const [y, m] = key.split('-').map(Number);
  return monthKey(new Date(y, m - 1 + n, 1));
}

/** "Desember 2026". */
export function formatMonth(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Kunci bulan unik dari daftar tanggal, terbaru dulu; `ensure` selalu ikut. */
export function monthsOf(dates: string[], ensure: string): string[] {
  return [...new Set([...dates.map((d) => d.slice(0, 7)), ensure])].sort().reverse();
}
