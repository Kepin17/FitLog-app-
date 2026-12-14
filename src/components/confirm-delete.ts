import { appAlert } from '@/lib/dialog';

/** Dialog konfirmasi hapus (DESIGN.md §5.6). Resolve true bila pengguna memilih Hapus. */
export function confirmDelete(name: string, confirmLabel = 'Hapus'): Promise<boolean> {
  return new Promise((resolve) =>
    appAlert(
      `Hapus "${name}"?`,
      'Data yang dihapus tidak bisa dikembalikan.',
      [
        { text: 'Batal', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: 'destructive', onPress: () => resolve(true) },
      ],
      { cancelable: true },
    ),
  );
}
