declare const jest: { mock: (m: string, f: () => unknown) => void };
jest.mock('@react-native-async-storage/async-storage', () => ({ getItem: () => Promise.resolve(null), setItem: () => Promise.resolve() }));
import { expect, test } from '@jest/globals';
import { mascotState } from '../mascot';
import { IDLE, poseFor } from '../auth-pose';
import { weeklyReport } from '../report';
import { isNetworkError } from '../net';
import { buildBadges, calorieGoalDays, currentStreak, levelInfo, longestStreak, streakRun, xpOf } from '../achievements';
import { dropComponent, sumComponents, applyPortion, batchCost, batchSummary, celebrationSteps, groupByMeal, mealFromHour, normalizeBarcode, parseOffProduct, PORTION_CHOICES } from '../food-scan';
import { monthGrid, shiftMonth } from '../calendar';
import { addPoint, EMPTY_TRACK, formatDistance, formatPace, haversine, isStopped, projectRoute, simplifyRoute, stepMotion } from '../geo';
import { ARTICLES } from '../articles';
import { goalDirection, recommend } from '../recommend';
import { exerciseIcon, searchExercises } from '../exercises';
import { workoutAnalytics, goalForecast, bmiInfo, filterCategory, foodAnalytics, type CatRow } from '../calc';
import { foodTotals, percentOf, remainingCalories, secondsPerDay, sumSeconds, weightBounds, weightSeries, weeklyStats } from '../calc';
import { addDays, dateKey, diffDays, formatWeekRange, startOfWeek, weekDays, weekRange, timeAgo } from '../date';
import { caloriesBurned, metFor, totalBurned } from '../burn';
import { cumulative, kmMarks, pointAt } from '../route-replay';
import { addMonths, formatMonth, monthKey, monthsOf } from '../date';
import { csvCell, toCsv } from '../export-csv';
import { buildSchedule, DEFAULT_PREFS } from '../reminders';
import { recentFoods, validateLibraryFood } from '../food-library';
import { countStep, formatClock, formatDelta, formatDuration, formatDurationLong, formatFixed, formatNumber } from '../format';
import { evalMath, resolveMath, parseDecimal, parseTime, validateFood, hasErrors, isValidOtp, rangeHint, maskEmail, passwordStrength, validateEmail, validateLogin, validateNewPassword, validateRegister, validateTarget, validateWeight, validateWorkout, DELETE_PHRASE, isDeletePhrase } from '../validate';

test('foodTotals mengalikan per-porsi dengan servings', () => {
  const t = foodTotals([
    { calories: 200, protein_g: 10, carbs_g: 20, fat_g: 5, servings: 1.5 },
    { calories: 100, protein_g: 0, carbs_g: 10, fat_g: 0, servings: 2 },
  ]);
  expect(t).toEqual({ calories: 500, protein: 15, carbs: 50, fat: 7.5 });
});

test('sisa & persen', () => {
  expect(remainingCalories(2000, 1250)).toBe(750);
  expect(remainingCalories(2000, 2150)).toBe(-150);
  expect(percentOf(1480, 2100)).toBe(70);
  expect(percentOf(1, 0)).toBe(0);
  expect(sumSeconds([{ duration_seconds: 60 }, { duration_seconds: 90 }])).toBe(150);
});

test('minggu mulai Senin', () => {
  // Minggu 29 Nov 2026 → Senin 23 Nov
  expect(dateKey(startOfWeek(new Date(2026, 10, 29)))).toBe('2026-11-23');
  expect(dateKey(startOfWeek(new Date(2026, 10, 23)))).toBe('2026-11-23');
  expect(weekRange(new Date(2026, 10, 25))).toEqual({ from: '2026-11-23', to: '2026-11-30' });
});

test('format id-ID', () => {
  expect(formatNumber(2100)).toBe('2.100');
  expect(formatNumber(72.5, 1)).toBe('72,5');
  expect(formatFixed(72)).toBe('72,0');
  expect(formatDuration(35 * 60)).toBe('35 menit');
  expect(formatDuration(3900)).toBe('1 j 5 mnt');
});

test('parseDecimal menerima koma dan titik', () => {
  expect(parseDecimal('72,5')).toBe(72.5);
  expect(parseDecimal('72.5')).toBe(72.5);
  expect(parseDecimal(' ')).toBeNull();
  expect(parseDecimal('abc')).toBeNaN();
});

test('validateTarget', () => {
  const ok = validateTarget({ calorie: '2000', weight: '72,55', height: '170,5', goal: '65', water: '2500', protein: '', carbs: '250', fat: '60' });
  expect(ok.values).toEqual({ calorie: 2000, weight: 72.6, height: 170.5, goal: 65, water: 2500, protein: null, carbs: 250, fat: 60 });

  const bad = validateTarget({ calorie: '', weight: '10', height: '', goal: '', water: '100', protein: '-1', carbs: 'x', fat: '' });
  expect(bad.errors.calorie).toBe('Target kalori wajib diisi');
  expect(bad.errors.weight).toBe('Berat badan awal harus antara 20 dan 300 kg');
  expect(bad.errors.protein).toBe('Protein tidak boleh negatif');
  expect(bad.errors.carbs).toBe('Karbohidrat harus berupa angka');
  expect(bad.errors.fat).toBeUndefined();
});

test('validateFood', () => {
  const base = { name: ' Oat pisang ', meal: 'breakfast', time: '7.30', calories: '380', servings: '1,5', protein: '18', carbs: '', fat: '11' };
  expect(validateFood(base).values).toEqual({ name: 'Oat pisang', time: '07:30', calories: 380, servings: 1.5, protein: 18, carbs: 0, fat: 11 });

  const e = validateFood({ ...base, name: '  ', time: '25.00', calories: '', servings: '0', protein: '600' }).errors;
  expect(e.name).toBe('Nama makanan wajib diisi');
  expect(e.time).toBeDefined();
  expect(e.calories).toBe('Kalori wajib diisi');
  expect(e.servings).toBe('Jumlah porsi harus lebih dari 0');
  expect(e.protein).toBe('Protein harus antara 0 dan 500 g');
  expect(validateFood({ ...base, servings: '1,3' }).errors.servings).toBe('Jumlah porsi harus kelipatan 0,25');
  expect(validateFood({ ...base, name: 'x'.repeat(61) }).errors.name).toBeDefined();
});

test('parseTime', () => {
  expect(parseTime('07.30')).toBe('07:30');
  expect(parseTime('23:59')).toBe('23:59');
  expect(parseTime('24.00')).toBeNull();
  expect(parseTime('7')).toBeNull();
});

test('validateWorkout', () => {
  const ok = validateWorkout({ name: ' Lari ', day: '2026-11-24', time: '17.30', minutes: '35', notes: '  ' });
  expect(ok.values).toEqual({ name: 'Lari', time: '17:30', minutes: 35, notes: null });
  expect(validateWorkout({ name: '', day: '', time: 'x', minutes: '0', notes: '' }).errors).toMatchObject({ name: 'Jenis latihan wajib diisi', minutes: 'Durasi minimal 1 menit' });
  expect(validateWorkout({ name: 'a', day: '', time: '07.00', minutes: '721', notes: '' }).errors.minutes).toBe('Durasi maksimal 12 jam (720 menit)');
});

test('mingguan & format durasi', () => {
  const days = weekDays(new Date(2026, 10, 25));
  expect(days[0]).toBe('2026-11-23');
  expect(days[6]).toBe('2026-11-29');
  expect(formatWeekRange(new Date(2026, 10, 25))).toBe('23–29 November');
  expect(formatWeekRange(new Date(2026, 11, 2))).toBe('30 Nov – 6 Des');
  expect(secondsPerDay([{ date: '2026-11-24T17:30:00', duration_seconds: 2100 }, { date: '2026-11-24T06:00:00', duration_seconds: 60 }, { date: '2026-11-25T06:00:00', duration_seconds: 5 }], days)).toEqual([0, 2160, 5, 0, 0, 0, 0]);
  expect(formatDurationLong(768)).toBe('12 menit 48 detik');
  expect(formatClock(768)).toBe('00:12:48');
});

test('weightSeries & bounds & delta', () => {
  const entries = [
    { date: '2026-11-24', weight_kg: 71.2 },
    { date: '2026-11-21', weight_kg: 71.5 },
    { date: '2026-11-18', weight_kg: 71.8 },
    { date: '2026-10-01', weight_kg: 75 },
  ];
  const s7 = weightSeries(entries, '2026-11-24', 7);
  expect(s7.points.map((p) => p.x)).toEqual([0, 3, 6]);
  expect(s7.diff).toBeCloseTo(-0.6);
  expect(weightSeries(entries, '2026-11-24', 90).points).toHaveLength(4);
  expect(weightSeries(entries.slice(0, 1), '2026-11-24', 7).diff).toBeNull();
  const b = weightBounds([71.2, 71.8]);
  expect(b.min).toBeLessThan(71.2);
  expect(b.max).toBeGreaterThan(71.8);
  expect(weightBounds([70, 70]).max).toBeGreaterThan(70);
  expect(formatDelta(-0.6)).toBe('−0,6 kg');
  expect(formatDelta(0.14)).toBe('+0,1 kg');
  expect(formatDelta(0)).toBe('0,0 kg');
  expect(addDays('2026-11-01', -1)).toBe('2026-10-31');
  expect(diffDays('2026-11-18', '2026-11-24')).toBe(6);
});

test('validateWeight', () => {
  expect(validateWeight('72,55')).toEqual({ value: 72.6 });
  expect(validateWeight('')).toEqual({ error: 'Berat badan wajib diisi' });
  expect(validateWeight('10').error).toBe('Berat badan harus antara 20 dan 300 kg');
});

test('validasi auth', () => {
  expect(validateEmail('')).toBe('Email wajib diisi');
  expect(validateEmail('a@b')).toBe('Format email tidak valid');
  expect(validateEmail(' user@mail.com ')).toBeUndefined();
  expect(validateNewPassword('abc123')).toBe('Kata sandi minimal 8 karakter');
  expect(validateNewPassword('abcdefgh')).toBe('Kata sandi harus memuat huruf dan angka');
  expect(validateNewPassword('abcdefg1')).toBeUndefined();
  expect(validateRegister('a@b.co', 'abcdefg1', 'zzz').confirm).toBe('Konfirmasi kata sandi tidak sama');
  expect(hasErrors(validateRegister('a@b.co', 'abcdefg1', 'abcdefg1'))).toBe(false);
  expect(hasErrors(validateLogin('', ''))).toBe(true);
  expect(isValidOtp('123456')).toBe(true);
  expect(isValidOtp('12345')).toBe(false);
  expect(isValidOtp('12345a')).toBe(false);
});

test('passwordStrength & maskEmail', () => {
  expect(passwordStrength('')).toBe(0);
  expect(passwordStrength('abc')).toBe(1);
  expect(passwordStrength('abcdefg1')).toBe(2);
  expect(passwordStrength('Abcdefg1')).toBe(3);
  expect(passwordStrength('Abcdefg1!')).toBe(4);
  expect(maskEmail('budi.santoso@gmail.com')).toBe('b***@gmail.com');
});

test('rangeHint', () => {
  expect(rangeHint({ min: 800, max: 10000, unit: 'kkal', required: true })).toBe('Minimum 800, maksimum 10.000 kkal');
  expect(rangeHint({ min: 0, max: 1000, unit: 'g', required: false })).toBe('Opsional · Minimum 0, maksimum 1.000 g');
});

test('weeklyStats', () => {
  const s = weeklyStats({
    dates: ['2026-12-08', '2026-12-09'],
    food: [{ date: '2026-12-08T08:00:00', calories: 200, protein_g: 10, carbs_g: 20, fat_g: 5, servings: 2 }],
    workouts: [{ duration_seconds: 1800 }, { duration_seconds: 900 }],
    weights: [{ date: '2026-12-08', weight_kg: 72 }, { date: '2026-12-09', weight_kg: 71.5 }],
    target: { calorie_target: 2000, protein_target_g: null, carbs_target_g: null, fat_target_g: null, start_weight_kg: 73 },
  });
  expect(s.days[0]).toMatchObject({ logged: true, kcal: 400, protein: 20 });
  expect(s.days[1].logged).toBe(false);
  expect(s.workout).toEqual({ sessions: 2, minutes: 45 });
  expect(s.weight.changeKg).toBe(-0.5);
});

test('parseOffProduct', () => {
  const per = parseOffProduct({ product_name: 'Cokelat', brands: 'Ferrero, Nutella', serving_quantity: 15, serving_size: '15 g', nutriments: { 'energy-kcal_100g': 539, proteins_100g: 6.3, carbohydrates_100g: 57.5, fat_100g: 30.9 } });
  expect(per).toMatchObject({ name: 'Ferrero Cokelat', calories: 81, protein: 0.9, carbs: 8.6, fat: 4.6, servings: 1, basis: 'Per porsi 15 g' });
  const p100 = parseOffProduct({ product_name: 'Susu', nutriments: { energy_100g: 418.4, proteins_100g: 3 } });
  expect(p100).toMatchObject({ calories: 100, protein: 3, basis: 'Per 100 g (ukuran porsi tidak tersedia)' });
  expect(parseOffProduct({ product_name: 'X', nutriments: {} })).toBeNull();
  expect(parseOffProduct(null)).toBeNull();
});

test('normalizeBarcode', () => {
  expect(normalizeBarcode(' 8999999999999 ')).toBe('8999999999999');
  expect(normalizeBarcode('01234567890128')).toBe('1234567890128');
  expect(normalizeBarcode('12345678901234')).toBe('12345678901234');
  expect(normalizeBarcode('https://x.id/p/1')).toBeNull();
  expect(normalizeBarcode('1234567')).toBeNull();
});

test('monthGrid & shiftMonth', () => {
  const g = monthGrid(2026, 11); // Desember 2026 mulai hari Selasa
  expect(g.length).toBe(5);
  expect(g[0][0]).toBeNull();
  expect(g[0][1]).toEqual({ key: '2026-12-01', day: 1 });
  expect(g[4][3]).toEqual({ key: '2026-12-31', day: 31 });
  expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
  expect(shiftMonth(2026, 0, -1)).toEqual({ year: 2025, month: 11 });
});

test('foodAnalytics & filterCategory', () => {
  const r = (date: string, category: 'food' | 'drink', name: string, calories: number, servings = 1): CatRow => ({ date, category, name, calories, servings, protein_g: 10, carbs_g: 20, fat_g: 5 });
  const rows = [r('2026-12-13T08:00:00', 'food', 'Nasi', 300, 2), r('2026-12-13T09:00:00', 'drink', 'Es Teh', 100), r('2026-12-14T12:00:00', 'food', 'nasi', 300), r('2026-11-01T12:00:00', 'food', 'Lama', 999)];
  const a = foodAnalytics(rows, ['2026-12-13', '2026-12-14']);
  expect(a.count).toBe(3);
  expect(a.split).toEqual({ food: { kcal: 900, count: 2 }, drink: { kcal: 100, count: 1 } });
  expect(a.days.map((d) => d.kcal)).toEqual([700, 300]);
  expect(a.avgKcal).toBe(500);
  expect(a.days[0]).toMatchObject({ food: 600, drink: 100, protein: 30 });
  expect(a.top[0]).toEqual({ name: 'Nasi', kcal: 900 });
  expect(a.macroPct.protein + a.macroPct.carbs + a.macroPct.fat).toBeGreaterThanOrEqual(99);
  expect(filterCategory(rows, 'drink')).toHaveLength(1);
  expect(foodAnalytics([], ['2026-12-13']).macroPct).toEqual({ protein: 0, carbs: 0, fat: 0 });
});

test('bmiInfo', () => {
  const n = bmiInfo(65, 170);
  expect(n).toMatchObject({ value: 22.5, category: 'normal', healthy: true, deltaKg: 0 });
  expect(bmiInfo(50, 170)).toMatchObject({ category: 'under', deltaKg: 3.5 });
  expect(bmiInfo(80, 170)).toMatchObject({ value: 27.7, category: 'obese' });
  expect(bmiInfo(75, 170).category).toBe('over');
  expect(n.rangeKg).toEqual({ min: 53.5, max: 72 });
});

test('searchExercises', () => {
  expect(searchExercises('')).toHaveLength(36);
  expect(searchExercises(' LARI ').slice(0, 2)).toEqual(['Lari', 'Lari santai']);
  expect(searchExercises('tenis')).toEqual(['Tenis', 'Tenis meja']);
  expect(searchExercises('up')[0]).toBe('Push up');
  expect(searchExercises('zzz')).toEqual([]);
});

test('geo', () => {
  // ~111 m per 0,001° lintang
  const d = haversine({ lat: 0, lng: 0 }, { lat: 0.001, lng: 0 });
  expect(d).toBeGreaterThan(110);
  expect(d).toBeLessThan(112);
  const pt = (lat: number, t: number, acc: number | null = 5) => ({ lat, lng: 0, t, acc });
  let tr = addPoint(EMPTY_TRACK, pt(0, 0));
  tr = addPoint(tr, pt(0.001, 30000)); // 111 m / 30 dtk → diterima
  expect(tr.distance).toBeGreaterThan(110);
  expect(addPoint(tr, pt(0.0011, 31000, 80))).toBe(tr); // akurasi buruk
  expect(addPoint(tr, pt(0.00101, 40000))).toBe(tr); // noise < 3 m
  expect(addPoint(tr, pt(0.01, 31000))).toBe(tr); // lonjakan
  expect(formatPace(1000, 330)).toBe("5'30\"");
  expect(formatPace(10, 60)).toBeNull();
  expect(formatDistance(850)).toBe('850 m');
  expect(formatDistance(2350)).toBe('2,35 km');
  const many = Array.from({ length: 1000 }, (_, i) => ({ lat: i / 1e4, lng: 0 }));
  const r = simplifyRoute(many, 100);
  expect(r).toHaveLength(100);
  expect(r[0]).toEqual([0, 0]);
  expect(r[99][0]).toBeCloseTo(0.0999, 4);
  const pr = projectRoute([[0, 0], [0.001, 0.001]], 200, 100);
  expect(pr).toHaveLength(2);
  expect(pr[1].y).toBeLessThan(pr[0].y); // utara di atas
  expect(projectRoute([[0, 0]], 10, 10)).toEqual([]);
});

test('applyPortion', () => {
  const r = { source: 'photo' as const, name: 'Nasi', calories: 400, protein: 10, carbs: 60, fat: 8, servings: 1 };
  expect(applyPortion(r, 1.5).servings).toBe(1.5);
  expect(applyPortion(r, 0.5).calories).toBe(400); // nilai per porsi tidak berubah
  expect(PORTION_CHOICES.every((c) => (c.k * 4) % 1 === 0)).toBe(true); // kelipatan 0,25 sesuai validasi porsi
});

test('goalForecast', () => {
  const pts = (kgs: number[]) => kgs.map((kg, i) => ({ date: `2026-12-${String(i * 2 + 1).padStart(2, '0')}`, kg }));
  // turun 0,5 kg tiap 2 hari = 0,25/hari; sekarang 12-13 (7 titik): 72 → 69
  const f = goalForecast(pts([72, 71.5, 71, 70.5, 70, 69.5, 69]), 65, 72, '2026-12-13');
  expect(f.status).toBe('on');
  expect(f.perWeekKg).toBeCloseTo(-1.75, 0);
  expect(f.etaDate).toBe('2026-12-29'); // 4 kg / 0,25 = 16 hari
  expect(f.progress).toBeCloseTo(3 / 7, 2);
  expect(goalForecast(pts([70, 70.5, 71, 71.5]), 65, 72, '2026-12-07').status).toBe('off');
  expect(goalForecast(pts([70, 69.5]), 65, 72, '2026-12-03').status).toBe('few');
  expect(goalForecast(pts([66, 65.5, 64.9]), 65, 72, '2026-12-05').status).toBe('reached');
});

test('streak & badges', () => {
  const days = ['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-14'];
  expect(currentStreak(days, '2026-12-14')).toBe(4); // 13 bolong dijembatani pembeku streak
  expect(currentStreak(['2026-12-12', '2026-12-13'], '2026-12-14')).toBe(2); // hari ini belum dicatat, belum putus
  expect(currentStreak(['2026-12-10'], '2026-12-14')).toBe(0);
  expect(longestStreak(days)).toBe(4);
  expect(calorieGoalDays([{ kcal: 1700 }, { kcal: 900 }, { kcal: 2300 }], 2000)).toBe(1);
  const b = buildBadges({ streak: 1, longest: 7, calorieGoalDays: 2, workouts: 0, waterGoalDays: 0, weights: 0, loggedDays: 3 });
  expect(b.filter((x) => x.unlocked).map((x) => x.id)).toEqual(['first', 'streak7']);
});

test('workoutAnalytics & exerciseIcon', () => {
  const w = (date: string, t: string, min: number, km: number | null = null) => ({ date, exercise_type: t, duration_seconds: min * 60, distance_m: km == null ? null : km * 1000 });
  const rows = [w('2026-12-14T07:00:00', 'Lari', 30, 5), w('2026-12-14T18:00:00', 'Yoga', 20), w('2026-12-13T07:00:00', 'lari', 30, 4), w('2026-12-07T07:00:00', 'Lari', 30)];
  const a = workoutAnalytics(rows, ['2026-12-13', '2026-12-14'], ['2026-12-06', '2026-12-07']);
  expect(a).toMatchObject({ sessions: 3, seconds: 80 * 60, distanceM: 9000, activeDays: 2, avgSeconds: Math.round((80 * 60) / 3) });
  expect(a.types[0]).toMatchObject({ name: 'Lari', sessions: 2, pct: 75 });
  expect(a.prev.seconds).toBe(30 * 60);
  expect(a.deltaPct).toBe(167);
  expect(a.days.map((d) => d.sessions)).toEqual([1, 2]);
  expect(workoutAnalytics([], ['2026-12-14'], ['2026-12-13']).deltaPct).toBeNull();
  expect(exerciseIcon('Lari santai')).toBe('run');
  expect(exerciseIcon('Angkat beban')).toBe('dumbbell');
  expect(exerciseIcon('Futsal')).toBe('soccer');
});

test('artikel & rekomendasi', () => {
  expect(new Set(ARTICLES.map((a) => a.id)).size).toBe(ARTICLES.length);
  for (const a of ARTICLES) expect(a.steps.length).toBeGreaterThan(1);
  expect(goalDirection(80, 70)).toBe('lose');
  expect(goalDirection(60, 65)).toBe('gain');
  expect(goalDirection(70, 70.5)).toBe('maintain');
  expect(goalDirection(null, 70)).toBeNull();
  const obese = recommend({ bmi: 'obese', goal: 'lose', recent: [], sessionsThisWeek: 0 }, 20);
  expect(obese.every((a) => a.impact !== 'tinggi')).toBe(true);
  expect(obese[0].kind).toBe('kardio');
  const thin = recommend({ bmi: 'under', goal: 'gain', recent: [], sessionsThisWeek: 1 });
  expect(thin[0].kind).toBe('kekuatan');
  const varied = recommend({ bmi: 'normal', goal: 'maintain', recent: ['Jalan cepat'], sessionsThisWeek: 1 }, 100);
  expect(varied.findIndex((a) => a.exercise === 'Jalan cepat')).toBeGreaterThan(0);
  expect(recommend({ bmi: null, goal: null, recent: [], sessionsThisWeek: 0 })).toHaveLength(4);
});

test('frasa hapus akun harus persis', () => {
  expect(isDeletePhrase(DELETE_PHRASE)).toBe(true);
  expect(isDeletePhrase('hapus akun saya')).toBe(false);
  expect(isDeletePhrase(DELETE_PHRASE + ' ')).toBe(false);
  expect(isDeletePhrase(' ' + DELETE_PHRASE)).toBe(false);
  expect(isDeletePhrase('')).toBe(false);
});

test('pembeku streak: satu hari bolong per bulan', () => {
  // dua bolong di bulan yang sama → pembeku hanya sekali
  expect(currentStreak(['2026-12-08', '2026-12-10', '2026-12-12'], '2026-12-12')).toBe(2);
  expect(streakRun(['2026-12-10', '2026-12-12'], '2026-12-12')).toEqual({ n: 2, frozen: ['2026-12-11'] });
  // bolong dua hari berturut-turut tidak dijembatani
  expect(currentStreak(['2026-12-09', '2026-12-12'], '2026-12-12')).toBe(1);
  expect(longestStreak(['2026-12-09', '2026-12-11', '2026-12-13'])).toBe(2);
  // bulan berbeda → pembeku terisi ulang
  expect(longestStreak(['2026-11-28', '2026-11-30', '2026-12-02'])).toBe(3);
});

test('xp & level', () => {
  expect(levelInfo(0)).toEqual({ level: 1, title: 'Pemula', into: 0, span: 100 });
  expect(levelInfo(100)).toMatchObject({ level: 2, into: 0, span: 200 });
  expect(levelInfo(299).level).toBe(2);
  expect(levelInfo(300).level).toBe(3);
  expect(levelInfo(300).title).toBe('Pejuang');
  expect(xpOf({ streak: 0, longest: 0, calorieGoalDays: 2, workouts: 1, waterGoalDays: 2, weights: 1, loggedDays: 3 }, 1)).toBe(30 + 20 + 10 + 10 + 30 + 50);
});

test('maskot Nyala: suasana mengikuti streak', () => {
  const base = { name: 'Budi', longest: 0, loggedToday: false, frozeRecently: false, hour: 9 };
  expect(mascotState({ ...base, streak: 0 }).mood).toBe('sleepy');
  expect(mascotState({ ...base, streak: 0, longest: 12 })).toMatchObject({ mood: 'sad' });
  expect(mascotState({ ...base, streak: 3 }).mood).toBe('happy');
  expect(mascotState({ ...base, streak: 3, hour: 20 }).mood).toBe('sleepy');
  expect(mascotState({ ...base, streak: 3, loggedToday: true, hour: 20 }).mood).toBe('happy');
  expect(mascotState({ ...base, streak: 8 }).mood).toBe('proud');
  expect(mascotState({ ...base, streak: 31 }).mood).toBe('crown');
  expect(mascotState({ ...base, streak: 5, frozeRecently: true }).mood).toBe('frozen');
  expect(mascotState({ ...base, streak: 0, longest: 12 }).line).toContain('Budi');
});

test('timeAgo', () => {
  const now = Date.parse('2026-12-14T12:00:00Z');
  expect(timeAgo('2026-12-14T11:59:30Z', now)).toBe('Baru saja');
  expect(timeAgo('2026-12-14T11:30:00Z', now)).toBe('30 menit lalu');
  expect(timeAgo('2026-12-14T09:00:00Z', now)).toBe('3 jam lalu');
  expect(timeAgo('2026-12-12T12:00:00Z', now)).toBe('2 hari lalu');
});


test('deteksi error jaringan (untuk cache & antrean offline)', () => {
  expect(isNetworkError(new Error('TypeError: Network request failed'))).toBe(true);
  expect(isNetworkError(new Error('timeout'))).toBe(true);
  expect(isNetworkError(new Error('Failed to fetch'))).toBe(true);
  expect(isNetworkError(new Error('new row violates row-level security policy'))).toBe(false);
  expect(isNetworkError(new Error('duplicate key value'))).toBe(false);
});

test('laporan mingguan', () => {
  const week = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13'];
  const r = weeklyReport({
    week,
    food: [
      { date: '2026-12-07T08:00:00', calories: 800, servings: 1 },
      { date: '2026-12-07T19:00:00', calories: 900, servings: 1 }, // 1700 = tercapai (target 2000)
      { date: '2026-12-08T12:00:00', calories: 500, servings: 2 }, // 1000 = belum
      { date: '2026-12-20T12:00:00', calories: 999, servings: 1 }, // di luar minggu
    ],
    workouts: [
      { date: '2026-12-08T06:00:00', duration_seconds: 1800, distance_m: 3200 },
      { date: '2026-12-08T18:00:00', duration_seconds: 1200, distance_m: null },
      { date: '2026-12-09T06:00:00', duration_seconds: 600, distance_m: 1000 },
    ],
    weights: [
      { date: '2026-12-03', weight_kg: 72.5 },
      { date: '2026-12-12', weight_kg: 71.8 },
    ],
    water: [{ day: '2026-12-07', ml: 2100 }, { day: '2026-12-08', ml: 1500 }],
    calorieTarget: 2000,
    waterTarget: 2000,
  });
  expect(r.loggedDays).toBe(2);
  expect(r.avgKcal).toBe(1350);
  expect(r.goalDays).toBe(1);
  expect(r.sessions).toBe(3);
  expect(r.minutes).toBe(60);
  expect(r.km).toBe(4.2);
  expect(r.activeDays).toBe(2);
  expect(r.weightNow).toBe(71.8);
  expect(r.weightDelta).toBe(-0.7);
  expect(r.waterDays).toBe(1);
  expect(r.headline).toBe('Rajin bergerak minggu ini!');
  expect(weeklyReport({ week, food: [], workouts: [], weights: [], water: [], calorieTarget: 2000, waterTarget: 2000 }).headline).toContain('kosong');
});

test('hitung naik hadiah berakhir tepat di total dan tidak turun', () => {
  const v = Array.from({ length: 25 }, (_, i) => countStep(30, i, 24));
  expect(v[0]).toBe(0);
  expect(v[24]).toBe(30);
  expect(v.every((x, i) => i === 0 || x >= v[i - 1])).toBe(true);
});

test('ringkasan antrean foto makanan', () => {
  const r = (calories: number, servings = 1) => ({ source: 'photo' as const, name: 'x', calories, protein: 0, carbs: 0, fat: 0, servings });
  const s = batchSummary([
    { status: 'done', results: [r(400)] },
    { status: 'done', results: [r(250, 2), r(100)] }, // satu foto, dua item
    { status: 'error' },
    { status: 'busy' },
    { status: 'wait' },
  ]);
  expect(s).toEqual({ done: 2, count: 3, failed: 1, working: 2, kcal: 1000 });
  expect(batchCost(3)).toBe(6);
});

test('kelompok per waktu makan menjaga urutan', () => {
  const g = groupByMeal([{ meal: 'lunch', n: 1 }, { meal: 'snack', n: 2 }, { meal: 'lunch', n: 3 }]);
  expect(g.map((x) => [x.meal, x.items.map((i) => i.n)])).toEqual([['lunch', [1, 3]], ['snack', [2]]]);
});

test('waktu makan menurut jam', () => {
  expect([6, 9, 10, 14, 15, 17, 20, 21, 23, 2].map(mealFromHour)).toEqual(['breakfast', 'breakfast', 'lunch', 'lunch', 'snack', 'dinner', 'dinner', 'snack', 'snack', 'snack']);
});

test('langkah animasi simpan: makan lalu minum', () => {
  const it = (category: 'food' | 'drink', name: string, kcal: number) => ({ category, name, kcal });
  expect(celebrationSteps([it('drink', 'Es teh', 80), it('food', 'Nasi goreng', 500), it('food', 'Telur', 90)])).toEqual([
    { category: 'food', name: '2 item', kcal: 590 },
    { category: 'drink', name: 'Es teh', kcal: 80 },
  ]);
  expect(celebrationSteps([it('drink', 'Kopi', 30)])).toEqual([{ category: 'drink', name: 'Kopi', kcal: 30 }]);
  expect(celebrationSteps([])).toEqual([]);
});

test('makanan terakhir tanpa duplikat, terbaru dulu', () => {
  const e = (date: string, name: string, category: 'food' | 'drink' = 'food') => ({ date, name, category, calories: 100, protein_g: 1, carbs_g: 2, fat_g: 3 });
  const r = recentFoods([e('2026-12-10T08:00:00', 'Nasi goreng'), e('2026-12-12T12:00:00', 'nasi goreng '), e('2026-12-11T09:00:00', 'Es teh', 'drink'), e('2026-12-09T09:00:00', 'Es teh')]);
  expect(r.map((x) => `${x.category}:${x.name}`)).toEqual(['food:nasi goreng ', 'drink:Es teh', 'food:Es teh']);
  expect(recentFoods([e('2026-12-10T08:00:00', 'A'), e('2026-12-11T08:00:00', 'B')], 1)).toHaveLength(1);
});

test('validasi pustaka makanan', () => {
  expect(validateLibraryFood({ name: '', calories: '', protein: '', carbs: '', fat: '' }).values).toBeUndefined();
  expect(validateLibraryFood({ name: 'Bubur', calories: '250,5', protein: '', carbs: '40', fat: '' }).values).toEqual({ name: 'Bubur', calories: 250.5, protein: 0, carbs: 40, fat: 0 });
  expect(validateLibraryFood({ name: 'X', calories: '6000', protein: '', carbs: '', fat: '' }).errors.calories).toBeTruthy();
});

test('jadwal pengingat', () => {
  expect(buildSchedule(DEFAULT_PREFS)).toEqual([]);
  const on = (id: keyof typeof DEFAULT_PREFS, over = {}) => ({ ...DEFAULT_PREFS, [id]: { ...DEFAULT_PREFS[id], enabled: true, ...over } });
  expect(buildSchedule(on('lunch')).map((s) => [s.key, s.hour, s.minute])).toEqual([['lunch', 12, 30]]);
  // air: tiap 2 jam dari 09.00 sampai 21.00
  expect(buildSchedule(on('water')).map((s) => s.hour)).toEqual([9, 11, 13, 15, 17, 19, 21]);
  expect(buildSchedule(on('water', { hour: 20 })).map((s) => s.hour)).toEqual([20]);
  expect(new Set(buildSchedule({ ...on('water'), lunch: { ...DEFAULT_PREFS.lunch, enabled: true } }).map((s) => s.key)).size).toBe(8);
});

test('csv: kutip, escape, anti rumus', () => {
  expect(csvCell('a,b')).toBe('"a,b"');
  expect(csvCell('say "hi"')).toBe('"say ""hi"""');
  expect(csvCell('=SUM(A1)')).toBe("'=SUM(A1)");
  expect(csvCell(-5)).toBe('-5');
  expect(csvCell(null)).toBe('');
  expect(toCsv(['a', 'b'], [[1, 'x,y']])).toBe('a,b\r\n1,"x,y"\r\n');
});

test('operator matematik di input angka', () => {
  expect(evalMath('250+100*2')).toBe(450);
  expect(evalMath('(1,5+0,5)×3')).toBe(6);
  expect(evalMath('10÷4')).toBe(2.5);
  expect(evalMath('2+')).toBeNull();
  expect(evalMath('1/0')).toBeNull();
  expect(evalMath('abc')).toBeNull();
  expect(parseDecimal('72,5')).toBe(72.5);
  expect(parseDecimal('-5')).toBe(-5);
  expect(parseDecimal('100+50')).toBe(150);
  expect(parseDecimal('1+')).toBeNaN();
  expect(resolveMath('100/3')).toBe('33,33');
});

test('kalori terbakar (MET)', () => {
  // jalan santai 1 jam, 70 kg, MET 3,5 → 245
  expect(caloriesBurned({ exercise_type: 'Jalan kaki', duration_seconds: 3600 }, 70)).toBe(245);
  // lari 30 menit 5 km (10 km/jam) → MET 10 × 70 × 0,5 = 350
  expect(caloriesBurned({ exercise_type: 'Lari', duration_seconds: 1800, distance_m: 5000 }, 70)).toBe(350);
  expect(metFor('Latihan aneh')).toBe(5);
  expect(totalBurned([{ exercise_type: 'Yoga', duration_seconds: 3600 }, { exercise_type: 'Yoga', duration_seconds: 3600 }], 60)).toBe(336);
});

test('replay rute: jarak kumulatif, posisi, penanda km', () => {
  const r: [number, number][] = [[0, 0], [0, 0.0085], [0, 0.017]]; // ~0,95 km per segmen di ekuator
  const c = cumulative(r);
  expect(c[0]).toBe(0);
  expect(c[2]).toBeGreaterThan(1800);
  expect(pointAt(c, 0)).toMatchObject({ i: 0, t: 0 });
  const mid = pointAt(c, 0.75);
  expect(mid.i).toBe(1);
  expect(mid.t).toBeCloseTo(0.5, 1);
  expect(kmMarks(c).map((m) => m.km)).toEqual([1]);
  expect(pointAt([0], 0.5).dist).toBe(0);
});

test('filter bulan', () => {
  expect(monthKey('2026-12-14')).toBe('2026-12');
  expect(addMonths('2026-12', 1)).toBe('2027-01');
  expect(addMonths('2026-01', -1)).toBe('2025-12');
  expect(formatMonth('2026-03')).toBe('Maret 2026');
  expect(monthsOf(['2026-10-05', '2026-10-20', '2026-08-01'], '2026-12')).toEqual(['2026-12', '2026-10', '2026-08']);
});

test('induk dan anak hidangan', () => {
  const c = (name: string, calories: number, protein = 0) => ({ name, calories, protein, carbs: 0, fat: 0 });
  const cs = [c('Sate ayam', 300, 25), c('Lontong', 150, 3), c('Bumbu kacang', 120, 5)];
  expect(sumComponents(cs)).toEqual({ calories: 570, protein: 33, carbs: 0, fat: 0 });
  const parent = { source: 'photo' as const, name: 'Sate ayam', servings: 1, ...sumComponents(cs), components: cs };
  const d1 = dropComponent(parent, 1)!;
  expect(d1.calories).toBe(420);
  expect(d1.components).toHaveLength(2);
  const d2 = dropComponent(d1, 0)!;
  expect(d2).toMatchObject({ name: 'Bumbu kacang', calories: 120, components: undefined }); // tersisa satu → hidangan biasa
  expect(dropComponent(d2, 0)).toBeNull();
});

test('i18n: kamus, pola dinamis, angka, tanggal', () => {
  const { tr, setLang } = require('../i18n');
  expect(tr('Simpan')).toBe('Simpan'); // id = apa adanya
  setLang('en');
  expect(tr('Simpan')).toBe('Save');
  expect(tr('Sisa 1.250 kkal')).toBe('1,250 kcal left');
  expect(tr('72,5 kg')).toBe('72,5 kg'); // tanpa entri = tetap
  expect(tr('Selasa, 24 November')).toBe('Tuesday, 24 November');
  expect(tr('Hai {x}')).toBe('Hai {x}');
  expect(tr('Mulai')).toBe('Start');
  setLang('id');
});

test('mfa: kode TOTP & QR', () => {
  const { isTotpCode, qrToSvg } = require('../totp');
  expect(isTotpCode('123456')).toBe(true);
  expect(isTotpCode('12345')).toBe(false);
  expect(isTotpCode('12a456')).toBe(false);
  expect(qrToSvg('data:image/svg+xml;utf-8,%3Csvg%3E%3C/svg%3E')).toBe('<svg></svg>');
  expect(qrToSvg('<svg/>')).toBe('<svg/>');
});

test('search: kata cari dibersihkan', () => {
  const { searchTerm } = require('../search');
  expect(searchTerm('  nasi   goreng ')).toBe('nasi goreng');
  expect(searchTerm('a')).toBe('');
  expect(searchTerm('50%_,(x)')).toBe('50 x');
});

test('foto progres: urutan sebelum–sesudah & pesan galat', () => {
  const { orderPair, photoError } = require('../photo-util');
  const a = { id: 2, date: '2026-12-10', url: 'u', note: null, created_at: '' };
  const b = { id: 1, date: '2026-12-01', url: 'u', note: null, created_at: '' };
  expect(orderPair(a, b)[0].id).toBe(1);
  expect(orderPair(b, a)[1].id).toBe(2);
  expect(photoError('limit')).toMatch(/200/);
  expect(photoError('xyz')).toMatch(/koneksi/);
});

test('kode cadangan 2FA', () => {
  const { isBackupCode, normalizeBackupCode } = require('../totp');
  expect(normalizeBackupCode('abcde-fgh23')).toBe('ABCDEFGH23');
  expect(isBackupCode('abcde-fgh23')).toBe(true);
  expect(isBackupCode('abcde-fgh')).toBe(false);
});

test('foto progres: berat terdekat & perubahan', () => {
  const { weightNear, photoProgress } = require('../photo-util');
  const ws = [{ date: '2026-12-01', weight_kg: 80 }, { date: '2026-12-29', weight_kg: 77.6 }];
  const p = (id: number, date: string) => ({ id, date, url: 'u', note: null, created_at: '' });
  expect(weightNear(ws, '2026-12-01')).toEqual({ kg: 80, exact: true });
  expect(weightNear(ws, '2026-12-03')).toEqual({ kg: 80, exact: false });
  expect(weightNear(ws, '2026-12-15')).toBeNull();
  const r = photoProgress(p(1, '2026-12-01'), p(2, '2026-12-29'), ws);
  expect(r.delta).toBe(-2.4);
  expect(r.days).toBe(28);
  expect(r.perWeek).toBe(-0.6);
  expect(photoProgress(p(1, '2026-12-01'), p(2, '2026-12-10'), ws).perWeek).toBeNull();
});

test('oauth: parse URL balasan & deteksi akun Google belum terdaftar', () => {
  const { parseAuthUrl, needsRegistration } = require('../oauth-url');
  expect(parseAuthUrl('fitlog://auth-callback?code=abc').code).toBe('abc');
  const t = parseAuthUrl('exp://h/--/auth-callback#access_token=a&refresh_token=r');
  expect([t.access_token, t.refresh_token]).toEqual(['a', 'r']);
  expect(parseAuthUrl('x://y?error=access_denied&error_description=Ditolak').error).toBe('Ditolak');
  const u = (provider: string, meta: object = {}) => ({ app_metadata: { provider }, user_metadata: meta });
  expect(needsRegistration(u('google'))).toBe(true);
  expect(needsRegistration(u('google', { terms_accepted_at: 'x' }))).toBe(false);
  expect(needsRegistration(u('email'))).toBe(false);
  expect(needsRegistration(null)).toBe(false);
});

test('set & repetisi: validasi, volume, 1RM', () => {
  const { validateSetGroups, totalVolume, est1RM, groupSets, clock } = require('../sets');
  const ok = validateSetGroups([{ name: ' Bench press ', sets: [{ kg: '60,5', reps: '8' }, { kg: '', reps: '12' }] }]);
  expect(ok.values).toEqual([{ name: 'Bench press', kg: 60.5, reps: 8 }, { name: 'Bench press', kg: 0, reps: 12 }]);
  expect(validateSetGroups([]).values).toEqual([]);
  expect(validateSetGroups([{ name: '', sets: [{ kg: '10', reps: '5' }] }]).values).toBeUndefined();
  expect(validateSetGroups([{ name: 'Squat', sets: [{ kg: '600', reps: '5' }] }]).values).toBeUndefined();
  expect(validateSetGroups([{ name: 'Squat', sets: [{ kg: '50', reps: '2,5' }] }]).values).toBeUndefined();
  expect(validateSetGroups([{ name: 'Squat', sets: [] }]).values).toBeUndefined();
  expect(totalVolume(ok.values)).toBe(60.5 * 8);
  expect(est1RM(100, 1)).toBe(100);
  expect(est1RM(100, 5)).toBe(116.7);
  expect(est1RM(0, 10)).toBe(0);
  expect(groupSets([{ name: 'A', kg: 1, reps: 1 }, { name: 'a', kg: 2, reps: 2 }]).length).toBe(1);
  expect(clock(90)).toBe('1:30');
});

test('rekor pribadi: sesi pertama bukan rekor, pace lebih kecil lebih baik', () => {
  const { sessionRecords, recordSessionIds, bestRecords } = require('../records');
  const s = (id: number, date: string, kg: number, reps = 5, extra = {}) => ({ id, date, exercise_type: 'Angkat beban', duration_seconds: 3000, distance_m: null, sets: [{ name: 'Squat', kg, reps }], ...extra });
  const all = [s(1, '2026-12-01T08:00:00', 80), s(2, '2026-12-08T08:00:00', 90), s(3, '2026-12-15T08:00:00', 85)];
  expect(sessionRecords(all[0], all)).toEqual([]);
  expect(sessionRecords(all[1], all).map((h: { kind: string }) => h.kind).sort()).toEqual(['1rm', 'volume', 'weight']);
  expect(sessionRecords(all[2], all)).toEqual([]);
  expect([...recordSessionIds(all)]).toEqual([2]);
  expect(bestRecords(all).find((r: { kind: string }) => r.kind === 'weight').value).toBe(90);
  const run = (id: number, date: string, sec: number) => ({ id, date, exercise_type: 'Lari', duration_seconds: sec, distance_m: 5000, sets: null });
  const runs = [run(1, '2026-12-01T06:00:00', 1800), run(2, '2026-12-08T06:00:00', 1700), run(3, '2026-12-15T06:00:00', 1900)];
  expect(sessionRecords(runs[1], runs).map((h: { kind: string }) => h.kind)).toEqual(['pace']);
  expect(sessionRecords(runs[2], runs)).toEqual([]);
});

test('asisten: aksi dari model divalidasi ketat', () => {
  const { parseActions, describeAction } = require('../chat-actions');
  const food = { type: 'food', name: ' Nasi goreng ', category: 'food', meal: 'breakfast', calories: 350, protein: 10, carbs: 50, fat: 12, servings: 1.5 };
  const list = parseActions([food, { ...food, calories: 9999 }, { ...food, servings: 1.1 }, { ...food, meal: 'brunch' }, { type: 'weight', kg: 72.46 }, { type: 'weight', kg: 5 }, { type: 'water', ml: 250 }, { type: 'workout', name: 'Lari', minutes: 30, distance_km: 5 }, { type: 'hack' }, null]);
  expect(list.map((a: { type: string }) => a.type)).toEqual(['food', 'weight', 'water', 'workout']);
  expect(list[0].name).toBe('Nasi goreng');
  expect(list[1].kg).toBe(72.5);
  expect(parseActions('bukan array')).toEqual([]);
  expect(parseActions(Array(9).fill({ type: 'water', ml: 200 })).length).toBe(5);
  expect(describeAction(list[0]).detail).toBe('Sarapan · 1,5 porsi · 525 kkal');
  expect(describeAction(list[3]).detail).toBe('30 menit · 5 km');
});

test('opsi set & repetisi lengkap + pencarian', () => {
  const { KG_OPTIONS, REPS_OPTIONS, filterOpts, customKg, customReps, customName } = require('../set-options');
  expect(KG_OPTIONS[0].value).toBe('0');
  expect(KG_OPTIONS[KG_OPTIONS.length - 1].value).toBe('500');
  expect(new Set(KG_OPTIONS.map((o: { value: string }) => o.value)).size).toBe(KG_OPTIONS.length);
  expect(KG_OPTIONS.some((o: { value: string }) => o.value === '72.5') || KG_OPTIONS.some((o: { value: string }) => o.value === '72')).toBe(true);
  expect(REPS_OPTIONS.length).toBe(100);
  expect(filterOpts(KG_OPTIONS, '2,5')[0].value).toBe('2.5');
  expect(filterOpts(REPS_OPTIONS, '12')[0].value).toBe('12');
  expect(filterOpts(REPS_OPTIONS, '').length).toBe(100);
  expect(customKg('72,5')).toBe('72.5');
  expect(customKg('72,55')).toBeNull();
  expect(customKg('501')).toBeNull();
  expect(customReps('150')).toBe('150');
  expect(customReps('0')).toBeNull();
  expect(customReps('2,5')).toBeNull();
  expect(customName('  Bench  ')).toBe('Bench');
  expect(customName('x'.repeat(41))).toBeNull();
});

test('artikel: tutorial lengkap + artikel kesehatan', () => {
  const { ARTICLES } = require('../articles');
  const health = ARTICLES.filter((a: { kind: string }) => a.kind === 'kesehatan');
  expect(health.length).toBeGreaterThanOrEqual(10);
  expect(ARTICLES.length).toBeGreaterThanOrEqual(35);
  for (const a of health) {
    expect(a.exercise).toBe('');
    expect(a.avoid?.length).toBeGreaterThan(0);
  }
  for (const a of ARTICLES.filter((x: { kind: string }) => x.kind !== 'kesehatan')) {
    expect(a.exercise).not.toBe('');
    expect(a.equipment?.length).toBeGreaterThan(0);
    expect(a.schedule).toBeTruthy();
    expect(a.progression?.length).toBeGreaterThan(0);
  }
  const { recommend } = require('../recommend');
  expect(recommend({ bmi: null, goal: null, recent: [], sessionsThisWeek: 0 }, 100).every((a: { kind: string }) => a.kind !== 'kesehatan')).toBe(true);
});

test('deteksi berhenti', () => {
  const pt = (lat: number, t = 0, acc: number | null = 5) => ({ lat, lng: 0, t, acc });
  const a = stepMotion(null, pt(0));
  expect(a.moved).toBe(true);
  const jitter = stepMotion(a.anchor, pt(0.00003)); // ±3 m goyangan GPS saat berdiri
  expect(jitter.moved).toBe(false);
  expect(jitter.anchor).toBe(a.anchor); // jangkar tidak ikut bergeser
  expect(stepMotion(jitter.anchor, pt(0.0002)).moved).toBe(true); // ±22 m
  expect(stepMotion(a.anchor, pt(0.01, 0, 80)).moved).toBe(false); // akurasi buruk diabaikan
  expect(isStopped(1000, 20999)).toBe(false);
  expect(isStopped(1000, 21000)).toBe(true);
  expect(isStopped(0, 99999)).toBe(false); // belum ada gerakan terdaftar
});

test('waktu makan mengikuti jam', () => {
  const { mealFromHour } = require('../food-scan');
  const { fixMeals } = require('../chat-actions');
  expect([2, 4, 5, 9, 10, 14, 15, 16, 17, 20, 21, 23].map(mealFromHour)).toEqual(['snack', 'snack', 'breakfast', 'breakfast', 'lunch', 'lunch', 'snack', 'snack', 'dinner', 'dinner', 'snack', 'snack']);
  const food = { type: 'food', name: 'Nasi', category: 'food', meal: 'dinner', calories: 300, protein: 5, carbs: 50, fat: 5, servings: 1 };
  expect(fixMeals([food], 'makan nasi ayam', 'snack')[0].meal).toBe('snack');
  expect(fixMeals([food], 'catat makan malam nasi', 'snack')[0].meal).toBe('dinner');
  expect(fixMeals([{ type: 'water', ml: 250 }], 'minum', 'snack')[0]).toEqual({ type: 'water', ml: 250 });
});

test('pose Nyala di layar auth', () => {
  expect(poseFor({ ...IDLE, focus: 'text', textLen: 0 }).lookX).toBe(-1);
  expect(poseFor({ ...IDLE, focus: 'text', textLen: 40 }).lookX).toBe(1);
  expect(poseFor({ ...IDLE, focus: 'password' }).cover).toBe(1);
  expect(poseFor({ ...IDLE, focus: 'password', reveal: true }).cover).toBe(0.5);
  expect(poseFor({ ...IDLE, focus: 'password', strength: 1 }).mood).toBe('worry');
  expect(poseFor({ ...IDLE, focus: 'password', strength: 4 }).mood).toBe('happy');
  expect(poseFor({ ...IDLE, busy: true }).mood).toBe('think');
  expect(poseFor({ ...IDLE, busy: true, error: true }).mood).toBe('dizzy');
  expect(poseFor({ ...IDLE, error: true, celebrate: true }).mood).toBe('cheer');
  expect(poseFor({ ...IDLE, otpFilled: 3, otpLen: 6 }).effort).toBe(0.5);
});
