import { calorieGoalDays } from '@/lib/achievements';

export type ReportInput = {
  week: string[]; // 7 kunci tanggal, Senin → Minggu
  food: { date: string; calories: number; servings: number }[];
  workouts: { date: string; duration_seconds: number; distance_m: number | null }[];
  weights: { date: string; weight_kg: number }[];
  water: { day: string; ml: number }[];
  calorieTarget: number;
  waterTarget: number;
};

export type WeeklyReport = {
  days: { date: string; kcal: number; hit: boolean }[];
  avgKcal: number;
  loggedDays: number;
  goalDays: number;
  calorieTarget: number;
  sessions: number;
  minutes: number;
  km: number;
  activeDays: number;
  weightNow: number | null;
  weightDelta: number | null;
  waterDays: number;
  headline: string;
};

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Ringkasan satu minggu untuk kartu laporan (pure; semua agregasi di sini agar bisa dites). */
export function weeklyReport(i: ReportInput): WeeklyReport {
  const inWeek = (d: string) => i.week.includes(d.slice(0, 10));
  const kcalByDay = new Map<string, number>();
  for (const f of i.food) if (inWeek(f.date)) kcalByDay.set(f.date.slice(0, 10), (kcalByDay.get(f.date.slice(0, 10)) ?? 0) + f.calories * f.servings);
  const days = i.week.map((date) => {
    const kcal = Math.round(kcalByDay.get(date) ?? 0);
    return { date, kcal, hit: kcal >= i.calorieTarget * 0.8 && kcal <= i.calorieTarget * 1.05 };
  });
  const logged = days.filter((d) => d.kcal > 0);
  const loggedDays = logged.length;
  const goalDays = calorieGoalDays(logged, i.calorieTarget);

  const ws = i.workouts.filter((w) => inWeek(w.date));
  const sessions = ws.length;
  const minutes = Math.round(ws.reduce((s, w) => s + w.duration_seconds, 0) / 60);
  const km = r1(ws.reduce((s, w) => s + (w.distance_m ?? 0), 0) / 1000);
  const activeDays = new Set(ws.map((w) => w.date.slice(0, 10))).size;

  const sorted = [...i.weights].sort((a, b) => a.date.localeCompare(b.date));
  const mine = sorted.filter((w) => inWeek(w.date));
  const prev = [...sorted].reverse().find((w) => w.date < i.week[0]);
  const now = mine.at(-1) ?? null;
  const base = prev ?? (mine.length > 1 ? mine[0] : null);
  const weightDelta = now && base ? r1(now.weight_kg - base.weight_kg) : null;

  const waterDays = i.water.filter((w) => inWeek(w.day) && w.ml >= i.waterTarget).length;

  const headline =
    loggedDays === 0
      ? 'Minggu ini masih kosong. Mulai dari satu catatan kecil!'
      : goalDays >= 5 && sessions >= 3
        ? 'Minggu yang luar biasa!'
        : loggedDays >= 6
          ? 'Konsisten banget minggu ini!'
          : sessions >= 3
            ? 'Rajin bergerak minggu ini!'
            : waterDays >= 5
              ? 'Hidrasi terjaga minggu ini!'
              : loggedDays >= 3
                ? 'Awal yang bagus, lanjutkan!'
                : 'Setiap langkah kecil berarti.';

  return {
    days,
    avgKcal: loggedDays ? Math.round(logged.reduce((s, d) => s + d.kcal, 0) / loggedDays) : 0,
    loggedDays,
    goalDays,
    calorieTarget: i.calorieTarget,
    sessions,
    minutes,
    km,
    activeDays,
    weightNow: now ? now.weight_kg : null,
    weightDelta,
    waterDays,
    headline,
  };
}
