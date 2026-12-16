import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Deret pil pilihan tunggal (periode, rentang). Jarak antar pil = Spacing.two. */
export function PillTabs<T extends string>({ options, value, onChange, testID }: { options: readonly (readonly [T, string])[]; value: T; onChange: (v: T) => void; testID: string }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two }}>
      {options.map(([k, label]) => {
        const on = k === value;
        return (
          <Pressable key={k} testID={`${testID}-${k}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(k)} style={{ paddingHorizontal: 16, height: 34, borderRadius: 17, justifyContent: 'center', borderWidth: 1, borderColor: on ? theme.primaryBorder : theme.border, backgroundColor: on ? theme.backgroundSelected : 'transparent' }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.textSecondary }}>
              {label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
