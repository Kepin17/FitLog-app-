import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useScheme, useTheme } from '@/hooks/use-theme';
import { prepareSnapshot } from '@/lib/theme-fade';
import { setThemePref, useThemePref } from '@/lib/theme-pref';

const AnimatedPath = Animated.createAnimatedComponent(Path);
const W = 160;
const H = 130;

/**
 * Saklar 2D gaya sketsa: seorang tokoh doodle menjentik saklar dinding. Ketuk adegan untuk ganti tema:
 * lengan naik (terang) / turun (gelap), bantalan saklar dan LED berganti (timing halus tanpa pantulan). Atas = terang, bawah = gelap.
 */
export function ThemePicker() {
  const theme = useTheme();
  const scheme = useScheme();
  const pref = useThemePref();
  const reduce = useReducedMotion();
  const on = scheme === 'light';
  const p = useSharedValue(on ? 1 : 0); // 1 = terang

  useEffect(() => {
    p.set(withTiming(on ? 1 : 0, { duration: reduce ? 0 : 240, easing: Easing.out(Easing.cubic) })); // timing, bukan pegas: lengan tidak memantul
  }, [on, reduce, p]);

  const armUp = useAnimatedProps(() => ({ opacity: p.get() }));
  const armDown = useAnimatedProps(() => ({ opacity: 1 - p.get() }));
  const topPad = useAnimatedStyle(() => ({ opacity: p.get() }));
  const bottomPad = useAnimatedStyle(() => ({ opacity: 1 - p.get() }));
  const led = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * p.get(), transform: [{ scale: 0.8 + 0.4 * p.get() }] }));
  const rays = useAnimatedStyle(() => ({ opacity: p.get(), transform: [{ scale: 0.6 + 0.4 * p.get() }] }));

  const ink = { stroke: theme.text, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };

  function toggle() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    p.set(withTiming(on ? 0 : 1, { duration: reduce ? 0 : 240, easing: Easing.out(Easing.cubic) })); // langsung bergerak, tidak menunggu tema berganti
    setThemePref(on ? 'dark' : 'light');
  }

  return (
    <Section title="TAMPILAN" testID="theme-picker">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.four, borderRadius: 24, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
        <Pressable
          testID="theme-switch"
          accessibilityRole="switch"
          accessibilityLabel="Mode terang"
          accessibilityState={{ checked: on }}
          onPressIn={prepareSnapshot}
          onPress={toggle}
          style={{ width: W, height: H }}>
          <Svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
            {/* tokoh */}
            <Circle cx="46" cy="32" r="11" {...ink} />
            <Path d="M46 43 46 84" {...ink} />
            <Path d="M46 84 36 114M46 84 58 114" {...ink} />
            <Path d="M46 55 34 72" {...ink} />
            <AnimatedPath d="M46 55 86 38" {...ink} animatedProps={armUp} />
            <AnimatedPath d="M46 55 86 78" {...ink} animatedProps={armDown} />
            {/* plat dinding */}
            <Path d="M96 24h44a8 8 0 0 1 8 8v66a8 8 0 0 1-8 8H96a8 8 0 0 1-8-8V32a8 8 0 0 1 8-8z" {...ink} />
            <Path d="M8 118h144" stroke={theme.border} strokeWidth={3} strokeLinecap="round" />
          </Svg>
          {/* bantalan saklar: setengah atas menyala saat terang, setengah bawah saat gelap */}
          <View style={{ position: 'absolute', left: 104, top: 44, width: 28, height: 48, borderRadius: 8, overflow: 'hidden', borderWidth: 2, borderColor: theme.text }}>
            <Animated.View style={[{ position: 'absolute', top: 0, left: 0, right: 0, height: 24, backgroundColor: theme.primary }, topPad]} />
            <Animated.View style={[{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 24, backgroundColor: theme.textSecondary }, bottomPad]} />
            <View style={{ position: 'absolute', top: 22, left: 3, right: 3, height: 2, borderRadius: 1, backgroundColor: theme.text, opacity: 0.4 }} />
          </View>
          {/* LED + sinar */}
          <Animated.View style={[{ position: 'absolute', left: 114, top: 31, width: 8, height: 8, borderRadius: 4, backgroundColor: theme.warning }, led]} />
          <Animated.View style={[{ position: 'absolute', left: 4, top: 4, width: 26, height: 26, borderRadius: 13, borderWidth: 3, borderColor: theme.warning }, rays]} />
        </Pressable>

        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="heading">{on ? 'Mode terang' : 'Mode gelap'}</ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            Ketuk untuk menjentik saklar.
          </ThemedText>
          <Pressable testID="theme-system" accessibilityRole="button" hitSlop={8} onPress={() => setThemePref('system')} disabled={pref === 'system'} style={{ marginTop: Spacing.two }}>
            <ThemedText type="caption" themeColor={pref === 'system' ? 'textSecondary' : 'primary'} style={{ fontFamily: Font.bold }}>
              {pref === 'system' ? 'Mengikuti pengaturan sistem' : 'Ikuti pengaturan sistem'}
            </ThemedText>
          </Pressable>
        </View>
      </View>
    </Section>
  );
}
