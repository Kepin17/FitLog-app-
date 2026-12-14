import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font } from '@/constants/theme';
import { CATEGORIES, type Category } from '@/db/food';
import { useTheme } from '@/hooks/use-theme';

type Props<T extends string> = { value: T; onChange: (v: T) => void; withAll?: boolean; testID?: string };

/** Segmen Makanan | Minuman (dengan `withAll`: Semua | Makanan | Minuman). */
export function CategoryToggle<T extends Category | 'all'>({ value, onChange, withAll, testID }: Props<T>) {
  const theme = useTheme();
  const items = [...(withAll ? [{ value: 'all', label: 'Semua', icon: 'view-grid-outline' }] : []), ...CATEGORIES] as { value: T; label: string; icon: string }[];
  return (
    <View testID={testID} accessibilityRole="radiogroup" style={{ flexDirection: 'row', padding: 4, gap: 4, borderRadius: 18, backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
      {items.map((it) => {
        const on = it.value === value;
        return (
          <PressableScale
            key={it.value}
            testID={testID && `${testID}-${it.value}`}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(it.value)}
            scaleTo={0.96}
            style={{ flex: 1, height: 40, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, backgroundColor: on ? theme.primary : 'transparent' }}>
            <Icon name={it.icon as never} size={16} color={on ? theme.onPrimary : theme.textSecondary} />
            <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
              {it.label}
            </ThemedText>
          </PressableScale>
        );
      })}
    </View>
  );
}
