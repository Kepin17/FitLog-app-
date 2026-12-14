import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, View, type DimensionValue, type ViewStyle } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useScheme, useTheme } from '@/hooks/use-theme';

type Props = { w?: DimensionValue; h: number; r?: number; style?: ViewStyle };

/** Blok kerangka dengan kilau yang menyapu pelan. Diam bila "kurangi gerakan" aktif. */
export function Skeleton({ w = '100%', h, r = 10, style }: Props) {
  const theme = useTheme();
  const dark = useScheme() === 'dark';
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (reduce) return;
    x.set(withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.quad) }), -1, false));
  }, [reduce, x]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: -width + 2 * width * x.get() }] }));
  const hi = dark ? 'rgba(255,255,255,0.09)' : 'rgba(255,255,255,0.75)';
  const none = dark ? 'rgba(255,255,255,0)' : 'rgba(255,255,255,0)';
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={[{ width: w, height: h, borderRadius: r, backgroundColor: theme.track, overflow: 'hidden' }, style]}>
      {width > 0 && !reduce ? (
        <Animated.View style={[StyleSheet.absoluteFill, { width }, sweep]}>
          <LinearGradient colors={[none, hi, none]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ flex: 1 }} />
        </Animated.View>
      ) : null}
    </View>
  );
}
