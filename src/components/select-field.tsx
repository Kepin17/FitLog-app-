import { useState } from 'react';
import { Modal, Pressable, View } from 'react-native';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props<T extends string> = {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (v: T) => void;
  testID?: string;
};

/** Field pilihan bergaya TextField; membuka bottom sheet daftar opsi. */
export function SelectField<T extends string>({ label, value, options, onChange, testID }: Props<T>) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const current = options.find((o) => o.value === value)?.label ?? '';
  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current}`}
        onPress={() => setOpen(true)}
        style={({ pressed }) => ({
          paddingHorizontal: Spacing.three,
          paddingVertical: Spacing.two + Spacing.one,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
        })}>
        <ThemedText type="caption" themeColor="textSecondary">
          {label}
        </ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'center', minHeight: 32 }}>
          <ThemedText type="body" style={{ flex: 1 }} numberOfLines={1}>
            {current}
          </ThemedText>
          <Icon name="chevron-down" size={18} color={theme.textSecondary} />
        </View>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable accessibilityLabel="Tutup" onPress={() => setOpen(false)} style={{ flex: 1, backgroundColor: '#00000088', justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: theme.background,
              borderWidth: 1,
              borderColor: theme.border,
              borderTopLeftRadius: Radius.lg,
              borderTopRightRadius: Radius.lg,
              padding: Spacing.three,
              paddingBottom: Spacing.five,
              gap: Spacing.two,
            }}>
            <ThemedText type="label" themeColor="textSecondary">
              {label}
            </ThemedText>
            {options.map((o) => {
              const on = o.value === value;
              return (
                <Pressable
                  key={o.value}
                  testID={testID && `${testID}-${o.value}`}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  style={{
                    minHeight: 52,
                    flexDirection: 'row',
                    alignItems: 'center',
                    paddingHorizontal: Spacing.three,
                    borderRadius: Radius.md,
                    backgroundColor: on ? theme.backgroundSelected : theme.backgroundElement,
                  }}>
                  <ThemedText type="body" themeColor={on ? 'primary' : 'text'} style={{ flex: 1 }}>
                    {o.label}
                  </ThemedText>
                  {on ? <Icon name="check" size={20} color={theme.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </>
  );
}
