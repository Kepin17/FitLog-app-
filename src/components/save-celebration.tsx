import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeIn, useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import Svg, { ClipPath, Circle, Defs, Line, Path, Rect } from 'react-native-svg';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Category } from '@/db/food';

const ARect = Animated.createAnimatedComponent(Rect);
const ACircle = Animated.createAnimatedComponent(Circle);
const FILL_MS = 1100;
const TOTAL_MS = 2000;
const GLASS = 'M20 24 H100 L90 142 Q89 152 79 152 H41 Q31 152 30 142 Z';

/**
 * Layar sukses setelah simpan: animasi "sedang makan/minum" (gelas terisi / piring terisi),
 * lalu centang + teks tersimpan, kemudian `onDone` (tutup form).
 */
export function SaveCelebration({ category, name, kcal, onDone }: { category: Category; name: string; kcal: number; onDone: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const drink = category === 'drink';
  const color = drink ? theme.drink : theme.primary;
  const [saved, setSaved] = useState(false);

  const p = useSharedValue(reduce ? 1 : 0); // isi gelas / garis piring
  const pop = useSharedValue(reduce ? 1 : 0); // centang
  const tilt = useSharedValue(0); // ikon garpu-pisau bergoyang

  useEffect(() => {
    p.set(withTiming(1, { duration: reduce ? 0 : FILL_MS, easing: Easing.inOut(Easing.cubic) }));
    if (!reduce) tilt.set(withSequence(withTiming(-14, { duration: 160 }), withTiming(14, { duration: 320 }), withTiming(-10, { duration: 280 }), withTiming(0, { duration: 200 })));
    const t1 = setTimeout(() => {
      setSaved(true);
      pop.set(withSpring(1, { damping: 9, stiffness: 160 }));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, reduce ? 200 : FILL_MS);
    const t2 = setTimeout(onDone, reduce ? 900 : TOTAL_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animasi sekali jalan saat layar muncul
  }, []);

  const liquid = useAnimatedProps(() => ({ y: 152 - 110 * p.get(), height: 110 * p.get() }));
  const C = 2 * Math.PI * 46;
  const plate = useAnimatedProps(() => ({ strokeDasharray: `${C * p.get()} ${C}` }));
  const iconStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${tilt.get()}deg` }, { scale: 0.7 + 0.3 * p.get() }] }));
  const badge = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }], opacity: pop.get() }));

  return (
    <Animated.View testID="save-celebration" entering={FadeIn.duration(220)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.background, alignItems: 'center', justifyContent: 'center', gap: Spacing.four }}>
      <View style={{ width: 160, height: 180, alignItems: 'center', justifyContent: 'center' }}>
        {drink ? (
          <Svg width={120} height={170} viewBox="0 0 120 170">
            <Defs>
              <ClipPath id="glass">
                <Path d={GLASS} />
              </ClipPath>
            </Defs>
            <Line x1={78} y1={8} x2={64} y2={84} stroke={theme.textSecondary} strokeWidth={5} strokeLinecap="round" />
            <ARect x={0} width={120} fill={color} opacity={0.9} clipPath="url(#glass)" animatedProps={liquid} />
            <Path d={GLASS} stroke={theme.text} strokeOpacity={0.8} strokeWidth={4} strokeLinejoin="round" fill="none" />
          </Svg>
        ) : (
          <>
            <Svg width={130} height={130} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }} viewBox="0 0 130 130">
              <Circle cx={65} cy={65} r={46} stroke={theme.track} strokeWidth={8} fill="none" />
              <ACircle cx={65} cy={65} r={46} stroke={color} strokeWidth={8} strokeLinecap="round" fill="none" animatedProps={plate} />
            </Svg>
            <Animated.View style={iconStyle}>
              <Icon name="silverware-fork-knife" size={52} color={color} />
            </Animated.View>
          </>
        )}
        <Animated.View style={[{ position: 'absolute', right: 6, bottom: 8, width: 44, height: 44, borderRadius: 22, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: theme.background }, badge]}>
          <Icon name="check" size={26} color={theme.onPrimary} />
        </Animated.View>
      </View>
      <View style={{ alignItems: 'center', gap: Spacing.one, paddingHorizontal: Spacing.four }}>
        <ThemedText type="title" style={{ textAlign: 'center' }}>
          {saved ? (drink ? 'Minuman tersimpan' : 'Makanan tersimpan') : drink ? 'Sedang minum…' : 'Sedang makan…'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary" numberOfLines={2} style={{ textAlign: 'center' }}>
          {saved ? `${name} · ${Math.round(kcal)} kkal` : name}
        </ThemedText>
      </View>
    </Animated.View>
  );
}
