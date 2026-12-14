import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { listFoodBetween } from '@/db/food';
import { listWeights } from '@/db/weight';
import { listWorkoutsBetween } from '@/db/workout';
import { toCsv } from '@/lib/export-csv';

export type ExportKind = 'food' | 'workout' | 'weight';

/** Ambil data, tulis CSV ke cache, lalu buka share sheet. Mengembalikan false bila kosong. */
export async function exportCsv(kind: ExportKind): Promise<boolean> {
  const from = '2000-01-01';
  const to = '2100-01-01';
  let csv: string;
  if (kind === 'food') {
    const r = await listFoodBetween(from, to);
    if (!r.length) return false;
    csv = toCsv(['Tanggal', 'Waktu makan', 'Jenis', 'Nama', 'Porsi', 'Kalori/porsi', 'Protein (g)', 'Karbo (g)', 'Lemak (g)', 'Komponen'], r.map((e) => [e.date.replace('T', ' '), e.meal_type, e.category, e.name, e.servings, e.calories, e.protein_g, e.carbs_g, e.fat_g, e.components?.map((c) => `${c.name} (${c.calories} kkal)`).join('; ')]));
  } else if (kind === 'workout') {
    const r = await listWorkoutsBetween(from, to);
    if (!r.length) return false;
    csv = toCsv(['Tanggal', 'Jenis latihan', 'Durasi (menit)', 'Jarak (m)', 'Catatan'], r.map((e) => [e.date.replace('T', ' '), e.exercise_type, Math.round(e.duration_seconds / 6) / 10, e.distance_m, e.notes]));
  } else {
    const r = await listWeights(5000);
    if (!r.length) return false;
    csv = toCsv(['Tanggal', 'Berat (kg)'], r.map((e) => [e.date, e.weight_kg]));
  }
  const file = new File(Paths.cache, `fitlog-${kind}.csv`);
  if (file.exists) file.delete();
  file.create();
  file.write(csv);
  if (!(await Sharing.isAvailableAsync())) throw new Error('unavailable');
  await Sharing.shareAsync(file.uri, { mimeType: 'text/csv', dialogTitle: 'Ekspor data FitLog', UTI: 'public.comma-separated-values-text' });
  return true;
}
