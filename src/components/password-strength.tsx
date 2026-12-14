import { View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useEffect } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { passwordStrength } from '@/lib/validate';

const LABELS = ['', 'Lemah', 'Cukup', 'Kuat', 'Sangat kuat'];

function Seg({ on, color }: { on: boolean; color: string }) {
  const theme = useTheme();
  const p = useSharedValue(0);
  useEffect(() => {
    p.set(withTiming(on ? 1 : 0, { duration: 260 }));
  }, [on, p]);
  const fill = useAnimatedStyle(() => ({ width: `${p.get() * 100}%` }));
  return (
    <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: theme.track, overflow: 'hidden' }}>
      <Animated.View style={[{ height: '100%', backgroundColor: color }, fill]} />
    </View>
  );
}

/** Indikator kekuatan kata sandi (hanya visual; aturan validasi ada di validateNewPassword). */
export function PasswordStrength({ value }: { value: string }) {
  const theme = useTheme();
  const s = passwordStrength(value);
  const color = s <= 1 ? theme.danger : s === 2 ? theme.warning : theme.primary;
  if (!value) return null;
  return (
    <View style={{ gap: Spacing.one }} accessible accessibilityLabel={`Kekuatan kata sandi: ${LABELS[s]}`}>
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[1, 2, 3, 4].map((i) => (
          <Seg key={i} on={s >= i} color={color} />
        ))}
      </View>
      <ThemedText type="caption" style={{ color }}>
        Kekuatan: {LABELS[s]}
      </ThemedText>
    </View>
  );
}
