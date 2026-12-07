import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { label: string; value: string | number; unit?: string; accent?: ThemeColor; testID?: string };

export function StatTile({ label, value, unit, accent = 'text', testID }: Props) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${label} ${value} ${unit ?? ''}`}
      style={{ flex: 1, backgroundColor: theme.backgroundElement, borderRadius: Radius.lg, borderWidth: 1, borderColor: theme.border, padding: Spacing.three, gap: Spacing.half }}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="title" themeColor={accent} style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
      {unit ? (
        <ThemedText type="caption" themeColor="textSecondary">
          {unit}
        </ThemedText>
      ) : null}
    </View>
  );
}
