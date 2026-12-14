import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { CountUp } from '@/components/motion';
import { ProgressRing } from '@/components/progress-ring';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { addWater, undoLastWater } from '@/db/water';
import { useTheme } from '@/hooks/use-theme';
import { dateKey } from '@/lib/date';
import { formatNumber } from '@/lib/format';
import { appAlert } from '@/lib/dialog';

const ADDS = [250, 500] as const;
const GLASS = 250;

/** Pelacak air minum: cincin progres, tombol cepat +250/+500 ml, dan batalkan catatan terakhir. Optimistis, dikembalikan bila gagal. */
export function WaterCard({ initialMl, targetMl }: { initialMl: number; targetMl: number }) {
  const theme = useTheme();
  const [ml, setMl] = useState(initialMl);
  const [busy, setBusy] = useState(false);
  const done = ml >= targetMl;

  async function add(n: number) {
    if (busy) return;
    setBusy(true);
    setMl((m) => m + n);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      await addWater(n);
    } catch {
      setMl((m) => m - n);
      appAlert('Gagal mencatat air minum. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }
  async function undo() {
    if (busy || ml === 0) return;
    setBusy(true);
    try {
      const removed = await undoLastWater(dateKey());
      setMl((m) => Math.max(0, m - removed));
    } catch {
      appAlert('Gagal membatalkan. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  const chip = (label: string, onPress: () => void, testID: string, primary?: boolean, icon?: 'undo') => (
    <Pressable key={testID} testID={testID} accessibilityRole="button" accessibilityLabel={label} disabled={busy} onPress={onPress} style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 4, height: 40, paddingHorizontal: 16, borderRadius: 20, backgroundColor: primary ? theme.primary : theme.backgroundSelected, opacity: pressed || busy ? 0.7 : 1 })}>
      {icon ? <Icon name={icon} size={16} color={theme.textSecondary} /> : null}
      <ThemedText type="label" style={{ fontFamily: Font.bold, color: primary ? theme.onPrimary : theme.textSecondary }}>
        {label}
      </ThemedText>
    </Pressable>
  );

  return (
    <Card testID="dashboard-water" style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.four }}>
        <ProgressRing value={ml} max={targetMl} size={96} stroke={9} color={done ? 'primary' : 'weight'}>
          <Icon name={done ? 'check' : 'cup-water'} size={26} color={done ? theme.primary : theme.weight} />
        </ProgressRing>
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
            AIR MINUM HARI INI
          </ThemedText>
          <CountUp value={ml} format={formatNumber} render={(t) => <ThemedText type="title" testID="water-total" style={{ fontVariant: ['tabular-nums'] }}>{`${t} ml`}</ThemedText>} />
          <ThemedText type="label" themeColor="textSecondary">
            {done ? 'Target tercapai 🎉' : `Target ${formatNumber(targetMl)} ml · sisa ${formatNumber(targetMl - ml)} ml`}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {`≈ ${Math.round((ml / GLASS) * 10) / 10} gelas`}
          </ThemedText>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: Spacing.two, flexWrap: 'wrap' }}>
        {ADDS.map((n) => chip(`+${n} ml`, () => add(n), `water-add-${n}`, n === 250))}
        {chip('Batalkan', undo, 'water-undo', false, 'undo')}
      </View>
    </Card>
  );
}
