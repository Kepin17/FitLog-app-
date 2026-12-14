import { View } from 'react-native';

import { Mascot } from '@/components/mascot';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { mascotState, type MascotInput } from '@/lib/mascot';

/** Nyala + gelembung ucapan yang menyesuaikan streak dan jam. Dipakai di dashboard. */
export function MascotCard(props: MascotInput) {
  const theme = useTheme();
  const { mood, line } = mascotState(props);
  return (
    <View testID="mascot-card" style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
      <Mascot mood={mood} size={76} />
      <View style={{ flex: 1, padding: Spacing.three, borderRadius: 20, borderBottomLeftRadius: 6, backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
        <ThemedText type="label" testID="mascot-line">
          {line}
        </ThemedText>
      </View>
    </View>
  );
}
