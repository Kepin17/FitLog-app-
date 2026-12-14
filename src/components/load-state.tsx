import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

/** Layar pengganti saat data gagal dimuat: pesan + tombol coba lagi. */
export function LoadFailed({ onRetry, tabbed }: { onRetry: () => void; tabbed?: boolean }) {
  return (
    <Screen tabbed={tabbed}>
      <EmptyState icon="wifi-off" title="Gagal memuat data" message="Periksa koneksi internetmu lalu coba lagi." actionLabel="Coba lagi" onAction={onRetry} />
    </Screen>
  );
}
