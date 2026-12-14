import { localIso } from '@/lib/date';
import { writeOrQueue } from '@/lib/outbox';
import { ok, supabase, userId } from '@/lib/supabase';

export type WeightEntry = { id: number; date: string; weight_kg: number; created_at: string; updated_at: string };

const COLS = 'id, date, weight_kg, created_at, updated_at';

export const getLatestWeight = async (): Promise<{ date: string; weight_kg: number } | null> =>
  ok(await supabase.from('weight_entry').select('date, weight_kg').order('date', { ascending: false }).limit(1).maybeSingle());

/** Riwayat terbaru dulu (date = YYYY-MM-DD, unik per hari per pengguna). */
export async function listWeights(limit = 400): Promise<WeightEntry[]> {
  return ok(await supabase.from('weight_entry').select(COLS).order('date', { ascending: false }).limit(limit)) as WeightEntry[];
}

export const getWeight = async (id: number): Promise<WeightEntry | null> => ok(await supabase.from('weight_entry').select(COLS).eq('id', id).maybeSingle()) as WeightEntry | null;

export const getWeightByDate = async (date: string): Promise<WeightEntry | null> => ok(await supabase.from('weight_entry').select(COLS).eq('date', date).maybeSingle()) as WeightEntry | null;

/** Entri terakhir sebelum `date`, untuk menghitung perubahan. */
export const getPreviousWeight = async (date: string): Promise<WeightEntry | null> =>
  ok(await supabase.from('weight_entry').select(COLS).lt('date', date).order('date', { ascending: false }).limit(1).maybeSingle()) as WeightEntry | null;

/** Simpan berat untuk satu tanggal; bila sudah ada, nilainya diganti (UNIQUE(user_id, date) di database). */
export async function saveWeight(date: string, kg: number): Promise<void> {
  const now = localIso();
  await writeOrQueue('weight_entry', [{ user_id: await userId(), date, weight_kg: kg, created_at: now, updated_at: now }], 'user_id,date');
}

export async function updateWeight(id: number, kg: number): Promise<void> {
  ok(await supabase.from('weight_entry').update({ weight_kg: kg, updated_at: localIso() }).eq('id', id));
}

export async function deleteWeight(id: number): Promise<void> {
  ok(await supabase.from('weight_entry').delete().eq('id', id));
}
