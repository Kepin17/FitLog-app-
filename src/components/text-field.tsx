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

/** Field kaca dengan label di dalam kotak (Figma), satuan di kanan, error di bawah. */
export function TextField({ label, error, unit, style, testID, ...rest }: Props) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.one }}>
      <View
        style={{
          paddingHorizontal: Spacing.three,
          paddingVertical: Spacing.two + Spacing.one,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          backgroundColor: theme.backgroundElement,
        }}>
        <ThemedText type="caption" themeColor="textSecondary">
          {label}
        </ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
          <TextInput
            testID={testID}
            accessibilityLabel={label}
            placeholderTextColor={theme.textSecondary}
            selectionColor={theme.primary}
            style={[{ flex: 1, minHeight: 32, paddingVertical: 0, color: theme.text, fontVariant: ['tabular-nums'], ...Type.body }, style]}
            {...rest}
          />
          {unit ? (
            <ThemedText type="body" themeColor="textSecondary">
              {unit}
            </ThemedText>
          ) : null}
        </View>
      </View>
      {error ? (
        <ThemedText type="label" themeColor="danger" testID={testID && `${testID}-error`} accessibilityLiveRegion="polite">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}
