import type { ReactNode } from 'react';
import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, SlideInDown } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Cangkang bottom sheet untuk pemilih tanggal / jam: judul, isi, tombol "Terapkan". */
export function PickerSheet({ visible, title, onClose, onApply, children, testID, applyLabel = 'Terapkan' }: { visible: boolean; title: string; onClose: () => void; onApply: () => void; children: ReactNode; testID?: string; applyLabel?: string }) {
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <Animated.View entering={FadeIn.duration(160)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
        <Pressable accessibilityLabel="Tutup" onPress={onClose} style={{ flex: 1 }} />
        <Animated.View
          entering={SlideInDown.duration(260)}
          testID={testID}
          style={{ backgroundColor: theme.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, borderColor: theme.border, padding: Spacing.four, paddingBottom: Spacing.five, gap: Spacing.three }}>
          <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: theme.track }} />
          <ThemedText type="heading">{title}</ThemedText>
          {children}
          <Button testID={testID && `${testID}-apply`} label={applyLabel} onPress={onApply} />
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
