import { Alert } from 'react-native';

/** Dialog konfirmasi hapus (DESIGN.md §5.6). Resolve true bila pengguna memilih Hapus. */
export function confirmDelete(name: string, confirmLabel = 'Hapus'): Promise<boolean> {
  return new Promise((resolve) =>
    Alert.alert(
      `Hapus "${name}"?`,
      'Data yang dihapus tidak bisa dikembalikan.',
      [
        { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    ),
  );
}
