import type { SQLiteDatabase } from 'expo-sqlite';

import type { FoodRow } from '@/lib/calc';

/** Entri makanan pada satu hari lokal (YYYY-MM-DD). date disimpan ISO lokal, jadi cukup prefix. */
export const listFoodForDay = (db: SQLiteDatabase, day: string) =>
  db.getAllAsync<FoodRow>('SELECT calories, protein_g, carbs_g, fat_g, servings FROM food_entry WHERE substr(date,1,10) = ?', [day]);
