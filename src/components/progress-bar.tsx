import { View } from 'react-native';

import { type ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export function ProgressBar({ value, max, color = 'primary' }: { value: number; max: number; color?: ThemeColor }) {
  const theme = useTheme();
  const pct = max > 0 ? Math.min(value / max, 1) * 100 : 0;
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max, now: Math.min(value, max) }}
      style={{ height: 4, borderRadius: 2, backgroundColor: theme.track, overflow: 'hidden' }}>
      <View style={{ width: `${pct}%`, height: '100%', backgroundColor: value > max ? theme.warning : theme[color] }} />
    </View>
  );
}
