import { ok, supabase, withTimeout } from '@/lib/supabase';
import { dateKey, localIso } from '@/lib/date';
import type { TargetValues } from '@/lib/validate';

export type DailyTarget = {
  calorie_target: number;
  protein_target_g: number | null;
  carbs_target_g: number | null;
  fat_target_g: number | null;
  start_weight_kg: number;
  height_cm: number | null;
  goal_weight_kg: number | null;
  water_target_ml: number | null;
};

const COLS = 'calorie_target, protein_target_g, carbs_target_g, fat_target_g, start_weight_kg, height_cm, goal_weight_kg, water_target_ml';

/** Satu baris per pengguna (PK = user_id). */
export const getTarget = async (): Promise<DailyTarget | null> => ok(await supabase.from('daily_target').select(COLS).maybeSingle());

/**
 * Simpan target. `first` = onboarding: sekaligus mencatat berat awal sebagai entri berat hari ini.
 * user_id diisi default `auth.uid()` di database, jadi tidak perlu membaca sesi di klien.
 * Dibatasi 15 detik agar tombol simpan tidak berputar selamanya bila jaringan tersendat.
 * ponytail: dua request paralel, bukan satu transaksi; pindahkan ke fungsi SQL (rpc) bila butuh atomik.
 */
export async function saveTarget(v: TargetValues, first = false): Promise<void> {
  const now = localIso();
  const row: Record<string, string | number | null> = {
    calorie_target: v.calorie,
    protein_target_g: v.protein,
    carbs_target_g: v.carbs,
    fat_target_g: v.fat,
    start_weight_kg: v.weight,
    height_cm: v.height,
    goal_weight_kg: v.goal,
    water_target_ml: v.water,
    updated_at: now,
  };
  if (first) row.created_at = now;
  const writes = [supabase.from('daily_target').upsert(row, { onConflict: 'user_id' }).then(ok)];
  if (first) {
    writes.push(
      supabase
        .from('weight_entry')
        .upsert({ date: dateKey(), weight_kg: v.weight, created_at: now, updated_at: now }, { onConflict: 'user_id,date', ignoreDuplicates: true })
        .then(ok),
    );
  }
  await withTimeout(Promise.all(writes), 15000);
}
