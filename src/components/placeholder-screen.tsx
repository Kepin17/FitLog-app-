import { Screen } from '@/components/screen';
import { ScreenHeader } from '@/components/screen-header';
import { EmptyState } from '@/components/empty-state';
import type { IconName } from '@/components/icon';

/** Kerangka layar tab sementara; ganti isinya per fitur. */
export function PlaceholderScreen({ title, icon }: { title: string; icon: IconName }) {
  return (
    <Screen scroll tabbed>
      <ScreenHeader title={title} />
      <EmptyState icon={icon} title="Segera hadir" message="Layar ini belum diimplementasikan." />
    </Screen>
  );
}
