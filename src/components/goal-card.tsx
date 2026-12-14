
import { pushOnce } from '@/lib/nav-guard';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { ProgressBar } from '@/components/progress-bar';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { goalForecast } from '@/lib/calc';
import { diffDays, formatDateLong } from '@/lib/date';
import { formatFixed } from '@/lib/format';

type Props = { points: { date: string; kg: number }[]; start: number; goal: number | null; today: string };

const cell = (label: string, value: string) => (
  <View style={{ flex: 1 }}>
    <ThemedText type="caption" themeColor="textSecondary">
      {label}
    </ThemedText>
    <ThemedText type="heading" style={{ fontSize: 18, lineHeight: 24, fontVariant: ['tabular-nums'] }}>
      {value}
    </ThemedText>
  </View>
);

/** Progres menuju berat tujuan + perkiraan tanggal tercapai (regresi linear tren 30 hari). */
export function GoalCard({ points, start, goal, today }: Props) {
  if (goal == null) {
    return (
      <Card testID="goal-card" style={{ gap: Spacing.two }}>
        <ThemedText type="heading">Berat tujuan</ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Isi berat tujuan untuk melihat progres dan perkiraan kapan tercapai.
        </ThemedText>
        <Button testID="goal-set" variant="secondary" label="Atur berat tujuan" onPress={() => pushOnce('/settings')} />
      </Card>
    );
  }
  const f = goalForecast(points, goal, start, today);
  const latest = points.length ? [...points].sort((a, b) => b.date.localeCompare(a.date))[0].kg : start;
  const weeks = f.etaDate ? Math.max(1, Math.round(diffDays(today, f.etaDate) / 7)) : 0;
  const rate = f.perWeekKg != null ? `${f.perWeekKg > 0 ? '+' : '−'}${formatFixed(Math.abs(f.perWeekKg))} kg/minggu` : '';
  const msg = {
    reached: 'Selamat, berat tujuanmu sudah tercapai! 🎉',
    on: f.etaDate ? `Perkiraan tercapai ${formatDateLong(f.etaDate)} (± ${weeks} minggu lagi) dengan laju ${rate}.` : '',
    slow: `Lajunya (${rate}) terlalu lambat untuk diprediksi. Coba atur ulang kalori atau latihan.`,
    off: `Tren belum menuju tujuan (${rate || 'datar'}). Periksa asupan kalori dan aktivitasmu.`,
    few: 'Catat berat minimal 3 kali dalam 5 hari atau lebih untuk melihat prediksi.',
  }[f.status];

  return (
    <Card testID="goal-card" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <ThemedText type="heading" style={{ flex: 1 }}>
          Berat tujuan
        </ThemedText>
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }} testID="goal-progress">
          {Math.round(f.progress * 100)}%
        </ThemedText>
      </View>
      <ProgressBar value={f.progress * 100} max={100} color={f.status === 'off' ? 'warning' : 'primary'} />
      <View style={{ flexDirection: 'row' }}>
        {cell('Awal', `${formatFixed(start)} kg`)}
        {cell('Sekarang', `${formatFixed(latest)} kg`)}
        {cell('Tujuan', `${formatFixed(goal)} kg`)}
      </View>
      <ThemedText testID="goal-forecast" type="label" themeColor={f.status === 'off' || f.status === 'slow' ? 'warning' : f.status === 'few' ? 'textSecondary' : 'primary'}>
        {msg}
      </ThemedText>
      {f.status !== 'reached' ? (
        <ThemedText type="caption" themeColor="textSecondary">
          {`Sisa ${formatFixed(Math.abs(f.remainingKg))} kg · prediksi dari tren 30 hari, hanya perkiraan.`}
        </ThemedText>
      ) : null}
    </Card>
  );
}
