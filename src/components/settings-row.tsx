import type { ReactNode } from 'react';
import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Kelompok baris pengaturan dalam satu kartu, dipisah garis tipis. */
export function SettingsGroup({ children, testID }: { children: ReactNode[] | ReactNode; testID?: string }) {
  const theme = useTheme();
  const rows = (Array.isArray(children) ? children : [children]).filter(Boolean);
  return (
    <View testID={testID} style={{ borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement, overflow: 'hidden' }}>
      {rows.map((r, i) => (
        <View key={i}>
          {i > 0 ? <View style={{ height: 1, marginLeft: 64, backgroundColor: theme.border }} /> : null}
          {r}
        </View>
      ))}
    </View>
  );
}

type Props = { icon: IconName; title: string; value?: string; onPress: () => void; danger?: boolean; testID?: string };

/** Satu baris: ikon dalam kotak, judul, nilai/keterangan di bawahnya, dan panah. `danger` untuk tindakan berisiko. */
export function SettingsRow({ icon, title, value, onPress, danger, testID }: Props) {
  const theme = useTheme();
  const color = danger ? theme.danger : theme.primary;
  return (
    <PressableScale testID={testID} accessibilityRole="button" accessibilityLabel={value ? `${title}, ${value}` : title} onPress={onPress} scaleTo={0.99} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingHorizontal: Spacing.three, minHeight: 64 }}>
      <View style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
        <Icon name={icon} size={20} color={color} />
      </View>
      <View style={{ flex: 1, paddingVertical: Spacing.two }}>
        <ThemedText type="body" style={{ fontFamily: Font.bold, color: danger ? theme.danger : theme.text }}>
          {title}
        </ThemedText>
        {value ? (
          <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
            {value}
          </ThemedText>
        ) : null}
      </View>
      <Icon name="chevron-right" size={20} color={theme.textSecondary} />
    </PressableScale>
  );
}
