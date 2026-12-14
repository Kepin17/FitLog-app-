import { View } from 'react-native';

import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Skeleton } from '@/components/skeleton';
import { Spacing } from '@/constants/theme';

/** Kerangka halaman yang menyerupai tata letak aslinya, dipakai selama data dimuat. */

const Header = ({ buttons = 1 }: { buttons?: number }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
    <View style={{ flex: 1, gap: 8 }}>
      <Skeleton w={150} h={30} />
      <Skeleton w={110} h={14} />
    </View>
    {Array.from({ length: buttons }, (_, i) => (
      <Skeleton key={i} w={44} h={44} r={14} />
    ))}
  </View>
);

const Row = () => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, height: 64, paddingHorizontal: Spacing.three, borderRadius: 20 }}>
    <View style={{ flex: 1, gap: 8 }}>
      <Skeleton w="60%" h={16} />
      <Skeleton w="40%" h={12} />
    </View>
    <Skeleton w={64} h={16} />
  </View>
);

const Rows = ({ n }: { n: number }) => (
  <View style={{ gap: Spacing.two }}>
    {Array.from({ length: n }, (_, i) => (
      <Row key={i} />
    ))}
  </View>
);

const Wrap = ({ tabbed, children }: { tabbed?: boolean; children: React.ReactNode }) => (
  <Screen scroll tabbed={tabbed}>
    <View accessible accessibilityLabel="Memuat" accessibilityRole="progressbar" style={{ height: 0 }} />
    {children}
  </Screen>
);

export function DashboardSkeleton() {
  return (
    <Wrap tabbed>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Skeleton w={110} h={28} />
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <Skeleton w={44} h={44} r={22} />
          <Skeleton w={44} h={44} r={14} />
        </View>
      </View>
      <Header buttons={0} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <Skeleton w={76} h={90} r={24} />
        <Skeleton h={64} r={20} style={{ flex: 1 }} />
      </View>
      <Card strong style={{ gap: 16 }}>
        <Skeleton w={110} h={12} />
        <Skeleton w={170} h={44} />
        <Skeleton h={10} r={5} />
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <Skeleton h={48} style={{ flex: 1 }} />
          <Skeleton h={48} style={{ flex: 1 }} />
          <Skeleton h={48} style={{ flex: 1 }} />
        </View>
      </Card>
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <Skeleton h={92} r={22} style={{ flex: 1 }} />
        <Skeleton h={92} r={22} style={{ flex: 1 }} />
      </View>
      <Skeleton h={120} r={24} />
    </Wrap>
  );
}

/** Halaman daftar bertab: judul + tombol, filter, kartu ringkasan, dan baris riwayat. */
export function ListSkeleton({ tabbed, buttons = 2, chart = true }: { tabbed?: boolean; buttons?: number; chart?: boolean }) {
  return (
    <Wrap tabbed={tabbed}>
      <Header buttons={buttons} />
      <View style={{ flexDirection: 'row', gap: Spacing.two }}>
        <Skeleton w={84} h={34} r={17} />
        <Skeleton w={84} h={34} r={17} />
        <Skeleton w={84} h={34} r={17} />
      </View>
      {chart ? (
        <Card strong style={{ gap: 14 }}>
          <Skeleton w={120} h={12} />
          <Skeleton w={150} h={40} />
          <Skeleton h={90} r={14} />
        </Card>
      ) : null}
      <Rows n={chart ? 4 : 6} />
    </Wrap>
  );
}

/** Formulir (tambah/ubah, pengaturan): label + kolom isian + tombol simpan. */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <Wrap>
      <Skeleton w={180} h={30} />
      {Array.from({ length: fields }, (_, i) => (
        <View key={i} style={{ gap: 8 }}>
          <Skeleton w={100} h={12} />
          <Skeleton h={52} r={16} />
        </View>
      ))}
      <Skeleton h={52} r={26} style={{ marginTop: Spacing.three }} />
    </Wrap>
  );
}

/** Halaman detail (makanan/latihan/berat): judul, kartu isi, dua tombol aksi. */
export function DetailSkeleton() {
  return (
    <Wrap>
      <View style={{ gap: 8 }}>
        <Skeleton w="70%" h={30} />
        <Skeleton w={120} h={14} />
      </View>
      <Card style={{ gap: 14 }}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Skeleton w={110} h={14} />
            <Skeleton w={80} h={14} />
          </View>
        ))}
      </Card>
      <Skeleton h={52} r={26} />
      <Skeleton h={52} r={26} />
    </Wrap>
  );
}
