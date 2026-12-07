import { View } from 'react-native';
import { Icon } from '@/components/icon';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Logo FitLog: kotak mint + nama. */
export function BrandMark() {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two + 2 }}>
      <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="pulse" color={theme.onPrimary} />
      </View>
      <ThemedText type="heading" style={{ fontSize: 23 }}>
        FitLog
      </ThemedText>
    </View>
  );
}
