import type { FoodRow } from '@/lib/calc';
import type { Component } from '@/lib/food-scan';
import { addDays, localIso } from '@/lib/date';
import { writeOrQueue } from '@/lib/outbox';
import { ok, supabase, userId } from '@/lib/supabase';
import type { FoodValues } from '@/lib/validate';

export const MEALS = [
  { value: 'breakfast', label: 'Sarapan' },
  { value: 'lunch', label: 'Makan siang' },
  { value: 'dinner', label: 'Makan malam' },
  { value: 'snack', label: 'Camilan' },
] as const;
export const CATEGORIES = [
  { value: 'food', label: 'Makanan', icon: 'silverware-fork-knife' },
  { value: 'drink', label: 'Minuman', icon: 'cup-water' },
] as const;
export type Category = (typeof CATEGORIES)[number]['value'];

export type MealType = (typeof MEALS)[number]['value'];
export const mealLabel = (m: string) => MEALS.find((x) => x.value === m)?.label ?? m;

/** Nilai kalori/makro per porsi; total = nilai × servings (lihat lib/calc). */
export type FoodEntry = FoodRow & {
  id: number;
  date: string; // YYYY-MM-DDTHH:mm:ss lokal
  meal_type: MealType;
  category: Category;
  name: string;
  /** Rincian bagian hidangan (induk = entri ini; anak = komponen). Nilai kalori/makro entri = jumlah semua komponen. */
  components: Component[] | null;
  created_at: string;
  updated_at: string;
};

const COLS = 'id, date, meal_type, category, name, calories, protein_g, carbs_g, fat_g, servings, components, created_at, updated_at';

/** Entri makanan pada satu hari lokal (YYYY-MM-DD), urut jam. */
export async function listFoodForDay(day: string): Promise<FoodEntry[]> {
  return ok(
    await supabase
      .from('food_entry')
      .select(COLS)
      .gte('date', `${day}T00:00:00`)
      .lt('date', `${addDays(day, 1)}T00:00:00`)
      .order('date')
      .order('id'),
  ) as FoodEntry[];
}

export const getFood = async (id: number): Promise<FoodEntry | null> => ok(await supabase.from('food_entry').select(COLS).eq('id', id).maybeSingle()) as FoodEntry | null;

const fields = (day: string, meal: MealType, v: FoodValues, category: Category) => ({
  category,
  date: `${day}T${v.time}:00`,
  meal_type: meal,
  name: v.name,
  calories: v.calories,
  protein_g: v.protein,
  carbs_g: v.carbs,
  fat_g: v.fat,
  servings: v.servings,
});

/** `day` = YYYY-MM-DD tempat entri disimpan; jam diambil dari v.time. */
export async function createFood(day: string, meal: MealType, v: FoodValues, category: Category = 'food'): Promise<void> {
  const now = localIso();
  const uid = await userId();
  const r = { ...fields(day, meal, v, category), user_id: uid, created_at: now, updated_at: now };
  await writeOrQueue('food_entry', [r]);
}

export async function updateFood(id: number, day: string, meal: MealType, v: FoodValues, category: Category = 'food'): Promise<void> {
  ok(await supabase.from('food_entry').update({ ...fields(day, meal, v, category), updated_at: localIso() }).eq('id', id));
}

export async function deleteFood(id: number): Promise<void> {
  ok(await supabase.from('food_entry').delete().eq('id', id));
}

/** Entri makanan dengan tanggal di [from, to) (YYYY-MM-DD). */
export async function listFoodBetween(from: string, to: string): Promise<FoodEntry[]> {
  return ok(await supabase.from('food_entry').select(COLS).gte('date', `${from}T00:00:00`).lt('date', `${to}T00:00:00`).order('date')) as FoodEntry[];
}

/** Cari nama di seluruh riwayat (terbaru dulu, maks 200). `term` dari searchTerm(). */
export async function searchFood(term: string, category?: Category): Promise<FoodEntry[]> {
  let q = supabase.from('food_entry').select(COLS).ilike('name', `%${term}%`);
  if (category) q = q.eq('category', category);
  return ok(await q.order('date', { ascending: false }).limit(200)) as FoodEntry[];
}

/** Simpan beberapa item sekaligus (satu insert = atomik; hari, waktu makan, dan jam dibagi). */
export async function createFoods(day: string, meal: MealType, list: { v: FoodValues; category: Category; components?: Component[] }[]): Promise<void> {
  const now = localIso();
  const uid = await userId();
  await writeOrQueue('food_entry', list.map(({ v, category, components }) => ({ ...fields(day, meal, v, category), ...(components && components.length > 1 ? { components } : {}), user_id: uid, created_at: now, updated_at: now })));
}
