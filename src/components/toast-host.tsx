import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, FadeOutUp, SlideInUp } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { dismissToast, useToast } from '@/lib/toast';

/** Toast perayaan: kartu kecil meluncur dari atas, hilang sendiri setelah 3,5 dtk atau saat diketuk. Dipasang sekali di root. */
export function ToastHost() {
  const theme = useTheme();
  const { top } = useSafeAreaInsets();
  const t = useToast();
  const id = t?.id;

  useEffect(() => {
    if (id == null) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const timer = setTimeout(dismissToast, 3500);
    return () => clearTimeout(timer);
  }, [id]);

  if (!t) return null;
  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', top: top + Spacing.two, left: Spacing.three, right: Spacing.three, alignItems: 'center' }}>
      <Animated.View key={t.id} entering={SlideInUp.duration(320).easing(Easing.out(Easing.cubic))} exiting={FadeOutUp.duration(160)} style={{ width: '100%', maxWidth: 420 }}>
        <Pressable testID="toast" accessibilityRole="alert" accessibilityLabel={`${t.title}. ${t.message ?? ''}`} onPress={dismissToast} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 20, backgroundColor: theme.background, overflow: 'hidden', borderWidth: 1, borderColor: theme.primary, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 8 }}>
          {/* latar solid + lapisan kaca: permukaan 'backgroundElement' transparan, jadi toast tembus pandang bila dipakai sendiri */}
          <View pointerEvents="none" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.backgroundElement }} />
          <View style={{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
            <Icon name={t.icon as IconName} size={24} color={theme.warning} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold }}>
              {t.title}
            </ThemedText>
            {t.message ? (
              <ThemedText type="caption" themeColor="textSecondary">
                {t.message}
              </ThemedText>
            ) : null}
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}
