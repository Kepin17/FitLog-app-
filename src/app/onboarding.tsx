import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { View } from 'react-native';

import { Screen } from '@/components/screen';
import { TargetForm } from '@/components/target-form';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { saveTarget } from '@/db/target';

export default function Onboarding() {
  const db = useSQLiteContext();
  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Atur target
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Isi target harian dan berat badan awal.
        </ThemedText>
      </View>
      <TargetForm
        submitLabel="Simpan dan lanjut"
        secondaryLabel="Kembali"
        onSecondary={() => router.back()}
        onSubmit={async (v) => {
          await saveTarget(db, v);
          // Bersihkan stack (welcome/onboarding) agar tombol back tidak kembali ke sana.
          router.dismissAll();
          router.replace('/(tabs)');
        }}
      />
    </Screen>
  );
}
