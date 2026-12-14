
import { pushOnce } from '@/lib/nav-guard';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { FoodAiError, suggestMenu, type SuggestCtx, type Suggestion } from '@/lib/ai-food';
import { formatNumber } from '@/lib/format';

const hour = () => new Date().getHours();
export const nextMeal = () => (hour() < 10 ? 'breakfast' : hour() < 15 ? 'lunch' : hour() < 18 ? 'snack' : 'dinner');
const MEAL_ID = { breakfast: 'sarapan', lunch: 'makan siang', snack: 'camilan', dinner: 'makan malam' } as const;

const ERR = { no_credits: 'FL Credit bulan ini habis. FL Credit diisi ulang di awal bulan.', not_configured: 'Fitur AI belum diaktifkan di server.', failed: 'Gagal membuat saran. Periksa koneksi lalu coba lagi.', not_food: 'Gagal membuat saran. Coba lagi.' } as const;

/** Saran menu AI yang muat di sisa kalori hari ini; ketuk "Catat" untuk mengisi form otomatis. */
export function AiSuggestCard({ ctx }: { ctx: Omit<SuggestCtx, 'meal'> }) {
  const theme = useTheme();
  const [items, setItems] = useState<Suggestion[]>();
  const [error, setError] = useState<keyof typeof ERR>();
  const [busy, setBusy] = useState(false);
  const meal = nextMeal();

  async function run() {
    setBusy(true);
    setError(undefined);
    try {
      setItems(await suggestMenu({ ...ctx, meal: MEAL_ID[meal] }));
    } catch (e) {
      setError(e instanceof FoodAiError ? e.kind : 'failed');
    } finally {
      setBusy(false);
    }
  }
  const log = (s: Suggestion) =>
    pushOnce({ pathname: '/food/form', params: { name: s.name, calories: String(s.calories), protein: String(s.protein), carbs: String(s.carbs), fat: String(s.fat), servings: '1', category: s.category, meal } });

  return (
    <Card testID="food-ai-suggest" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
          <Icon name="silverware-variant" size={18} color={theme.weight} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24 }}>
            Saran menu AI
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {ctx.remaining_kcal > 0 ? `Sisa ${formatNumber(ctx.remaining_kcal)} kkal · untuk ${MEAL_ID[meal]}` : 'Target kalori hari ini sudah terpenuhi'}
          </ThemedText>
        </View>
      </View>

      {error ? <Notice tone={error === 'no_credits' ? 'primary' : 'danger'}>{ERR[error]}</Notice> : null}

      {items?.map((s, i) => (
        <Animated.View key={s.name} entering={FadeInDown.delay(100 * i).duration(320)} testID={`food-suggestion-${i}`} style={{ gap: Spacing.one, padding: Spacing.three, borderRadius: 18, backgroundColor: theme.backgroundSelected }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <Icon name={s.category === 'drink' ? 'cup-water' : 'silverware-fork-knife'} size={18} color={s.category === 'drink' ? theme.drink : theme.primary} />
            <ThemedText type="body" numberOfLines={1} style={{ flex: 1, fontFamily: Font.bold }}>
              {s.name}
            </ThemedText>
            <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
              {formatNumber(s.calories)} kkal
            </ThemedText>
          </View>
          <ThemedText type="caption" themeColor="textSecondary">
            {`P ${s.protein} g · K ${s.carbs} g · L ${s.fat} g`}
          </ThemedText>
          {s.why ? (
            <ThemedText type="label" themeColor="textSecondary">
              {s.why}
            </ThemedText>
          ) : null}
          <View style={{ marginTop: Spacing.one }}>
            <Button testID={`food-suggestion-log-${i}`} variant="secondary" label="Catat" onPress={() => log(s)} />
          </View>
        </Animated.View>
      ))}

      {items ? (
        <ThemedText type="caption" themeColor="textSecondary">
          Perkiraan AI; bukan saran medis.
        </ThemedText>
      ) : null}
      <Button testID="food-ai-suggest-run" variant={items ? 'secondary' : 'primary'} label={items ? 'Saran lain · 1 FL Credit' : 'Beri saran menu · 1 FL Credit'} onPress={run} loading={busy} />
    </Card>
  );
}
