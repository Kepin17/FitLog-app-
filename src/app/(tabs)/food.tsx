import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/card';
import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { ListRow } from '@/components/list-row';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { listFoodForDay, MEALS, type FoodEntry } from '@/db/food';
import { getTarget } from '@/db/target';
import { foodTotals } from '@/lib/calc';
import { dateKey, formatDayMonth, formatTime } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

const servingsText = (s: number) => `${formatNumber(s, 2)} porsi`;

export default function FoodList() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [rows, setRows] = useState<FoodEntry[] | null>(null);
  const [target, setTarget] = useState<number | null>(null);

  useFocusEffect(
    useCallback(() => {
      Promise.all([listFoodForDay(db, dateKey()), getTarget(db)]).then(([r, t]) => {
        setRows(r);
        setTarget(t?.calorie_target ?? null);
      });
    }, [db]),
  );

  if (!rows) return <Screen tabbed />;
  const totals = foodTotals(rows);
  const add = (meal?: string) => router.push({ pathname: '/food/form', params: meal ? { meal } : {} });

  return (
    <Screen scroll tabbed>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Catatan makanan
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {formatDayMonth()}
          </ThemedText>
        </View>
        <IconButton testID="food-add" icon="plus" label="Tambah makanan" onPress={() => add()} />
      </View>

      <Card strong testID="food-summary" style={{ gap: Spacing.one }}>
        <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
          ASUPAN HARI INI
        </ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.two }}>
          <ThemedText type="title" style={{ fontVariant: ['tabular-nums'] }}>
            {formatNumber(Math.round(totals.calories))}
          </ThemedText>
          {target ? (
            <ThemedText type="body" themeColor="textSecondary">
              / {formatNumber(target)} kkal
            </ThemedText>
          ) : null}
        </View>
        <ThemedText type="label" themeColor="textSecondary">
          Protein {Math.round(totals.protein)} g · Karbo {Math.round(totals.carbs)} g · Lemak {Math.round(totals.fat)} g
        </ThemedText>
      </Card>

      {rows.length === 0 ? (
        <EmptyState icon="silverware-fork-knife" title="Belum ada makanan" message="Catat makanan pertamamu hari ini." actionLabel="+ Tambah Makanan" onAction={() => add()} />
      ) : (
        MEALS.map((m) => {
          const items = rows.filter((r) => r.meal_type === m.value);
          return (
            <View key={m.value} style={{ gap: Spacing.two }}>
              <ThemedText type="body" style={{ fontFamily: Font.bold }}>
                {m.label}
              </ThemedText>
              {items.length === 0 ? (
                <Pressable
                  testID={`food-add-${m.value}`}
                  accessibilityRole="button"
                  onPress={() => add(m.value)}
                  style={({ pressed }) => ({
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: Spacing.two,
                    minHeight: 48,
                    paddingHorizontal: Spacing.three,
                    borderRadius: 22,
                    borderWidth: 1,
                    borderStyle: 'dashed',
                    borderColor: theme.border,
                    opacity: pressed ? 0.6 : 1,
                  })}>
                  <ThemedText type="label" themeColor="textSecondary" style={{ flex: 1 }}>
                    Belum ada catatan
                  </ThemedText>
                  <Icon name="plus" size={18} color={theme.primary} />
                  <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
                    Tambah
                  </ThemedText>
                </Pressable>
              ) : (
                items.map((f) => (
                  <ListRow
                    key={f.id}
                    testID={`food-row-${f.id}`}
                    title={f.name}
                    subtitle={`${formatTime(f.date)} · ${servingsText(f.servings)}`}
                    onPress={() => router.push({ pathname: '/food/[id]', params: { id: String(f.id) } })}
                    trailing={
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one }}>
                        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
                          {formatNumber(Math.round(f.calories * f.servings))} kkal
                        </ThemedText>
                        <Icon name="chevron-right" size={20} color={theme.textSecondary} />
                      </View>
                    }
                  />
                ))
              )}
            </View>
          );
        })
      )}
    </Screen>
  );
}
