import { router, useFocusEffect, type Href } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/icon';
import { BrandMark } from '@/components/brand-mark';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { ProgressRing } from '@/components/progress-ring';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing, type ThemeColor } from '@/constants/theme';
import { listFoodForDay } from '@/db/food';
import { getTarget, type DailyTarget } from '@/db/target';
import { getLatestWeight } from '@/db/weight';
import { listWorkoutsBetween } from '@/db/workout';
import { foodTotals, percentOf, remainingCalories, sumSeconds, type Totals } from '@/lib/calc';
import { dateKey, formatDayMonth, weekRange } from '@/lib/date';
import { formatDuration, formatFixed, formatNumber } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

type Data = {
  target: DailyTarget;
  totals: Totals;
  workoutToday: number;
  workoutsToday: number;
  weight: { date: string; weight_kg: number } | null;
};

async function load(db: ReturnType<typeof useSQLiteContext>): Promise<Data | null> {
  const target = await getTarget(db);
  if (!target) return null;
  const today = dateKey();
  const week = weekRange();
  const [food, workouts, weight] = await Promise.all([listFoodForDay(db, today), listWorkoutsBetween(db, week.from, week.to), getLatestWeight(db)]);
  const todays = workouts.filter((w) => w.date.slice(0, 10) === today);
  return { target, totals: foodTotals(food), workoutToday: sumSeconds(todays), workoutsToday: todays.length, weight };
}

const MACROS: { key: 'protein' | 'carbs' | 'fat'; label: string; target: keyof DailyTarget; color: ThemeColor }[] = [
  { key: 'protein', label: 'Protein', target: 'protein_target_g', color: 'primary' },
  { key: 'carbs', label: 'Karbo', target: 'carbs_target_g', color: 'weight' },
  { key: 'fat', label: 'Lemak', target: 'fat_target_g', color: 'food' },
];

// ponytail: aksi cepat membuka tab; ganti ke /food/form, /workout/form, /weight/form saat route formnya ada.
const QUICK: { id: string; label: string; href: Href }[] = [
  { id: 'food', label: 'Makanan', href: '/food' },
  { id: 'workout', label: 'Latihan', href: '/workout' },
  { id: 'weight', label: 'Berat badan', href: '/weight' },
];

export default function Dashboard() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [data, setData] = useState<Data | null>(null);

  useFocusEffect(
    useCallback(() => {
      load(db).then((d) => (d ? setData(d) : router.replace('/welcome')));
    }, [db]),
  );

  if (!data) return <Screen tabbed />;
  const { target, totals, weight } = data;
  const left = remainingCalories(target.calorie_target, totals.calories);
  const over = left < 0;
  const eaten = Math.round(totals.calories);

  return (
    <Screen scroll tabbed>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BrandMark />
        <Pressable
          testID="dashboard-settings"
          accessibilityRole="button"
          accessibilityLabel="Pengaturan"
          onPress={() => router.push('/settings')}
          style={{ width: 44, height: 44, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="tune-variant" color={theme.primary} />
        </Pressable>
      </View>

      <View style={{ gap: Spacing.one }}>
        <ThemedText type="label" themeColor="textSecondary">
          {formatDayMonth()}
        </ThemedText>
        <ThemedText type="title" accessibilityRole="header">
          Ringkasan hari ini
        </ThemedText>
      </View>

      <Card strong testID="dashboard-calorie-summary" style={{ gap: 15, shadowColor: '#041319', shadowOpacity: 0.21, shadowRadius: 22, shadowOffset: { width: 0, height: 7 } }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 3, flexShrink: 1 }}>
            <ThemedText type="caption" themeColor="primary" style={{ letterSpacing: 0.5 }}>
              KALORI HARI INI
            </ThemedText>
            <ThemedText type="display" style={{ fontVariant: ['tabular-nums'] }}>
              {formatNumber(eaten)}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary" style={{ fontSize: 14 }}>
              dari {formatNumber(target.calorie_target)} kkal
            </ThemedText>
            <ThemedText type="label" themeColor={over ? 'warning' : 'primary'} style={{ fontFamily: Font.bold }} testID="dashboard-calorie-left">
              {over ? `Lebih ${formatNumber(-left)} kkal` : `${formatNumber(left)} kkal tersisa`}
            </ThemedText>
          </View>
          <ProgressRing value={eaten} max={target.calorie_target} color={over ? 'warning' : 'primary'}>
            <ThemedText type="heading">{percentOf(eaten, target.calorie_target)}%</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              target
            </ThemedText>
          </ProgressRing>
        </View>
        <View style={{ height: 1, backgroundColor: theme.border }} />
        <View style={{ flexDirection: 'row', gap: Spacing.three }}>
          {MACROS.map((m) => {
            const goal = target[m.target] as number | null;
            const v = Math.round(totals[m.key]);
            return (
              <View key={m.key} style={{ flex: 1, gap: 6 }}>
                <ThemedText type="caption" themeColor="textSecondary">
                  {m.label}
                </ThemedText>
                <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
                  {goal != null ? `${v} / ${formatNumber(goal)} g` : `${v} g`}
                </ThemedText>
                {goal != null ? <ProgressBar value={v} max={goal} color={m.color} /> : null}
              </View>
            );
          })}
        </View>
      </Card>

      <ThemedText type="heading">Aksi cepat</ThemedText>
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {QUICK.map((q) => (
          <Pressable key={q.id} testID={`dashboard-quick-${q.id}`} accessibilityRole="button" onPress={() => router.navigate(q.href)} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.7 : 1 })}>
            <Card style={{ flex: 1, minHeight: 70, alignItems: 'center', justifyContent: 'center', gap: 4, paddingHorizontal: Spacing.one, paddingVertical: Spacing.two }}>
              <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, fontSize: 12 }}>
                + Catat
              </ThemedText>
              <ThemedText type="label" numberOfLines={1} adjustsFontSizeToFit>
                {q.label}
              </ThemedText>
            </Card>
          </Pressable>
        ))}
      </View>

      <ThemedText type="heading">Progres</ThemedText>
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <Pressable style={{ flex: 1 }} onPress={() => router.navigate('/workout')} accessibilityRole="button">
          <StatTile label="Latihan hari ini" value={formatDuration(data.workoutToday)} />
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => router.navigate('/weight')} accessibilityRole="button">
          <StatTile label="Berat terakhir" value={weight ? `${formatFixed(weight.weight_kg)} kg` : '–'} />
        </Pressable>
      </View>
    </Screen>
  );
}
