import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { PickerSheet } from '@/components/picker-sheet';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { CATEGORIES, MEALS, type Category, type MealType } from '@/db/food';
import { useTheme } from '@/hooks/use-theme';
import { mealFromHour, PORTION_CHOICES, type ScanResult } from '@/lib/food-scan';
import { formatNumber } from '@/lib/format';

export type PortionPick = { k: number; category: Category; meal: MealType };

function Chip({ on, label, onPress, testID }: { on: boolean; label: string; onPress: () => void; testID: string }) {
  const theme = useTheme();
  return (
    <Pressable testID={testID} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={onPress} style={{ paddingHorizontal: 16, height: 42, borderRadius: 21, justifyContent: 'center', borderWidth: 1, borderColor: on ? theme.primary : theme.border, backgroundColor: on ? theme.backgroundSelected : theme.backgroundElement }}>
      <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.textSecondary }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

function Body({ result, onDone }: { result: ScanResult; onDone: (p: PortionPick) => void }) {
  const [k, setK] = useState(1);
  const [category, setCategory] = useState<Category>(result.category ?? 'food');
  const [meal, setMeal] = useState<MealType>(result.meal ?? mealFromHour(new Date().getHours()));
  const ai = result.meal === meal && result.mealWhy;
  return (
    <PickerSheet visible title="Porsi, jenis, dan waktu" testID="portion-sheet" applyLabel="Lanjut" onClose={() => onDone({ k: 1, category, meal })} onApply={() => onDone({ k, category, meal })}>
      <ThemedText type="body" themeColor="textSecondary">
        {`AI mengira ${result.assumed || 'satu porsi'} ${result.name.toLowerCase()} (${formatNumber(result.calories)} kkal). Sesuaikan bila porsimu berbeda.`}
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
        {PORTION_CHOICES.map((c) => (
          <Chip key={c.k} testID={`portion-${c.k}`} on={c.k === k} label={c.label} onPress={() => setK(c.k)} />
        ))}
      </View>

      <ThemedText type="label" themeColor="textSecondary" style={{ fontFamily: Font.bold }}>
        JENIS
      </ThemedText>
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {CATEGORIES.map((c) => (
          <Chip key={c.value} testID={`portion-category-${c.value}`} on={category === c.value} label={c.label} onPress={() => setCategory(c.value)} />
        ))}
      </View>

      <ThemedText type="label" themeColor="textSecondary" style={{ fontFamily: Font.bold }}>
        WAKTU MAKAN
      </ThemedText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
        {MEALS.map((m) => (
          <Chip key={m.value} testID={`portion-meal-${m.value}`} on={meal === m.value} label={m.label} onPress={() => setMeal(m.value)} />
        ))}
      </View>
      {ai ? (
        <ThemedText testID="portion-meal-why" type="caption" themeColor="textSecondary">
          {`Disarankan AI: ${result.mealWhy}`}
        </ThemedText>
      ) : null}

      <ThemedText testID="portion-total" type="heading" themeColor="primary">
        {`${formatNumber(Math.round(result.calories * result.servings * k))} kkal`}
      </ThemedText>
    </PickerSheet>
  );
}

/** Klarifikasi hasil foto: porsi (hitung ulang tanpa AI), jenis makanan/minuman, dan waktu makan (nilai awal = saran AI). */
export function PortionSheet({ result, onDone }: { result: ScanResult | null; onDone: (p: PortionPick) => void }) {
  if (!result) return null;
  return <Body key={`${result.name}-${result.calories}`} result={result} onDone={onDone} />;
}
