import { tr } from '@/lib/i18n';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { loadPrefs } from '@/lib/reminders-store';
import { buildSchedule, type ReminderPrefs } from '@/lib/reminders';

const CHANNEL = 'reminders';

/** Tampilkan pengingat juga saat aplikasi sedang terbuka. Dipanggil sekali di root layout. */
export function initNotifications() {
  Notifications.setNotificationHandler({ handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }) });
}

/** Minta izin notifikasi bila belum ada. Mengembalikan true bila diizinkan. */
export async function ensurePermission(): Promise<boolean> {
  const cur = await Notifications.getPermissionsAsync();
  if (cur.granted) return true;
  if (!cur.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Ganti seluruh jadwal pengingat sesuai preferensi (batalkan yang lama dulu). */
export async function applySchedule(prefs: ReminderPrefs): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
  const slots = buildSchedule(prefs);
  if (!slots.length) return;
  if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, { name: tr('Pengingat harian'), importance: 5 as Notifications.AndroidImportance /* DEFAULT */ });
  for (const s of slots) {
    await Notifications.scheduleNotificationAsync({
      content: { title: tr(s.title), body: tr(s.body) },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: s.hour, minute: s.minute, channelId: CHANNEL },
    });
  }
}

/** Batalkan semua pengingat (saat keluar akun). */
export const cancelReminders = () => Notifications.cancelAllScheduledNotificationsAsync();

/** Jadwalkan ulang dari preferensi tersimpan (saat masuk akun / aplikasi dibuka), hanya bila izin masih ada. */
export async function restoreReminders(): Promise<void> {
  const prefs = await loadPrefs();
  if (!buildSchedule(prefs).length) return;
  if ((await Notifications.getPermissionsAsync()).granted) await applySchedule(prefs);
}
