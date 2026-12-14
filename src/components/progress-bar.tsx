import { View } from 'react-native';
import { useEffect } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function ProgressBar({ value, max, color = 'primary' }: { value: number; max: number; color?: ThemeColor }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const pct = max > 0 ? Math.min(value / max, 1) * 100 : 0;
  const w = useSharedValue(0); // mulai dari 0 agar terisi saat pertama tampil
  useEffect(() => {
    w.value = reduce ? pct : withTiming(pct, { duration: 700 });
  }, [pct, reduce, w]);
  const fill = useAnimatedStyle(() => ({ width: `${w.value}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
      style={{ height: 4, borderRadius: 2, backgroundColor: theme.track, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: value > max ? theme.warning : theme[color] }, fill]} />
    </View>
  );
}
