import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import { Icon } from '@/components/icon';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useGradients, useTheme } from '@/hooks/use-theme';

/** Logo FitLog: kotak mint + nama. */
export function BrandMark() {
  const theme = useTheme();
  const grad = useGradients();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two + 2 }}>
      <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="pulse" color={theme.onPrimary} />
      </LinearGradient>
      <ThemedText type="heading" style={{ fontSize: 22, letterSpacing: -0.4 }}>
        FitLog
      </ThemedText>
    </View>
  );
}
