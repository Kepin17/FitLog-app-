import { formatDistance, formatPace } from '@/lib/geo';
import { est1RM, type SetEntry } from '@/lib/sets';

export type RecSession = { id: number; date: string; exercise_type: string; duration_seconds: number; distance_m: number | null; sets: SetEntry[] | null };
export type RecordKind = 'weight' | '1rm' | 'volume' | 'distance' | 'pace';
export type Metric = { key: string; kind: RecordKind; label: string; value: number };
export type RecordHit = Metric & { prev: number };

/** Pace lebih kecil = lebih baik; lainnya lebih besar. */
const better = (kind: RecordKind, a: number, b: number) => (kind === 'pace' ? a < b : a > b);

/** Semua metrik rekor yang dihasilkan satu sesi. Jarak/pace hanya untuk jarak ≥ 1 km (pace pendek tidak bermakna). */
export function metricsOf(s: RecSession): Metric[] {
  const out: Metric[] = [];
  const add = (kind: RecordKind, label: string, value: number) => value > 0 && out.push({ key: `${kind}|${label.toLowerCase()}`, kind, label, value });
  const byName = new Map<string, { label: string; kg: number; rm: number; vol: number }>();
  for (const x of s.sets ?? []) {
    const k = x.name.toLowerCase();
    const m = byName.get(k) ?? { label: x.name, kg: 0, rm: 0, vol: 0 };
    m.kg = Math.max(m.kg, x.kg);
    m.rm = Math.max(m.rm, est1RM(x.kg, x.reps));
    m.vol += x.kg * x.reps;
    byName.set(k, m);
  }
  for (const m of byName.values()) {
    add('weight', m.label, m.kg);
    add('1rm', m.label, m.rm);
    add('volume', m.label, m.vol);
  }
  if (s.distance_m && s.distance_m >= 1000) {
    add('distance', s.exercise_type, s.distance_m);
    add('pace', s.exercise_type, Math.round(s.duration_seconds / (s.distance_m / 1000)));
  }
  return out;
}

const before = (a: RecSession, b: RecSession) => a.date < b.date || (a.date === b.date && a.id < b.id);

/** Rekor yang dipecahkan `s` dibanding semua sesi sebelumnya. Sesi pertama untuk sebuah gerakan bukan rekor (belum ada pembanding). */
export function sessionRecords(s: RecSession, all: RecSession[]): RecordHit[] {
  const prior = all.filter((x) => before(x, s));
  const best = new Map<string, number>();
  for (const p of prior)
    for (const m of metricsOf(p)) {
      const cur = best.get(m.key);
      if (cur === undefined || better(m.kind, m.value, cur)) best.set(m.key, m.value);
    }
  return metricsOf(s).flatMap((m) => {
    const prev = best.get(m.key);
    return prev !== undefined && better(m.kind, m.value, prev) ? [{ ...m, prev }] : [];
  });
}

/** Id sesi yang memecahkan minimal satu rekor. */
export function recordSessionIds(all: RecSession[]): Set<number> {
  const sorted = [...all].sort((a, b) => (before(a, b) ? -1 : 1));
  const best = new Map<string, number>();
  const ids = new Set<number>();
  for (const s of sorted)
    for (const m of metricsOf(s)) {
      const cur = best.get(m.key);
      if (cur !== undefined && better(m.kind, m.value, cur)) ids.add(s.id);
      if (cur === undefined || better(m.kind, m.value, cur)) best.set(m.key, m.value);
    }
  return ids;
}

export type BestRecord = Metric & { id: number; date: string };

/** Rekor terbaik saat ini per metrik, terbaru dulu. */
export function bestRecords(all: RecSession[]): BestRecord[] {
  const best = new Map<string, BestRecord>();
  for (const s of [...all].sort((a, b) => (before(a, b) ? -1 : 1)))
    for (const m of metricsOf(s)) {
      const cur = best.get(m.key);
      if (!cur || better(m.kind, m.value, cur.value)) best.set(m.key, { ...m, id: s.id, date: s.date });
    }
  return [...best.values()].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
}

const n1 = (v: number) => String(Math.round(v * 10) / 10).replace('.', ',');
export const KIND_LABEL: Record<RecordKind, string> = { weight: 'Beban terberat', '1rm': 'Estimasi 1RM', volume: 'Volume sesi', distance: 'Jarak terjauh', pace: 'Pace tercepat' };
/** Nilai rekor siap tampil. */
export function formatRecord(kind: RecordKind, v: number): string {
  if (kind === 'distance') return formatDistance(v);
  if (kind === 'pace') return `${formatPace(1000, v) ?? '–'} /km`;
  return `${kind === '1rm' ? '≈ ' : ''}${n1(v)} kg`;
}
