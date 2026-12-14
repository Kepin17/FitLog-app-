import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { label: string; value: string | number; unit?: string; accent?: ThemeColor; icon?: IconName; tint?: ThemeColor; testID?: string };

/** Kartu metrik (Figma "Kartu metrik"): label kecil di atas, nilai 21 bold. */
export function StatTile({ label, value, unit, accent = 'text', icon, tint = 'primary', testID }: Props) {
  const theme = useTheme();
  return (
    <View
      testID={testID}
      accessible
      accessibilityLabel={`${label} ${value} ${unit ?? ''}`}
      style={{
        flex: 1,
        minHeight: 116,
        justifyContent: 'center',
        backgroundColor: theme.backgroundElement,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: theme.border,
        paddingHorizontal: Spacing.three,
        paddingVertical: Spacing.two + Spacing.one,
        gap: 6,
      }}>
      {icon ? (
        <View style={{ width: 32, height: 32, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected, marginBottom: 2 }}>
          <Icon name={icon} size={18} color={theme[tint]} />
        </View>
      ) : null}
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="heading" themeColor={accent} style={{ fontVariant: ['tabular-nums'], fontSize: 22 }}>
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
