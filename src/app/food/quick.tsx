import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { MealChips } from '@/components/meal-chips';
import { Notice } from '@/components/notice';
import { SaveCelebrationSeq } from '@/components/save-celebration-seq';
import { celebrationSteps } from '@/lib/food-scan';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { createFoods, type MealType } from '@/db/food';
import { useDictation } from '@/hooks/use-dictation';
import { useTheme } from '@/hooks/use-theme';
import { PressableScale } from '@/components/motion';
import { FoodAiError, parseMeal, type ParsedItem } from '@/lib/ai-food';
import { dateKey } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { formatNumber } from '@/lib/format';

const ERR = { no_credits: 'FL Credit bulan ini habis. FL Credit diisi ulang di awal bulan.', not_configured: 'Fitur AI belum diaktifkan di server.', not_food: 'Tidak ada makanan atau minuman yang terbaca. Coba tulis lebih jelas.', failed: 'Gagal membaca catatan. Periksa koneksi lalu coba lagi.' } as const;

const mealNow = (): MealType => {
  const h = new Date().getHours();
  return h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack';
};

/** Catat banyak item sekaligus dari satu kalimat; AI memecah & memperkirakan gizi, user bisa menghapus item sebelum menyimpan. */
export default function QuickLog() {
  const theme = useTheme();
  const [text, setText] = useState('');
  const [items, setItems] = useState<ParsedItem[] | null>(null);
  const [meal, setMeal] = useState<MealType>(mealNow());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<keyof typeof ERR>();
  const [done, setDone] = useState<ReturnType<typeof celebrationSteps> | null>(null);

  const base = useRef('');
  const mic = useDictation((t) => setText((base.current ? `${base.current} ` : '') + t));
  async function toggleMic() {
    base.current = text.trim();
    await mic.toggle();
  }

  async function analyze() {
    if (text.trim().length < 2) return setError('not_food');
    setBusy(true);
    setError(undefined);
    try {
      setItems(await parseMeal(text.trim()));
    } catch (e) {
      setError(e instanceof FoodAiError ? e.kind : 'failed');
    } finally {
      setBusy(false);
    }
  }

  async function save() {
    if (!items?.length) return;
    setBusy(true);
    try {
      const time = new Date().toTimeString().slice(0, 5);
      await createFoods(dateKey(), meal, items.map((x) => ({ category: x.category, v: { name: x.name, time, calories: x.calories, servings: 1, protein: x.protein, carbs: x.carbs, fat: x.fat } })));
      setDone(celebrationSteps(items.map((x) => ({ category: x.category, name: x.name, kcal: x.calories }))));
    } catch {
      appAlert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  if (done) return <SaveCelebrationSeq steps={done} onDone={() => router.back()} />;
  const total = items?.reduce((s, x) => s + x.calories, 0) ?? 0;

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Catat dengan teks
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          Tulis atau ucapkan apa yang kamu makan. Memakai 1 FL Credit.
        </ThemedText>
      </View>

      <TextField testID="quick-text" label="Apa yang kamu makan?" icon="text-box-edit-outline" placeholder="mis. nasi goreng telur 1 piring dan es teh manis" multiline value={text} onChangeText={setText} maxLength={400} editable={!busy} />
      {mic.available ? (
        <PressableScale testID="quick-mic" accessibilityRole="button" accessibilityLabel={mic.listening ? 'Berhenti merekam' : 'Mulai bicara'} onPress={toggleMic} disabled={busy} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 24, borderWidth: 1, borderColor: mic.listening ? theme.danger : theme.border, backgroundColor: theme.backgroundElement }}>
          <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: mic.listening ? theme.danger : theme.primary }}>
            <Icon name={mic.listening ? 'stop' : 'microphone'} size={22} color={theme.onPrimary} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold }}>
              {mic.listening ? 'Mendengarkan… ketuk untuk berhenti' : 'Ketuk untuk bicara'}
            </ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              Ucapanmu diubah jadi teks di atas, lalu bisa kamu edit.
            </ThemedText>
          </View>
        </PressableScale>
      ) : (
        <ThemedText type="caption" themeColor="textSecondary">
          Mik di aplikasi butuh development build. Sementara, ketuk ikon mikrofon di keyboard untuk bicara.
        </ThemedText>
      )}
      {mic.error ? <Notice tone="danger">{mic.error === 'denied' ? 'Izin mikrofon ditolak. Aktifkan di pengaturan perangkat.' : 'Pengenalan suara gagal. Coba lagi atau ketik manual.'}</Notice> : null}
      {error ? <Notice tone={error === 'no_credits' ? 'primary' : 'danger'}>{ERR[error]}</Notice> : null}
      <Button testID="quick-analyze" label={items ? 'Analisis ulang' : 'Analisis'} variant={items ? 'secondary' : 'primary'} onPress={analyze} loading={busy && !items} />

      {items ? (
        <View style={{ gap: Spacing.three }}>
          <MealChips testID="quick-meal" value={meal} onChange={setMeal} />
          <Card style={{ gap: Spacing.three }}>
            {items.map((x, i) => (
              <View key={`${x.name}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
                <Icon name={x.category === 'drink' ? 'cup-water' : 'silverware-fork-knife'} size={20} color={theme.textSecondary} />
                <View style={{ flex: 1 }}>
                  <ThemedText type="label" style={{ fontFamily: Font.bold }}>
                    {x.name}
                  </ThemedText>
                  <ThemedText type="caption" themeColor="textSecondary">
                    {`${x.portion ? `${x.portion} · ` : ''}${formatNumber(x.calories)} kkal · P ${x.protein} K ${x.carbs} L ${x.fat}`}
                  </ThemedText>
                </View>
                <IconButton testID={`quick-remove-${i}`} icon="close" label={`Hapus ${x.name}`} onPress={() => setItems((p) => (p ?? []).filter((_, j) => j !== i))} />
              </View>
            ))}
            {!items.length ? (
              <ThemedText type="caption" themeColor="textSecondary">
                Semua item dihapus. Analisis ulang untuk mencoba lagi.
              </ThemedText>
            ) : null}
          </Card>
          <ThemedText type="caption" themeColor="textSecondary">
            Perkiraan AI, bukan angka pasti. Kamu bisa mengedit tiap catatan setelah tersimpan.
          </ThemedText>
          <Button testID="quick-save" label={`Simpan ${items.length} item · ${formatNumber(total)} kkal`} onPress={save} loading={busy} disabled={!items.length} />
        </View>
      ) : null}
    </Screen>
  );
}
