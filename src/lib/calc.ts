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
