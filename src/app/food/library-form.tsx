import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { CategoryToggle } from '@/components/category-toggle';
import { confirmDelete } from '@/components/confirm-delete';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { FormSkeleton } from '@/components/skeletons';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import type { Category } from '@/db/food';
import { createLibraryFood, deleteLibraryFood, getLibraryFood, updateLibraryFood } from '@/db/library';
import { appAlert } from '@/lib/dialog';
import { validateLibraryFood, type LibraryInput } from '@/lib/food-library';
import type { FoodErrors } from '@/lib/validate';

const num = (n: number) => String(n).replace('.', ',');

/** Tambah (tanpa ?id) atau edit (?id=) makanan di pustaka. Nilai gizi per satu porsi. */
export default function LibraryForm() {
  const { id: idParam } = useLocalSearchParams<{ id?: string }>();
  const id = idParam ? Number(idParam) : null;
  const [category, setCategory] = useState<Category>('food');
  const [input, setInput] = useState<LibraryInput>({ name: '', calories: '', protein: '', carbs: '', fat: '' });
  const [errors, setErrors] = useState<FoodErrors>({});
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(id == null);

  useEffect(() => {
    if (id == null) return;
    getLibraryFood(id)
      .then((f) => {
        if (!f) return router.back();
        setCategory(f.category);
        setInput({ name: f.name, calories: num(f.calories), protein: num(f.protein), carbs: num(f.carbs), fat: num(f.fat) });
        setLoaded(true);
      })
      .catch(() => router.back());
  }, [id]);

  const set = (k: keyof LibraryInput) => (v: string) => setInput((p) => ({ ...p, [k]: v }));

  async function save() {
    const r = validateLibraryFood(input);
    setErrors(r.errors);
    setError(undefined);
    if (!r.values) return;
    setBusy(true);
    try {
      if (id == null) await createLibraryFood(r.values, category);
      else await updateLibraryFood(id, r.values, category);
      router.back();
    } catch (e) {
      setError(e instanceof Error && e.message === 'duplicate' ? 'Makanan dengan nama dan jenis yang sama sudah ada di pustaka.' : 'Gagal menyimpan. Periksa koneksi lalu coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (id == null || !(await confirmDelete(input.name))) return;
    try {
      await deleteLibraryFood(id);
      router.back();
    } catch {
      appAlert('Gagal menghapus data. Coba lagi.');
    }
  }

  if (!loaded) return <FormSkeleton fields={5} />;
  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {id == null ? 'Tambah ke pustaka' : 'Edit makanan'}
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          Isi nilai gizi untuk satu porsi.
        </ThemedText>
      </View>
      {error ? <Notice>{error}</Notice> : null}
      <CategoryToggle testID="library-form-category" value={category} onChange={setCategory} />
      <Card style={{ gap: Spacing.three }}>
        <TextField testID="library-form-name" label="Nama" icon="food-outline" value={input.name} onChangeText={set('name')} error={errors.name} maxLength={60} />
        <TextField testID="library-form-calories" label="Kalori per porsi" unit="kkal" icon="fire" keyboardType="decimal-pad" value={input.calories} onChangeText={set('calories')} error={errors.calories} />
        <TextField testID="library-form-protein" label="Protein (opsional)" unit="g" keyboardType="decimal-pad" value={input.protein} onChangeText={set('protein')} error={errors.protein} />
        <TextField testID="library-form-carbs" label="Karbohidrat (opsional)" unit="g" keyboardType="decimal-pad" value={input.carbs} onChangeText={set('carbs')} error={errors.carbs} />
        <TextField testID="library-form-fat" label="Lemak (opsional)" unit="g" keyboardType="decimal-pad" value={input.fat} onChangeText={set('fat')} error={errors.fat} />
      </Card>
      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="library-form-save" label="Simpan" onPress={save} loading={busy} />
        {id != null ? <Button testID="library-form-delete" variant="danger" label="Hapus dari pustaka" onPress={remove} /> : null}
      </View>
    </Screen>
  );
}
