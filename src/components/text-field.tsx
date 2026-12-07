import { TextInput, View, type TextInputProps } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  unit?: string;
};

export function TextField({ label, error, unit, style, testID, ...rest }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.one }}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 48,
          paddingHorizontal: Spacing.three,
          borderRadius: Radius.sm,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          backgroundColor: theme.backgroundElement,
        }}>
        <TextInput
          testID={testID}
          accessibilityLabel={label}
          placeholderTextColor={theme.textSecondary}
          style={[{ flex: 1, color: theme.text, fontVariant: ['tabular-nums'], ...Type.body }, style]}
          {...rest}
        />
        {unit ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {unit}
          </ThemedText>
        ) : null}
      </View>
      {error ? (
        <ThemedText type="label" themeColor="danger" testID={testID && `${testID}-error`} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}
