import { localIso } from '@/lib/date';
import type { LibraryValues, QuickItem } from '@/lib/food-library';
import { ok, supabase } from '@/lib/supabase';
import type { Category } from '@/db/food';

export type LibraryFood = QuickItem & { id: number; created_at: string; updated_at: string };

const COLS = 'id, name, category, calories, protein_g, carbs_g, fat_g, created_at, updated_at';
type Row = { id: number; name: string; category: Category; calories: number; protein_g: number; carbs_g: number; fat_g: number; created_at: string; updated_at: string };
const map = (r: Row): LibraryFood => ({ id: r.id, name: r.name, category: r.category, calories: Number(r.calories), protein: Number(r.protein_g), carbs: Number(r.carbs_g), fat: Number(r.fat_g), created_at: r.created_at, updated_at: r.updated_at });

export async function listLibrary(): Promise<LibraryFood[]> {
  return (ok(await supabase.from('food_library').select(COLS).order('name')) as Row[]).map(map);
}

export async function getLibraryFood(id: number): Promise<LibraryFood | null> {
  const r = ok(await supabase.from('food_library').select(COLS).eq('id', id).maybeSingle()) as Row | null;
  return r ? map(r) : null;
}

const fields = (v: LibraryValues, category: Category) => ({ name: v.name, category, calories: v.calories, protein_g: v.protein, carbs_g: v.carbs, fat_g: v.fat });

/** Lempar 'duplicate' bila nama+jenis sudah ada di pustaka. */
export async function createLibraryFood(v: LibraryValues, category: Category): Promise<void> {
  const now = localIso();
  const { error } = await supabase.from('food_library').insert({ ...fields(v, category), created_at: now, updated_at: now });
  if (error) throw new Error(error.code === '23505' ? 'duplicate' : error.message);
}

export async function updateLibraryFood(id: number, v: LibraryValues, category: Category): Promise<void> {
  const { error } = await supabase.from('food_library').update({ ...fields(v, category), updated_at: localIso() }).eq('id', id);
  if (error) throw new Error(error.code === '23505' ? 'duplicate' : error.message);
}

export async function deleteLibraryFood(id: number): Promise<void> {
  ok(await supabase.from('food_library').delete().eq('id', id));
}
