import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { SelectField } from '@/components/select-field';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { createFood, getFood, MEALS, updateFood, type MealType } from '@/db/food';
import { dateKey, formatTime } from '@/lib/date';
import { validateFood, type FoodErrors, type FoodInput } from '@/lib/validate';

const num = (n: number) => String(n).replace('.', ',');

/** Waktu makan default menurut jam sekarang. */
function mealForNow(): MealType {
  const h = new Date().getHours();
  return h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack';
}

/** Tambah (tanpa ?id) atau edit (?id=) makanan. ?meal= mengisi waktu makan. */
export default function FoodForm() {
  const db = useSQLiteContext();
  const params = useLocalSearchParams<{ id?: string; meal?: MealType }>();
  const id = params.id ? Number(params.id) : null;
  const [day, setDay] = useState(dateKey());
  const [input, setInput] = useState<FoodInput>(() => ({
    name: '',
    meal: params.meal ?? mealForNow(),
    time: formatTime(`0000-00-00T${new Date().toTimeString().slice(0, 5)}`),
    calories: '',
    servings: '1',
    protein: '',
    carbs: '',
    fat: '',
  }));
  const [errors, setErrors] = useState<FoodErrors>({});
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(id == null);

  useEffect(() => {
    if (id == null) return;
    getFood(db, id).then((f) => {
      if (!f) return router.back();
      setDay(f.date.slice(0, 10));
      setInput({
        name: f.name,
        meal: f.meal_type,
        time: formatTime(f.date),
        calories: num(f.calories),
        servings: num(f.servings),
        protein: num(f.protein_g),
        carbs: num(f.carbs_g),
        fat: num(f.fat_g),
      });
      setLoaded(true);
    });
  }, [db, id]);

  const set = (k: keyof FoodInput) => (v: string) => setInput((p) => ({ ...p, [k]: v }));

  async function save() {
    const res = validateFood(input);
    setErrors(res.errors);
    if (!res.values) return;
    setSaving(true);
    try {
      const meal = input.meal as MealType;
      if (id == null) await createFood(db, day, meal, res.values);
      else await updateFood(db, id, day, meal, res.values);
      router.back();
    } catch {
      Alert.alert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return <Screen />;
  const half = { flex: 1 } as const;

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {id == null ? 'Tambah makanan' : 'Edit makanan'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {id == null ? 'Isi detail makanan dan jumlah porsi.' : 'Ubah detail entri makanan.'}
        </ThemedText>
      </View>

      <TextField testID="food-form-name" label="Nama makanan • wajib" placeholder="Contoh: Nasi ayam" maxLength={60} value={input.name} onChangeText={set('name')} error={errors.name} />
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <View style={half}>
          <SelectField testID="food-form-meal" label="Waktu makan" value={input.meal as MealType} options={MEALS} onChange={set('meal')} />
        </View>
        <View style={half}>
          <TextField testID="food-form-time" label="Jam makan" keyboardType="numbers-and-punctuation" placeholder="07.30" value={input.time} onChangeText={set('time')} error={errors.time} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <View style={half}>
          <TextField testID="food-form-calories" label="Kalori (kkal)" keyboardType="decimal-pad" placeholder="0" value={input.calories} onChangeText={set('calories')} error={errors.calories} />
        </View>
        <View style={half}>
          <TextField testID="food-form-servings" label="Jumlah porsi" keyboardType="decimal-pad" value={input.servings} onChangeText={set('servings')} error={errors.servings} />
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: Spacing.three }}>
        <View style={half}>
          <TextField testID="food-form-protein" label="Protein (g)" keyboardType="decimal-pad" placeholder="0" value={input.protein} onChangeText={set('protein')} error={errors.protein} />
        </View>
        <View style={half}>
          <TextField testID="food-form-carbs" label="Karbohidrat (g)" keyboardType="decimal-pad" placeholder="0" value={input.carbs} onChangeText={set('carbs')} error={errors.carbs} />
        </View>
      </View>
      <TextField testID="food-form-fat" label="Lemak (g)" keyboardType="decimal-pad" placeholder="0" value={input.fat} onChangeText={set('fat')} error={errors.fat} />

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="food-form-save" label={id == null ? 'Simpan makanan' : 'Simpan perubahan'} onPress={save} loading={saving} />
        <Button testID="food-form-back" variant="secondary" label="Kembali" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}
