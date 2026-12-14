import { View } from 'react-native';
import { useEffect } from 'react';
import Animated, { useAnimatedProps, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import type { ReactNode } from 'react';

import { type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const ACircle = Animated.createAnimatedComponent(Circle);

type Props = { value: number; max: number; size?: number; stroke?: number; color?: ThemeColor; children?: ReactNode };

/** Lingkaran progres; children dirender di tengah. */
export function ProgressRing({ value, max, size = 112, stroke = 10, color = 'primary', children }: Props) {
  const theme = useTheme();
  const glow = 8; // lebar tambahan cahaya; ruangnya disisihkan agar tidak terpotong tepi SVG
  const r = (size - stroke - glow) / 2;
  const c = 2 * Math.PI * r;
  const ratio = max > 0 ? Math.min(value / max, 1) : 0;
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    p.value = reduce ? ratio : withTiming(ratio, { duration: 900 });
  }, [ratio, reduce, p]);
  // ujung bulat menggambar titik walau panjang 0, jadi disembunyikan saat belum ada progres
  const arc = useAnimatedProps(() => ({ strokeDasharray: `${c * p.value} ${c}`, opacity: p.value > 0.004 ? 1 : 0 }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
      style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Defs>
          <LinearGradient id="ring" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={theme[color]} />
            <Stop offset="1" stopColor={color === 'primary' ? theme.ringEnd : theme[color]} />
          </LinearGradient>
        </Defs>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={theme.track} strokeWidth={stroke} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke={theme[color]} strokeOpacity={0.28} strokeWidth={stroke + glow} strokeLinecap="round" animatedProps={arc} fill="none" />
        <ACircle cx={size / 2} cy={size / 2} r={r} stroke="url(#ring)" strokeWidth={stroke} strokeLinecap="round" animatedProps={arc} fill="none" />
      </Svg>
      {children}
    </View>
  );
}
