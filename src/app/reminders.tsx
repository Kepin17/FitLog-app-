import { useEffect, useState } from 'react';
import { Linking, Switch, View } from 'react-native';

import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { TimeField } from '@/components/time-field';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { applySchedule, ensurePermission } from '@/lib/notify';
import { REMINDER_INFO, REMINDER_ORDER, WATER_LAST_HOUR, WATER_STEP_HOURS, timeLabel, type ReminderId, type ReminderPrefs } from '@/lib/reminders';
import { loadPrefs, savePrefs } from '@/lib/reminders-store';
import { parseTime } from '@/lib/validate';

/** Pengingat harian lokal (tanpa server): sarapan, makan siang, makan malam, minum air, timbang berat. */
export default function Reminders() {
  const theme = useTheme();
  const [prefs, setPrefs] = useState<ReminderPrefs | null>(null);
  const [denied, setDenied] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    loadPrefs().then(setPrefs);
  }, []);

  async function update(next: ReminderPrefs) {
    setPrefs(next);
    setFailed(false);
    try {
      await savePrefs(next);
      await applySchedule(next);
    } catch {
      setFailed(true);
    }
  }

  async function toggle(id: ReminderId, on: boolean) {
    if (!prefs) return;
    if (on && !(await ensurePermission())) return setDenied(true);
    setDenied(false);
    await update({ ...prefs, [id]: { ...prefs[id], enabled: on } });
  }

  function setTime(id: ReminderId, v: string) {
    const t = parseTime(v);
    if (!prefs || !t) return;
    const [h, m] = t.split(':').map(Number);
    update({ ...prefs, [id]: { ...prefs[id], hour: h, minute: m } });
  }

  if (!prefs) return <Screen />;
  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Pengingat
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Notifikasi harian di perangkat ini. Tidak perlu internet.
        </ThemedText>
      </View>

      {denied ? (
        <Notice>
          Izin notifikasi ditolak. Aktifkan di pengaturan perangkat agar pengingat bisa muncul.
        </Notice>
      ) : null}
      {denied ? (
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }} onPress={() => Linking.openSettings()} accessibilityRole="link">
          Buka pengaturan
        </ThemedText>
      ) : null}
      {failed ? <Notice>Gagal menjadwalkan pengingat. Coba lagi.</Notice> : null}

      {REMINDER_ORDER.map((id) => {
        const info = REMINDER_INFO[id];
        const p = prefs[id];
        return (
          <Card key={id} testID={`reminder-${id}`} style={{ gap: Spacing.three }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
                <Icon name={info.icon as IconName} size={22} color={theme.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="label" style={{ fontFamily: Font.bold }}>
                  {info.label}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {id === 'water' ? `Tiap ${WATER_STEP_HOURS} jam, mulai ${timeLabel(p)} sampai ${WATER_LAST_HOUR}.00` : p.enabled ? `Setiap hari pukul ${timeLabel(p)}` : 'Mati'}
                </ThemedText>
              </View>
              <Switch testID={`reminder-${id}-switch`} accessibilityLabel={`Pengingat ${info.label}`} value={p.enabled} onValueChange={(v) => toggle(id, v)} trackColor={{ true: theme.primary }} />
            </View>
            {p.enabled ? <TimeField testID={`reminder-${id}-time`} label={id === 'water' ? 'Mulai jam' : 'Jam'} value={timeLabel(p)} onChange={(v) => setTime(id, v)} /> : null}
          </Card>
        );
      })}
    </Screen>
  );
}
