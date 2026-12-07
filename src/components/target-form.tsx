import { useState } from 'react';
import { Alert, View } from 'react-native';

import { Button } from '@/components/button';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { validateTarget, type TargetErrors, type TargetInput, type TargetValues } from '@/lib/validate';

const EMPTY: TargetInput = { calorie: '', weight: '', protein: '', carbs: '', fat: '' };

type Props = {
  initial?: TargetInput;
  submitLabel: string;
  onSubmit: (v: TargetValues) => Promise<void>;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

/** Form target harian + berat awal; dipakai Onboarding dan Pengaturan. */
export function TargetForm({ initial = EMPTY, submitLabel, onSubmit, secondaryLabel, onSecondary }: Props) {
  const [input, setInput] = useState(initial);
  const [errors, setErrors] = useState<TargetErrors>({});
  const [saving, setSaving] = useState(false);
  const set = (k: keyof TargetInput) => (v: string) => setInput((p) => ({ ...p, [k]: v }));

  async function submit() {
    const res = validateTarget(input);
    setErrors(res.errors);
    if (!res.values) return;
    setSaving(true);
    try {
      await onSubmit(res.values);
    } catch {
      Alert.alert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={{ flex: 1, gap: Spacing.three }}>
      <TextField testID="target-form-calorie" label="Target kalori harian" unit="kkal" keyboardType="numeric" value={input.calorie} onChangeText={set('calorie')} error={errors.calorie} />
      <TextField testID="target-form-weight" label="Berat badan awal" unit="kg" keyboardType="decimal-pad" value={input.weight} onChangeText={set('weight')} error={errors.weight} />
      <ThemedText type="heading" style={{ marginTop: Spacing.two }}>
        Makronutrien opsional
      </ThemedText>
      <TextField testID="target-form-protein" label="Protein" unit="g" keyboardType="decimal-pad" value={input.protein} onChangeText={set('protein')} error={errors.protein} />
      <TextField testID="target-form-carbs" label="Karbohidrat" unit="g" keyboardType="decimal-pad" value={input.carbs} onChangeText={set('carbs')} error={errors.carbs} />
      <TextField testID="target-form-fat" label="Lemak" unit="g" keyboardType="decimal-pad" value={input.fat} onChangeText={set('fat')} error={errors.fat} />
      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="target-form-save" label={submitLabel} onPress={submit} loading={saving} />
        {secondaryLabel ? <Button testID="target-form-secondary" variant="secondary" label={secondaryLabel} onPress={onSecondary} /> : null}
      </View>
    </View>
  );
}
