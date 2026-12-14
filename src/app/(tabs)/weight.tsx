
import { pushOnce } from '@/lib/nav-guard';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { LoadFailed } from '@/components/load-state';
import { useLoad } from '@/hooks/use-load';
import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { ListRow } from '@/components/list-row';
import { OfflineBanner } from '@/components/offline-banner';
import { usePending } from '@/lib/outbox';
import { ProfileButton } from '@/components/profile-button';
import { ListSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { WeightChart } from '@/components/weight-chart';
import { Font, Spacing } from '@/constants/theme';
import { BmiCard } from '@/components/bmi-card';
import { GoalCard } from '@/components/goal-card';
import { getTarget } from '@/db/target';
import { listWeights } from '@/db/weight';
import { weightSeries } from '@/lib/calc';
import { PickerSheet } from '@/components/picker-sheet';
import { dateKey, formatDayMonth, formatMonth, formatTime, monthKey, monthsOf, parseDateKey, addMonths } from '@/lib/date';
import { formatDelta, formatFixed } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

const RANGES = [
  { days: 7, label: '7 hari' },
  { days: 30, label: '30 hari' },
] as const;

export default function WeightList() {
  const theme = useTheme();
  const [days, setDays] = useState<number>(7);
  const [month, setMonth] = useState(monthKey());
  const [pick, setPick] = useState(false);

  const { data, error, reload, offline } = useLoad(() => Promise.all([listWeights(), getTarget()]), undefined, 'weight');
  const pending = usePending();
  if (error) return <LoadFailed tabbed onRetry={reload} />;
  if (!data) return <ListSkeleton tabbed buttons={2} />;
  const [rows, target] = data;
  const today = dateKey();
  const { points, diff } = weightSeries(rows, today, days);
  const latest = rows[0];
  const thisMonth = monthKey();
  const monthRows = rows.filter((r) => r.date.slice(0, 7) === month);

  return (
    <Screen scroll tabbed>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Berat badan
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            Lihat perubahan berat badan dari waktu ke waktu.
          </ThemedText>
        </View>
        <IconButton testID="weight-add" icon="plus" label="Catat berat badan" onPress={() => pushOnce('/weight/form')} />
        <ProfileButton />
      </View>

      {offline || pending > 0 ? <OfflineBanner offline={offline} /> : null}

      {rows.length === 0 ? (
        <EmptyState icon="scale-bathroom" title="Belum ada data berat" message="Catat beratmu untuk melihat tren." actionLabel="+ Catat Berat" onAction={() => pushOnce('/weight/form')} />
      ) : (
        <View testID="weight-content" style={{ gap: Spacing.three }}>
          <Card strong testID="weight-summary" style={{ gap: Spacing.three }}>
            <View style={{ flexDirection: 'row', gap: Spacing.two }}>
              {RANGES.map((r) => {
                const on = r.days === days;
                return (
                  <Pressable
                    key={r.days}
                    testID={`weight-range-${r.days}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    onPress={() => setDays(r.days)}
                    style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 18, backgroundColor: on ? theme.primary : theme.backgroundElement }}>
                    <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
                      {r.label}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.one }}>
                <ThemedText type="title" style={{ fontSize: 40, lineHeight: 46, fontVariant: ['tabular-nums'] }}>
                  {formatFixed(latest.weight_kg)}
                </ThemedText>
                <ThemedText type="body" themeColor="textSecondary">
                  kg
                </ThemedText>
              </View>
              {diff !== null ? (
                <View testID="weight-diff" style={{ backgroundColor: theme.backgroundSelected, borderRadius: 14, paddingHorizontal: 12, paddingVertical: 6 }}>
                  <ThemedText type="label" style={{ fontFamily: Font.bold }}>
                    {formatDelta(diff)}
                  </ThemedText>
                </View>
              ) : null}
            </View>
            <WeightChart points={points} days={days} today={today} />
          </Card>

          <GoalCard points={rows.map((r) => ({ date: r.date, kg: r.weight_kg }))} start={target?.start_weight_kg ?? latest.weight_kg} goal={target?.goal_weight_kg ?? null} today={today} />

          <BmiCard kg={latest.weight_kg} cm={target?.height_cm ?? null} />

          <View testID="weight-history" style={{ gap: Spacing.two }}>
            <ThemedText type="heading" style={{ marginBottom: Spacing.one }}>
              Riwayat
            </ThemedText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
              <IconButton testID="weight-month-prev" icon="chevron-left" label="Bulan sebelumnya" onPress={() => setMonth(addMonths(month, -1))} />
              <Pressable testID="weight-month-pick" accessibilityRole="button" accessibilityLabel="Pilih bulan" onPress={() => setPick(true)} style={{ flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.one, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
                <Icon name="calendar-month-outline" size={18} color={theme.primary} />
                <ThemedText type="label" style={{ fontFamily: Font.bold }}>
                  {formatMonth(month)}
                </ThemedText>
              </Pressable>
              <IconButton testID="weight-month-next" icon="chevron-right" label="Bulan berikutnya" onPress={() => month < thisMonth && setMonth(addMonths(month, 1))} />
            </View>
            {monthRows.length === 0 ? (
              <ThemedText testID="weight-month-empty" type="label" themeColor="textSecondary" style={{ textAlign: 'center', paddingVertical: Spacing.three }}>
                {`Belum ada catatan berat di ${formatMonth(month)}.`}
              </ThemedText>
            ) : null}
            {monthRows.map((w) => (
              <ListRow
                key={w.id}
                testID={`weight-row-${w.id}`}
                title={formatDayMonth(parseDateKey(w.date))}
                subtitle={formatTime(w.created_at)}
                onPress={() => pushOnce({ pathname: '/weight/[id]', params: { id: String(w.id) } })}
                trailing={
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
                    <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
                      {formatFixed(w.weight_kg)} kg
                    </ThemedText>
                    <Icon name="chevron-right" size={20} color={theme.textSecondary} />
                  </View>
                }
              />
            ))}
          </View>
        </View>
      )}
      <PickerSheet visible={pick} title="Pilih bulan" testID="weight-month-sheet" onClose={() => setPick(false)} onApply={() => setPick(false)} applyLabel="Selesai">
        <View style={{ gap: Spacing.two }}>
          {monthsOf(rows.map((r) => r.date), thisMonth).map((m) => {
            const on = m === month;
            const n = rows.filter((r) => r.date.slice(0, 7) === m).length;
            return (
              <Pressable key={m} testID={`weight-month-${m}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { setMonth(m); setPick(false); }} style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.three, borderRadius: 14, borderWidth: 1, borderColor: on ? theme.primary : theme.border, backgroundColor: on ? theme.backgroundSelected : 'transparent' }}>
                <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.text }}>
                  {formatMonth(m)}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">{`${n} catatan`}</ThemedText>
              </Pressable>
            );
          })}
        </View>
      </PickerSheet>
    </Screen>
  );
}
