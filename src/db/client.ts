import type { SQLiteDatabase } from 'expo-sqlite';

export const DB_NAME = 'fitlog.db';

/** Tiap item = satu versi skema. Tambah di akhir; jangan ubah yang sudah dirilis. */
const MIGRATIONS: string[] = [
  `
  CREATE TABLE daily_target (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    calorie_target INTEGER NOT NULL,
    protein_target_g REAL,
    carbs_target_g REAL,
    fat_target_g REAL,
    start_weight_kg REAL NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE food_entry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    meal_type TEXT NOT NULL CHECK (meal_type IN ('breakfast','lunch','dinner','snack')),
    name TEXT NOT NULL,
    calories REAL NOT NULL,
    protein_g REAL NOT NULL DEFAULT 0,
    carbs_g REAL NOT NULL DEFAULT 0,
    fat_g REAL NOT NULL DEFAULT 0,
    servings REAL NOT NULL DEFAULT 1,
    barcode TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX idx_food_entry_date ON food_entry(date);
  CREATE TABLE workout_session (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    exercise_type TEXT NOT NULL,
    started_at TEXT,
    duration_seconds INTEGER NOT NULL,
    notes TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX idx_workout_session_date ON workout_session(date);
  CREATE TABLE weight_entry (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL UNIQUE,
    weight_kg REAL NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  `,
];

/** Dipakai sebagai onInit SQLiteProvider. Versi skema disimpan di PRAGMA user_version. */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const current = row?.user_version ?? 0;
  for (let v = current; v < MIGRATIONS.length; v++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[v]);
      await db.execAsync(`PRAGMA user_version = ${v + 1}`);
    });
  }
}
