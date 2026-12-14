import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Colors, Font } from '@/constants/theme';

const C = Colors.dark; // momen merek: selalu gelap, apa pun tema pilihan pengguna
const LOGO = 96; // sama dengan imageWidth splash native agar peralihan mulus
const SHOW_MS = 2000;
const FADE_MS = 400;

/**
 * Splash FitLog yang bersih: logo diam di pusat (persis seperti splash native, jadi tanpa loncatan),
 * nama dan moto memudar naik di bawahnya, lalu seluruh layar memudar ke aplikasi. Tanpa efek lain.
 */
export function SplashOverlay() {
  const reduce = useReducedMotion();
  const { height: H } = useWindowDimensions();
  const [visible, setVisible] = useState(true);
  const out = useSharedValue(1);

  useEffect(() => {
    const show = reduce ? 900 : SHOW_MS;
    const t1 = setTimeout(() => out.set(withTiming(0, { duration: FADE_MS })), show);
    const t2 = setTimeout(() => setVisible(false), show + FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduce, out]);

  const root = useAnimatedStyle(() => ({ opacity: out.get() }));
  if (!visible) return null;
  const enter = (delay: number) => (reduce ? undefined : FadeInDown.delay(delay).duration(500));

  return (
    <Animated.View onLayout={() => SplashScreen.hideAsync().catch(() => {})} style={[StyleSheet.absoluteFill, { backgroundColor: C.background }, root]}>
      <View pointerEvents="none" style={{ ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('@/assets/images/splash-icon.png')} style={{ width: LOGO, height: LOGO }} />
      </View>
      <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: H / 2 + LOGO / 2 + 28, alignItems: 'center', gap: 8, paddingHorizontal: 32 }}>
        <Animated.View entering={enter(300)}>
          <ThemedText style={{ fontFamily: Font.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8, color: C.text }}>FitLog</ThemedText>
        </Animated.View>
        <Animated.View entering={enter(550)}>
          <ThemedText style={{ fontFamily: Font.regular, fontSize: 15, lineHeight: 22, textAlign: 'center', color: C.textSecondary }}>Hidup sehat dimulai dari langkah kecil.</ThemedText>
        </Animated.View>
      </View>
    </Animated.View>
  );
}
