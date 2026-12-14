import { CHALLENGES, type ChallengeKind } from '@/lib/achievements';
import { weekRange } from '@/lib/date';
import { ok, supabase } from '@/lib/supabase';

export type Challenge = (typeof CHALLENGES)[number] & { value: number; claimed: boolean };

/** Progres tantangan minggu ini (Senin–Minggu) dari server + status klaim; "Tuntaskan semua" = jumlah tantangan lain yang sudah diklaim. */
export async function getChallenges(): Promise<Challenge[]> {
  const week = weekRange().from;
  const [prog, claimed] = await Promise.all([
    supabase.rpc('challenge_progress', { p_week: week }).then(ok) as Promise<Record<string, number>>,
    supabase.rpc('my_claims', { p_week: week }).then(ok) as Promise<string[]>,
  ]);
  const done = claimed.filter((k) => k !== 'all').length;
  return CHALLENGES.map((c) => ({ ...c, value: Math.min(c.kind === 'all' ? done : Number(prog[c.kind] ?? 0), c.goal), claimed: claimed.includes(c.kind) }));
}

/** Klaim hadiah FL Credit; true bila baru diberikan. */
export async function claimChallenge(kind: ChallengeKind): Promise<boolean> {
  const res = (await supabase.rpc('claim_challenge', { p_kind: kind, p_week: weekRange().from }).then(ok)) as { granted: boolean };
  return res.granted;
}
