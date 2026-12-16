import { Pressable, TextInput, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { tr, useLang } from '@/lib/i18n';

/** Kotak cari ringkas dengan tombol hapus. */
export function SearchBar({ value, onChange, placeholder, testID }: { value: string; onChange: (v: string) => void; placeholder: string; testID: string }) {
  const theme = useTheme();
  const lang = useLang();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, height: 46, paddingHorizontal: Spacing.three, borderRadius: 23, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
      <Icon name="magnify" size={20} color={theme.textSecondary} />
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChange}
        placeholder={tr(placeholder, lang)}
        placeholderTextColor={theme.textSecondary}
        autoCorrect={false}
        returnKeyType="search"
        maxLength={60}
        accessibilityLabel={tr(placeholder, lang)}
        style={{ flex: 1, color: theme.text, fontFamily: Font.regular, fontSize: 15, paddingVertical: 0 }}
      />
      {value ? (
        <Pressable testID={`${testID}-clear`} accessibilityRole="button" accessibilityLabel={tr('Hapus pencarian', lang)} hitSlop={10} onPress={() => onChange('')}>
          <Icon name="close-circle" size={20} color={theme.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
}
