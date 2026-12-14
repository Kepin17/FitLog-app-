import { ok, supabase, withTimeout } from '@/lib/supabase';

export const WELCOME_CREDITS = 30;

/** Jumlah FL Credit hadiah selamat datang yang belum dibuka (0 bila tidak ada). Diberikan server saat target pertama disimpan. */
export async function pendingWelcome(): Promise<number> {
  return ok(await withTimeout(Promise.resolve(supabase.rpc('pending_welcome_bonus')), 10000)) as number;
}

/** Tandai hadiah sudah dibuka (sekali). Mengembalikan jumlahnya. */
export async function openWelcome(): Promise<number> {
  return ok(await withTimeout(Promise.resolve(supabase.rpc('open_welcome_bonus')), 10000)) as number;
}
