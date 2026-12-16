import { parseDecimal } from '@/lib/validate';

/** Satu set latihan beban. kg 0 = beban badan. */
export type SetEntry = { name: string; kg: number; reps: number };
/** Draf form: satu gerakan dengan beberapa set (teks mentah). */
export type SetGroupDraft = { name: string; sets: { kg: string; reps: string }[] };
export type SetGroupErrors = { name?: string; sets: { kg?: string; reps?: string }[] }[];

export const MAX_SETS = 100;

/** Validasi draf → daftar set datar. Tanpa gerakan = tanpa set (valid). Beban 0–500 kg (1 desimal), repetisi bulat 1–999. */
export function validateSetGroups(groups: SetGroupDraft[]): { errors: SetGroupErrors; values?: SetEntry[] } {
  const errors: SetGroupErrors = [];
  const values: SetEntry[] = [];
  let bad = false;
  for (const g of groups) {
    const e: SetGroupErrors[number] = { sets: [] };
    const name = g.name.trim();
    if (!name) e.name = 'Nama gerakan wajib diisi';
    else if (name.length > 40) e.name = 'Maksimal 40 karakter';
    if (!g.sets.length) e.name = e.name ?? 'Tambahkan minimal 1 set';
    for (const s of g.sets) {
      const se: { kg?: string; reps?: string } = {};
      const kg = s.kg.trim() === '' ? 0 : parseDecimal(s.kg);
      if (kg === null || Number.isNaN(kg)) se.kg = 'Angka';
      else if (kg < 0 || kg > 500) se.kg = '0–500';
      const reps = parseDecimal(s.reps);
      if (reps === null) se.reps = 'Wajib';
      else if (Number.isNaN(reps) || !Number.isInteger(reps)) se.reps = 'Bulat';
      else if (reps < 1 || reps > 999) se.reps = '1–999';
      e.sets.push(se);
      if (!se.kg && !se.reps && name) values.push({ name, kg: Math.round((kg as number) * 10) / 10, reps: reps as number });
      else bad = true;
    }
    if (e.name) bad = true;
    errors.push(e);
  }
  if (values.length > MAX_SETS) bad = true;
  return bad ? { errors } : { errors, values };
}

/** Kelompokkan set per gerakan (urutan kemunculan pertama). */
export function groupSets(sets: SetEntry[]): { name: string; sets: SetEntry[]; volume: number }[] {
  const out: { name: string; sets: SetEntry[]; volume: number }[] = [];
  for (const s of sets) {
    let g = out.find((x) => x.name.toLowerCase() === s.name.toLowerCase());
    if (!g) out.push((g = { name: s.name, sets: [], volume: 0 }));
    g.sets.push(s);
    g.volume += s.kg * s.reps;
  }
  return out;
}

export const toDrafts = (sets: SetEntry[] | null | undefined): SetGroupDraft[] =>
  groupSets(sets ?? []).map((g) => ({ name: g.name, sets: g.sets.map((s) => ({ kg: s.kg ? String(s.kg).replace('.', ',') : '', reps: String(s.reps) })) }));

/** Total volume (kg × repetisi). */
export const totalVolume = (sets: SetEntry[] | null | undefined): number => (sets ?? []).reduce((a, s) => a + s.kg * s.reps, 0);

/** Estimasi 1RM (Epley). Hanya bermakna dengan beban > 0. */
export const est1RM = (kg: number, reps: number): number => (kg <= 0 ? 0 : reps === 1 ? kg : Math.round(kg * (1 + reps / 30) * 10) / 10);

/** Detik → "1:30". */
export const clock = (sec: number): string => `${Math.floor(Math.max(0, sec) / 60)}:${String(Math.max(0, sec) % 60).padStart(2, '0')}`;
