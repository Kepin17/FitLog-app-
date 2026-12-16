import { View } from 'react-native';

import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDayMonth, parseDateKey } from '@/lib/date';
import { formatRecord, KIND_LABEL, type BestRecord } from '@/lib/records';

/** Rekor pribadi terbaru (beban, 1RM, jarak, pace). Kosong = tidak tampil. */
export function RecordsCard({ records }: { records: BestRecord[] }) {
  const theme = useTheme();
  if (!records.length) return null;
  return (
    <Card testID="workout-records" style={{ gap: Spacing.two }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
        <Icon name="trophy-outline" size={20} color={theme.warning} />
        <ThemedText type="heading">Rekor pribadi</ThemedText>
      </View>
      {records.map((r) => (
        <View key={r.key} testID={`record-${r.key}`} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
          <View style={{ flex: 1 }}>
            <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold }}>
              {r.label}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
              {`${KIND_LABEL[r.kind]} · ${formatDayMonth(parseDateKey(r.date.slice(0, 10)))}`}
            </ThemedText>
          </View>
          <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold, fontVariant: ['tabular-nums'] }}>
            {formatRecord(r.kind, r.value)}
          </ThemedText>
        </View>
      ))}
    </Card>
  );
}
