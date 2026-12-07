import type { SQLiteDatabase } from 'expo-sqlite';

/** Sesi latihan dengan tanggal di [from, to) (YYYY-MM-DD). */
export const listWorkoutsBetween = (db: SQLiteDatabase, from: string, to: string) =>
  db.getAllAsync<{ date: string; duration_seconds: number }>(
    'SELECT date, duration_seconds FROM workout_session WHERE substr(date,1,10) >= ? AND substr(date,1,10) < ?',
    [from, to],
  );
