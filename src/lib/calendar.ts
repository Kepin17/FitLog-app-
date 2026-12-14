import { dateKey } from '@/lib/date';

export type Cell = { key: string; day: number } | null;

/** Kisi bulan (Senin pertama), baris berisi 7 sel; sel kosong = null. `month` 0–11. */
export function monthGrid(year: number, month: number): Cell[][] {
  const lead = (new Date(year, month, 1).getDay() + 6) % 7;
  const days = new Date(year, month + 1, 0).getDate();
  const cells: Cell[] = [...Array<Cell>(lead).fill(null), ...Array.from({ length: days }, (_, i): Cell => ({ key: dateKey(new Date(year, month, i + 1)), day: i + 1 }))];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, r) => cells.slice(r * 7, r * 7 + 7));
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const d = new Date(year, month + delta, 1);
  return { year: d.getFullYear(), month: d.getMonth() };
}
