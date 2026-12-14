import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { pushOnce } from '@/lib/nav-guard';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { loadFailed } from '@/components/load-error';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { createLibraryFood } from '@/db/library';
import { showToast } from '@/lib/toast';
import { confirmDelete } from '@/components/confirm-delete';
import { ManageSheet } from '@/components/manage-sheet';
import { DetailSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { deleteFood, getFood, mealLabel, type FoodEntry } from '@/db/food';
import { formatDayMonth, formatTime, parseDateKey } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';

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
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [food, setFood] = useState<FoodEntry | null>(null);
  const [sheet, setSheet] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getFood(Number(id)).then((f) => (f ? setFood(f) : router.back())).catch(loadFailed);
    }, [id]),
  );

  if (!food) return <DetailSkeleton />;
  const total = (v: number) => Math.round(v * food.servings * 10) / 10;

  async function saveToLibrary() {
    if (!food) return;
    try {
      await createLibraryFood({ name: food.name, calories: food.calories, protein: food.protein_g, carbs: food.carbs_g, fat: food.fat_g }, food.category);
      showToast('star', 'Disimpan ke pustaka', food.name);
    } catch (e) {
      showToast('star-outline', e instanceof Error && e.message === 'duplicate' ? 'Sudah ada di pustaka' : 'Gagal menyimpan', food.name);
    }
  }

  async function remove() {
    setSheet(false);
    if (!food || !(await confirmDelete(food.name, 'Hapus'))) return;
    try {
      await deleteFood(food.id);
      router.back();
    } catch {
      appAlert('Gagal menghapus data. Coba lagi.');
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
        <Row label="Kategori" value={food.category === 'drink' ? 'Minuman' : 'Makanan'} />
        <Row label="Waktu makan" value={mealLabel(food.meal_type)} />
        <Row label="Porsi" value={`${formatNumber(food.servings, 2)} × ${formatNumber(food.calories, 1)} kkal`} />
        <Row label="Protein" value={`${formatNumber(total(food.protein_g), 1)} g`} />
        <Row label="Karbohidrat" value={`${formatNumber(total(food.carbs_g), 1)} g`} />
        <Row label="Lemak" value={`${formatNumber(total(food.fat_g), 1)} g`} />
      </Card>

      {food.components ? (
        <Card testID="food-detail-components" style={{ gap: Spacing.one }}>
          <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
            KOMPONEN HIDANGAN
          </ThemedText>
          {food.components.map((c, i) => (
            <Row key={i} label={c.grams ? `${c.name} · ${formatNumber(c.grams)} g` : c.name} value={`${formatNumber(c.calories)} kkal`} />
          ))}
        </Card>
      ) : null}

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="food-detail-manage" label="Kelola catatan" onPress={() => setSheet(true)} />
        <Button testID="food-detail-save-library" variant="secondary" label="Simpan ke pustaka" onPress={saveToLibrary} />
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
          pushOnce({ pathname: '/food/form', params: { id: String(food.id) } });
        }}
        onDelete={remove}
      />
    </Screen>
  );
}
