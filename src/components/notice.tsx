import { View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Banner pesan (error / info) yang muncul dengan animasi. */
export function Notice({ tone = 'danger', icon, children }: { tone?: Extract<ThemeColor, 'danger' | 'primary' | 'warning'>; icon?: IconName; children: string }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeIn.duration(200)} exiting={FadeOut.duration(150)} accessibilityLiveRegion="polite">
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: Spacing.two,
          padding: Spacing.three,
          borderRadius: Radius.md,
          borderWidth: 1,
          borderColor: theme[tone],
          backgroundColor: theme.backgroundElement,
        }}>
        <Icon name={icon ?? (tone === 'danger' ? 'alert-circle-outline' : 'information-outline')} size={20} color={theme[tone]} />
        <ThemedText type="label" style={{ flex: 1 }}>
          {children}
        </ThemedText>
      </View>
    </Animated.View>
  );
}
