import type { SQLiteDatabase } from 'expo-sqlite';

import { dateKey, localIso } from '@/lib/date';
import type { TargetValues } from '@/lib/validate';

export type DailyTarget = {
  calorie_target: number;
  protein_target_g: number | null;
  carbs_target_g: number | null;
  fat_target_g: number | null;
  start_weight_kg: number;
};

export const getTarget = (db: SQLiteDatabase) =>
  db.getFirstAsync<DailyTarget>(
    'SELECT calorie_target, protein_target_g, carbs_target_g, fat_target_g, start_weight_kg FROM daily_target WHERE id = 1',
  );

/**
 * Simpan target (satu baris, id = 1). Saat pertama dibuat (onboarding) sekaligus
 * mencatat berat awal sebagai weight_entry hari ini; saat edit entri berat tidak disentuh.
 */
export async function saveTarget(db: SQLiteDatabase, v: TargetValues): Promise<void> {
  const now = localIso();
  await db.withTransactionAsync(async () => {
    const existing = await db.getFirstAsync<{ id: number }>('SELECT id FROM daily_target WHERE id = 1');
    if (existing) {
      await db.runAsync(
        'UPDATE daily_target SET calorie_target=?, protein_target_g=?, carbs_target_g=?, fat_target_g=?, start_weight_kg=?, updated_at=? WHERE id = 1',
        [v.calorie, v.protein, v.carbs, v.fat, v.weight, now],
      );
    } else {
      await db.runAsync(
        'INSERT INTO daily_target (id, calorie_target, protein_target_g, carbs_target_g, fat_target_g, start_weight_kg, created_at, updated_at) VALUES (1,?,?,?,?,?,?,?)',
        [v.calorie, v.protein, v.carbs, v.fat, v.weight, now, now],
      );
      await db.runAsync(
        'INSERT INTO weight_entry (date, weight_kg, created_at, updated_at) VALUES (?,?,?,?) ON CONFLICT(date) DO NOTHING',
        [dateKey(), v.weight, now, now],
      );
    }
  });
}
