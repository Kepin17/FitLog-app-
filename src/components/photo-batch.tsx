import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import Animated, { Extrapolation, FadeIn, interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { Mascot } from '@/components/mascot';
import { IconButton } from '@/components/icon-button';
import { SaveCelebrationSeq } from '@/components/save-celebration-seq';
import { ThemedText } from '@/components/themed-text';
import { Colors, Font, Spacing } from '@/constants/theme';
import { createFoods, MEALS, type Category, type MealType } from '@/db/food';
import { analyzePhoto, FoodAiError } from '@/lib/ai-food';
import { dateKey } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { batchSummary, celebrationSteps, dropComponent, groupByMeal, mealFromHour, type PhotoReference, type ScanResult } from '@/lib/food-scan';
import { formatNumber } from '@/lib/format';
import { toJpegBase64 } from '@/lib/image';

const C = Colors.dark; // layar kamera selalu gelap

type Item = { id: number; uri: string; status: 'wait' | 'busy' | 'done' | 'error'; results?: ScanResult[]; error?: string; notFood?: boolean; what?: string };
const catOf = (r: ScanResult): Category => r.category ?? 'food';
const mealOf = (r: ScanResult): MealType => r.meal ?? mealNow();
/** Waktu makan yang sama untuk semua hasil di daftar; null bila berbeda-beda. */
const commonMeal = (rs: ScanResult[]): MealType | null => (rs.length && rs.every((r) => mealOf(r) === mealOf(rs[0])) ? mealOf(rs[0]) : null);

const ERR = { not_food: 'Makanan tidak terdeteksi di foto ini.', no_credits: 'FL Credit habis.', not_configured: 'Analisis AI belum aktif di server.', failed: 'Analisis gagal. Periksa koneksi.' } as const;
const mealNow = (): MealType => mealFromHour(new Date().getHours());

/** Deret pil pilihan tunggal (waktu makan / jenis). `value` null = campuran. */
function Pills<T extends string>({ options, value, onChange, testID }: { options: readonly { value: T; label: string }[]; value: T | null; onChange: (v: T) => void; testID: string }) {
  return (
    <View style={{ flexDirection: 'row', gap: Spacing.two }}>
      {options.map((m) => (
        <Pressable key={m.value} testID={`${testID}-${m.value}`} accessibilityRole="radio" accessibilityState={{ selected: value === m.value }} onPress={() => onChange(m.value)} style={{ flex: 1, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: value === m.value ? C.primary : C.border, backgroundColor: value === m.value ? C.backgroundSelected : 'transparent' }}>
          <ThemedText type="caption" style={{ fontFamily: Font.bold, color: value === m.value ? C.primary : C.textSecondary }}>
            {m.label}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

function Slide({ item, index, x, w, h, onRemove, onRetry, onMeal, onCategory, onDrop, onDropChild }: { item: Item; index: number; x: SharedValue<number>; w: number; h: number; onRemove: () => void; onRetry: () => void; onMeal: (m: MealType) => void; onCategory: (k: number, c: Category) => void; onDrop: (k: number) => void; onDropChild: (k: number, c: number) => void }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});
  // Transisi per foto: slide di tengah penuh, tetangganya mengecil & memudar saat digeser.
  const style = useAnimatedStyle(() => ({
    opacity: interpolate(x.get(), [(index - 1) * w, index * w, (index + 1) * w], [0.35, 1, 0.35], Extrapolation.CLAMP),
    transform: [{ scale: interpolate(x.get(), [(index - 1) * w, index * w, (index + 1) * w], [0.88, 1, 0.88], Extrapolation.CLAMP) }],
  }));
  const rs = item.results;
  const photoH = Math.min(h * 0.42, w - 48);
  return (
    <Animated.View style={[{ width: w }, style]}>
      <ScrollView testID={`batch-slide-scroll-${index}`} style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.three, gap: Spacing.three }} showsVerticalScrollIndicator={false}>
      <View style={{ height: photoH, borderRadius: 28, overflow: 'hidden', backgroundColor: C.backgroundElement, borderWidth: 1, borderColor: C.border }}>
        <Image source={{ uri: item.uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={200} />
        {item.status === 'busy' || item.status === 'wait' ? (
          <Animated.View entering={FadeIn.duration(180)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', gap: Spacing.two, backgroundColor: 'rgba(4,10,10,0.6)' }}>
            {item.status === 'busy' ? <ActivityIndicator color={C.primary} size="large" /> : <Icon name="timer-sand" size={28} color={C.textSecondary} />}
            <ThemedText type="label" style={{ fontFamily: Font.bold }}>
              {item.status === 'busy' ? 'AI menganalisis…' : 'Menunggu giliran'}
            </ThemedText>
          </Animated.View>
        ) : null}
        <View style={{ position: 'absolute', top: Spacing.two, right: Spacing.two }}>
          <IconButton testID={`batch-remove-${index}`} icon="trash-can-outline" label="Hapus foto ini" onPress={onRemove} />
        </View>
      </View>

      <View style={{ padding: Spacing.three, borderRadius: 24, borderWidth: 1, borderColor: item.status === 'error' ? C.danger : C.border, backgroundColor: C.backgroundElement, gap: Spacing.one, minHeight: 190 }}>
        {item.status === 'done' && rs?.length ? (
          <Animated.View entering={FadeIn.duration(260)} style={{ gap: Spacing.one }}>
            <ThemedText type="caption" themeColor="textSecondary">
              {rs.length > 1 ? `${rs.length} item terdeteksi di foto ini` : 'Terdeteksi di foto ini'}
              {rs[0].confidence ? ` · akurasi ${rs[0].confidence}` : ''}
            </ThemedText>
            <View>
              {rs.map((r, k) => (
                <View key={k} testID={`batch-item-${index}-row-${k}`}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.one + 2 }}>
                    <Pressable testID={`batch-item-${index}-kind-${k}`} accessibilityRole="button" accessibilityLabel={`${r.name}: ${catOf(r) === 'drink' ? 'Minuman' : 'Makanan'}. Ketuk untuk mengganti`} onPress={() => onCategory(k, catOf(r) === 'drink' ? 'food' : 'drink')} style={{ width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.backgroundSelected }}>
                      <Icon name={catOf(r) === 'drink' ? 'cup-water' : 'silverware-fork-knife'} size={18} color={C.primary} />
                    </Pressable>
                    <Pressable testID={`batch-item-${index}-toggle-${k}`} accessibilityRole="button" accessibilityState={{ expanded: !!open[k] }} disabled={!r.components} onPress={() => setOpen((o) => ({ ...o, [k]: !o[k] }))} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 44 }}>
                      <View style={{ flex: 1 }}>
                        <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold }}>
                          {r.name}
                        </ThemedText>
                        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                          {`${formatNumber(r.calories)} kkal${r.components ? ` · ${r.components.length} komponen` : r.assumed ? ` · ${r.assumed}` : ''} · P ${r.protein} K ${r.carbs} L ${r.fat}`}
                        </ThemedText>
                      </View>
                      {r.components ? <Icon name={open[k] ? 'chevron-up' : 'chevron-down'} size={24} color={C.textSecondary} /> : null}
                    </Pressable>
                    {rs.length > 1 ? <IconButton testID={`batch-item-${index}-drop-${k}`} icon="close" label={`Buang ${r.name}`} onPress={() => onDrop(k)} /> : null}
                  </View>
                  {r.components && open[k] ? (
                    <View style={{ marginLeft: 18, paddingLeft: Spacing.three, borderLeftWidth: 2, borderLeftColor: C.border, gap: 2 }}>
                      {r.components.map((c, n) => (
                        <View key={n} testID={`batch-item-${index}-child-${k}-${n}`} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, minHeight: 34 }}>
                          <ThemedText type="caption" numberOfLines={1} style={{ flex: 1 }}>
                            {c.grams ? `${c.name} · ${formatNumber(c.grams)} g` : c.name}
                          </ThemedText>
                          <ThemedText type="caption" themeColor="textSecondary">{`${formatNumber(c.calories)} kkal`}</ThemedText>
                          <Pressable testID={`batch-item-${index}-child-drop-${k}-${n}`} accessibilityRole="button" accessibilityLabel={`Buang ${c.name}`} hitSlop={8} onPress={() => onDropChild(k, n)}>
                            <Icon name="close" size={16} color={C.textSecondary} />
                          </Pressable>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
            {rs[0].comment ? (
              <ThemedText type="caption" themeColor="textSecondary" numberOfLines={3}>
                {rs[0].comment}
              </ThemedText>
            ) : null}
            <View style={{ marginTop: Spacing.two, gap: Spacing.two }}>
              <Pills options={MEALS} value={commonMeal(rs)} onChange={onMeal} testID={`batch-item-meal-${index}`} />
              {rs.length === 1 && rs[0].mealWhy && mealOf(rs[0]) === rs[0].meal ? (
                <ThemedText type="caption" themeColor="textSecondary">
                  {`Disarankan AI: ${rs[0].mealWhy}`}
                </ThemedText>
              ) : null}
            </View>
          </Animated.View>
        ) : item.status === 'error' ? (
          <View style={{ gap: Spacing.two, alignItems: item.notFood ? 'center' : 'flex-start' }}>
            {item.notFood ? <Mascot mood="sad" size={64} /> : null}
            <ThemedText testID={item.notFood ? `batch-not-food-${index}` : undefined} type={item.notFood ? 'heading' : 'label'} style={{ color: item.notFood ? C.text : C.danger, textAlign: item.notFood ? 'center' : 'left' }}>
              {item.notFood ? 'Yah, bukan makanan' : item.error}
            </ThemedText>
            {item.notFood ? (
              <ThemedText type="caption" themeColor="textSecondary" style={{ textAlign: 'center' }}>
                {item.what ? `Nyala mencium bau "${item.what}"… tidak bisa dimakan. Kredit tidak terpotong. Hapus foto ini atau coba lagi.` : 'Tidak ketemu makanan di foto ini. Kredit tidak terpotong. Hapus foto ini atau coba lagi.'}
              </ThemedText>
            ) : null}
            {item.error !== ERR.no_credits ? (
              <Pressable testID={`batch-retry-${index}`} accessibilityRole="button" onPress={onRetry} hitSlop={8}>
                <ThemedText type="label" style={{ fontFamily: Font.bold, color: C.primary }}>
                  Coba lagi
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        ) : (
          <ThemedText type="label" themeColor="textSecondary">
            {item.status === 'busy' ? 'Menghitung perkiraan gizi…' : 'Menunggu foto sebelumnya selesai.'}
          </ThemedText>
        )}
      </View>
      </ScrollView>
    </Animated.View>
  );
}

/**
 * Hasil banyak foto: foto dianalisis satu per satu (2 FL Credit/foto), geser kiri-kanan untuk melihat tiap foto.
 * Pager otomatis maju ke foto yang sedang diproses sampai pengguna menggesernya sendiri.
 */
export function PhotoBatch({ uris, hint, reference, preset, onClose, onSaved }: { uris: string[]; hint?: Category; reference?: PhotoReference; /** Hasil yang sudah ada untuk foto pertama (analisis satu foto yang menemukan banyak item): tidak dianalisis ulang. */ preset?: ScanResult[]; onClose: () => void; onSaved: () => void }) {
  const { width: w, height: h } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const [items, setItems] = useState<Item[]>(() => uris.map((uri, i) => (i === 0 && preset ? { id: i, uri, status: 'done' as const, results: preset } : { id: i, uri, status: 'wait' as const })));
  const [index, setIndex] = useState(0);
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<ReturnType<typeof celebrationSteps> | null>(null);
  const x = useSharedValue(0);
  const list = useRef<Animated.FlatList<Item>>(null);
  const follow = useRef(true);
  const itemsRef = useRef(items);
  const removed = useRef(new Set<number>());
  useEffect(() => {
    itemsRef.current = items;
  });

  const onScroll = useAnimatedScrollHandler((e) => {
    x.set(e.contentOffset.x);
  });

  const patch = useCallback((id: number, p: Partial<Item>) => setItems((cur) => cur.map((i) => (i.id === id ? { ...i, ...p } : i))), []);

  const analyzeOne = useCallback(
    async (id: number): Promise<'ok' | 'no_credits' | 'skip' | 'error'> => {
      const it = itemsRef.current.find((i) => i.id === id);
      if (!it || removed.current.has(id) || it.status === 'done') return 'skip';
      const at = itemsRef.current.indexOf(it);
      patch(id, { status: 'busy', error: undefined });
      if (follow.current) list.current?.scrollToIndex({ index: at, animated: true });
      try {
        const results = await analyzePhoto(await toJpegBase64(it.uri), { category: hint, reference }); // tiap item membawa saran jenis & waktu makan dari AI; pengguna bisa ubah
        patch(id, { status: 'done', results });
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        return 'ok';
      } catch (e) {
        const k = e instanceof FoodAiError ? e.kind : 'failed';
        patch(id, { status: 'error', error: ERR[k], notFood: k === 'not_food', what: e instanceof FoodAiError && k === 'not_food' ? e.detail : undefined });
        return k === 'no_credits' ? 'no_credits' : 'error';
      }
    },
    [patch, hint, reference],
  );

  useEffect(() => {
    let dead = false;
    (async () => {
      for (const it of itemsRef.current) {
        if (dead) return;
        if ((await analyzeOne(it.id)) === 'no_credits') {
          // sisa foto tidak bisa diproses
          itemsRef.current.filter((i) => i.id > it.id).forEach((i) => patch(i.id, { status: 'error', error: ERR.no_credits }));
          return;
        }
      }
    })();
    return () => {
      dead = true;
    };
  }, [analyzeOne, patch]);

  function remove(id: number) {
    removed.current.add(id);
    const next = items.filter((i) => i.id !== id);
    if (!next.length) return onClose();
    setItems(next);
  }

  const sum = batchSummary(items);
  const same = commonMeal(items.flatMap((i) => i.results ?? []));
  const mapRs = (id: number | null, f: (r: ScanResult, k: number) => ScanResult | null) => setItems((cur) => cur.map((i) => (i.results && (id === null || i.id === id) ? { ...i, results: i.results.map((r, k) => f(r, k)).filter((r): r is ScanResult => r !== null) } : i)));
  async function save() {
    const all = items.filter((i) => i.status === 'done').flatMap((i) => i.results ?? []).map((r) => ({ r, meal: mealOf(r), category: catOf(r) }));
    if (!all.length) return;
    setSaving(true);
    try {
      const time = new Date().toTimeString().slice(0, 5);
      for (const g of groupByMeal(all)) {
        await createFoods(dateKey(), g.meal as MealType, g.items.map((i) => ({ category: i.category, components: i.r.components, v: { name: i.r.name, time, calories: i.r.calories, servings: 1, protein: i.r.protein, carbs: i.r.carbs, fat: i.r.fat } })));
      }
      setDone(celebrationSteps(all.map((i) => ({ category: i.category, name: i.r.name, kcal: Math.round(i.r.calories) }))));
    } catch {
      appAlert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  if (done) return <SaveCelebrationSeq steps={done} onDone={onSaved} />;

  return (
    <View testID="photo-batch" style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: C.background, paddingTop: top + Spacing.two, paddingBottom: bottom + Spacing.three, gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: Spacing.four }}>
        <IconButton testID="batch-back" icon="chevron-left" label="Kembali ke kamera" onPress={onClose} />
        <View style={{ alignItems: 'center' }}>
          <ThemedText type="heading">Hasil foto</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {sum.working > 0 ? `Memproses ${sum.done + sum.failed + 1}/${items.length}…` : `${sum.done} dari ${items.length} berhasil`}
          </ThemedText>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <Animated.FlatList
        ref={list}
        data={items}
        keyExtractor={(i) => String(i.id)}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onScrollBeginDrag={() => (follow.current = false)}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / w))}
        getItemLayout={(_, i) => ({ length: w, offset: w * i, index: i })}
        renderItem={({ item, index: i }) => <Slide item={item} index={i} x={x} w={w} h={h} onRemove={() => remove(item.id)} onRetry={() => analyzeOne(item.id)} onMeal={(m) => mapRs(item.id, (r) => ({ ...r, meal: m }))} onCategory={(k, c) => mapRs(item.id, (r, n) => (n === k ? { ...r, category: c } : r))} onDrop={(k) => mapRs(item.id, (r, n) => (n === k ? null : r))} onDropChild={(k, c) => mapRs(item.id, (r, n) => (n === k ? dropComponent(r, c) : r))} />}
        style={{ flex: 1 }}
      />

      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
        {items.map((i, k) => (
          <View key={i.id} style={{ width: k === Math.min(index, items.length - 1) ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i.status === 'error' ? C.danger : k === Math.min(index, items.length - 1) ? C.primary : C.border }} />
        ))}
      </View>

      <View style={{ marginTop: 'auto', paddingHorizontal: Spacing.four, gap: Spacing.three }}>
        <View style={{ gap: Spacing.one }}>
          <ThemedText type="caption" themeColor="textSecondary">
            {same ? 'Waktu makan semua foto sama. Atur per foto dengan menggeser, atau ganti semuanya di sini:' : 'Waktu makan berbeda-beda. Ketuk salah satu untuk menyamakan semua:'}
          </ThemedText>
          <Pills options={MEALS} testID="batch-meal" value={same} onChange={(m) => mapRs(null, (r) => ({ ...r, meal: m }))} />
        </View>
        <Button testID="batch-save" label={sum.count ? `Simpan ${sum.count} item · ${formatNumber(sum.kcal)} kkal` : 'Menunggu hasil…'} onPress={save} loading={saving} disabled={sum.count === 0 || sum.working > 0} />
      </View>
    </View>
  );
}
