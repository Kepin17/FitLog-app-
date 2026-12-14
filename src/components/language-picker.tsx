import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { type Lang, setLang, useLang } from '@/lib/i18n';

const LANGS: { id: Lang; code: string; name: string }[] = [
  { id: 'id', code: 'ID', name: 'Bahasa Indonesia' },
  { id: 'en', code: 'EN', name: 'English' },
];

/** Dua kartu pilihan bahasa (Indonesia / English), berlaku langsung. */
export function LanguagePicker() {
  const theme = useTheme();
  const lang = useLang();
  return (
    <Section title="BAHASA / LANGUAGE" testID="profile-language">
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {LANGS.map((l) => {
          const on = l.id === lang;
          return (
            <Pressable
              key={l.id}
              testID={`language-${l.id}`}
              accessibilityRole="radio"
              accessibilityState={{ selected: on }}
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setLang(l.id);
              }}
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, padding: Spacing.three, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? theme.primary : theme.border, backgroundColor: on ? theme.backgroundSelected : theme.backgroundElement }}>
              <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: on ? theme.primary : theme.backgroundSelected }}>
                <ThemedText type="caption" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
                  {l.code}
                </ThemedText>
              </View>
              <ThemedText type="label" numberOfLines={1} style={{ flex: 1, fontFamily: on ? Font.bold : Font.medium }}>
                {l.name}
              </ThemedText>
              {on ? <Icon name="check-circle" size={20} color={theme.primary} /> : null}
            </Pressable>
          );
        })}
      </View>
    </Section>
  );
}
