import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { SectionLabel } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { MEALS, type MealType } from '@/db/food';
import { useTheme } from '@/hooks/use-theme';

const ICONS: Record<MealType, IconName> = { breakfast: 'weather-sunset-up', lunch: 'white-balance-sunny', dinner: 'weather-night', snack: 'cookie-outline' };

const HINTS: Record<MealType, string> = { breakfast: '05.00–10.00', lunch: '11.00–15.00', dinner: '18.00–21.00', snack: 'Kapan saja' };

/** Pilihan waktu makan: kisi 2×2 berisi ubin besar (ikon, nama, rentang jam) agar mudah diketuk. */
export function MealChips({ value, onChange, testID }: { value: MealType; onChange: (v: MealType) => void; testID?: string }) {
  const theme = useTheme();
  return (
    <View testID={testID} accessibilityRole="radiogroup" style={{ gap: Spacing.two }}>
      <SectionLabel>WAKTU MAKAN</SectionLabel>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
        {MEALS.map((m) => {
          const on = m.value === value;
          return (
            <PressableScale
              key={m.value}
              testID={testID && `${testID}-${m.value}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${m.label}, ${HINTS[m.value]}`}
              onPress={() => onChange(m.value)}
              scaleTo={0.96}
              style={{
                flexBasis: '47%',
                flexGrow: 1,
                minHeight: 64,
                flexDirection: 'row',
                alignItems: 'center',
                gap: Spacing.two + Spacing.one,
                paddingHorizontal: Spacing.three,
                borderRadius: 18,
                borderWidth: on ? 1.5 : 1,
                borderColor: on ? theme.primary : theme.border,
                backgroundColor: on ? theme.backgroundSelected : theme.backgroundElement,
              }}>
              <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? theme.primary : theme.track }}>
                <Icon name={ICONS[m.value]} size={20} color={on ? theme.onPrimary : theme.textSecondary} />
              </View>
              <View style={{ flex: 1 }}>
                <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.text }}>
                  {m.label}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ fontSize: 11 }}>
                  {HINTS[m.value]}
                </ThemedText>
              </View>
              {on ? <Icon name="check-circle" size={18} color={theme.primary} /> : null}
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}
