import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { CountUp } from '@/components/motion';
import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { FoodAnalytics } from '@/lib/calc';
import { formatDateLong, parseDateKey } from '@/lib/date';
import { formatNumber } from '@/lib/format';

const WD = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const CHART_H = 112;

type Metric = 'kcal' | 'protein' | 'carbs' | 'fat';
const METRICS: { key: Metric; label: string; unit: string }[] = [
  { key: 'kcal', label: 'Kalori', unit: 'kkal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Karbo', unit: 'g' },
  { key: 'fat', label: 'Lemak', unit: 'g' },
];

const caption = (t: string) => (
  <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
    {t}
  </ThemedText>
);

/** Segmen yang melebar dari 0 ke persentasenya (animasi). */
export function Seg({ pct, color, delay = 0 }: { pct: number; color: string; delay?: number }) {
  const reduce = useReducedMotion();
  const w = useSharedValue(reduce ? pct : 0);
  useEffect(() => {
    w.set(reduce ? pct : withDelay(delay, withTiming(pct, { duration: 700 })));
  }, [pct, reduce, delay, w]);
  const st = useAnimatedStyle(() => ({ width: `${w.get()}%` }));
  return <Animated.View style={[{ height: '100%', backgroundColor: color }, st]} />;
}

function Stacked({ parts }: { parts: { value: number; color: string }[] }) {
  const theme = useTheme();
  const sum = parts.reduce((s, p) => s + p.value, 0);
  return (
    <View style={{ flexDirection: 'row', height: 12, borderRadius: 6, overflow: 'hidden', backgroundColor: theme.track, gap: 2 }}>
      {sum > 0 ? parts.map((p, i) => <Seg key={i} pct={(p.value / sum) * 100} color={p.color} delay={i * 120} />) : null}
    </View>
  );
}

const Legend = ({ color, label, value }: { color: string; label: string; value: string }) => (
  <View style={{ gap: 2 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: color }} />
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
    <ThemedText type="label" style={{ fontFamily: Font.bold }}>
      {value}
    </ThemedText>
  </View>
);

/** Batang tren: tumbuh dari 0 (berjenjang), bisa diketuk; yang lain meredup saat ada yang dipilih. */
export function Bar({ h, color, dim, selected, label, index, onPress }: { h: number; color: string; dim: boolean; selected: boolean; label: string; index: number; onPress: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const hh = useSharedValue(reduce ? h : 0);
  useEffect(() => {
    hh.set(reduce ? h : withDelay(index * 45, withTiming(h, { duration: 520 })));
  }, [h, index, reduce, hh]);
  const st = useAnimatedStyle(() => ({ height: hh.get() }));
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={{ flex: 1, height: '100%', justifyContent: 'flex-end', alignItems: 'center' }}>
      <Animated.View style={[{ width: '100%', borderRadius: 8, backgroundColor: color, opacity: dim ? 0.3 : 1, borderWidth: selected ? 2 : 0, borderColor: theme.text }, st]} />
    </Pressable>
  );
}

type Props = {
  a: FoodAnalytics;
  target: number | null;
  macroTargets?: { protein: number | null; carbs: number | null; fat: number | null };
  period: 'today' | 'week';
  showSplit: boolean;
  /** hari terpilih di grafik (YYYY-MM-DD) — juga dipakai induk untuk menyaring daftar */
  day: string | null;
  onDay: (d: string | null) => void;
};

/** Analitik interaktif: cincin target, tren yang bisa diganti metrik & diketuk per hari, komposisi, makro, kontributor. */
export function FoodAnalyticsCard({ a, target, macroTargets, period, showSplit, day, onDay }: Props) {
  const theme = useTheme();
  const [metric, setMetric] = useState<Metric>('kcal');
  const week = period === 'week';
  const kcal = Math.round(a.totals.calories);
  const main = week ? a.avgKcal : kcal;
  const pct = target ? Math.round((main / target) * 100) : 0;
  const over = target != null && main > target;
  const left = target != null ? Math.abs(Math.round(target - main)) : 0;

  const m = METRICS.find((x) => x.key === metric)!;
  const mTarget = metric === 'kcal' ? target : macroTargets?.[metric] ?? null;
  const val = (d: FoodAnalytics['days'][number]) => d[metric];
  const max = Math.max(mTarget ?? 0, ...a.days.map(val), 1);
  const sel = day ? a.days.find((d) => d.date === day) : undefined;

  const splitTotal = a.split.food.kcal + a.split.drink.kcal;
  const drinkPct = splitTotal > 0 ? Math.round((a.split.drink.kcal / splitTotal) * 100) : 0;

  const pick = (d: string) => {
    Haptics.selectionAsync().catch(() => {});
    onDay(day === d ? null : d);
  };

  return (
    <Card strong testID="food-summary" style={{ gap: Spacing.four }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.four }}>
        <ProgressRing value={main} max={target ?? 1} size={116} stroke={10} color={over ? 'danger' : 'primary'}>
          <CountUp value={pct} duration={900} render={(t) => <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>{target ? `${t}%` : '–'}</ThemedText>} />
          <ThemedText type="caption" themeColor="textSecondary">
            dari target
          </ThemedText>
        </ProgressRing>
        <View style={{ flex: 1, gap: 2 }}>
          {caption(week ? 'RATA-RATA HARIAN' : 'ASUPAN HARI INI')}
          <CountUp value={main} format={formatNumber} render={(t) => <ThemedText type="title" style={{ fontVariant: ['tabular-nums'] }}>{t}</ThemedText>} />
          <ThemedText type="label" themeColor="textSecondary">
            {target ? `kkal · target ${formatNumber(target)}` : 'kkal'}
          </ThemedText>
          {target ? (
            <ThemedText type="label" themeColor={over ? 'danger' : 'primary'} style={{ fontFamily: Font.bold }}>
              {over ? `Lebih ${formatNumber(left)} kkal` : `Sisa ${formatNumber(left)} kkal`}
            </ThemedText>
          ) : null}
        </View>
      </View>
      <ThemedText type="caption" themeColor="textSecondary" style={{ marginTop: -Spacing.two }}>
        {week ? `${a.loggedDays} dari 7 hari tercatat · total ${formatNumber(kcal)} kkal` : `${a.count} entri tercatat`}
      </ThemedText>

      {week ? (
        <View testID="food-trend" style={{ gap: Spacing.two }}>
          {caption('TREN HARIAN · KETUK BATANG')}
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {METRICS.map((x) => {
              const on = x.key === metric;
              return (
                <Pressable key={x.key} testID={`food-metric-${x.key}`} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => setMetric(x.key)} style={{ paddingHorizontal: 12, height: 30, borderRadius: 15, justifyContent: 'center', backgroundColor: on ? theme.primary : theme.backgroundElement, borderWidth: 1, borderColor: on ? theme.primary : theme.border }}>
                  <ThemedText type="caption" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
                    {x.label}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>
          <View style={{ height: CHART_H }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', height: CHART_H, gap: 6 }}>
              {a.days.map((d, i) => {
                const v = val(d);
                const bad = mTarget != null && v > mTarget;
                return (
                  <Bar key={`${metric}${d.date}`} index={i} h={v === 0 ? 3 : Math.max(6, (v / max) * CHART_H)} color={v === 0 ? theme.track : bad ? theme.danger : theme.primary} dim={day != null && day !== d.date} selected={day === d.date} label={`${formatDateLong(d.date)}: ${v} ${m.unit}`} onPress={() => pick(d.date)} />
                );
              })}
            </View>
            {mTarget ? <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, bottom: (mTarget / max) * CHART_H, height: 1, borderTopWidth: 1, borderStyle: 'dashed', borderColor: theme.textSecondary, opacity: 0.6 }} /> : null}
          </View>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {a.days.map((d) => (
              <ThemedText key={d.date} type="caption" themeColor={day === d.date ? 'primary' : 'textSecondary'} style={{ flex: 1, textAlign: 'center', fontSize: 10, fontFamily: day === d.date ? Font.bold : undefined }}>
                {WD[parseDateKey(d.date).getDay()]}
              </ThemedText>
            ))}
          </View>
          <View testID="food-day-detail" style={{ padding: Spacing.three, borderRadius: 16, backgroundColor: theme.backgroundSelected, gap: 2 }}>
            {sel ? (
              <>
                <ThemedText type="label" themeColor="textSecondary">
                  {formatDateLong(sel.date)}
                </ThemedText>
                <ThemedText type="heading">
                  {formatNumber(val(sel))} {m.unit}
                  {mTarget ? <ThemedText type="label" themeColor="textSecondary">{`  ·  ${Math.round((val(sel) / mTarget) * 100)}% target`}</ThemedText> : null}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {`Makanan ${formatNumber(sel.food)} kkal · Minuman ${formatNumber(sel.drink)} kkal`}
                </ThemedText>
              </>
            ) : (
              <ThemedText type="label" themeColor="textSecondary">
                Ketuk batang untuk melihat detail hari itu dan menyaring daftar di bawah.
              </ThemedText>
            )}
          </View>
        </View>
      ) : null}

      {showSplit && splitTotal > 0 ? (
        <View testID="food-split" style={{ gap: Spacing.two }}>
          {caption('MAKANAN vs MINUMAN')}
          <Stacked parts={[{ value: a.split.food.kcal, color: theme.primary }, { value: a.split.drink.kcal, color: theme.drink }]} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Legend color={theme.primary} label="Makanan" value={`${formatNumber(a.split.food.kcal)} kkal · ${100 - drinkPct}%`} />
            <Legend color={theme.drink} label="Minuman" value={`${formatNumber(a.split.drink.kcal)} kkal · ${drinkPct}%`} />
          </View>
        </View>
      ) : null}

      {a.count > 0 ? (
        <View testID="food-macros" style={{ gap: Spacing.two }}>
          {caption('DISTRIBUSI MAKRO (% ENERGI)')}
          <Stacked parts={[{ value: a.macroPct.protein, color: theme.workout }, { value: a.macroPct.carbs, color: theme.warning }, { value: a.macroPct.fat, color: theme.weight }]} />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Legend color={theme.workout} label="Protein" value={`${a.macroPct.protein}% · ${Math.round(a.totals.protein)} g`} />
            <Legend color={theme.warning} label="Karbo" value={`${a.macroPct.carbs}% · ${Math.round(a.totals.carbs)} g`} />
            <Legend color={theme.weight} label="Lemak" value={`${a.macroPct.fat}% · ${Math.round(a.totals.fat)} g`} />
          </View>
        </View>
      ) : null}

      {a.top.length > 0 ? (
        <View testID="food-top" style={{ gap: Spacing.two }}>
          {caption('KONTRIBUTOR KALORI TERBESAR')}
          {a.top.map((t, i) => (
            <View key={t.name} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', gap: Spacing.two }}>
                <ThemedText type="label" numberOfLines={1} style={{ flex: 1 }}>
                  {`${i + 1}. ${t.name}`}
                </ThemedText>
                <ThemedText type="label" style={{ fontFamily: Font.bold }}>
                  {formatNumber(t.kcal)} kkal
                </ThemedText>
              </View>
              <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.track, overflow: 'hidden' }}>
                <Seg pct={(t.kcal / a.top[0].kcal) * 100} color={theme.primary} delay={i * 120} />
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </Card>
  );
}
