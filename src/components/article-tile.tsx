
import { pushOnce } from '@/lib/nav-guard';
import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { KIND_LABEL, type Article } from '@/lib/articles';

const meta = (a: Article) => (a.kind === 'kesehatan' ? `${a.minutes} menit baca` : `${a.minutes} menit · ${a.level === 'pemula' ? 'Pemula' : 'Menengah'}`);

/** Kartu artikel/tutorial. `wide`: kartu vertikal untuk carousel; bawaan: baris untuk daftar. */
export function ArticleTile({ a, wide }: { a: Article; wide?: boolean }) {
  const theme = useTheme();
  const open = () => pushOnce({ pathname: '/learn/[id]', params: { id: a.id } });
  const icon = (
    <View style={{ width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
      <Icon name={a.icon as IconName} size={22} color={theme.primary} />
    </View>
  );
  if (wide) {
    return (
      <PressableScale testID={`article-${a.id}`} accessibilityRole="button" accessibilityLabel={`${a.title}, ${meta(a)}`} onPress={open} style={{ width: 232, minHeight: 168, gap: Spacing.two, padding: Spacing.three, borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          {icon}
          <View style={{ paddingHorizontal: 10, height: 24, borderRadius: 12, justifyContent: 'center', backgroundColor: theme.track }}>
            <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold }}>
              {KIND_LABEL[a.kind]}
            </ThemedText>
          </View>
        </View>
        <ThemedText type="body" numberOfLines={2} style={{ fontFamily: Font.bold }}>
          {a.title}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2} style={{ flex: 1 }}>
          {a.summary}
        </ThemedText>
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
          {meta(a)}
        </ThemedText>
      </PressableScale>
    );
  }
  return (
    <PressableScale testID={`article-${a.id}`} accessibilityRole="button" accessibilityLabel={`${a.title}, ${meta(a)}`} onPress={open} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 20, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
      {icon}
      <View style={{ flex: 1, gap: 2 }}>
        <ThemedText type="body" numberOfLines={1} style={{ fontFamily: Font.bold }}>
          {a.title}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
          {`${KIND_LABEL[a.kind]} · ${meta(a)}`}
        </ThemedText>
      </View>
      <Icon name="chevron-right" size={20} color={theme.textSecondary} />
    </PressableScale>
  );
}
