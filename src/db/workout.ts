import type { Route } from '@/lib/geo';
import { localIso } from '@/lib/date';
import { writeOrQueue } from '@/lib/outbox';
import { ok, supabase, userId } from '@/lib/supabase';

export type WorkoutEntry = {
  id: number;
  date: string; // YYYY-MM-DDTHH:mm:ss lokal
  exercise_type: string;
  started_at: string | null; // terisi bila dicatat lewat stopwatch
  duration_seconds: number; // durasi bersih tanpa jeda
  notes: string | null;
  distance_m: number | null; // terisi bila dicatat dengan GPS
  route: Route | null;
  created_at: string;
  updated_at: string;
};

const COLS = 'id, date, exercise_type, started_at, duration_seconds, notes, distance_m, route, created_at, updated_at';

/** Sesi latihan dengan tanggal di [from, to) (YYYY-MM-DD). */
export async function listWorkoutsBetween(from: string, to: string): Promise<WorkoutEntry[]> {
  return ok(await supabase.from('workout_session').select(COLS).gte('date', `${from}T00:00:00`).lt('date', `${to}T00:00:00`).order('date')) as WorkoutEntry[];
}

/** Riwayat terbaru dulu. */
export async function listRecentWorkouts(limit = 50): Promise<WorkoutEntry[]> {
  return ok(await supabase.from('workout_session').select(COLS).order('date', { ascending: false }).order('id', { ascending: false }).limit(limit)) as WorkoutEntry[];
}

export const getWorkout = async (id: number): Promise<WorkoutEntry | null> => ok(await supabase.from('workout_session').select(COLS).eq('id', id).maybeSingle()) as WorkoutEntry | null;

type Fields = { date: string; name: string; seconds: number; notes: string | null; startedAt?: string | null; distanceM?: number | null; route?: Route | null };

export async function createWorkout(f: Fields): Promise<void> {
  const now = localIso();
  const uid = await userId();
  const r = { user_id: uid, date: f.date, exercise_type: f.name, started_at: f.startedAt ?? null, duration_seconds: f.seconds, notes: f.notes, distance_m: f.distanceM ?? null, route: f.route ?? null, created_at: now, updated_at: now };
  await writeOrQueue('workout_session', [r]);
}

export async function updateWorkout(id: number, f: Fields): Promise<void> {
  ok(await supabase.from('workout_session').update({ date: f.date, exercise_type: f.name, duration_seconds: f.seconds, notes: f.notes, updated_at: localIso() }).eq('id', id));
}

export async function deleteWorkout(id: number): Promise<void> {
  ok(await supabase.from('workout_session').delete().eq('id', id));
}
