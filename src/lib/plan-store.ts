import AsyncStorage from '@react-native-async-storage/async-storage';

import type { PlanDay } from '@/lib/ai-food';

const KEY = 'fitlog.plan';

/** Rencana AI disimpan per minggu (dibuat memakai kredit, jadi tidak hilang saat aplikasi ditutup). */
export async function loadPlan(week: string): Promise<PlanDay[] | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const v = raw ? (JSON.parse(raw) as { week: string; days: PlanDay[] }) : null;
    return v && v.week === week && Array.isArray(v.days) && v.days.length === 7 ? v.days : null;
  } catch {
    return null;
  }
}

export const savePlan = (week: string, days: PlanDay[]) => AsyncStorage.setItem(KEY, JSON.stringify({ week, days })).catch(() => {});
