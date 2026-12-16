import { parseDecimal } from "@/lib/validate";

export type Opt = { value: string; label: string };

/** Teks angka gaya Indonesia: 72.5 → "72,5". */
export const idNum = (v: string | number) => String(v).replace(".", ",");

const range = (from: number, to: number, step: number) => {
  const out: number[] = [];
  for (let n = from; n <= to + 1e-9; n += step)
    out.push(Math.round(n * 10) / 10);
  return out;
};

/** Beban (kg): 0 = beban badan; kelipatan 0,5 s.d. 50, 1 s.d. 150, 2,5 s.d. 500 (rentang validasi 0–500). */
export const KG_OPTIONS: Opt[] = [
  0,
  ...range(0.5, 50, 0.5),
  ...range(51, 150, 1),
  ...range(152.5, 500, 2.5),
].map((n) => ({
  value: String(n),
  label: n === 0 ? "0 (beban badan)" : `${idNum(n)} kg`,
}));

/** Repetisi 1–100 (nilai lain s.d. 999 lewat ketikan sendiri). */
export const REPS_OPTIONS: Opt[] = range(1, 100, 1).map((n) => ({
  value: String(n),
  label: `${n} reps`,
}));

/** Cari opsi: yang diawali kata kunci dulu, lalu yang memuatnya. Angka dicocokkan pada nilai ("2,5" = "2.5"). Kosong → semua. */
export function filterOpts(list: readonly Opt[], query: string): Opt[] {
  const q = query.trim().toLowerCase().replace(",", ".");
  if (!q) return [...list];
  const starts = list.filter((o) => o.value.toLowerCase().startsWith(q));
  const has = list.filter(
    (o) =>
      !o.value.toLowerCase().startsWith(q) &&
      (o.value.toLowerCase().includes(q) || o.label.toLowerCase().includes(q)),
  );
  return [...starts, ...has];
}

/** Nilai ketikan sendiri yang sah untuk beban (0–500, 1 desimal) atau null. */
export function customKg(q: string): string | null {
  const n = parseDecimal(q);
  if (n === null || Number.isNaN(n) || n < 0 || n > 500) return null;
  const r = Math.round(n * 10) / 10;
  return Math.abs(r - n) > 1e-9 ? null : String(r);
}

/** Nilai ketikan sendiri yang sah untuk repetisi (bilangan bulat 1–999) atau null. */
export function customReps(q: string): string | null {
  const n = parseDecimal(q);
  return n !== null && Number.isInteger(n) && n >= 1 && n <= 999
    ? String(n)
    : null;
}

/** Teks gerakan ketikan sendiri (1–40 karakter) atau null. */
export const customName = (q: string): string | null =>
  q.trim() && q.trim().length <= 40 ? q.trim() : null;
