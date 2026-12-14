import { Pressable, View } from 'react-native';

import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { Section, SectionLabel } from '@/components/section';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatNumber } from '@/lib/format';
import { parseDecimal, type FoodErrors, type FoodInput } from '@/lib/validate';

const QUICK = [0.5, 1, 1.5, 2, 3];
const fmt = (n: number) => String(n).replace('.', ',');
const val = (s: string) => {
  const n = parseDecimal(s);
  return n == null || Number.isNaN(n) ? 0 : n;
};

function RoundBtn({ icon, label, onPress, testID }: { icon: 'minus' | 'plus'; label: string; onPress: () => void; testID: string }) {
  const theme = useTheme();
  return (
    <PressableScale testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} scaleTo={0.9} style={{ width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.border }}>
      <Icon name={icon} size={24} color={theme.primary} />
    </PressableScale>
  );
}

type Props = { input: FoodInput; set: (k: keyof FoodInput) => (v: string) => void; errors: FoodErrors };

/** Kartu "Nutrisi per porsi": kalori, porsi (stepper + pilihan cepat), makro berwarna, distribusi energi, dan total. */
export function NutritionFields({ input, set, errors }: Props) {
  const theme = useTheme();
  const servings = val(input.servings);
  const step = (d: number) => set('servings')(fmt(Math.min(20, Math.max(0.25, Math.round((servings + d) * 4) / 4))));

  const kcal = val(input.calories);
  const total = Math.round(kcal * servings);
  const macros = [
    { key: 'protein' as const, label: 'Protein', color: theme.workout, kcalPerG: 4 },
    { key: 'carbs' as const, label: 'Karbo', color: theme.warning, kcalPerG: 4 },
    { key: 'fat' as const, label: 'Lemak', color: theme.weight, kcalPerG: 9 },
  ];
  const energy = macros.map((m) => val(input[m.key]) * m.kcalPerG);
  const energySum = energy.reduce((s, v) => s + v, 0);
  const showTotal = input.calories.trim() !== '' && kcal >= 0 && servings > 0;

  return (
    <Section title="NUTRISI PER PORSI">
      <Card style={{ gap: Spacing.three }}>
        <TextField testID="food-form-calories" label="Kalori per porsi" unit="kkal" icon="fire" keyboardType="decimal-pad" placeholder="0" value={input.calories} onChangeText={set('calories')} error={errors.calories} />

        <View style={{ gap: Spacing.two }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
            <RoundBtn testID="food-form-servings-minus" icon="minus" label="Kurangi porsi" onPress={() => step(-0.25)} />
            <View style={{ flex: 1 }}>
              <TextField testID="food-form-servings" label="Jumlah porsi" keyboardType="decimal-pad" value={input.servings} onChangeText={set('servings')} error={errors.servings} />
            </View>
            <RoundBtn testID="food-form-servings-plus" icon="plus" label="Tambah porsi" onPress={() => step(0.25)} />
          </View>
          <View style={{ flexDirection: 'row', gap: Spacing.two }}>
            {QUICK.map((q) => {
              const on = servings === q;
              return (
                <Pressable key={q} testID={`food-form-servings-${q}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => set('servings')(fmt(q))} style={{ flex: 1, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: on ? theme.primary : theme.border, backgroundColor: on ? theme.backgroundSelected : 'transparent' }}>
                  <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.textSecondary }}>
                    {q === 0.5 ? '½' : q === 1.5 ? '1½' : String(q)}×
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={{ gap: Spacing.two }}>
          <SectionLabel>MAKRONUTRIEN PER PORSI · OPSIONAL</SectionLabel>
          <View style={{ flexDirection: 'row', gap: Spacing.two }}>
            {macros.map((m) => (
              <View key={m.key} style={{ flex: 1, gap: 6 }}>
                <View style={{ height: 4, borderRadius: 2, backgroundColor: m.color }} />
                <TextField testID={`food-form-${m.key}`} label={m.label} unit="g" keyboardType="decimal-pad" placeholder="0" value={input[m.key]} onChangeText={set(m.key)} error={errors[m.key]} />
              </View>
            ))}
          </View>
          {energySum > 0 ? (
            <View testID="food-form-energy" style={{ gap: 6 }}>
              <View style={{ flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2, backgroundColor: theme.track }}>
                {macros.map((m, i) => (energy[i] > 0 ? <View key={m.key} style={{ flex: energy[i], backgroundColor: m.color }} /> : null))}
              </View>
              <ThemedText type="caption" themeColor="textSecondary">
                {macros.map((m, i) => `${m.label} ${Math.round((energy[i] / energySum) * 100)}%`).join(' · ')} dari energi makro
              </ThemedText>
            </View>
          ) : null}
        </View>

        {showTotal ? (
          <View style={{ padding: Spacing.three, borderRadius: 16, backgroundColor: theme.backgroundSelected, gap: 2 }}>
            <ThemedText type="caption" themeColor="textSecondary">
              {`Total untuk ${formatNumber(servings, 2)} porsi`}
            </ThemedText>
            <ThemedText type="title" themeColor="primary" testID="food-form-total" style={{ fontVariant: ['tabular-nums'] }}>
              {formatNumber(total)} kkal
            </ThemedText>
            {energySum > 0 ? (
              <ThemedText type="caption" themeColor="textSecondary">
                {`P ${formatNumber(Math.round(val(input.protein) * servings))} g · K ${formatNumber(Math.round(val(input.carbs) * servings))} g · L ${formatNumber(Math.round(val(input.fat) * servings))} g`}
              </ThemedText>
            ) : null}
          </View>
        ) : null}
      </Card>
    </Section>
  );
}
