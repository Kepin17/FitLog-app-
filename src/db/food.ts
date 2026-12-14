import type { SQLiteDatabase } from 'expo-sqlite';

import type { FoodRow } from '@/lib/calc';
import { localIso } from '@/lib/date';
import type { FoodValues } from '@/lib/validate';

export const MEALS = [
  { value: 'breakfast', label: 'Sarapan' },
  { value: 'lunch', label: 'Makan siang' },
  { value: 'dinner', label: 'Makan malam' },
  { value: 'snack', label: 'Camilan' },
] as const;
export type MealType = (typeof MEALS)[number]['value'];
export const mealLabel = (m: string) => MEALS.find((x) => x.value === m)?.label ?? m;

/** Nilai kalori/makro per porsi; total = nilai × servings (lihat lib/calc). */
export type FoodEntry = FoodRow & {
  id: number;
  date: string; // YYYY-MM-DDTHH:mm:ss lokal
  meal_type: MealType;
  name: string;
  created_at: string;
  updated_at: string;
};

const COLS = 'id, date, meal_type, name, calories, protein_g, carbs_g, fat_g, servings, created_at, updated_at';

/** Entri makanan pada satu hari lokal (YYYY-MM-DD), urut jam. */
export const listFoodForDay = (db: SQLiteDatabase, day: string) =>
  db.getAllAsync<FoodEntry>(`SELECT ${COLS} FROM food_entry WHERE substr(date,1,10) = ? ORDER BY date, id`, [day]);

export const getFood = (db: SQLiteDatabase, id: number) => db.getFirstAsync<FoodEntry>(`SELECT ${COLS} FROM food_entry WHERE id = ?`, [id]);

/** `day` = YYYY-MM-DD tempat entri disimpan; jam diambil dari v.time. */
export async function createFood(db: SQLiteDatabase, day: string, meal: MealType, v: FoodValues): Promise<number> {
  const now = localIso();
  const r = await db.runAsync(
    'INSERT INTO food_entry (date, meal_type, name, calories, protein_g, carbs_g, fat_g, servings, created_at, updated_at) VALUES (?,?,?,?,?,?,?,?,?,?)',
    [`${day}T${v.time}:00`, meal, v.name, v.calories, v.protein, v.carbs, v.fat, v.servings, now, now],
  );
  return r.lastInsertRowId;
}

export async function updateFood(db: SQLiteDatabase, id: number, day: string, meal: MealType, v: FoodValues): Promise<void> {
  await db.runAsync(
    'UPDATE food_entry SET date=?, meal_type=?, name=?, calories=?, protein_g=?, carbs_g=?, fat_g=?, servings=?, updated_at=? WHERE id = ?',
    [`${day}T${v.time}:00`, meal, v.name, v.calories, v.protein, v.carbs, v.fat, v.servings, localIso(), id],
  );
}

export async function deleteFood(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM food_entry WHERE id = ?', [id]);
}
