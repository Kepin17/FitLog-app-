import { ARTICLES, type Article } from '@/lib/articles';
import type { PlanCtx } from '@/lib/ai-food';
import { bmiInfo, type BmiCategory } from '@/lib/calc';

export type RecoCtx = {
  bmi: BmiCategory | null;
  /** turun / naik / jaga berat; null bila berat tujuan belum diisi */
  goal: 'lose' | 'gain' | 'maintain' | null;
  /** nama latihan minggu ini (untuk variasi) */
  recent: string[];
  sessionsThisWeek: number;
};

/** Arah tujuan dari berat terbaru vs berat tujuan (selisih < 1 kg = jaga). */
export function goalDirection(latestKg: number | null, goalKg: number | null): RecoCtx['goal'] {
  if (latestKg == null || goalKg == null) return null;
  const d = goalKg - latestKg;
  return Math.abs(d) < 1 ? 'maintain' : d < 0 ? 'lose' : 'gain';
}

const norm = (s: string) => s.toLowerCase();

/**
 * Peringkat artikel untuk pengguna ini (murni, tanpa AI). Aturan:
 * - Obesitas/berlebih: hindari dampak tinggi; utamakan kardio rendah dampak.
 * - Berat kurang/ingin naik: utamakan latihan kekuatan.
 * - Belum ada latihan minggu ini: utamakan pemula; sudah rutin (≥3 sesi): boleh menengah.
 * - Latihan yang sudah dilakukan minggu ini turun peringkat (variasi); belum ada fleksibilitas → naik.
 */
export function recommend(ctx: RecoCtx, count = 4, list: Article[] = ARTICLES.filter((a) => a.kind !== 'kesehatan')): Article[] {
  const doneRecently = ctx.recent.map(norm);
  const hasFlex = ctx.recent.some((r) => /yoga|peregang|pilates/.test(norm(r)));
  const scored = list
    .map((a) => {
      let s = 0;
      if ((ctx.bmi === 'obese' || ctx.bmi === 'over') && a.impact === 'tinggi') s -= 100;
      if (ctx.bmi === 'obese' && a.impact === 'sedang') s -= 2;
      if ((ctx.bmi === 'obese' || ctx.bmi === 'over' || ctx.goal === 'lose') && a.kind === 'kardio') s += 3;
      if ((ctx.bmi === 'under' || ctx.goal === 'gain') && a.kind === 'kekuatan') s += 4;
      if (ctx.sessionsThisWeek === 0) s += a.level === 'pemula' ? 3 : -2;
      else if (ctx.sessionsThisWeek >= 3 && a.level === 'menengah') s += 2;
      if (a.level === 'menengah' && ctx.bmi == null) s -= 1;
      if (doneRecently.includes(norm(a.exercise))) s -= 3;
      if (a.kind === 'fleksibilitas' && !hasFlex && ctx.sessionsThisWeek >= 2) s += 3;
      if (ctx.goal === 'maintain' && a.kind !== 'hiit') s += 1;
      return { a, s };
    })
    .filter((x) => x.s > -50);
  // urut stabil: skor tinggi dulu; seri mengikuti urutan konten
  return scored.map((x, i) => ({ ...x, i })).sort((p, q) => q.s - p.s || p.i - q.i).slice(0, count).map((x) => x.a);
}

/** Susun konteks rekomendasi (aturan) dan konteks rencana AI dari data pengguna. */
export function buildReco(target: { height_cm: number | null; goal_weight_kg: number | null } | null, latestKg: number | null, workouts: { exercise_type: string; duration_seconds: number }[]) {
  const bmi = target?.height_cm && latestKg ? bmiInfo(latestKg, target.height_cm).category : null;
  const goal = goalDirection(latestKg, target?.goal_weight_kg ?? null);
  const recent = [...new Set(workouts.map((w) => w.exercise_type))];
  const total = workouts.reduce((s, w) => s + w.duration_seconds, 0);
  const reco: RecoCtx = { bmi, goal, recent, sessionsThisWeek: workouts.length };
  const plan: PlanCtx = { bmi, goal, sessions_last_week: workouts.length, avg_minutes: workouts.length ? Math.round(total / workouts.length / 60) : 0, recent: recent.slice(0, 6), level: workouts.length >= 3 ? 'menengah' : 'pemula' };
  return { reco, plan };
}
