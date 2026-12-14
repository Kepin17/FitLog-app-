import { View } from 'react-native';
import type { ReactNode } from 'react';

import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = { title: string; subtitle?: string; trailing?: ReactNode; onPress?: () => void; onLongPress?: () => void; testID?: string };

export function ListRow({ title, subtitle, trailing, onPress, onLongPress, testID }: Props) {
  const theme = useTheme();
  return (
    <PressableScale
      testID={testID}
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      onLongPress={onLongPress}
      delayLongPress={350}
      style={({ pressed }) => ({
        minHeight: 64,
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.three,
        paddingVertical: Spacing.two + Spacing.one,
        paddingHorizontal: Spacing.three,
        borderRadius: Radius.lg,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
      })}>
      <View style={{ flex: 1 }}>
        <ThemedText type="body" numberOfLines={1} style={{ fontFamily: Font.bold }}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1} style={{ fontSize: 12, marginTop: 2 }}>
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {trailing}
    </PressableScale>
  );
}
