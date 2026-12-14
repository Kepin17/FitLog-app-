import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { confirmDelete } from '@/components/confirm-delete';
import { ManageSheet } from '@/components/manage-sheet';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { deleteFood, getFood, mealLabel, type FoodEntry } from '@/db/food';
import { formatDayMonth, formatTime, parseDateKey } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: Spacing.one + 2 }}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="label" style={{ fontFamily: Font.bold }}>
        {value}
      </ThemedText>
    </View>
  );
}

export default function FoodDetail() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [food, setFood] = useState<FoodEntry | null>(null);
  const [sheet, setSheet] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getFood(db, Number(id)).then((f) => (f ? setFood(f) : router.back()));
    }, [db, id]),
  );

  if (!food) return <Screen />;
  const total = (v: number) => Math.round(v * food.servings * 10) / 10;

  async function remove() {
    setSheet(false);
    if (!food || !(await confirmDelete(food.name, 'Hapus'))) return;
    try {
      await deleteFood(db, food.id);
      router.back();
    } catch {
      Alert.alert('Gagal menghapus data. Coba lagi.');
    }
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Detail makanan
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {formatDayMonth(parseDateKey(food.date))} · {formatTime(food.date)}
        </ThemedText>
      </View>

      <Card strong testID="food-detail-card">
        <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
          {food.name.toUpperCase()}
        </ThemedText>
        <ThemedText type="title" style={{ fontSize: 40, lineHeight: 48 }}>
          {formatNumber(Math.round(food.calories * food.servings))} kkal
        </ThemedText>
        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: Spacing.one }} />
        <Row label="Waktu makan" value={mealLabel(food.meal_type)} />
        <Row label="Porsi" value={`${formatNumber(food.servings, 2)} × ${formatNumber(food.calories, 1)} kkal`} />
        <Row label="Protein" value={`${formatNumber(total(food.protein_g), 1)} g`} />
        <Row label="Karbohidrat" value={`${formatNumber(total(food.carbs_g), 1)} g`} />
        <Row label="Lemak" value={`${formatNumber(total(food.fat_g), 1)} g`} />
      </Card>

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="food-detail-manage" label="Kelola catatan" onPress={() => setSheet(true)} />
        <Button testID="food-detail-back" variant="secondary" label="Kembali" onPress={() => router.back()} />
      </View>

      <ManageSheet
        visible={sheet}
        title={food.name}
        editLabel="Edit makanan"
        deleteLabel="Hapus makanan"
        onClose={() => setSheet(false)}
        onEdit={() => {
          setSheet(false);
          router.push({ pathname: '/food/form', params: { id: String(food.id) } });
        }}
        onDelete={remove}
      />
    </Screen>
  );
}
