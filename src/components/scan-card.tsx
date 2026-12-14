import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const CONF: Record<string, string> = { rendah: 'Keyakinan rendah', sedang: 'Keyakinan sedang', tinggi: 'Keyakinan tinggi' };

/** Ringkasan hasil pindai di atas form makanan: sumber, basis nilai, dan komentar AI. */
export function ScanCard({ source, basis, comment, confidence }: { source: 'barcode' | 'photo'; basis?: string; comment?: string; confidence?: string }) {
  const theme = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(400).springify().damping(18)}>
      <Card strong testID="food-form-scan-card" style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
          <View style={{ width: 34, height: 34, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
            <Icon name={source === 'barcode' ? 'barcode-scan' : 'camera-outline'} size={18} color={theme.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold }}>
              {source === 'barcode' ? 'Produk terdeteksi' : 'Diperkirakan dari foto'}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              {[basis, confidence ? CONF[confidence] : null].filter(Boolean).join(' · ') || 'Periksa dan sesuaikan nilainya'}
            </ThemedText>
          </View>
        </View>
        {comment ? (
          <View style={{ flexDirection: 'row', gap: Spacing.two, padding: Spacing.three, borderRadius: 16, backgroundColor: theme.backgroundSelected }}>
            <Icon name="creation" size={18} color={theme.weight} />
            <ThemedText type="label" style={{ flex: 1 }}>
              {comment}
            </ThemedText>
          </View>
        ) : null}
        <ThemedText type="caption" themeColor="textSecondary">
          Nilai bisa meleset. Periksa dan sesuaikan sebelum menyimpan.
        </ThemedText>
      </Card>
    </Animated.View>
  );
}
