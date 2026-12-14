import { localIso } from '@/lib/date';
import { writeOrQueue } from '@/lib/outbox';
import { ok, supabase, userId } from '@/lib/supabase';

export const DEFAULT_WATER_ML = 2000;

/** Total ml pada satu hari lokal (YYYY-MM-DD). */
export async function getWaterTotal(day: string): Promise<number> {
  const rows = ok(await supabase.from('water_entry').select('amount_ml').gte('date', `${day}T00:00:00`).lte('date', `${day}T23:59:59`)) as { amount_ml: number }[];
  return rows.reduce((s, r) => s + r.amount_ml, 0);
}

export async function addWater(ml: number): Promise<void> {
  const now = localIso();
  await writeOrQueue('water_entry', [{ user_id: await userId(), date: now, amount_ml: ml, created_at: now, updated_at: now }]);
}

/** Batalkan catatan air terakhir hari ini; mengembalikan ml yang dihapus (0 bila kosong). */
export async function undoLastWater(day: string): Promise<number> {
  const last = ok(await supabase.from('water_entry').select('id, amount_ml').gte('date', `${day}T00:00:00`).lte('date', `${day}T23:59:59`).order('date', { ascending: false }).order('id', { ascending: false }).limit(1).maybeSingle()) as { id: number; amount_ml: number } | null;
  if (!last) return 0;
  ok(await supabase.from('water_entry').delete().eq('id', last.id));
  return last.amount_ml;
}

/** Total ml per hari untuk tanggal di [from, to) (YYYY-MM-DD). */
export async function listWaterBetween(from: string, to: string): Promise<{ day: string; ml: number }[]> {
  const rows = ok(await supabase.from('water_entry').select('date, amount_ml').gte('date', `${from}T00:00:00`).lt('date', `${to}T00:00:00`)) as { date: string; amount_ml: number }[];
  const m = new Map<string, number>();
  for (const r of rows) m.set(r.date.slice(0, 10), (m.get(r.date.slice(0, 10)) ?? 0) + r.amount_ml);
  return [...m].map(([day, ml]) => ({ day, ml }));
}
