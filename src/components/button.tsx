import { ActivityIndicator, Pressable, type PressableProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

type Props = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: 'primary' | 'secondary' | 'danger';
  loading?: boolean;
};

export function Button({ label, variant = 'primary', loading, disabled, style, ...rest }: Props) {
  const theme = useTheme();
  const bg = { primary: theme.primary, danger: theme.danger, secondary: theme.backgroundElement }[variant];
  const fg = variant === 'secondary' ? theme.text : theme.onPrimary;
  const off = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!off, busy: !!loading }}
      disabled={off}
      style={(s) => [
        {
          minHeight: variant === 'secondary' ? 50 : 54,
          borderRadius: variant === 'secondary' ? 20 : 27,
          backgroundColor: s.pressed && variant === 'secondary' ? theme.backgroundSelected : bg,
          borderWidth: variant === 'secondary' ? 1 : 0,
          borderColor: theme.border,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: off ? 0.5 : s.pressed ? 0.85 : 1,
        },
        typeof style === 'function' ? style(s) : style,
      ]}
      {...rest}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <ThemedText type="heading" style={{ color: fg }}>
          {label}
        </ThemedText>
      )}
    </Pressable>
  );
}
