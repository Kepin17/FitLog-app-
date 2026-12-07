import { Modal, Pressable, View } from 'react-native';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  visible: boolean;
  title: string; // mis. "Oat pisang"
  editLabel?: string;
  deleteLabel?: string;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
};

/** Bottom sheet "Kelola catatan": Edit / Hapus / Tutup. */
export function ManageSheet({ visible, title, editLabel = 'Edit catatan', deleteLabel = 'Hapus catatan', onEdit, onDelete, onClose }: Props) {
  const theme = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable accessibilityLabel="Tutup" onPress={onClose} style={{ flex: 1, backgroundColor: '#00000066', justifyContent: 'flex-end' }}>
        <Pressable
          style={{
            backgroundColor: theme.background,
            borderWidth: 1,
            borderColor: theme.border,
            borderTopLeftRadius: Radius.lg,
            borderTopRightRadius: Radius.lg,
            padding: Spacing.three,
            gap: Spacing.two,
          }}>
          <View style={{ gap: Spacing.half, marginBottom: Spacing.two }}>
            <ThemedText type="caption" themeColor="textSecondary">
              Kelola catatan
            </ThemedText>
            <ThemedText type="heading">{title}</ThemedText>
          </View>
          <Button variant="secondary" label={editLabel} onPress={onEdit} testID="manage-edit" />
          <Button variant="danger" label={deleteLabel} onPress={onDelete} testID="manage-delete" />
          <Button variant="secondary" label="Tutup" onPress={onClose} testID="manage-close" />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
