import { router, useLocalSearchParams } from "expo-router";
import { ModalSheet } from "@/components/modal-sheet";
import { useEffect, useState } from "react";
import * as Haptics from "expo-haptics";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/icon";

import { loadFailed } from "@/components/load-error";
import { Button } from "@/components/button";
import { ScanCard } from "@/components/scan-card";
import { Card } from "@/components/card";
import { DateField } from "@/components/date-field";
import { TimeField } from "@/components/time-field";
import { IconButton } from "@/components/icon-button";
import { MealChips } from "@/components/meal-chips";
import { NutritionFields } from "@/components/nutrition-fields";
import { Section } from "@/components/section";
import { FormSkeleton } from '@/components/skeletons';
import { Screen } from "@/components/screen";
import { SmartInputTiles } from "@/components/smart-input-tiles";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { SaveCelebrationSeq } from "@/components/save-celebration-seq";
import { celebrationSteps } from "@/lib/food-scan";
import { CategoryToggle } from "@/components/category-toggle";
import {
  createFoods,
  getFood,
  updateFood,
  type Category,
  type MealType,
} from "@/db/food";
import { useTheme } from "@/hooks/use-theme";
import { formatNumber } from "@/lib/format";
import { dateKey, formatTime } from "@/lib/date";
import {
  validateFood,
  type FoodErrors,
  type FoodInput,
  type FoodValues,
} from "@/lib/validate";
import { appAlert } from '@/lib/dialog';

const num = (n: number) => String(n).replace(".", ",");
const fromParam = (s?: string) => (s ? s.replace(".", ",") : "");

/** Waktu makan default menurut jam sekarang. */
function mealForNow(): MealType {
  const h = new Date().getHours();
  return h < 10 ? "breakfast" : h < 15 ? "lunch" : h < 21 ? "dinner" : "snack";
}

/** Tambah (tanpa ?id) atau edit (?id=) makanan. ?meal= mengisi waktu makan. */
function FoodFormInner() {
  const params = useLocalSearchParams<{
    id?: string;
    meal?: MealType;
    day?: string;
    category?: Category;
    scan?: string;
    name?: string;
    calories?: string;
    protein?: string;
    carbs?: string;
    fat?: string;
    servings?: string;
    basis?: string;
    comment?: string;
    confidence?: string;
  }>();
  const theme = useTheme();
  const id = params.id ? Number(params.id) : null;
  const [day, setDay] = useState(params.day && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : dateKey());
  const [category, setCategory] = useState<Category>(
    params.category === "drink" ? "drink" : "food",
  );
  const [input, setInput] = useState<FoodInput>(() => ({
    name: params.name ?? "",
    meal: params.meal ?? mealForNow(),
    time: formatTime(`0000-00-00T${new Date().toTimeString().slice(0, 5)}`),
    calories: fromParam(params.calories),
    servings: fromParam(params.servings) || "1",
    protein: fromParam(params.protein),
    carbs: fromParam(params.carbs),
    fat: fromParam(params.fat),
  }));
  const [items, setItems] = useState<{ category: Category; v: FoodValues }[]>(
    [],
  ); // keranjang: item yang sudah ditambahkan
  const [errors, setErrors] = useState<FoodErrors>({});
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState<ReturnType<typeof celebrationSteps> | null>(null);
  const [loaded, setLoaded] = useState(id == null);

  useEffect(() => {
    if (id == null) return;
    getFood(id)
      .then((f) => {
        if (!f) return router.back();
        setDay(f.date.slice(0, 10));
        setCategory(f.category);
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
      })
      .catch(loadFailed);
  }, [id]);

  const set = (k: keyof FoodInput) => (v: string) =>
    setInput((p) => ({ ...p, [k]: v }));

  const filled = input.name.trim() !== "" || input.calories.trim() !== "";

  /** Masukkan isian sekarang ke keranjang lalu kosongkan nama & nutrisi (waktu makan, tanggal, jam tetap). */
  function addAnother() {
    const res = validateFood(input);
    setErrors(res.errors);
    if (!res.values) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setItems((p) => [...p, { category, v: res.values! }]);
    setInput((p) => ({
      ...p,
      name: "",
      calories: "",
      servings: "1",
      protein: "",
      carbs: "",
      fat: "",
    }));
    setErrors({});
  }

  async function save() {
    const meal = input.meal as MealType;
    let list = items;
    if (id != null || filled || items.length === 0) {
      const res = validateFood(input);
      setErrors(res.errors);
      if (!res.values) return;
      list = [...(id == null ? items : []), { category, v: res.values }];
    }
    setSaving(true);
    try {
      if (id == null) await createFoods(day, meal, list);
      else await updateFood(id, day, meal, list[0].v, category);
      setDone(celebrationSteps(list.map((x) => ({ category: x.category, name: x.v.name, kcal: x.v.calories * x.v.servings }))));
    } catch {
      appAlert("Gagal menyimpan data. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) return <FormSkeleton fields={5} />;
  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.three,
          }}
        >
          <IconButton
            testID="food-form-close"
            icon="close"
            label="Tutup"
            onPress={() => router.back()}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <ThemedText
              type="title"
              accessibilityRole="header"
              style={{ fontSize: 26, lineHeight: 32 }}
            >
              {id == null ? "Tambah makanan" : "Edit makanan"}
            </ThemedText>
            <ThemedText type="label" themeColor="textSecondary">
              {id == null
                ? "Isi otomatis atau catat manual"
                : "Ubah detail entri"}
            </ThemedText>
          </View>
        </View>

        {params.scan === "barcode" || params.scan === "photo" ? (
          <ScanCard
            source={params.scan}
            basis={params.basis}
            comment={params.comment}
            confidence={params.confidence}
          />
        ) : id == null ? (
          <Section title="ISI OTOMATIS">
            <SmartInputTiles />
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: Spacing.three,
              }}
            >
              <View
                style={{ flex: 1, height: 1, backgroundColor: theme.border }}
              />
              <ThemedText type="caption" themeColor="textSecondary">
                atau isi manual
              </ThemedText>
              <View
                style={{ flex: 1, height: 1, backgroundColor: theme.border }}
              />
            </View>
          </Section>
        ) : null}

        <Section title="DETAIL">
          <Card style={{ gap: Spacing.three }}>
            <CategoryToggle
              testID="food-form-category"
              value={category}
              onChange={setCategory}
            />
            <TextField
              testID="food-form-name"
              label={
                category === "drink"
                  ? "Nama minuman • wajib"
                  : "Nama makanan • wajib"
              }
              placeholder={
                category === "drink"
                  ? "Contoh: Es teh manis"
                  : "Contoh: Nasi ayam"
              }
              maxLength={60}
              value={input.name}
              onChangeText={set("name")}
              error={errors.name}
            />
            <MealChips
              testID="food-form-meal"
              value={input.meal as MealType}
              onChange={(v) => set("meal")(v)}
            />
            <DateField
              testID="food-form-day"
              label="Tanggal"
              value={day}
              onChange={setDay}
            />
            <TimeField
              testID="food-form-time"
              label="Jam makan"
              value={input.time}
              onChange={set("time")}
              error={errors.time}
            />
          </Card>
        </Section>

        {items.length > 0 ? (
          <Section
            testID="food-form-basket"
            title={`DAFTAR ITEM (${items.length})`}
          >
            <Card style={{ gap: Spacing.three }}>
              {items.map((it, i) => (
                <View
                  key={i}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: Spacing.two,
                  }}
                >
                  <Icon
                    name={
                      it.category === "drink"
                        ? "cup-water"
                        : "silverware-fork-knife"
                    }
                    size={18}
                    color={theme.primary}
                  />
                  <View style={{ flex: 1 }}>
                    <ThemedText
                      type="label"
                      numberOfLines={1}
                      style={{ fontFamily: Font.bold }}
                    >
                      {it.v.name}
                    </ThemedText>
                    <ThemedText type="caption" themeColor="textSecondary">
                      {`${formatNumber(it.v.servings, 2)} porsi × ${formatNumber(it.v.calories)} kkal`}
                    </ThemedText>
                  </View>
                  <ThemedText
                    type="label"
                    themeColor="primary"
                    style={{ fontFamily: Font.bold }}
                  >
                    {formatNumber(Math.round(it.v.calories * it.v.servings))}{" "}
                    kkal
                  </ThemedText>
                  <Pressable
                    testID={`food-form-remove-${i}`}
                    accessibilityRole="button"
                    accessibilityLabel={`Hapus ${it.v.name}`}
                    hitSlop={8}
                    onPress={() => setItems((p) => p.filter((_, j) => j !== i))}
                  >
                    <Icon
                      name="close-circle-outline"
                      size={20}
                      color={theme.textSecondary}
                    />
                  </Pressable>
                </View>
              ))}
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  paddingTop: Spacing.two,
                  borderTopWidth: 1,
                  borderTopColor: theme.border,
                }}
              >
                <ThemedText type="label" themeColor="textSecondary">
                  Total daftar
                </ThemedText>
                <ThemedText
                  type="heading"
                  themeColor="primary"
                  testID="food-form-basket-total"
                  style={{ fontVariant: ["tabular-nums"] }}
                >
                  {formatNumber(
                    Math.round(
                      items.reduce(
                        (s, x) => s + x.v.calories * x.v.servings,
                        0,
                      ),
                    ),
                  )}{" "}
                  kkal
                </ThemedText>
              </View>
            </Card>
          </Section>
        ) : null}

        <NutritionFields input={input} set={set} errors={errors} />

        <View
          style={{
            gap: Spacing.two,
            marginTop: "auto",
            paddingTop: Spacing.three,
          }}
        >
          {id == null ? (
            <Button
              testID="food-form-add-another"
              variant="secondary"
              label="+ Tambah item lain"
              onPress={addAnother}
            />
          ) : null}
          <Button
            testID="food-form-save"
            label={
              id != null
                ? "Simpan perubahan"
                : items.length > 0
                  ? `Simpan ${items.length + (filled ? 1 : 0)} item`
                  : "Simpan makanan"
            }
            onPress={save}
            loading={saving}
          />
        </View>
      </Screen>
      {done ? (
        <SaveCelebrationSeq steps={done} onDone={() => router.back()} />
      ) : null}
    </View>
  );
}

export default function FoodForm() {
  return (
    <ModalSheet>
      <FoodFormInner />
    </ModalSheet>
  );
}
