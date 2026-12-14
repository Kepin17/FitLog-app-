import type { ReactNode } from 'react';
import { View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';

/** Label huruf besar kecil di atas kelompok isi (satu gaya untuk seluruh form). */
export function SectionLabel({ children }: { children: string }) {
  return (
    <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.8 }}>
      {children}
    </ThemedText>
  );
}

/** Kolom: label → isi dengan jarak tetap (Spacing.two). Jarak antar-section diatur gap induk (Screen = Spacing.three). */
export function Section({ title, children, testID }: { title: string; children: ReactNode; testID?: string }) {
  return (
    <View testID={testID} style={{ gap: Spacing.two }}>
      <SectionLabel>{title}</SectionLabel>
      {children}
    </View>
  );
}
