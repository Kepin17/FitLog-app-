import { addDays, dateKey } from '@/lib/date';
import { weeklyStats } from '@/lib/calc';
import { getTarget } from '@/db/target';
import { listFoodBetween } from '@/db/food';
import { listWorkoutsBetween } from '@/db/workout';
import { listWeights } from '@/db/weight';
import { invokeFn, stage } from '@/lib/supabase';

export type Insight = { headline: string; insights: string[]; tip: string };

export class AiError extends Error {
  constructor(
    public kind: 'not_configured' | 'no_data' | 'no_credits' | 'failed',
    public detail?: string,
  ) {
    super(kind);
  }
}

/** Kumpulkan ringkasan 7 hari terakhir lalu minta analisis ke Edge Function (kunci DeepSeek hanya ada di server). */
export async function fetchInsight(): Promise<Insight> {
  const today = dateKey();
  const dates = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const to = addDays(today, 1);
  let loaded;
  try {
    loaded = await stage('memuat data', Promise.all([getTarget(), listFoodBetween(dates[0], to), listWorkoutsBetween(dates[0], to), listWeights(60)]), 15000);
  } catch (e) {
    throw new AiError('failed', (e as Error).message);
  }
  const [target, food, workouts, weights] = loaded;
  if (!target) throw new AiError('failed');
  const stats = weeklyStats({ dates, food, workouts, weights, target });
  if (!stats.days.some((d) => d.logged) && !stats.workout.sessions) throw new AiError('no_data');

  let res;
  try {
    res = await invokeFn('ai-insights', { stats }, 45000);
  } catch (e) {
    throw new AiError('failed', (e as Error).message);
  }
  if (res.status !== 200) throw new AiError(res.status === 503 ? 'not_configured' : res.status === 429 ? 'no_credits' : 'failed', `kode ${res.status}`);
  const data = res.data;
  return data as Insight;
}
