import * as Haptics from 'expo-haptics';
import { useState, type ReactNode } from 'react';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import ReanimatedSwipeable, { type SwipeableMethods } from 'react-native-gesture-handler/ReanimatedSwipeable';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type SwipeAction = { label: string; icon: IconName; danger?: boolean; onPress: () => void; testID?: string };

function Actions({ actions, progress, onDone }: { actions: SwipeAction[]; progress: SharedValue<number>; onDone: () => void }) {
  const theme = useTheme();
  // Baris bertema transparan: tombol harus tersembunyi sampai benar-benar digeser.
  const fade = useAnimatedStyle(() => ({ opacity: interpolate(progress.get(), [0, 0.25, 0.6], [0, 0, 1], 'clamp') }));
  return (
    <Animated.View style={[{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingLeft: Spacing.two }, fade]}>
      {actions.map((a) => {
        const color = a.danger ? theme.danger : theme.primary;
        return (
          <PressableScale
            key={a.label}
            testID={a.testID}
            accessibilityRole="button"
            accessibilityLabel={a.label}
            onPress={() => {
              onDone();
              a.onPress();
            }}
            style={{ width: 54, height: 54, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 16, borderWidth: 1, borderColor: a.danger ? theme.danger : theme.primaryBorder, backgroundColor: theme.backgroundSelected }}>
            <Icon name={a.icon} size={20} color={color} />
            <ThemedText type="caption" style={{ color, fontFamily: Font.bold, fontSize: 11, lineHeight: 14 }}>
              {a.label}
            </ThemedText>
          </PressableScale>
        );
      })}
    </Animated.View>
  );
}

let openRow: SwipeableMethods | null = null; // hanya satu baris terbuka sekaligus

/**
 * Baris yang bisa digeser ke kiri (atau ditahan lama) untuk memunculkan menu aksi cepat.
 * `children` menerima `openMenu` untuk dihubungkan ke `onLongPress` isi baris.
 */
export function SwipeRow({ actions, children, testID }: { actions: SwipeAction[]; children: (openMenu: () => void) => ReactNode; testID?: string }) {
  const [row, setRow] = useState<SwipeableMethods | null>(null); // state (bukan ref) agar aman dipakai saat render

  const openMenu = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    row?.openRight();
  };

  return (
    <ReanimatedSwipeable
      ref={setRow}
      testID={testID}
      friction={2}
      overshootRight={false}
      rightThreshold={36}
      onSwipeableWillOpen={() => {
        if (openRow && openRow !== row) openRow.close();
        openRow = row;
      }}
      onSwipeableClose={() => {
        if (openRow === row) openRow = null;
      }}
      renderRightActions={(progress) => <Actions actions={actions} progress={progress} onDone={() => row?.close()} />}>
      {children(openMenu)}
    </ReanimatedSwipeable>
  );
}
