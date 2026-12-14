import { router, useFocusEffect, type Href } from 'expo-router';
import { pushOnce } from '@/lib/nav-guard';
import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';

import { loadFailed } from '@/components/load-error';
import { AiInsightCard } from '@/components/ai-insight-card';
import { Icon, type IconName } from '@/components/icon';
import { BrandMark } from '@/components/brand-mark';
import { Card } from '@/components/card';
import { CountUp, PressableScale } from '@/components/motion';
import { ProgressBar } from '@/components/progress-bar';
import { ProgressRing } from '@/components/progress-ring';
import { DashboardSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { StatTile } from '@/components/stat-tile';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing, type ThemeColor } from '@/constants/theme';
import { listFoodForDay } from '@/db/food';
import { getChallenges, type Challenge } from '@/db/rewards';
import { getStats } from '@/db/stats';
import { getTarget, type DailyTarget } from '@/db/target';
import { DEFAULT_WATER_ML, getWaterTotal } from '@/db/water';
import { OfflineBanner } from '@/components/offline-banner';
import { cached } from '@/lib/cache';
import { flush, usePending, useSynced } from '@/lib/outbox';
import { pendingWelcome } from '@/lib/welcome';
import { MascotCard } from '@/components/mascot-card';
import type { MascotInput } from '@/lib/mascot';
import { ChallengeCard } from '@/components/challenge-card';
import { ProfileButton } from '@/components/profile-button';
import { RecommendCard } from '@/components/recommend-card';
import { buildReco, type RecoCtx } from '@/lib/recommend';
import { WaterCard } from '@/components/water-card';
import { getLatestWeight } from '@/db/weight';
import { listWorkoutsBetween } from '@/db/workout';
import { totalBurned } from '@/lib/burn';
import { foodTotals, percentOf, remainingCalories, sumSeconds, type Totals } from '@/lib/calc';
import { dateKey, formatDayMonth, weekRange } from '@/lib/date';
import { formatDuration, formatFixed, formatNumber } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';

type Data = {
  target: DailyTarget;
  totals: Totals;
  workoutToday: number;
  burnedToday: number;
  workoutsToday: number;
  weight: { date: string; weight_kg: number } | null;
  waterMl: number;
  streak: number;
  reco: RecoCtx;
  challenges: Challenge[];
  mascot: Omit<MascotInput, 'name' | 'hour'>;
};

async function load(): Promise<Data | null> {
  const target = await getTarget();
  if (!target) return null;
  const today = dateKey();
  const week = weekRange();
  const [food, workouts, weight, waterMl, st] = await Promise.all([listFoodForDay(today), listWorkoutsBetween(week.from, week.to), getLatestWeight(), getWaterTotal(today), getStats().catch(() => null)]);
  const challenges = await getChallenges().catch(() => [] as Challenge[]);
  const todays = workouts.filter((w) => w.date.slice(0, 10) === today);
  return { target, totals: foodTotals(food), workoutToday: sumSeconds(todays), burnedToday: totalBurned(todays, weight?.weight_kg ?? target.start_weight_kg), workoutsToday: todays.length, weight, waterMl, streak: st?.stats.streak ?? 0, challenges, mascot: { streak: st?.stats.streak ?? 0, longest: st?.stats.longest ?? 0, loggedToday: st?.loggedToday ?? false, frozeRecently: st?.frozeRecently ?? false }, reco: buildReco(target, weight?.weight_kg ?? null, workouts).reco };
}

const MACROS: { key: 'protein' | 'carbs' | 'fat'; label: string; target: keyof DailyTarget; color: ThemeColor }[] = [
  { key: 'protein', label: 'Protein', target: 'protein_target_g', color: 'primary' },
  { key: 'carbs', label: 'Karbo', target: 'carbs_target_g', color: 'weight' },
  { key: 'fat', label: 'Lemak', target: 'fat_target_g', color: 'food' },
];

const QUICK: { id: string; label: string; href: Href; icon: IconName; color: ThemeColor }[] = [
  { id: 'food', label: 'Makanan', href: '/food/form', icon: 'silverware-fork-knife', color: 'food' },
  { id: 'workout', label: 'Latihan', href: '/workout/form', icon: 'dumbbell', color: 'workout' },
  { id: 'weight', label: 'Berat', href: '/weight/form', icon: 'scale-bathroom', color: 'weight' },
];

const greeting = () => {
  const h = new Date().getHours();
  return h < 11 ? 'Selamat pagi' : h < 15 ? 'Selamat siang' : h < 19 ? 'Selamat sore' : 'Selamat malam';
};

let giftOffered = false; // sekali per sesi aplikasi
/** Pengguna lama/yang menutup modal sebelum membuka: tawarkan hadiah yang belum dibuka. */
function offerGift() {
  if (giftOffered) return;
  giftOffered = true;
  pendingWelcome()
    .then((n) => n > 0 && pushOnce('/gift'))
    .catch(() => (giftOffered = false));
}

export default function Dashboard() {
  const theme = useTheme();
  const { session } = useAuth();
  const meta = session?.user;
  const name = (((meta?.user_metadata?.full_name as string | undefined) ?? '').trim() || (meta?.email ?? '').split('@')[0] || 'kamu').split(' ')[0];
  const [data, setData] = useState<Data | null>(null);

  const [offline, setOffline] = useState(false);
  const pending = usePending();
  const synced = useSynced();
  const refresh = useCallback(() => {
    cached('dashboard', load)
      .then(({ data: d, stale }) => {
        if (!d) return router.replace('/welcome');
        setData(d);
        setOffline(stale);
        if (!stale) {
          flush().catch(() => {});
          offerGift();
        }
      })
      .catch(loadFailed);
  }, []);
  useFocusEffect(refresh);
  useEffect(() => {
    if (synced > 0) refresh(); // catatan offline baru tersinkron
  }, [synced, refresh]);

  if (!data) return <DashboardSkeleton />;
  const { target, totals, weight } = data;
  const left = remainingCalories(target.calorie_target, totals.calories);
  const over = left < 0;
  const eaten = Math.round(totals.calories);

  return (
    <Screen scroll tabbed>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <BrandMark />
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <ProfileButton />
        </View>
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="label" themeColor="textSecondary">
            {formatDayMonth()}
          </ThemedText>
          <ThemedText type="title" accessibilityRole="header">
            {greeting()}
          </ThemedText>
        </View>
        <PressableScale testID="dashboard-streak" accessibilityRole="button" accessibilityLabel={`${data.streak} hari beruntun`} onPress={() => pushOnce('/profile')} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 38, borderRadius: 19, backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
          <Icon name="fire" size={18} color={data.streak > 0 ? theme.warning : theme.textSecondary} />
          <ThemedText type="label" style={{ fontFamily: Font.bold }}>
            {data.streak} hari
          </ThemedText>
        </PressableScale>
      </View>

      {offline || pending > 0 ? <OfflineBanner offline={offline} /> : null}

      <MascotCard {...data.mascot} name={name} hour={new Date().getHours()} />

      <Card strong testID="dashboard-calorie-summary" style={{ gap: 15, shadowColor: '#041319', shadowOpacity: 0.21, shadowRadius: 22, shadowOffset: { width: 0, height: 7 } }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ gap: 3, flexShrink: 1 }}>
            <ThemedText type="caption" themeColor="primary" style={{ letterSpacing: 0.5 }}>
              KALORI HARI INI
            </ThemedText>
            <CountUp
              value={eaten}
              format={formatNumber}
              render={(t) => (
                <ThemedText type="display" style={{ fontVariant: ['tabular-nums'] }}>
                  {t}
                </ThemedText>
              )}
            />
            <ThemedText type="label" themeColor="textSecondary" style={{ fontSize: 14 }}>
              dari {formatNumber(target.calorie_target)} kkal
            </ThemedText>
            <ThemedText type="label" themeColor={over ? 'warning' : 'primary'} style={{ fontFamily: Font.bold }} testID="dashboard-calorie-left">
              {over ? `Lebih ${formatNumber(-left)} kkal` : `${formatNumber(left)} kkal tersisa`}
            </ThemedText>
          </View>
          <ProgressRing value={eaten} max={target.calorie_target} color={over ? 'warning' : 'primary'}>
            <ThemedText type="heading">{percentOf(eaten, target.calorie_target)}%</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              target
            </ThemedText>
          </ProgressRing>
        </View>
        <View style={{ height: 1, backgroundColor: theme.border }} />
        <View style={{ flexDirection: 'row', gap: Spacing.three }}>
          {MACROS.map((m) => {
            const goal = target[m.target] as number | null;
            const v = Math.round(totals[m.key]);
            return (
              <View key={m.key} style={{ flex: 1, gap: 6 }}>
                <ThemedText type="caption" themeColor="textSecondary">
                  {m.label}
                </ThemedText>
                <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
                  {goal != null ? `${v} / ${formatNumber(goal)} g` : `${v} g`}
                </ThemedText>
                {goal != null ? <ProgressBar value={v} max={goal} color={m.color} /> : null}
              </View>
            );
          })}
        </View>
      </Card>

      <WaterCard key={data.waterMl} initialMl={data.waterMl} targetMl={target.water_target_ml ?? DEFAULT_WATER_ML} />

      <ThemedText type="heading">Aksi cepat</ThemedText>
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        {QUICK.map((q) => (
          <PressableScale key={q.id} testID={`dashboard-quick-${q.id}`} accessibilityRole="button" onPress={() => router.navigate(q.href)} style={({ pressed }) => ({ flex: 1, opacity: pressed ? 0.7 : 1 })}>
            <Card style={{ flex: 1, minHeight: 96, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: Spacing.one, paddingVertical: Spacing.three }}>
              <View style={{ width: 38, height: 38, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
                <Icon name={q.icon} size={20} color={theme[q.color]} />
              </View>
              <ThemedText type="label" numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: Font.bold }}>
                {q.label}
              </ThemedText>
            </Card>
          </PressableScale>
        ))}
      </View>

      <ThemedText type="heading">Progres</ThemedText>
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <PressableScale style={{ flex: 1 }} onPress={() => router.navigate('/workout')} accessibilityRole="button">
          <StatTile icon="dumbbell" tint="workout" label="Latihan hari ini" value={formatDuration(data.workoutToday)} unit={data.burnedToday ? `≈ ${formatNumber(data.burnedToday)} kkal` : undefined} />
        </PressableScale>
        <PressableScale style={{ flex: 1 }} onPress={() => router.navigate('/weight')} accessibilityRole="button">
          <StatTile icon="scale-bathroom" tint="weight" label="Berat terakhir" value={weight ? `${formatFixed(weight.weight_kg)} kg` : '–'} />
        </PressableScale>
      </View>

      {data.challenges.length ? <ChallengeCard items={data.challenges} onClaimed={refresh} /> : null}

      <RecommendCard ctx={data.reco} />

      <AiInsightCard />
    </Screen>
  );
}
