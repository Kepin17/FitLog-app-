import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import { Screen } from '@/components/screen';
import { TargetForm } from '@/components/target-form';
import { getTarget, saveTarget } from '@/db/target';
import { formatFixed } from '@/lib/format';
import type { TargetInput } from '@/lib/validate';

const dec = (n: number | null) => (n == null ? '' : String(n).replace('.', ','));

export default function Settings() {
  const db = useSQLiteContext();
  const [initial, setInitial] = useState<TargetInput | null>(null);

  useFocusEffect(
    useCallback(() => {
      getTarget(db).then((t) =>
        setInitial(
          t && {
            calorie: String(t.calorie_target),
            weight: formatFixed(t.start_weight_kg),
            protein: dec(t.protein_target_g),
            carbs: dec(t.carbs_target_g),
            fat: dec(t.fat_target_g),
          },
        ),
      );
    }, [db]),
  );

  if (!initial) return <Screen />;
  return (
    <Screen scroll>
      <TargetForm
        initial={initial}
        submitLabel="Simpan Perubahan"
        onSubmit={async (v) => {
          await saveTarget(db, v);
          router.back();
        }}
      />
    </Screen>
  );
}
