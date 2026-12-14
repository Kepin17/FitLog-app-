import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming, ZoomIn } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Mascot } from '@/components/mascot';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** "Yah, bukan makanan": Nyala sedih menggeleng, foto bergoyang, plus tebakan AI tentang benda di foto (`what`). */
export function NotFound({ uri, what, onRetry, onManual }: { uri?: string; what?: string; onRetry: () => void; onManual: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const shake = useSharedValue(0);
  useEffect(() => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
    if (!reduce) shake.set(withDelay(250, withSequence(withTiming(-10, { duration: 90 }), withTiming(10, { duration: 140 }), withTiming(-8, { duration: 140 }), withTiming(6, { duration: 120 }), withSpring(0, { damping: 6 }))));
  }, [reduce, shake]);
  const photo = useAnimatedStyle(() => ({ transform: [{ rotate: `${shake.get()}deg` }] }));

  return (
    <Animated.View testID="not-food" entering={FadeIn.duration(220)} exiting={FadeOut.duration(150)} style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: Spacing.four, backgroundColor: 'rgba(7,15,16,0.92)' }]}>
      <View style={{ width: '100%', maxWidth: 360, alignItems: 'center', gap: Spacing.three, padding: Spacing.four, borderRadius: 28, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.nav }}>
        {uri ? (
          <Animated.View style={[{ width: 96, height: 96, borderRadius: 24, overflow: 'hidden', borderWidth: 3, borderColor: theme.border }, photo]}>
            <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" />
          </Animated.View>
        ) : null}
        <Animated.View entering={reduce ? undefined : ZoomIn.delay(150).springify().damping(9)}>
          <Mascot mood="sad" size={88} />
        </Animated.View>
        <ThemedText testID="not-food-title" type="title" style={{ textAlign: 'center' }}>
          Yah, bukan makanan
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          {what ? `Nyala mencium bau "${what}"… tapi itu tidak bisa dimakan, ya.` : 'Nyala sudah mengendus, tapi tidak ketemu makanan di foto ini.'}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          FL Credit tidak terpotong untuk foto ini.
        </ThemedText>
        <View style={{ alignSelf: 'stretch', gap: Spacing.two, marginTop: Spacing.two }}>
          <Button testID="not-food-retry" label="Foto lagi" onPress={onRetry} />
          <Button testID="not-food-manual" variant="secondary" label="Isi manual" onPress={onManual} />
        </View>
      </View>
    </Animated.View>
  );
}
