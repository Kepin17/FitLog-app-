import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { pushOnce } from '@/lib/nav-guard';
import { useCallback, useState } from 'react';
import { View } from 'react-native';

import { loadFailed } from '@/components/load-error';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { DayPhotos } from '@/components/day-photos';
import { confirmDelete } from '@/components/confirm-delete';
import { ManageSheet } from '@/components/manage-sheet';
import { DetailSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { deleteWeight, getPreviousWeight, getWeight, type WeightEntry } from '@/db/weight';
import { formatDateLong, formatDayMonth, formatTime, parseDateKey } from '@/lib/date';
import { formatDelta, formatFixed } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: Spacing.three, paddingVertical: Spacing.one + 2 }}>
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText type="label" style={{ fontFamily: Font.bold, flexShrink: 1, textAlign: 'right' }}>
        {value}
      </ThemedText>
    </View>
  );
}

export default function WeightDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [w, setW] = useState<WeightEntry | null>(null);
  const [prev, setPrev] = useState<WeightEntry | null>(null);
  const [sheet, setSheet] = useState(false);

  useFocusEffect(
    useCallback(() => {
      getWeight(Number(id)).then(async (r) => {
        if (!r) return router.back();
        setPrev(await getPreviousWeight(r.date));
        setW(r);
      }).catch(loadFailed);
    }, [id]),
  );

  if (!w) return <DetailSkeleton />;
  const entry = w;
  const change = prev ? `${formatDelta(entry.weight_kg - prev.weight_kg)} dari entri lalu` : 'Entri pertama';

  async function remove() {
    setSheet(false);
    if (!(await confirmDelete(`${formatDateLong(entry.date)} · ${formatFixed(entry.weight_kg)} kg`, 'Hapus'))) return;
    try {
      await deleteWeight(entry.id);
      router.back();
    } catch {
      appAlert('Gagal menghapus data. Coba lagi.');
    }
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Detail berat badan
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {formatDayMonth(parseDateKey(entry.date))} · {formatTime(entry.created_at)}
        </ThemedText>
      </View>

      <Card strong testID="weight-detail-card">
        <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
          BERAT BADAN
        </ThemedText>
        <ThemedText type="title" style={{ fontSize: 40, lineHeight: 48 }}>
          {formatFixed(entry.weight_kg)} kg
        </ThemedText>
        <View style={{ height: 1, backgroundColor: theme.border, marginVertical: Spacing.one }} />
        <Row label="Tanggal" value={`${formatDateLong(entry.date)} ${entry.date.slice(0, 4)}`} />
        <Row label="Perubahan" value={change} />
      </Card>

      <DayPhotos date={entry.date} />

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="weight-detail-manage" label="Kelola catatan" onPress={() => setSheet(true)} />
        <Button testID="weight-detail-back" variant="secondary" label="Kembali" onPress={() => router.back()} />
      </View>

      <ManageSheet
        visible={sheet}
        title={`${formatDateLong(entry.date)} · ${formatFixed(entry.weight_kg)} kg`}
        editLabel="Edit berat"
        deleteLabel="Hapus berat"
        onClose={() => setSheet(false)}
        onEdit={() => {
          setSheet(false);
          pushOnce({ pathname: '/weight/form', params: { id: String(entry.id) } });
        }}
        onDelete={remove}
      />
    </Screen>
  );
}
