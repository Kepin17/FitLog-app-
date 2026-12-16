import { router, useLocalSearchParams } from 'expo-router';
import { ModalSheet } from '@/components/modal-sheet';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { loadFailed } from '@/components/load-error';
import { Button } from '@/components/button';
import { FormSkeleton } from '@/components/skeletons';
import { Screen } from '@/components/screen';
import { DateField } from '@/components/date-field';
import { TimeField } from '@/components/time-field';
import { ExercisePicker } from '@/components/exercise-picker';
import { SetLogger } from '@/components/set-logger';
import { toDrafts, validateSetGroups, type SetGroupDraft, type SetGroupErrors } from '@/lib/sets';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { createWorkout, getWorkout, updateWorkout } from '@/db/workout';
import { dateKey, formatTime } from '@/lib/date';
import { validateWorkout, type WorkoutErrors, type WorkoutInput } from '@/lib/validate';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';

function Chip({ label, on, onPress, testID }: { label: string; on: boolean; onPress: () => void; testID: string }) {
  const theme = useTheme();
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{ minHeight: 36, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 18, backgroundColor: on ? theme.primary : theme.backgroundElement }}>
      <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.onPrimary : theme.textSecondary }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

/** Tambah (tanpa ?id) atau edit (?id=) latihan manual. */
function WorkoutFormInner() {
  const { id: idParam } = useLocalSearchParams<{ id?: string }>();
  const id = idParam ? Number(idParam) : null;
  const [input, setInput] = useState<WorkoutInput>(() => ({
    name: '',
    day: dateKey(),
    time: formatTime(`0000-00-00T${new Date().toTimeString().slice(0, 5)}`),
    minutes: '',
    notes: '',
  }));
  const [original, setOriginal] = useState<{ seconds: number } | null>(null);
  const [errors, setErrors] = useState<WorkoutErrors>({});
  const [groups, setGroups] = useState<SetGroupDraft[]>([]);
  const [setErrs, setSetErrs] = useState<SetGroupErrors>([]);
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(id == null);

  useEffect(() => {
    if (id == null) return;
    getWorkout(id).then((w) => {
      if (!w) return router.back();
      setOriginal({ seconds: w.duration_seconds });
      setGroups(toDrafts(w.sets));
      setInput({ name: w.exercise_type, day: w.date.slice(0, 10), time: formatTime(w.date), minutes: String(Math.max(1, Math.round(w.duration_seconds / 60))), notes: w.notes ?? '' });
      setLoaded(true);
    }).catch(loadFailed);
  }, [id]);

  const set = (k: keyof WorkoutInput) => (v: string) => setInput((p) => ({ ...p, [k]: v }));

  async function save() {
    const res = validateWorkout(input);
    setErrors(res.errors);
    const sv = validateSetGroups(groups);
    setSetErrs(sv.errors);
    const v = res.values;
    if (!v || !sv.values) return;
    // Sesi stopwatch punya detik; bila menit tidak diubah, pertahankan detik aslinya.
    const seconds = original && Math.round(original.seconds / 60) === v.minutes ? original.seconds : v.minutes * 60;
    const fields = { date: `${input.day}T${v.time}:00`, name: v.name, seconds, notes: v.notes, sets: sv.values };
    setSaving(true);
    try {
      if (id == null) {
        await createWorkout(fields);
        appAlert('Latihan tersimpan', 'Sesi tercatat di ringkasan mingguan.', [{ text: 'Selesai', onPress: () => router.back() }], { cancelable: false });
      } else {
        await updateWorkout(id, fields);
        router.back();
      }
    } catch {
      appAlert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return <FormSkeleton fields={4} />;

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {id == null ? 'Tambah latihan' : 'Edit latihan'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {id == null ? 'Pilih cara mencatat durasi latihan.' : 'Ubah detail sesi latihan.'}
        </ThemedText>
      </View>

      {id == null ? (
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          <Chip testID="workout-mode-manual" label="Input manual" on onPress={() => {}} />
          <Chip testID="workout-mode-stopwatch" label="Stopwatch" on={false} onPress={() => router.replace('/workout/stopwatch')} />
        </View>
      ) : null}

      <ExercisePicker testID="workout-form-name" value={input.name} onChange={set('name')} error={errors.name} />
      <DateField testID="workout-form-day" label="Tanggal" value={input.day} onChange={set('day')} />
      <TimeField testID="workout-form-time" label="Jam mulai" value={input.time} onChange={set('time')} error={errors.time} />
      <TextField testID="workout-form-minutes" label="Durasi" unit="menit" keyboardType="numeric" placeholder="35" value={input.minutes} onChangeText={set('minutes')} error={errors.minutes} />
      <SetLogger groups={groups} onChange={setGroups} errors={setErrs} />
      <TextField testID="workout-form-notes" label="Catatan opsional" placeholder="Tulis catatan latihan" maxLength={200} value={input.notes} onChangeText={set('notes')} error={errors.notes} />

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="workout-form-save" label={id == null ? 'Simpan latihan' : 'Simpan perubahan'} onPress={save} loading={saving} />
        <Button testID="workout-form-back" variant="secondary" label="Kembali" onPress={() => router.back()} />
      </View>
    </Screen>
  );
}

export default function WorkoutForm() {
  return (
    <ModalSheet>
      <WorkoutFormInner />
    </ModalSheet>
  );
}
