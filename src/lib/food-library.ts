import { validateFood, type FoodErrors } from '@/lib/validate';

export type LibraryValues = { name: string; calories: number; protein: number; carbs: number; fat: number };
export type LibraryInput = { name: string; calories: string; protein: string; carbs: string; fat: string };

/** Validasi form pustaka: aturan sama dengan form makanan (nilai per porsi); tanpa jam/porsi/waktu makan. */
export function validateLibraryFood(i: LibraryInput): { errors: FoodErrors; values?: LibraryValues } {
  const r = validateFood({ ...i, meal: 'lunch', time: '12.00', servings: '1' });
  if (!r.values) return { errors: r.errors };
  const { name, calories, protein, carbs, fat } = r.values;
  return { errors: r.errors, values: { name, calories, protein, carbs, fat } };
}

export type QuickItem = { name: string; category: 'food' | 'drink'; calories: number; protein: number; carbs: number; fat: number };

/** Makanan yang pernah dicatat, tanpa duplikat (nama+jenis tanpa beda huruf besar), terbaru dulu. Nilai per porsi. */
export function recentFoods(entries: { date: string; name: string; category: 'food' | 'drink'; calories: number; protein_g: number; carbs_g: number; fat_g: number }[], limit = 30): QuickItem[] {
  const seen = new Set<string>();
  const out: QuickItem[] = [];
  for (const e of [...entries].sort((a, b) => b.date.localeCompare(a.date))) {
    const key = `${e.category}:${e.name.trim().toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ name: e.name, category: e.category, calories: e.calories, protein: e.protein_g, carbs: e.carbs_g, fat: e.fat_g });
    if (out.length >= limit) break;
  }
  return out;
}
