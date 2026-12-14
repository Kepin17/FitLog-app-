
import { pushOnce } from '@/lib/nav-guard';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Notice } from '@/components/notice';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { FoodAiError, planWeek, type PlanCtx, type PlanDay } from '@/lib/ai-food';
import { weekRange } from '@/lib/date';
import { exerciseIcon } from '@/lib/exercises';
import { loadPlan, savePlan } from '@/lib/plan-store';

const ERR = { no_credits: 'FL Credit bulan ini habis. FL Credit diisi ulang di awal bulan.', not_configured: 'Fitur AI belum diaktifkan di server.', failed: 'Gagal membuat rencana. Periksa koneksi lalu coba lagi.', not_food: 'Gagal membuat rencana. Coba lagi.' } as const;
const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const todayName = () => DAYS[(new Date().getDay() + 6) % 7];

/** Rencana latihan mingguan dari AI (2 FL Credit), disimpan per minggu; tiap hari bisa langsung dimulai di stopwatch. */
export function AiPlanCard({ ctx }: { ctx: PlanCtx }) {
  const theme = useTheme();
  const week = weekRange().from;
  const [days, setDays] = useState<PlanDay[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof ERR>();

  useEffect(() => {
    loadPlan(week).then(setDays);
  }, [week]);

  async function run() {
    setBusy(true);
    setError(undefined);
    try {
      const d = await planWeek(ctx);
      setDays(d);
      savePlan(week, d);
    } catch (e) {
      setError(e instanceof FoodAiError ? e.kind : 'failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card testID="ai-plan" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
          <Icon name="creation" size={18} color={theme.weight} />
        </View>
        <View style={{ flex: 1 }}>
          <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24 }}>
            Rencana mingguan AI
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Disusun dari BMI, tujuan, dan riwayat latihanmu · 2 FL Credit
          </ThemedText>
        </View>
      </View>

      {error ? <Notice tone={error === 'no_credits' ? 'primary' : 'danger'}>{ERR[error]}</Notice> : null}

      {days ? (
        <View testID="ai-plan-days" style={{ gap: Spacing.two }}>
          {days.map((d, i) => {
            const today = d.day === todayName();
            return (
              <Animated.View key={d.day} entering={FadeInDown.delay(i * 50).duration(260)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 18, borderWidth: today ? 1.5 : 1, borderColor: today ? theme.primary : theme.border, backgroundColor: d.rest ? 'transparent' : theme.backgroundElement }}>
                <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
                  <Icon name={(d.rest ? 'bed-outline' : exerciseIcon(d.exercise)) as IconName} size={20} color={d.rest ? theme.textSecondary : theme.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <ThemedText type="label" themeColor={today ? 'primary' : 'textSecondary'} style={{ fontFamily: Font.bold }}>
                    {d.day}{today ? ' · hari ini' : ''}
                  </ThemedText>
                  <ThemedText type="body" numberOfLines={1} style={{ fontFamily: Font.bold }}>
                    {d.rest ? 'Istirahat' : `${d.exercise} · ${d.minutes} menit`}
                  </ThemedText>
                  {d.note ? (
                    <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2}>
                      {d.note}
                    </ThemedText>
                  ) : null}
                </View>
                {!d.rest ? (
                  <PressableScale testID={`ai-plan-start-${i}`} accessibilityRole="button" accessibilityLabel={`Mulai ${d.exercise}`} onPress={() => pushOnce({ pathname: '/workout/stopwatch', params: { exercise: d.exercise } })} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary }}>
                    <Icon name="play" size={20} color={theme.onPrimary} />
                  </PressableScale>
                ) : null}
              </Animated.View>
            );
          })}
          <ThemedText type="caption" themeColor="textSecondary">
            Panduan umum, bukan saran medis. Sesuaikan dengan kondisi tubuhmu.
          </ThemedText>
        </View>
      ) : null}

      <Button testID="ai-plan-generate" variant={days ? 'secondary' : 'primary'} label={days ? 'Buat ulang (2 FL Credit)' : 'Buat rencana minggu ini'} onPress={run} loading={busy} />
    </Card>
  );
}
