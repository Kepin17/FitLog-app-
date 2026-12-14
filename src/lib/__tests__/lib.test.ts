import { expect, test } from '@jest/globals';
import { foodTotals, percentOf, remainingCalories, sumSeconds } from '../calc';
import { dateKey, startOfWeek, weekRange } from '../date';
import { formatDuration, formatFixed, formatNumber } from '../format';
import { parseDecimal, parseTime, validateFood, validateTarget } from '../validate';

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
  const ok = validateTarget({ calorie: '2000', weight: '72,55', protein: '', carbs: '250', fat: '60' });
  expect(ok.values).toEqual({ calorie: 2000, weight: 72.6, protein: null, carbs: 250, fat: 60 });

  const bad = validateTarget({ calorie: '', weight: '10', protein: '-1', carbs: 'x', fat: '' });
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
