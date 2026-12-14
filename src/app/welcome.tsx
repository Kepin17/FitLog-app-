
import { pushOnce } from '@/lib/nav-guard';
import { View } from 'react-native';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { BrandMark } from '@/components/brand-mark';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Layar sambutan "Mulai" (Figma). Menuju /onboarding. */
export default function Welcome() {
  const theme = useTheme();
  return (
    <Screen>
      <BrandMark />
      <View
        style={{
          height: 300,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.backgroundElement,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}>
        <Svg width={300} height={200} viewBox="0 0 300 200" accessibilityElementsHidden>
          {[28, 52, 76, 100].map((r) => (
            <Circle key={r} cx={150} cy={100} r={r} stroke={theme.border} strokeWidth={1} fill="none" />
          ))}
          <Polyline points="10,140 50,140 90,70 120,150 150,70 180,125 290,125" stroke={theme.primary} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </Svg>
      </View>
      <View style={{ gap: Spacing.two }}>
        <ThemedText type="title" accessibilityRole="header">
          Kebugaran harianmu{'\n'}
          <ThemedText type="title" themeColor="primary">
            dalam satu catatan.
          </ThemedText>
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Catat makanan, latihan, dan berat badan. Lihat progresmu dari hari ke hari.
        </ThemedText>
      </View>
      <View style={{ flex: 1, justifyContent: 'flex-end' }}>
        <Button testID="welcome-start" label="Mulai atur target" onPress={() => pushOnce('/onboarding')} />
      </View>
    </Screen>
  );
}
