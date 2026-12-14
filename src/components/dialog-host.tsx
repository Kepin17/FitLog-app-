import { Modal, Pressable, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { closeDialog, useDialog, type DialogState } from '@/lib/dialog';

function tone(d: DialogState, c: ReturnType<typeof useTheme>): { icon: IconName; color: string } {
  if (d.buttons.some((b) => b.style === 'destructive')) return { icon: 'trash-can-outline', color: c.danger };
  if (/gagal|tidak tersedia|diperlukan|terlalu|habis/i.test(d.title)) return { icon: 'alert-circle-outline', color: c.warning };
  if (/tersimpan|diganti|berhasil/i.test(d.title)) return { icon: 'check-circle-outline', color: c.primary };
  return { icon: 'help-circle-outline', color: c.primary };
}

/** Dialog aksi bertema (pengganti Alert bawaan OS): ikon bernada, judul, pesan, 1–3 tombol. Dipasang sekali di root. */
export function DialogHost() {
  const theme = useTheme();
  const d = useDialog();
  if (!d) return null;
  const t = tone(d, theme);
  const row = d.buttons.length <= 2;
  const variant = (b: DialogState['buttons'][number]) => (b.style === 'destructive' ? 'danger' : b.style === 'cancel' ? 'secondary' : 'primary');
  const cancel = d.buttons.find((b) => b.style === 'cancel');
  return (
    <Modal key={d.id} visible transparent animationType="none" statusBarTranslucent onRequestClose={() => {
        if (d.cancelable) closeDialog(cancel);
      }}>
      <Animated.View entering={FadeIn.duration(180)} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: Spacing.four }}>
        <Pressable accessibilityLabel="Tutup" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} onPress={() => d.cancelable && closeDialog(cancel)} />
        <Animated.View
          testID="dialog"
          entering={ZoomIn.duration(200)}
          accessibilityViewIsModal
          style={{ alignSelf: 'center', width: '100%', maxWidth: 380, gap: Spacing.three, padding: Spacing.four, borderRadius: 28, backgroundColor: theme.background, borderWidth: 1, borderColor: theme.border }}>
          <View style={{ alignItems: 'center', gap: Spacing.two }}>
            <View style={{ width: 56, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
              <Icon name={t.icon} size={28} color={t.color} />
            </View>
            <ThemedText type="heading" accessibilityRole="header" style={{ textAlign: 'center' }}>
              {d.title}
            </ThemedText>
            {d.message ? (
              <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
                {d.message}
              </ThemedText>
            ) : null}
          </View>
          <View style={{ flexDirection: row ? 'row' : 'column', gap: Spacing.two }}>
            {d.buttons.map((b, i) => (
              <View key={i} style={row ? { flex: 1 } : undefined}>
                <Button testID={`dialog-${b.style ?? 'default'}-${i}`} variant={variant(b)} label={b.text} onPress={() => closeDialog(b)} />
              </View>
            ))}
          </View>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
}
