import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

const ARM = 28;
const W = 4;

/** Bingkai bidik: empat sudut mint + garis pindai yang menyapu naik-turun (hanya bila `sweep`). */
export function ScanFrame({ width, height, sweep, locked }: { width: number; height: number; sweep?: boolean; locked?: boolean }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    y.set(0);
    if (sweep && !reduce) y.set(withRepeat(withTiming(1, { duration: 1800, easing: Easing.inOut(Easing.quad) }), -1, true));
  }, [sweep, reduce, y]);
  const line = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() * (height - 4) }], opacity: sweep ? 1 : 0 }));
  const c = locked ? theme.primary : 'rgba(255,255,255,0.9)';
  const corner = (pos: object, b: object) => <View style={[{ position: 'absolute', width: ARM, height: ARM, borderColor: c, borderRadius: 6 }, pos, b]} />;
  return (
    <View style={{ width, height }}>
      {corner({ top: 0, left: 0 }, { borderTopWidth: W, borderLeftWidth: W })}
      {corner({ top: 0, right: 0 }, { borderTopWidth: W, borderRightWidth: W })}
      {corner({ bottom: 0, left: 0 }, { borderBottomWidth: W, borderLeftWidth: W })}
      {corner({ bottom: 0, right: 0 }, { borderBottomWidth: W, borderRightWidth: W })}
      <Animated.View style={[{ position: 'absolute', left: 10, right: 10, top: 0, height: 2, borderRadius: 1, backgroundColor: theme.primary, shadowColor: theme.primary, shadowOpacity: 0.9, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } }, line]} />
    </View>
  );
}
