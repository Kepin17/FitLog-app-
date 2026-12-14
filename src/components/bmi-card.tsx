
import { pushOnce } from '@/lib/nav-guard';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { bmiInfo, type BmiCategory } from '@/lib/calc';
import { formatFixed } from '@/lib/format';

const MIN = 15;
const MAX = 35;
const pos = (v: number) => `${Math.min(100, Math.max(0, ((v - MIN) / (MAX - MIN)) * 100))}%` as const;

/** Bilah skala BMI berwarna (kurang · normal · berlebih · obesitas) dengan penanda nilai. */
export function BmiBar({ value }: { value: number }) {
  const theme = useTheme();
  const segs: [number, number, string][] = [[MIN, 18.5, theme.weight], [18.5, 25, theme.primary], [25, 27, theme.warning], [27, MAX, theme.danger]];
  return (
    <View style={{ height: 22, justifyContent: 'center' }}>
      <View style={{ flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', gap: 2 }}>
        {segs.map(([a, z, col]) => (
          <View key={a} style={{ flex: z - a, backgroundColor: col, opacity: 0.85 }} />
        ))}
      </View>
      <View style={{ position: 'absolute', left: pos(value), marginLeft: -7, width: 14, height: 14, borderRadius: 7, backgroundColor: theme.text, borderWidth: 3, borderColor: theme.background }} />
    </View>
  );
}

/** Kartu BMI: nilai, status sehat/tidak, bilah skala, rentang berat sehat, dan saran. */
export function BmiCard({ kg, cm }: { kg: number; cm: number | null }) {
  const theme = useTheme();
  if (cm == null) {
    return (
      <Card testID="bmi-card" style={{ gap: Spacing.two }}>
        <ThemedText type="heading">BMI & saran</ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Isi tinggi badanmu untuk melihat BMI, status berat badan, dan saran.
        </ThemedText>
        <Button testID="bmi-set-height" variant="secondary" label="Isi tinggi badan" onPress={() => pushOnce('/settings')} />
      </Card>
    );
  }
  const b = bmiInfo(kg, cm);
  const color: Record<BmiCategory, string> = { under: theme.weight, normal: theme.primary, over: theme.warning, obese: theme.danger };
  const c = color[b.category];
  return (
    <Card testID="bmi-card" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <View style={{ flex: 1 }}>
          <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
            INDEKS MASSA TUBUH (BMI)
          </ThemedText>
          <ThemedText type="title" testID="bmi-value" style={{ fontVariant: ['tabular-nums'] }}>
            {formatFixed(b.value)}
          </ThemedText>
        </View>
        <View testID="bmi-status" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 34, borderRadius: 17, backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: c }}>
          <Icon name={b.healthy ? 'check-circle-outline' : 'alert-circle-outline'} size={16} color={c} />
          <ThemedText type="label" style={{ fontFamily: Font.bold, color: c }}>
            {b.label}
          </ThemedText>
        </View>
      </View>

      <BmiBar value={b.value} />

      <ThemedText type="label" themeColor="textSecondary">
        {`Berat sehat untuk ${formatFixed(cm)} cm: ${formatFixed(b.rangeKg.min)}–${formatFixed(b.rangeKg.max)} kg.`}
        {b.deltaKg > 0 ? ` ${b.category === 'under' ? 'Kurang' : 'Lebih'} ${formatFixed(b.deltaKg)} kg.` : ' Beratmu sudah dalam rentang.'}
      </ThemedText>

      <View style={{ gap: Spacing.two }}>
        {b.advice.map((t) => (
          <View key={t} style={{ flexDirection: 'row', gap: Spacing.two }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, marginTop: 8, backgroundColor: c }} />
            <ThemedText type="body" style={{ flex: 1 }}>
              {t}
            </ThemedText>
          </View>
        ))}
      </View>
      <ThemedText type="caption" themeColor="textSecondary">
        BMI adalah panduan umum untuk dewasa; bukan diagnosis. Konsultasikan dengan tenaga kesehatan.
      </ThemedText>
    </Card>
  );
}
