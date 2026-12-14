import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = ViewProps & { title?: string; strong?: boolean; onPress?: () => void };

export function Card({ title, strong, onPress, style, children, ...rest }: Props) {
  const theme = useTheme();
  const body = (
    <View
      style={[
        {
          backgroundColor: strong ? theme.surfaceStrong : theme.backgroundElement,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: theme.border,
          padding: Spacing.three,
          gap: Spacing.two,
          overflow: 'hidden',
        },
        style,
      ]}
      {...rest}>
      <LinearGradient
        pointerEvents="none"
        colors={strong ? [theme.strongA, theme.strongB] : [theme.cardA, theme.cardB]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      {title ? <ThemedText type="heading">{title}</ThemedText> : null}
      {children}
    </View>
  );
  if (!onPress) return body;
  return (
    <PressableScale accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.9 : 1 })}>
      {body}
    </PressableScale>
  );
}
