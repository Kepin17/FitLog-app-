import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { EmptyState } from '@/components/empty-state';
import type { SymbolViewProps } from 'expo-symbols';

/** Kerangka layar tab sementara; ganti isinya per fitur. */
export function PlaceholderScreen({ title, icon }: { title: string; icon: SymbolViewProps['name'] }) {
  return (
    <Screen scroll>
      <ScreenHeader title={title} />
      <EmptyState icon={icon} title="Segera hadir" message="Layar ini belum diimplementasikan." />
    </Screen>
  );
}
