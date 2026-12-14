import { useRef, useState, type ComponentRef } from 'react';
import { View } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { FoodAiError, reportInsight } from '@/lib/ai-food';
import { LoadFailed } from '@/components/load-state';
import { ReportCard } from '@/components/report-card';
import { Screen } from '@/components/screen';
import { FormSkeleton } from '@/components/skeletons';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { listFoodBetween } from '@/db/food';
import { getTarget } from '@/db/target';
import { listWaterBetween, DEFAULT_WATER_ML } from '@/db/water';
import { listWeights } from '@/db/weight';
import { listWorkoutsBetween } from '@/db/workout';
import { useLoad } from '@/hooks/use-load';
import { useAuth } from '@/lib/auth';
import { formatWeekRange, weekRange, weekDays } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { weeklyReport } from '@/lib/report';

export default function Report() {
  const { session } = useAuth();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const [insight, setInsight] = useState<string>();
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string>();
  const { data, error, reload } = useLoad(async () => {
    const { from, to } = weekRange();
    const [food, workouts, weights, water, t] = await Promise.all([listFoodBetween(from, to), listWorkoutsBetween(from, to), listWeights(), listWaterBetween(from, to), getTarget()]);
    return weeklyReport({ week: weekDays(), food, workouts, weights, water, calorieTarget: t?.calorie_target ?? 2000, waterTarget: t?.water_target_ml ?? DEFAULT_WATER_ML });
  });
  if (error) return <LoadFailed onRetry={reload} />;
  if (!data) return <FormSkeleton />;
  const name = ((session?.user.user_metadata?.full_name as string | undefined) ?? '').trim().split(' ')[0] || (session?.user.email ?? 'kamu').split('@')[0];

  async function makeInsight() {
    if (!data) return;
    setAiBusy(true);
    setAiError(undefined);
    try {
      const { days: _d, headline: _h, ...ctx } = data;
      setInsight(await reportInsight(ctx));
    } catch (e) {
      setAiError(e instanceof FoodAiError ? e.kind : 'failed');
    } finally {
      setAiBusy(false);
    }
  }

  async function share() {
    setBusy(true);
    try {
      const uri = await captureRef(ref, { format: 'png', quality: 1 });
      if (!(await Sharing.isAvailableAsync())) throw new Error('unavailable');
      await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: 'Bagikan laporan mingguan' });
    } catch {
      appAlert('Gagal membagikan', 'Kartu tidak bisa dibagikan di perangkat ini.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <ThemedText type="caption" themeColor="textSecondary">
        Ringkasan minggu berjalan. Bagikan sebagai gambar ke WhatsApp, Instagram, dan lainnya.
      </ThemedText>
      <View style={{ alignItems: 'center' }}>
        <View ref={ref} collapsable={false} testID="report-card">
          <ReportCard r={data} range={formatWeekRange()} name={name} insight={insight} />
        </View>
      </View>
      {aiError ? <Notice tone={aiError === 'no_credits' ? 'primary' : 'danger'}>{aiError === 'no_credits' ? 'FL Credit bulan ini habis.' : 'Gagal membuat insight. Coba lagi.'}</Notice> : null}
      <View style={{ gap: Spacing.three }}>
        <Button testID="report-insight" variant="secondary" label={insight ? 'Buat ulang insight (1 FL Credit)' : 'Tambah insight AI (1 FL Credit)'} onPress={makeInsight} loading={aiBusy} />
        <Button testID="report-share" label="Bagikan kartu" onPress={share} loading={busy} />
      </View>
    </Screen>
  );
}
