import type { ReactNode } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, SlideInDown, useReducedMotion } from 'react-native-reanimated';

import { useTheme } from '@/hooks/use-theme';

/**
 * Bungkus layar form bergaya modal: lapisan latar gelap (scrim) memudar masuk, sementara lembar
 * konten naik dari bawah. Dipakai dengan `presentation: 'transparentModal'` + `animation: 'fade'` di root layout,
 * sehingga layar di belakang tetap terlihat redup.
 */
export function ModalSheet({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  return (
    <View style={{ flex: 1 }}>
      <Animated.View pointerEvents="none" entering={reduce ? undefined : FadeIn.duration(300)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
      <Animated.View
        entering={reduce ? undefined : SlideInDown.duration(380)}
        style={{ flex: 1, marginTop: 28, backgroundColor: theme.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, borderColor: theme.border, overflow: 'hidden' }}>
        {children}
      </Animated.View>
    </View>
  );
}
