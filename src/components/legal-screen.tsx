import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import type { LegalDoc } from '@/lib/legal';

/** Halaman dokumen hukum: judul, tanggal pembaruan, pengantar, lalu bagian bernomor. */
export function LegalScreen({ doc, testID }: { doc: LegalDoc; testID: string }) {
  return (
    <Screen scroll>
      <View testID={testID} style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {doc.title}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {`Terakhir diperbarui ${doc.updated}`}
        </ThemedText>
      </View>
      <ThemedText type="body" themeColor="textSecondary">
        {doc.intro}
      </ThemedText>
      {doc.sections.map((s, i) => (
        <View key={s.title} style={{ gap: Spacing.two }}>
          <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24 }}>
            {`${i + 1}. ${s.title}`}
          </ThemedText>
          {s.body.map((p) => (
            <ThemedText key={p} type="body" style={{ fontFamily: Font.regular }}>
              {p}
            </ThemedText>
          ))}
        </View>
      ))}
    </Screen>
  );
}
