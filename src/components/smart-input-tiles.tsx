import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useGradients, useTheme } from '@/hooks/use-theme';

const TILES: { mode: 'barcode' | 'photo'; icon: IconName; title: string; sub: string }[] = [
  { mode: 'barcode', icon: 'barcode-scan', title: 'Pindai barcode', sub: 'Produk kemasan' },
  { mode: 'photo', icon: 'camera-iris', title: 'Foto makanan', sub: 'Dianalisis AI' },
];

/** Dua pintasan besar di atas form tambah makanan: pindai barcode atau foto makanan. */
export function SmartInputTiles() {
  const theme = useTheme();
  const grad = useGradients();
  return (
    <View style={{ gap: Spacing.three }}>
    <View style={{ flexDirection: 'row', gap: Spacing.three }}>
      {TILES.map((t) => (
        <PressableScale
          key={t.mode}
          testID={`food-form-scan-${t.mode}`}
          accessibilityRole="button"
          accessibilityLabel={`${t.title}, ${t.sub}`}
          onPress={() => router.replace({ pathname: '/food/scan', params: { mode: t.mode } })}
          style={{ flex: 1, minHeight: 124, padding: Spacing.three, borderRadius: 26, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement, overflow: 'hidden', justifyContent: 'space-between' }}>
          <LinearGradient pointerEvents="none" colors={[theme.tileA, theme.tileB]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
          <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name={t.icon} size={24} color={theme.onPrimary} />
          </LinearGradient>
          <View style={{ gap: 2 }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
              {t.title}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {t.sub}
            </ThemedText>
          </View>
        </PressableScale>
      ))}
    </View>
      <PressableScale
        testID="food-form-quick"
        accessibilityRole="button"
        accessibilityLabel="Ketik atau ucapkan, dianalisis AI"
        onPress={() => router.replace('/food/quick')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 26, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
        <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="text-box-edit-outline" size={24} color={theme.onPrimary} />
        </LinearGradient>
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
            Ketik atau ucapkan
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Banyak item sekaligus, dianalisis AI
          </ThemedText>
        </View>
        <Icon name="chevron-right" size={22} color={theme.textSecondary} />
      </PressableScale>
      <PressableScale
        testID="food-form-library"
        accessibilityRole="button"
        accessibilityLabel="Catat ulang dan pustaka makanan"
        onPress={() => router.replace('/food/library')}
        style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 26, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
        <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="history" size={24} color={theme.onPrimary} />
        </LinearGradient>
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
            Catat ulang & pustaka
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Makanan terakhir dan favoritmu, tanpa AI
          </ThemedText>
        </View>
        <Icon name="chevron-right" size={22} color={theme.textSecondary} />
      </PressableScale>
    </View>
  );
}
