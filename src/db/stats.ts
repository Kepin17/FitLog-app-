import { getTarget } from '@/db/target';
import { DEFAULT_WATER_ML } from '@/db/water';
import { buildBadges, calorieGoalDays, levelInfo, longestStreak, streakRun, xpOf, type Badge, type LevelInfo, type Stats } from '@/lib/achievements';
import { celebrate } from '@/lib/celebrate';
import { addDays, dateKey } from '@/lib/date';
import { ok, supabase, userId } from '@/lib/supabase';

const count = async (table: string) => {
  const res = await supabase.from(table).select('id', { count: 'exact', head: true });
  if (res.error) throw res.error;
  return res.count ?? 0;
};

/** Statistik streak & lencana dari 400 hari terakhir (agregasi di database lewat RPC; RLS tetap berlaku). */
export async function getStats(): Promise<{ stats: Stats; badges: Badge[]; xp: number; level: LevelInfo; freezeUsed: boolean; loggedToday: boolean; frozeRecently: boolean }> {
  const from = addDays(dateKey(), -400);
  const [target, food, water, workouts, weights] = await Promise.all([
    getTarget(),
    supabase.rpc('daily_food_totals', { p_from: from }).then(ok) as Promise<{ day: string; kcal: number }[]>,
    supabase.rpc('daily_water_totals', { p_from: from }).then(ok) as Promise<{ day: string; ml: number }[]>,
    count('workout_session'),
    count('weight_entry'),
  ]);
  const days = food.filter((d) => Number(d.kcal) > 0).map((d) => d.day);
  const run = streakRun(days, dateKey());
  const waterGoal = target?.water_target_ml ?? DEFAULT_WATER_ML;
  const stats: Stats = {
    streak: run.n,
    longest: longestStreak(days),
    calorieGoalDays: target ? calorieGoalDays(food.map((d) => ({ kcal: Number(d.kcal) })), target.calorie_target) : 0,
    workouts,
    waterGoalDays: water.filter((d) => Number(d.ml) >= waterGoal).length,
    weights,
    loggedDays: days.length,
  };
  const badges = buildBadges(stats);
  const xp = xpOf(stats, badges.filter((b) => b.unlocked).length);
  const level = levelInfo(xp);
  userId().then((uid) => celebrate(uid, badges, level)).catch(() => {}); // toast lencana/level baru
  const today = dateKey();
  return { stats, badges, xp, level, freezeUsed: run.frozen.some((d) => d.slice(0, 7) === today.slice(0, 7)), loggedToday: days.includes(today), frozeRecently: run.frozen.some((d) => d >= addDays(today, -2)) };
}
