import { router } from 'expo-router';
import { Button } from '@/components/button';
import { LoadFailed } from '@/components/load-state';
import { FormSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { TargetForm } from '@/components/target-form';
import { getTarget, saveTarget } from '@/db/target';
import { formatFixed } from '@/lib/format';
import { useLoad } from '@/hooks/use-load';
import { supabase } from '@/lib/supabase';
import type { TargetInput } from '@/lib/validate';
import { appAlert } from '@/lib/dialog';

const dec = (n: number | null) => (n == null ? '' : String(n).replace('.', ','));

export default function Settings() {
  // Dimuat dengan batas waktu + tombol coba lagi (sebelumnya layar kosong selamanya bila gagal/lambat).
  const { data, error, reload } = useLoad(async () => ({ t: await getTarget() }));
  if (error) return <LoadFailed onRetry={reload} />;
  if (!data) return <FormSkeleton fields={5} />;
  const t = data.t;
  // Belum ada target (null) → formulir kosong, bukan layar kosong.
  const initial: TargetInput | undefined = t
    ? {
        calorie: String(t.calorie_target),
        weight: formatFixed(t.start_weight_kg),
        height: dec(t.height_cm),
        goal: dec(t.goal_weight_kg),
        water: dec(t.water_target_ml),
        protein: dec(t.protein_target_g),
        carbs: dec(t.carbs_target_g),
        fat: dec(t.fat_target_g),
      }
    : undefined;

  return (
    <Screen scroll>
      <TargetForm
        initial={initial}
        submitLabel="Simpan Perubahan"
        onSubmit={async (v) => {
          await saveTarget(v, !t);
          router.back();
        }}
      />
      <Button
        testID="settings-logout"
        variant="secondary"
        label="Keluar"
        onPress={() =>
          appAlert('Keluar dari akun?', 'Kamu perlu masuk lagi untuk melihat datamu.', [
            { text: 'Batal', style: 'cancel' },
            { text: 'Keluar', style: 'destructive', onPress: () => supabase.auth.signOut() },
          ])
        }
      />
    </Screen>
  );
}
