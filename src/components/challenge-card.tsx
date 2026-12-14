import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { ProgressBar } from '@/components/progress-bar';
import { Section } from '@/components/section';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { claimChallenge, type Challenge } from '@/db/rewards';
import type { Tier } from '@/lib/achievements';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';
import { showToast } from '@/lib/toast';

/** Tantangan mingguan: progres, lalu tombol klaim FL Credit saat selesai. `onClaimed` memuat ulang data. */
export function ChallengeCard({ items, onClaimed }: { items: Challenge[]; onClaimed: () => void }) {
  const theme = useTheme();
  const [busy, setBusy] = useState<string>();

  async function claim(c: Challenge) {
    setBusy(c.kind);
    try {
      if (await claimChallenge(c.kind)) showToast('gift-outline', `+${c.reward} FL Credit`, `Hadiah tantangan "${c.title}"`);
      onClaimed();
    } catch {
      appAlert('Gagal mengklaim', 'Periksa koneksi lalu coba lagi.');
    }
    setBusy(undefined);
  }

  const claimedCount = items.filter((c) => c.claimed && c.kind !== 'all').length;
  const total = items.filter((c) => !c.claimed).reduce((t, c) => t + c.reward, 0);
  const tone = (t: Tier) => (t === 'Mudah' ? theme.primary : t === 'Sedang' ? theme.weight : t === 'Sulit' ? theme.warning : theme.workout);

  return (
    <Section title="TANTANGAN MINGGU INI" testID="challenges">
      <ThemedText type="caption" themeColor="textSecondary">
        {`${claimedCount}/5 diklaim · masih ada ${total} FL Credit yang bisa kamu raih minggu ini`}
      </ThemedText>
      {items.map((c) => {
        const done = c.value >= c.goal;
        const col = tone(c.tier);
        return (
          <Card key={c.kind} testID={`challenge-${c.kind}`} style={{ gap: Spacing.two, opacity: c.claimed ? 0.7 : 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <View style={{ width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
                <Icon name={(c.claimed ? 'check-circle-outline' : c.icon) as IconName} size={22} color={c.claimed ? theme.primary : col} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold, flexShrink: 1 }}>
                    {c.title}
                  </ThemedText>
                  <View style={{ paddingHorizontal: 7, height: 18, borderRadius: 9, justifyContent: 'center', borderWidth: 1, borderColor: col }}>
                    <ThemedText type="caption" style={{ color: col, fontSize: 10, lineHeight: 12, fontFamily: Font.bold }}>
                      {c.tier.toUpperCase()}
                    </ThemedText>
                  </View>
                </View>
                <ThemedText type="caption" themeColor="textSecondary">
                  {c.desc}
                </ThemedText>
              </View>
              <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
                +{c.reward}
              </ThemedText>
            </View>
            <ProgressBar value={c.value} max={c.goal} color={done ? 'primary' : 'weight'} />
            {c.claimed ? (
              <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold }}>
                Hadiah sudah diklaim ✓
              </ThemedText>
            ) : done ? (
              <Button testID={`challenge-claim-${c.kind}`} label={`Klaim ${c.reward} FL Credit`} onPress={() => claim(c)} loading={busy === c.kind} />
            ) : (
              <ThemedText type="caption" themeColor="textSecondary">
                {c.value}/{c.goal} {c.unit}
              </ThemedText>
            )}
          </Card>
        );
      })}
    </Section>
  );
}
