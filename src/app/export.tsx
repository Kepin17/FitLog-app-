import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { exportCsv, type ExportKind } from '@/lib/export-data';
import { showToast } from '@/lib/toast';

const ITEMS: { kind: ExportKind; label: string; desc: string }[] = [
  { kind: 'food', label: 'Makanan & minuman', desc: 'Semua catatan makan beserta kalori dan makro.' },
  { kind: 'workout', label: 'Latihan', desc: 'Sesi latihan: jenis, durasi, jarak, catatan.' },
  { kind: 'weight', label: 'Berat badan', desc: 'Riwayat berat badan per tanggal.' },
];

/** Ekspor data ke file CSV lalu bagikan/simpan lewat share sheet. */
export default function Export() {
  const [busy, setBusy] = useState<ExportKind | null>(null);

  async function run(kind: ExportKind) {
    setBusy(kind);
    try {
      if (!(await exportCsv(kind))) showToast('information-outline', 'Belum ada data', 'Catat dulu sebelum mengekspor.');
    } catch {
      showToast('alert-circle-outline', 'Gagal mengekspor', 'Periksa koneksi lalu coba lagi.');
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Ekspor data
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Unduh datamu sebagai file CSV yang bisa dibuka di Excel atau Google Sheets.
        </ThemedText>
      </View>
      {ITEMS.map((it) => (
        <Card key={it.kind} style={{ gap: Spacing.two }}>
          <ThemedText type="label">{it.label}</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {it.desc}
          </ThemedText>
          <Button testID={`export-${it.kind}`} label="Ekspor CSV" variant="secondary" loading={busy === it.kind} onPress={() => run(it.kind)} />
        </Card>
      ))}
    </Screen>
  );
}
