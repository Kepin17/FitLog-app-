import type { SQLiteDatabase } from 'expo-sqlite';

export const getLatestWeight = (db: SQLiteDatabase) =>
  db.getFirstAsync<{ date: string; weight_kg: number }>('SELECT date, weight_kg FROM weight_entry ORDER BY date DESC LIMIT 1');
