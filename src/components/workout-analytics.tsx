import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/card';
import { Bar } from '@/components/food-analytics';
import { Icon, type IconName } from '@/components/icon';
import { CountUp } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { WorkoutAnalytics } from '@/lib/calc';
import { formatDateLong, parseDateKey } from '@/lib/date';
import { exerciseIcon } from '@/lib/exercises';
import { formatNumber } from '@/lib/format';
import { formatDistance } from '@/lib/geo';

const WD = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
const CHART_H = 112;
type Metric = 'min' | 'sessions' | 'km';

const caption = (t: string) => (
  <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.8 }}>
    {t}
  </ThemedText>
);

const mins = (s: number) => Math.round(s / 60);

/** Satu angka ringkasan pada strip (tanpa kotak): ikon kecil, nilai, label. */
function Stat({ icon, label, value, testID }: { icon: IconName; label: string; value: string; testID: string }) {
  const theme = useTheme();
  return (
    <View testID={testID} style={{ flex: 1, alignItems: 'center', gap: 2 }}>
      <Icon name={icon} size={16} color={theme.primary} />
      <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24, fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ fontSize: 11 }}>
        {label}
      </ThemedText>
    </View>
  );
}

type Props = { a: WorkoutAnalytics; period: 'week' | 'month'; day: string | null; onDay: (d: string | null) => void };

/** Analitik latihan: angka utama + banding periode lalu, strip ringkasan, tren yang bisa diketuk, dan porsi jenis latihan. */
export function WorkoutAnalyticsCard({ a, period, day, onDay }: Props) {
  const theme = useTheme();
  const [metric, setMetric] = useState<Metric>('min');
  const month = period === 'month';
  const hasKm = a.distanceM > 0;
  const metrics: { key: Metric; label: string }[] = [{ key: 'min', label: 'Durasi' }, { key: 'sessions', label: 'Sesi' }, ...(hasKm ? [{ key: 'km' as const, label: 'Jarak' }] : [])];
  const m: Metric = metrics.some((x) => x.key === metric) ? metric : 'min';

  const val = (d: WorkoutAnalytics['days'][number]) => (m === 'min' ? mins(d.seconds) : m === 'sessions' ? d.sessions : Math.round(d.distanceM / 100) / 10);
  const unit = m === 'min' ? 'menit' : m === 'sessions' ? 'sesi' : 'km';
  const max = Math.max(...a.days.map(val), 1);
  const sel = day ? a.days.find((d) => d.date === day) : undefined;
  const up = (a.deltaPct ?? 0) >= 0;
  const colors = [theme.primary, theme.workout, theme.weight, theme.warning];
  const hair = { height: 1, backgroundColor: theme.border } as const;

  return (
    <Card strong testID="workout-summary" style={{ gap: Spacing.four, padding: Spacing.four }}>
      {/* angka utama */}
      <View style={{ gap: 6 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {caption(month ? 'DURASI · 30 HARI TERAKHIR' : 'DURASI · MINGGU INI')}
          {a.deltaPct != null ? (
            <View testID="workout-delta" style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, height: 26, borderRadius: 13, backgroundColor: theme.backgroundSelected }}>
              <Icon name={up ? 'trending-up' : 'trending-down'} size={14} color={up ? theme.primary : theme.warning} />
              <ThemedText type="caption" style={{ fontFamily: Font.bold, color: up ? theme.primary : theme.warning }}>
                {`${up ? '+' : ''}${a.deltaPct}%`}
              </ThemedText>
            </View>
          ) : null}
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <CountUp value={mins(a.seconds)} format={formatNumber} render={(t) => <ThemedText type="display" style={{ fontVariant: ['tabular-nums'] }}>{t}</ThemedText>} />
          <ThemedText type="body" themeColor="textSecondary">
            menit
          </ThemedText>
        </View>
        <ThemedText type="caption" themeColor="textSecondary">
          {a.deltaPct != null ? `Dibanding ${month ? '30 hari sebelumnya' : 'minggu lalu'}: ${mins(a.prev.seconds)} menit` : 'Belum ada pembanding periode sebelumnya'}
        </ThemedText>
      </View>

      {/* strip ringkasan */}
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.three, borderTopWidth: 1, borderBottomWidth: 1, borderColor: theme.border }}>
        <Stat testID="workout-tile-sessions" icon="check-circle-outline" label="Sesi" value={String(a.sessions)} />
        <View style={{ width: 1, height: 36, backgroundColor: theme.border }} />
        <Stat testID="workout-tile-days" icon="calendar-check-outline" label={`Hari aktif / ${a.days.length}`} value={String(a.activeDays)} />
        <View style={{ width: 1, height: 36, backgroundColor: theme.border }} />
        <Stat testID="workout-tile-avg" icon="timer-outline" label="Rata-rata" value={`${mins(a.avgSeconds)} mnt`} />
        {hasKm ? (
          <>
            <View style={{ width: 1, height: 36, backgroundColor: theme.border }} />
            <Stat testID="workout-tile-distance" icon="map-marker-distance" label="Jarak" value={formatDistance(a.distanceM)} />
          </>
        ) : null}
      </View>

      {/* tren */}
      <View testID="workout-trend" style={{ gap: Spacing.three }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {caption('TREN')}
          <View style={{ flexDirection: 'row', padding: 3, borderRadius: 16, backgroundColor: theme.backgroundSelected }}>
            {metrics.map((x) => {
              const on = x.key === m;
              return (
                <Pressable key={x.key} testID={`workout-metric-${x.key}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setMetric(x.key)} style={{ paddingHorizontal: 12, height: 26, borderRadius: 13, justifyContent: 'center', backgroundColor: on ? theme.primary : 'transparent' }}>
                  <ThemedText type="caption" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
                    {x.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: CHART_H, gap: month ? 2 : 8 }}>
            {a.days.map((d, i) => {
              const v = val(d);
              return <Bar key={`${m}${d.date}`} index={month ? Math.floor(i / 3) : i} h={v === 0 ? 3 : Math.max(8, (v / max) * CHART_H)} color={v === 0 ? theme.track : theme.primary} dim={day != null && day !== d.date} selected={day === d.date} label={`${formatDateLong(d.date)}: ${v} ${unit}`} onPress={() => { Haptics.selectionAsync().catch(() => {}); onDay(day === d.date ? null : d.date); }} />;
            })}
          </View>
          <View style={[hair, { marginTop: 6, marginBottom: 6 }]} />
          <View style={{ flexDirection: 'row', gap: month ? 2 : 8 }}>
            {a.days.map((d, i) => (
              <ThemedText key={d.date} type="caption" themeColor={day === d.date ? 'primary' : 'textSecondary'} style={{ flex: 1, textAlign: 'center', fontSize: 10, fontFamily: day === d.date ? Font.bold : undefined }} numberOfLines={1}>
                {month ? (i % 7 === 0 ? String(parseDateKey(d.date).getDate()) : '') : WD[parseDateKey(d.date).getDay()]}
              </ThemedText>
            ))}
          </View>
        </View>
        <View testID="workout-day-detail" style={{ minHeight: 22, justifyContent: 'center' }}>
          {sel ? (
            <ThemedText type="label" style={{ fontFamily: Font.bold }}>
              {`${formatDateLong(sel.date)} · ${mins(sel.seconds)} menit · ${sel.sessions} sesi${sel.distanceM > 0 ? ` · ${formatDistance(sel.distanceM)}` : ''}`}
            </ThemedText>
          ) : (
            <ThemedText type="caption" themeColor="textSecondary">
              Ketuk batang untuk detail hari itu dan menyaring riwayat.
            </ThemedText>
          )}
        </View>
      </View>

      {/* jenis latihan */}
      {a.types.length > 0 ? (
        <View testID="workout-types" style={{ gap: Spacing.three }}>
          {caption('JENIS LATIHAN')}
          <View style={{ flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden', gap: 2, backgroundColor: theme.track }}>
            {a.types.map((t, i) => (
              <View key={t.name} style={{ flex: Math.max(t.pct, 2), backgroundColor: colors[i % colors.length] }} />
            ))}
          </View>
          <View style={{ gap: Spacing.two }}>
            {a.types.map((t, i) => (
              <View key={t.name} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors[i % colors.length] }} />
                <Icon name={exerciseIcon(t.name) as IconName} size={16} color={theme.textSecondary} />
                <ThemedText type="label" numberOfLines={1} style={{ flex: 1 }}>
                  {t.name}
                </ThemedText>
                <ThemedText type="label" themeColor="textSecondary" style={{ fontVariant: ['tabular-nums'] }}>
                  {`${mins(t.seconds)} mnt`}
                </ThemedText>
                <ThemedText type="label" style={{ fontFamily: Font.bold, width: 40, textAlign: 'right', fontVariant: ['tabular-nums'] }}>
                  {`${t.pct}%`}
                </ThemedText>
              </View>
            ))}
          </View>
        </View>
      ) : null}
    </Card>
  );
}
