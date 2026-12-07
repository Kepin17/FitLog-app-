import { View } from 'react-native';
import type { ReactNode } from 'react';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

/** Judul layar + slot aksi kanan (mis. tombol pengaturan / tambah). */
export function ScreenHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
      <View style={{ flex: 1, gap: Spacing.half }}>
        {subtitle ? (
          <ThemedText type="label" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
        <ThemedText type="title" accessibilityRole="header">
          {title}
        </ThemedText>
      </View>
      {right}
    </View>
  );
}
