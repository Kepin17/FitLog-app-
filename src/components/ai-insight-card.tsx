import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { AiError, fetchInsight, type Insight } from '@/lib/ai';

const ERRORS = {
  not_configured: 'Analisis AI belum diaktifkan. Admin perlu mengatur kunci DeepSeek di server.',
  no_data: 'Catat makanan atau latihan dulu, lalu coba lagi.',
  no_credits: 'FL Credit bulan ini habis. FL Credit diisi ulang di awal bulan.',
  failed: 'Analisis gagal. Periksa koneksi lalu coba lagi.',
} as const;

/** Kartu analisis AI 7 hari terakhir. Dijalankan manual (satu ketukan) agar tidak memakai kuota tanpa diminta. */
export function AiInsightCard() {
  const theme = useTheme();
  const [data, setData] = useState<Insight | null>(null);
  const [error, setError] = useState<keyof typeof ERRORS>();
  const [detail, setDetail] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    setError(undefined);
    try {
      setData(await fetchInsight());
    } catch (e) {
      setError(e instanceof AiError ? e.kind : 'failed');
      setDetail(e instanceof Error ? (e instanceof AiError ? e.detail : e.message) : undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card testID="dashboard-ai" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
          <Icon name="creation" size={18} color={theme.weight} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24 }}>
            Analisis AI
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Ringkasan 7 hari terakhir
          </ThemedText>
        </View>
      </View>

      {error ? <Notice tone={error === 'no_data' || error === 'no_credits' ? 'primary' : 'danger'}>{detail && error === 'failed' ? `${ERRORS[error]} (${detail})` : ERRORS[error]}</Notice> : null}

      {data ? (
        <Animated.View entering={FadeIn.duration(300)} style={{ gap: Spacing.two }}>
          <ThemedText type="heading">{data.headline}</ThemedText>
          {data.insights.map((t, i) => (
            <Animated.View key={i} entering={FadeInDown.delay(120 * (i + 1)).duration(350)} style={{ flexDirection: 'row', gap: Spacing.two }}>
              <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 8, backgroundColor: theme.primary }} />
              <ThemedText type="body" style={{ flex: 1 }}>
                {t}
              </ThemedText>
            </Animated.View>
          ))}
          <Animated.View entering={FadeInDown.delay(520).duration(350)} style={{ flexDirection: 'row', gap: Spacing.two, padding: Spacing.three, borderRadius: 16, backgroundColor: theme.backgroundSelected }}>
            <Icon name="lightbulb-on-outline" size={20} color={theme.warning} />
            <ThemedText type="label" style={{ flex: 1 }}>
              {data.tip}
            </ThemedText>
          </Animated.View>
          <ThemedText type="caption" themeColor="textSecondary">
            Dibuat AI dari catatanmu; bukan saran medis.
          </ThemedText>
        </Animated.View>
      ) : null}

      <Button testID="dashboard-ai-run" variant={data ? 'secondary' : 'primary'} label={data ? 'Analisis ulang · 2 FL Credit' : 'Analisis minggu ini · 2 FL Credit'} onPress={run} loading={busy} />
    </Card>
  );
}
