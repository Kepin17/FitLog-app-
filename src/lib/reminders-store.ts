import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_PREFS, REMINDER_ORDER, type ReminderPrefs } from '@/lib/reminders';

const KEY = 'fitlog.reminders';

export async function loadPrefs(): Promise<ReminderPrefs> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return DEFAULT_PREFS;
    const saved = JSON.parse(raw) as Partial<ReminderPrefs>;
    return Object.fromEntries(REMINDER_ORDER.map((id) => [id, { ...DEFAULT_PREFS[id], ...saved[id] }])) as ReminderPrefs;
  } catch {
    return DEFAULT_PREFS;
  }
}

export const savePrefs = (p: ReminderPrefs) => AsyncStorage.setItem(KEY, JSON.stringify(p));
