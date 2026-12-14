import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Platform, StyleSheet, type PressableProps } from 'react-native';

import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { useGradients, useTheme } from '@/hooks/use-theme';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export function Button({ label, variant = 'primary', loading, disabled, style, ...rest }: Props) {
  const theme = useTheme();
  const grad = useGradients();
  const bg = { primary: theme.primary, danger: theme.danger, secondary: theme.backgroundElement }[variant];
  const fg = variant === 'secondary' ? theme.text : theme.onPrimary;
  const off = disabled || loading;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      style={(s) => [
        {
          minHeight: variant === 'secondary' ? 50 : 54,
          borderRadius: variant === 'secondary' ? 20 : 27,
          backgroundColor: variant === 'primary' ? 'transparent' : s.pressed && variant === 'secondary' ? theme.backgroundSelected : bg,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: theme.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: off ? 0.5 : s.pressed ? 0.9 : 1,
          overflow: 'hidden',
          ...(variant === 'primary' && !off ? Platform.select({ ios: { shadowColor: theme.primary, shadowOpacity: 0.35, shadowRadius: 16, shadowOffset: { width: 0, height: 6 } } }) : {}),
        },
        typeof style === 'function' ? style(s) : style,
      ]}
      {...rest}>
      {variant === 'primary' ? <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} /> : null}
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <ThemedText type="heading" style={{ color: fg }}>
          {label}
        </ThemedText>
      )}
    </PressableScale>
  );
}
