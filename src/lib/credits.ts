import { ok, supabase, withTimeout } from '@/lib/supabase';
import { MONTHS } from '@/lib/date';

export type Credits = { limit: number; used: number; remaining: number; resets_at: string; /** Akun tanpa batas (diatur di tabel `ai_unlimited`). */ unlimited?: boolean };

/** Kredit AI bulan ini (dihitung di server; batas & reset diatur di fungsi SQL `ai_credits`). */
export async function getCredits(): Promise<Credits> {
  const res = await withTimeout(Promise.resolve(supabase.rpc('ai_credits')), 10000);
  return ok(res) as Credits;
}

/** "1 Januari" dari tanggal reset (zona perangkat). */
export function formatReset(iso: string): string {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
