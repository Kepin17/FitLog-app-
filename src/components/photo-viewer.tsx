import { Image } from 'expo-image';
import { Modal, Pressable, View } from 'react-native';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { formatDateLong } from '@/lib/date';
import type { Photo } from '@/lib/photo-util';

/** Tampilan foto penuh dengan tombol tutup dan hapus. */
export function PhotoViewer({ photo, onClose, onDelete }: { photo: Photo | null; onClose: () => void; onDelete: (p: Photo) => void }) {
  return (
    <Modal visible={!!photo} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#000', justifyContent: 'center' }}>
        {photo ? <Image source={{ uri: photo.url }} style={{ width: '100%', height: '78%' }} contentFit="contain" accessibilityLabel={formatDateLong(photo.date)} /> : null}
        <View style={{ position: 'absolute', top: 48, left: Spacing.three, right: Spacing.three, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <ThemedText type="label" style={{ color: '#fff', fontFamily: Font.bold }}>
            {photo ? formatDateLong(photo.date) : ''}
          </ThemedText>
          <Pressable testID="photo-close" accessibilityRole="button" accessibilityLabel="Tutup" hitSlop={12} onPress={onClose}>
            <Icon name="close" size={28} color="#fff" />
          </Pressable>
        </View>
        <View style={{ position: 'absolute', bottom: 40, left: Spacing.four, right: Spacing.four }}>
          <Button testID="photo-delete" variant="secondary" label="Hapus foto" onPress={() => photo && onDelete(photo)} />
        </View>
      </View>
    </Modal>
  );
}
