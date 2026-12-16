import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, View } from 'react-native';

import { AuthMascot } from '@/components/auth-mascot';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useGradients, useTheme } from '@/hooks/use-theme';
import { setLang, useLang } from '@/lib/i18n';

/** Kepala layar auth: merek kecil di kiri atas, lalu judul besar dan subjudul rata kiri. */
export function AuthHeader({ title, subtitle, mascot }: { title: string; subtitle: string; /** Tampilkan Nyala interaktif di atas judul. */ mascot?: boolean }) {
  const theme = useTheme();
  const grad = useGradients();
  const lang = useLang();
  return (
    <View style={{ gap: Spacing.five, paddingTop: Spacing.three, paddingBottom: Spacing.two }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="pulse" size={20} color={theme.onPrimary} />
        </LinearGradient>
        <ThemedText type="heading" style={{ fontFamily: Font.bold, letterSpacing: -0.3 }}>
          FitLog
        </ThemedText>
        <View testID="auth-language" accessibilityRole="radiogroup" style={{ marginLeft: 'auto', flexDirection: 'row', padding: 2, borderRadius: 999, borderWidth: 1, borderColor: theme.border }}>
          {(['id', 'en'] as const).map((l) => (
            <Pressable key={l} testID={`auth-language-${l}`} accessibilityRole="radio" accessibilityState={{ selected: lang === l }} accessibilityLabel={l === 'id' ? 'Bahasa Indonesia' : 'English'} hitSlop={6} onPress={() => setLang(l)} style={{ minWidth: 36, height: 28, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: lang === l ? theme.primary : 'transparent' }}>
              <ThemedText type="caption" style={{ fontFamily: Font.bold, color: lang === l ? theme.onPrimary : theme.textSecondary }}>
                {l.toUpperCase()}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>
      {mascot ? <AuthMascot /> : null}
      <View style={{ gap: Spacing.two }}>
        <ThemedText type="title" accessibilityRole="header" style={{ fontSize: 30, lineHeight: 36 }}>
          {title}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {subtitle}
        </ThemedText>
      </View>
    </View>
  );
}
