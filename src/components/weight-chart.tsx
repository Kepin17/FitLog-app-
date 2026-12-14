import { useState } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Defs, Line, LinearGradient, Path, Stop } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { weightBounds, type WeightPoint } from '@/lib/calc';
import { addDays, formatShortDate } from '@/lib/date';
import { formatFixed } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';

const H = 96;
const PAD_X = 6;
const PAD_Y = 10;

/** Grafik garis berat: area di bawah garis, 3 garis bantu putus-putus, titik terakhir ditandai. Hari tanpa data tidak diisi. */
export function WeightChart({ points, days, today }: { points: WeightPoint[]; days: number; today: string }) {
  const theme = useTheme();
  const [w, setW] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width);
  const { min, max } = weightBounds(points.map((p) => p.kg));
  const px = (x: number) => PAD_X + (days > 1 ? (x / (days - 1)) * (w - PAD_X * 2) : 0);
  const py = (kg: number) => PAD_Y + (1 - (kg - min) / (max - min)) * (H - PAD_Y * 2);
  const line = points.map((p, i) => `${i ? 'L' : 'M'}${px(p.x).toFixed(1)} ${py(p.kg).toFixed(1)}`).join(' ');
  const first = points[0];
  const last = points[points.length - 1];
  const area = points.length > 1 ? `${line} L${px(last.x).toFixed(1)} ${H} L${px(first.x).toFixed(1)} ${H} Z` : '';
  const ticks = [max, (min + max) / 2, min];
  const labelDays = [0, 1, 2, 3].map((i) => Math.round((i * (days - 1)) / 3));

  const summary = last ? `Grafik berat ${days} hari terakhir. Terakhir ${formatFixed(last.kg)} kg${points.length > 1 ? `, dari ${formatFixed(first.kg)} kg` : ''}.` : 'Belum ada data.';

  return (
    <View accessible accessibilityLabel={summary} style={{ gap: 6 }}>
      <View onLayout={onLayout} style={{ height: H }}>
        {w > 0 ? (
          <>
            <Svg width={w} height={H}>
              <Defs>
                <LinearGradient id="wfill" x1="0" y1="0" x2="0" y2="1">
                  <Stop offset="0" stopColor={theme.primary} stopOpacity={0.3} />
                  <Stop offset="1" stopColor={theme.primary} stopOpacity={0} />
                </LinearGradient>
              </Defs>
              {ticks.map((t) => (
                <Line key={t} x1={0} x2={w} y1={py(t)} y2={py(t)} stroke={theme.border} strokeDasharray="4 4" strokeWidth={1} />
              ))}
              {area ? <Path d={area} fill="url(#wfill)" /> : null}
              {points.length > 1 ? <Path d={line} stroke={theme.primary} strokeWidth={2.5} strokeLinejoin="round" strokeLinecap="round" fill="none" /> : null}
              {last ? <Circle cx={px(last.x)} cy={py(last.kg)} r={4} fill={theme.primary} /> : null}
            </Svg>
            {ticks.map((t) => (
              <ThemedText key={t} type="caption" themeColor="textSecondary" style={{ position: 'absolute', left: 0, top: py(t) - 14, fontSize: 10 }}>
                {formatFixed(t, 1)}
              </ThemedText>
            ))}
          </>
        ) : null}
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {labelDays.map((d) => (
          <ThemedText key={d} type="caption" themeColor="textSecondary">
            {formatShortDate(addDays(today, d - (days - 1)))}
          </ThemedText>
        ))}
      </View>
      {points.length < 2 ? (
        <ThemedText type="caption" themeColor="textSecondary">
          Tambah minimal 2 catatan untuk melihat tren.
        </ThemedText>
      ) : null}
    </View>
  );
}
