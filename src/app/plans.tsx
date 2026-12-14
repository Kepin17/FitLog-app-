import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { SportThemePreview } from '@/components/sport-theme-preview';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { showToast } from '@/lib/toast';

type Billing = 'month' | 'year';
type Plan = { id: 'free' | 'plus'; name: string; tag: string; price: Record<Billing, string>; perks: { icon: IconName; text: string }[] };

// Tampilan contoh saja: tidak terhubung ke pembayaran, kredit, atau fitur apa pun.
const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Gratis',
    tag: 'Untuk mulai mencatat',
    price: { month: 'Rp0', year: 'Rp0' },
    perks: [
      { icon: 'silverware-fork-knife', text: 'Catat makanan, latihan, dan berat tanpa batas' },
      { icon: 'creation', text: '150 FL Credit AI per bulan' },
      { icon: 'chart-line', text: 'Dashboard dan laporan mingguan' },
      { icon: 'bell-outline', text: 'Pengingat harian' },
    ],
  },
  {
    id: 'plus',
    name: 'Plus',
    tag: 'Untuk yang serius berprogres',
    price: { month: 'Rp29.000', year: 'Rp249.000' },
    perks: [
      { icon: 'creation', text: '600 FL Credit AI per bulan' },
      { icon: 'camera-outline', text: 'Analisis foto prioritas dan lebih akurat' },
      { icon: 'download-outline', text: 'Ekspor data tanpa batas dan cadangan otomatis' },
      { icon: 'image-multiple-outline', text: 'Foto progres tubuh dan perbandingan' },
      { icon: 'palette-outline', text: 'Tema dan kartu laporan eksklusif' },
    ],
  },
];

/** Layar paket (mockup): hanya tampilan; tombol tidak memproses pembayaran dan tidak mengubah kuota apa pun. */
export default function Plans() {
  const theme = useTheme();
  const [billing, setBilling] = useState<Billing>('month');
  const demo = () => showToast('information-outline', 'Tampilan contoh', 'Paket berbayar belum tersedia. Ini hanya gambaran.');

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Paket
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Gambaran paket FitLog ke depan.
        </ThemedText>
      </View>

      <View testID="plans-demo-note" style={{ flexDirection: 'row', gap: Spacing.two, alignItems: 'center', padding: Spacing.three, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundSelected }}>
        <Icon name="information-outline" size={20} color={theme.primary} />
        <ThemedText type="caption" themeColor="textSecondary" style={{ flex: 1 }}>
          Tampilan contoh. Belum ada pembayaran, dan paket ini tidak memengaruhi FL Credit atau fitur akunmu.
        </ThemedText>
      </View>

      <SegmentedControl testID="plans-billing" value={billing} onChange={setBilling} options={[{ value: 'month', label: 'Bulanan' }, { value: 'year', label: 'Tahunan (hemat 28%)' }]} />

      <View style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <ThemedText type="heading">Tema olahraga</ThemedText>
          <View style={{ paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, backgroundColor: theme.primary }}>
            <ThemedText type="caption" style={{ fontFamily: Font.bold, color: theme.onPrimary }}>
              Plus
            </ThemedText>
          </View>
        </View>
        <ThemedText type="caption" themeColor="textSecondary">
          Pratinjau saja. Tema aplikasimu tidak berubah.
        </ThemedText>
        <SportThemePreview onApply={(n) => showToast('palette-outline', `Tema ${n}`, 'Tampilan contoh. Tema berbayar belum tersedia.')} />
      </View>

      {PLANS.map((p) => {
        const plus = p.id === 'plus';
        return (
          <Card key={p.id} strong={plus} testID={`plan-${p.id}`} style={{ gap: Spacing.three }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <View>
                <ThemedText type="heading">{p.name}</ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {p.tag}
                </ThemedText>
              </View>
              {plus ? (
                <View style={{ paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: theme.primary }}>
                  <ThemedText type="caption" style={{ fontFamily: Font.bold, color: theme.onPrimary }}>
                    Populer
                  </ThemedText>
                </View>
              ) : null}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: Spacing.one }}>
              <ThemedText type="title" style={{ fontSize: 34, lineHeight: 40 }}>
                {p.price[billing]}
              </ThemedText>
              <ThemedText type="body" themeColor="textSecondary">
                {p.id === 'free' ? 'selamanya' : billing === 'month' ? '/ bulan' : '/ tahun'}
              </ThemedText>
            </View>
            <View style={{ gap: Spacing.two }}>
              {p.perks.map((k) => (
                <View key={k.text} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                  <Icon name={k.icon} size={18} color={theme.primary} />
                  <ThemedText type="label" style={{ flex: 1 }}>
                    {k.text}
                  </ThemedText>
                </View>
              ))}
            </View>
            {plus ? <Button testID="plan-plus-cta" label="Coba Plus" onPress={demo} /> : <Button testID="plan-free-current" variant="secondary" label="Paket kamu saat ini" disabled />}
          </Card>
        );
      })}
    </Screen>
  );
}
