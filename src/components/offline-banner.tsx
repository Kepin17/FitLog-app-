import { View } from 'react-native';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { flush, usePending } from '@/lib/outbox';
import { showToast } from '@/lib/toast';

/** Pita status: mode offline (menampilkan data terakhir) dan/atau catatan yang menunggu sinkron. Tidak tampil bila normal. */
export function OfflineBanner({ offline }: { offline: boolean }) {
  const theme = useTheme();
  const pending = usePending();
  if (!offline && pending === 0) return null;
  async function sync() {
    const n = await flush();
    showToast(n ? 'cloud-check-outline' : 'cloud-off-outline', n ? 'Tersinkron' : 'Belum tersambung', n ? `${n} catatan terkirim.` : 'Coba lagi saat internet tersedia.');
  }
  return (
    <View testID="offline-banner" style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, paddingVertical: Spacing.two, borderRadius: 16, backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.border }}>
      <Icon name={offline ? 'cloud-off-outline' : 'cloud-upload-outline'} size={18} color={theme.warning} />
      <View style={{ flex: 1 }}>
        <ThemedText type="caption" style={{ fontFamily: Font.bold }}>
          {offline ? 'Mode offline · menampilkan data terakhir' : 'Menunggu sinkron'}
        </ThemedText>
        {pending > 0 ? (
          <ThemedText type="caption" themeColor="textSecondary">
            {`${pending} catatan tersimpan di perangkat`}
          </ThemedText>
        ) : null}
      </View>
      {pending > 0 ? (
        <PressableScale testID="offline-sync" accessibilityRole="button" onPress={sync} hitSlop={8}>
          <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
            Sinkronkan
          </ThemedText>
        </PressableScale>
      ) : null}
    </View>
  );
}
