
import { pushOnce } from '@/lib/nav-guard';
import { Pressable, ScrollView, View } from 'react-native';

import { ArticleTile } from '@/components/article-tile';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { recommend, type RecoCtx } from '@/lib/recommend';

/** Carousel "Rekomendasi latihan" di beranda: artikel/tutorial yang dipilih dari BMI, tujuan, dan riwayat minggu ini. */
export function RecommendCard({ ctx }: { ctx: RecoCtx }) {
  const list = recommend(ctx, 4);
  return (
    <View testID="home-reco" style={{ gap: Spacing.two }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ThemedText type="heading" style={{ flex: 1 }}>
          Rekomendasi latihan
        </ThemedText>
        <Pressable testID="home-reco-all" accessibilityRole="button" hitSlop={8} onPress={() => pushOnce('/learn')}>
          <ThemedText type="label" themeColor="primary" style={{ fontFamily: 'DMSans_700Bold' }}>
            Lihat semua
          </ThemedText>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }} style={{ flexGrow: 0 }}>
        {list.map((a) => (
          <ArticleTile key={a.id} a={a} wide />
        ))}
      </ScrollView>
    </View>
  );
}
