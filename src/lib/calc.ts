import { addDays, diffDays } from '@/lib/date';
export type FoodRow = { calories: number; protein_g: number; carbs_g: number; fat_g: number; servings: number };
export type Totals = { calories: number; protein: number; carbs: number; fat: number };

/** Nilai di food_entry per porsi → total = nilai × servings. */
export function foodTotals(rows: FoodRow[]): Totals {
  return rows.reduce<Totals>(
    (t, r) => ({
      calories: t.calories + r.calories * r.servings,
      protein: t.protein + r.protein_g * r.servings,
      carbs: t.carbs + r.carbs_g * r.servings,
      fat: t.fat + r.fat_g * r.servings,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 },
  );
}

/** Positif = sisa, negatif = lebih. */
export const remainingCalories = (target: number, consumed: number) => Math.round(target - consumed);

/** Persen terhadap target, dibulatkan, tidak dibatasi 100 (untuk label). */
export const percentOf = (value: number, target: number) => (target > 0 ? Math.round((value / target) * 100) : 0);

export const sumSeconds = (rows: { duration_seconds: number }[]) => rows.reduce((s, r) => s + r.duration_seconds, 0);

/** Detik per hari untuk kunci tanggal `days` (Senin–Minggu). `date` boleh ISO lengkap. */
export function secondsPerDay(rows: { date: string; duration_seconds: number }[], days: string[]): number[] {
  return days.map((d) => sumSeconds(rows.filter((r) => r.date.slice(0, 10) === d)));
}

export type WeightPoint = { date: string; kg: number; x: number };

/**
 * Titik grafik untuk `days` hari terakhir berakhir di `today` (inklusif).
 * x = indeks hari 0..days-1 (hari tanpa data tidak diisi). diff = terakhir − pertama, null bila < 2 titik.
 */
export function weightSeries(
  entries: { date: string; weight_kg: number }[],
  today: string,
  days: number,
): { points: WeightPoint[]; diff: number | null } {
  const [ty, tm, td] = today.split('-').map(Number);
  const todayUtc = Date.UTC(ty, tm - 1, td);
  const points = entries
    .map((e) => {
      const [y, m, d] = e.date.split('-').map(Number);
      return { date: e.date, kg: e.weight_kg, x: days - 1 - Math.round((todayUtc - Date.UTC(y, m - 1, d)) / 86400000) };
    })
    .filter((p) => p.x >= 0 && p.x <= days - 1)
    .sort((a, b) => a.x - b.x);
  const diff = points.length >= 2 ? points[points.length - 1].kg - points[0].kg : null;
  return { points, diff };
}

/** Batas sumbu Y: min/max data dengan sedikit ruang; tidak pernah nol-lebar. */
export function weightBounds(kgs: number[]): { min: number; max: number } {
  const lo = Math.min(...kgs);
  const hi = Math.max(...kgs);
  const pad = Math.max((hi - lo) * 0.1, 0.2);
  return { min: lo - pad, max: hi + pad };
}

export type WeeklyStats = {
  target: { kcal: number; protein: number | null; carbs: number | null; fat: number | null };
  /** 7 hari terakhir (lama → baru); hari tanpa catatan makanan = logged:false */
  days: { date: string; logged: boolean; kcal: number; protein: number; carbs: number; fat: number }[];
  workout: { sessions: number; minutes: number };
  weight: { start: number; latest: number | null; changeKg: number | null };
};

/** Ringkasan 7 hari untuk analisis AI. Hanya angka; tanpa nama makanan atau data pribadi. */
export function weeklyStats(input: {
  dates: string[]; // 7 tanggal YYYY-MM-DD
  food: (FoodRow & { date: string })[];
  workouts: { duration_seconds: number }[];
  weights: { date: string; weight_kg: number }[]; // urutan bebas
  target: { calorie_target: number; protein_target_g: number | null; carbs_target_g: number | null; fat_target_g: number | null; start_weight_kg: number };
}): WeeklyStats {
  const days = input.dates.map((date) => {
    const rows = input.food.filter((f) => f.date.slice(0, 10) === date);
    const t = foodTotals(rows);
    return { date, logged: rows.length > 0, kcal: Math.round(t.calories), protein: Math.round(t.protein), carbs: Math.round(t.carbs), fat: Math.round(t.fat) };
  });
  const inWeek = input.weights.filter((w) => w.date >= input.dates[0] && w.date <= input.dates[input.dates.length - 1]).sort((a, b) => a.date.localeCompare(b.date));
  const latest = [...input.weights].sort((a, b) => b.date.localeCompare(a.date))[0]?.weight_kg ?? null;
  return {
    target: { kcal: input.target.calorie_target, protein: input.target.protein_target_g, carbs: input.target.carbs_target_g, fat: input.target.fat_target_g },
    days,
    workout: { sessions: input.workouts.length, minutes: Math.round(sumSeconds(input.workouts) / 60) },
    weight: { start: input.target.start_weight_kg, latest, changeKg: inWeek.length >= 2 ? Math.round((inWeek[inWeek.length - 1].weight_kg - inWeek[0].weight_kg) * 10) / 10 : null },
  };
}

export type Category = 'food' | 'drink';
export type CatRow = FoodRow & { date: string; category: Category; name: string };

export const filterCategory = <T extends { category: Category }>(rows: T[], c: Category | 'all'): T[] => (c === 'all' ? rows : rows.filter((r) => r.category === c));

export type FoodAnalytics = {
  totals: Totals;
  count: number;
  /** kkal & jumlah entri per kategori */
  split: Record<Category, { kcal: number; count: number }>;
  /** porsi energi makro (protein/karbo 4, lemak 9 kkal/g), persen bulat; 0/0/0 bila kosong */
  macroPct: { protein: number; carbs: number; fat: number };
  days: { date: string; kcal: number; protein: number; carbs: number; fat: number; food: number; drink: number }[];
  /** rata-rata kkal per hari yang ada catatannya */
  avgKcal: number;
  loggedDays: number;
  top: { name: string; kcal: number }[];
};

/** Analitik makanan/minuman untuk `dates` (YYYY-MM-DD). `rows` sudah difilter kategori bila perlu. */
export function foodAnalytics(rows: CatRow[], dates: string[]): FoodAnalytics {
  const inRange = rows.filter((r) => dates.includes(r.date.slice(0, 10)));
  const totals = foodTotals(inRange);
  const split = { food: { kcal: 0, count: 0 }, drink: { kcal: 0, count: 0 } };
  for (const r of inRange) {
    split[r.category].kcal += r.calories * r.servings;
    split[r.category].count += 1;
  }
  split.food.kcal = Math.round(split.food.kcal);
  split.drink.kcal = Math.round(split.drink.kcal);
  const energy = { protein: totals.protein * 4, carbs: totals.carbs * 4, fat: totals.fat * 9 };
  const sum = energy.protein + energy.carbs + energy.fat;
  const pct = (v: number) => (sum > 0 ? Math.round((v / sum) * 100) : 0);
  const days = dates.map((date) => {
    const rs = inRange.filter((r) => r.date.slice(0, 10) === date);
    const t = foodTotals(rs);
    const drink = foodTotals(rs.filter((r) => r.category === 'drink')).calories;
    return { date, kcal: Math.round(t.calories), protein: Math.round(t.protein), carbs: Math.round(t.carbs), fat: Math.round(t.fat), food: Math.round(t.calories - drink), drink: Math.round(drink) };
  });
  const logged = days.filter((d) => d.kcal > 0);
  const byName = new Map<string, number>();
  for (const r of inRange) byName.set(r.name.trim().toLowerCase(), (byName.get(r.name.trim().toLowerCase()) ?? 0) + r.calories * r.servings);
  const label = new Map<string, string>();
  for (const r of inRange) if (!label.has(r.name.trim().toLowerCase())) label.set(r.name.trim().toLowerCase(), r.name.trim());
  return {
    totals,
    count: inRange.length,
    split,
    macroPct: { protein: pct(energy.protein), carbs: pct(energy.carbs), fat: pct(energy.fat) },
    days,
    avgKcal: logged.length ? Math.round(logged.reduce((s, d) => s + d.kcal, 0) / logged.length) : 0,
    loggedDays: logged.length,
    top: [...byName].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([k, v]) => ({ name: label.get(k)!, kcal: Math.round(v) })),
  };
}

export type BmiCategory = 'under' | 'normal' | 'over' | 'obese';
export type Bmi = { value: number; category: BmiCategory; label: string; healthy: boolean; rangeKg: { min: number; max: number }; deltaKg: number; advice: string[] };

/** Batas BMI dewasa untuk Indonesia (Kemenkes): <18,5 kurang · 18,5–25 normal · 25–27 berlebih · >27 obesitas. */
export function bmiInfo(kg: number, cm: number): Bmi {
  const m = cm / 100;
  const value = Math.round((kg / (m * m)) * 10) / 10;
  const category: BmiCategory = value < 18.5 ? 'under' : value < 25 ? 'normal' : value <= 27 ? 'over' : 'obese';
  const min = Math.round(18.5 * m * m * 10) / 10;
  const max = Math.round(24.9 * m * m * 10) / 10;
  const deltaKg = kg < min ? Math.round((min - kg) * 10) / 10 : kg > max ? Math.round((kg - max) * 10) / 10 : 0;
  const text = {
    under: { label: 'Berat kurang', advice: [`Tambah sekitar ${deltaKg} kg secara bertahap (0,25–0,5 kg per minggu).`, 'Tambah asupan 300–500 kkal/hari dari makanan padat gizi: nasi, telur, kacang, susu.', 'Latihan beban ringan membantu bobot naik sebagai otot, bukan hanya lemak.'] },
    normal: { label: 'Berat ideal', advice: ['Pertahankan: asupan kalori seimbang dengan targetmu.', 'Olahraga sedang minimal 150 menit per minggu.', 'Timbang rutin untuk mengenali perubahan lebih dini.'] },
    over: { label: 'Berat berlebih', advice: [`Turun sekitar ${deltaKg} kg secara bertahap (0,25–0,5 kg per minggu).`, 'Kurangi 300–500 kkal/hari; batasi minuman manis dan gorengan.', 'Tambah aktivitas: jalan cepat atau lari santai 30 menit, 4–5 kali seminggu.'] },
    obese: { label: 'Obesitas', advice: [`Targetkan turun bertahap sekitar ${deltaKg} kg; mulai dengan 5% dari berat badan.`, 'Kurangi 500 kkal/hari, perbanyak sayur dan protein, batasi minuman manis.', 'Konsultasikan dengan dokter atau ahli gizi untuk rencana yang aman.'] },
  }[category];
  return { value, category, label: text.label, healthy: category === 'normal', rangeKg: { min, max }, deltaKg, advice: text.advice };
}

export type Forecast = {
  status: 'reached' | 'on' | 'slow' | 'off' | 'few';
  /** 0–1 dari berat awal menuju berat tujuan */
  progress: number;
  /** tujuan − terbaru (kg, bertanda) */
  remainingKg: number;
  /** laju perubahan per minggu dari tren (kg, bertanda); null bila data kurang */
  perWeekKg: number | null;
  etaDate: string | null;
};

/**
 * Progres & perkiraan tanggal mencapai berat tujuan dari tren linear 30 hari terakhir.
 * Butuh ≥3 catatan dalam rentang ≥5 hari; tren yang menjauh / hampir datar → 'off' / 'slow' (> 2 tahun).
 */
export function goalForecast(points: { date: string; kg: number }[], goal: number, start: number, today: string): Forecast {
  const sorted = [...points].sort((a, b) => a.date.localeCompare(b.date));
  const latest = sorted.length ? sorted[sorted.length - 1].kg : start;
  const remainingKg = Math.round((goal - latest) * 10) / 10;
  const span = start - goal;
  const progress = span === 0 ? (latest === goal ? 1 : 0) : Math.min(1, Math.max(0, (start - latest) / span));
  const reached = span === 0 ? latest === goal : span > 0 ? latest <= goal : latest >= goal;
  const base = { progress: reached ? 1 : progress, remainingKg, perWeekKg: null, etaDate: null };
  if (reached) return { ...base, status: 'reached' };

  const win = sorted.filter((p) => diffDays(p.date, today) <= 30 && diffDays(p.date, today) >= 0);
  if (win.length < 3 || diffDays(win[0].date, win[win.length - 1].date) < 5) return { ...base, status: 'few' };
  const xs = win.map((p) => diffDays(win[0].date, p.date));
  const mx = xs.reduce((s, x) => s + x, 0) / xs.length;
  const my = win.reduce((s, p) => s + p.kg, 0) / win.length;
  const den = xs.reduce((s, x) => s + (x - mx) ** 2, 0);
  const slope = den === 0 ? 0 : xs.reduce((s, x, i) => s + (x - mx) * (win[i].kg - my), 0) / den;
  const perWeekKg = Math.round(slope * 7 * 10) / 10;
  if (Math.sign(slope) !== Math.sign(remainingKg) || Math.abs(slope) < 0.01) return { ...base, perWeekKg, status: 'off' };
  const days = Math.ceil(remainingKg / slope);
  if (days > 730) return { ...base, perWeekKg, status: 'slow' };
  return { ...base, perWeekKg, status: 'on', etaDate: addDays(today, days) };
}

export type WorkoutRow = { date: string; exercise_type: string; duration_seconds: number; distance_m: number | null };
export type WorkoutAnalytics = {
  sessions: number;
  seconds: number;
  distanceM: number;
  avgSeconds: number;
  activeDays: number;
  days: { date: string; seconds: number; sessions: number; distanceM: number }[];
  /** 4 jenis teratas menurut durasi; pct = porsi dari total durasi */
  types: { name: string; seconds: number; sessions: number; pct: number }[];
  longest: { name: string; seconds: number } | null;
  prev: { seconds: number; sessions: number; distanceM: number };
  /** perubahan durasi vs periode sebelumnya (%); null bila periode sebelumnya kosong */
  deltaPct: number | null;
};

/** Analitik latihan untuk `dates` dibanding `prevDates` (periode sebelumnya yang sama panjang). */
export function workoutAnalytics(rows: WorkoutRow[], dates: string[], prevDates: string[]): WorkoutAnalytics {
  const inD = (r: WorkoutRow, ds: string[]) => ds.includes(r.date.slice(0, 10));
  const cur = rows.filter((r) => inD(r, dates));
  const prevRows = rows.filter((r) => inD(r, prevDates));
  const sum = (rs: WorkoutRow[]) => ({ seconds: sumSeconds(rs), sessions: rs.length, distanceM: rs.reduce((s, r) => s + (r.distance_m ?? 0), 0) });
  const total = sum(cur);
  const days = dates.map((date) => ({ date, ...sum(cur.filter((r) => r.date.slice(0, 10) === date)) }));
  const byType = new Map<string, { name: string; seconds: number; sessions: number }>();
  for (const r of cur) {
    const k = r.exercise_type.trim().toLowerCase();
    const e = byType.get(k) ?? { name: r.exercise_type.trim(), seconds: 0, sessions: 0 };
    e.seconds += r.duration_seconds;
    e.sessions += 1;
    byType.set(k, e);
  }
  const types = [...byType.values()].sort((a, b) => b.seconds - a.seconds).slice(0, 4).map((t) => ({ ...t, pct: total.seconds > 0 ? Math.round((t.seconds / total.seconds) * 100) : 0 }));
  const top = [...cur].sort((a, b) => b.duration_seconds - a.duration_seconds)[0];
  const prev = sum(prevRows);
  return {
    ...total,
    avgSeconds: cur.length ? Math.round(total.seconds / cur.length) : 0,
    activeDays: days.filter((d) => d.sessions > 0).length,
    days,
    types,
    longest: top ? { name: top.exercise_type, seconds: top.duration_seconds } : null,
    prev,
    deltaPct: prev.seconds > 0 ? Math.round(((total.seconds - prev.seconds) / prev.seconds) * 100) : null,
  };
}
