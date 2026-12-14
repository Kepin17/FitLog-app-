
import { pushOnce } from '@/lib/nav-guard';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { EmptyState } from '@/components/empty-state';
import { Icon } from '@/components/icon';
import { IconButton } from '@/components/icon-button';
import { ListRow } from '@/components/list-row';
import { LoadFailed } from '@/components/load-state';
import { OfflineBanner } from '@/components/offline-banner';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { ListSkeleton } from '@/components/skeletons';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { createFoods, listFoodBetween, mealLabel, MEALS, type MealType } from '@/db/food';
import { createLibraryFood, listLibrary } from '@/db/library';
import { useLoad } from '@/hooks/use-load';
import { useTheme } from '@/hooks/use-theme';
import { addDays, dateKey } from '@/lib/date';
import { mealFromHour } from '@/lib/food-scan';
import { recentFoods, type QuickItem } from '@/lib/food-library';
import { formatNumber } from '@/lib/format';
import { showToast } from '@/lib/toast';

type Tab = 'recent' | 'library';
const key = (x: { name: string; category: string }) => `${x.category}:${x.name.trim().toLowerCase()}`;
const sub = (x: QuickItem) => `${formatNumber(x.calories)} kkal · P ${x.protein} K ${x.carbs} L ${x.fat}`;

/** Catat ulang cepat: ketuk item untuk langsung mencatatnya hari ini (waktu makan dipilih di atas). Tab Pustaka = makanan buatan sendiri (CRUD). */
export default function Library() {
  const theme = useTheme();
  const [tab, setTab] = useState<Tab>('recent');
  const [meal, setMeal] = useState<MealType>(mealFromHour(new Date().getHours()));
  const [busy, setBusy] = useState(false);
  const { data, error, reload, offline } = useLoad(async () => {
    const today = dateKey();
    const [entries, lib] = await Promise.all([listFoodBetween(addDays(today, -60), addDays(today, 1)), listLibrary()]);
    return { recent: recentFoods(entries), lib };
  }, undefined, 'library');

  if (error) return <LoadFailed onRetry={reload} />;
  if (!data) return <ListSkeleton />;
  const inLib = new Set(data.lib.map(key));

  async function log(x: QuickItem) {
    if (busy) return;
    setBusy(true);
    try {
      const time = new Date().toTimeString().slice(0, 5);
      await createFoods(dateKey(), meal, [{ category: x.category, v: { name: x.name, time, calories: x.calories, servings: 1, protein: x.protein, carbs: x.carbs, fat: x.fat } }]);
      showToast(x.category === 'drink' ? 'cup-water' : 'silverware-fork-knife', 'Dicatat', `${x.name} · ${formatNumber(x.calories)} kkal (${mealLabel(meal)})`);
    } catch {
      showToast('alert-circle-outline', 'Gagal mencatat', 'Coba lagi.');
    } finally {
      setBusy(false);
    }
  }

  async function save(x: QuickItem) {
    try {
      await createLibraryFood({ name: x.name, calories: x.calories, protein: x.protein, carbs: x.carbs, fat: x.fat }, x.category);
      showToast('star', 'Disimpan ke pustaka', x.name);
      reload();
    } catch (e) {
      showToast('star-outline', e instanceof Error && e.message === 'duplicate' ? 'Sudah ada di pustaka' : 'Gagal menyimpan', x.name);
    }
  }

  const list = tab === 'recent' ? data.recent : data.lib;
  return (
    <Screen scroll>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Catat ulang
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            Ketuk item untuk mencatatnya hari ini.
          </ThemedText>
        </View>
        {tab === 'library' ? <IconButton testID="library-add" icon="plus" label="Tambah ke pustaka" onPress={() => pushOnce('/food/library-form')} /> : null}
      </View>

      {offline ? <OfflineBanner offline /> : null}

      <SegmentedControl testID="library-tab" value={tab} onChange={setTab} options={[{ value: 'recent', label: 'Terakhir' }, { value: 'library', label: 'Pustaka' }]} />

      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: Spacing.two }}>
        {MEALS.map((m) => (
          <Pressable key={m.value} testID={`library-meal-${m.value}`} accessibilityRole="radio" accessibilityState={{ selected: meal === m.value }} onPress={() => setMeal(m.value)} style={{ flex: 1, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: meal === m.value ? theme.primary : theme.border, backgroundColor: meal === m.value ? theme.backgroundSelected : 'transparent' }}>
            <ThemedText type="caption" style={{ fontFamily: Font.bold, color: meal === m.value ? theme.primary : theme.textSecondary }}>
              {m.label}
            </ThemedText>
          </Pressable>
        ))}
      </View>

      {list.length === 0 ? (
        tab === 'recent' ? (
          <EmptyState icon="history" title="Belum ada riwayat" message="Makanan yang kamu catat akan muncul di sini supaya mudah dicatat ulang." />
        ) : (
          <EmptyState icon="star-outline" title="Pustaka masih kosong" message="Simpan makanan buatan sendiri atau favoritmu dengan nilai gizi tetap." actionLabel="Tambah makanan" onAction={() => pushOnce('/food/library-form')} />
        )
      ) : (
        <View style={{ gap: Spacing.two }}>
          {list.map((x, i) => (
            <ListRow
              key={`${key(x)}-${i}`}
              testID={`library-item-${i}`}
              title={x.name}
              subtitle={sub(x)}
              onPress={() => log(x)}
              trailing={
                tab === 'recent' ? (
                  inLib.has(key(x)) ? (
                    <Icon name="star" size={22} color={theme.warning} />
                  ) : (
                    <IconButton testID={`library-save-${i}`} icon="star-outline" label={`Simpan ${x.name} ke pustaka`} onPress={() => save(x)} />
                  )
                ) : (
                  <IconButton testID={`library-edit-${i}`} icon="pencil-outline" label={`Edit ${x.name}`} onPress={() => pushOnce({ pathname: '/food/library-form', params: { id: String('id' in x ? x.id : '') } })} />
                )
              }
            />
          ))}
        </View>
      )}
    </Screen>
  );
}
