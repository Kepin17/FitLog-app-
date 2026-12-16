import { pushOnce } from "@/lib/nav-guard";
import { useState } from "react";
import { Segmented } from "@/components/segmented";
import { SearchBar } from "@/components/search-bar";
import { useSearch } from "@/hooks/use-search";
import { Pressable, View } from "react-native";

import { AiSuggestCard } from "@/components/ai-suggest-card";
import { confirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { FoodAnalyticsCard } from "@/components/food-analytics";
import { DateField } from "@/components/date-field";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { ListRow } from "@/components/list-row";
import { SwipeRow, type SwipeAction } from "@/components/swipe-row";
import { LoadFailed } from "@/components/load-state";
import { OfflineBanner } from "@/components/offline-banner";
import { usePending } from "@/lib/outbox";
import { ProfileButton } from "@/components/profile-button";
import { ListSkeleton } from "@/components/skeletons";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { appAlert } from "@/lib/dialog";
import {
  deleteFood,
  searchFood,
  listFoodBetween,
  MEALS,
  CATEGORIES,
  type Category,
  type FoodEntry,
} from "@/db/food";
import { getTarget } from "@/db/target";
import { useLoad } from "@/hooks/use-load";
import { useTheme } from "@/hooks/use-theme";
import { filterCategory, foodAnalytics, foodTotals } from "@/lib/calc";
import {
  addDays,
  dateKey,
  formatDateLong,
  formatDayMonth,
  formatTime,
} from "@/lib/date";
import { formatNumber } from "@/lib/format";

type Period = "today" | "week";
const servingsText = (s: number) => `${formatNumber(s, 2)} porsi`;

function Row({ f, onChanged }: { f: FoodEntry; onChanged: () => void }) {
  const theme = useTheme();
  const drink = f.category === "drink";
  const actions: SwipeAction[] = [
    {
      label: "Edit",
      icon: "pencil-outline",
      testID: `food-row-edit-${f.id}`,
      onPress: () =>
        pushOnce({ pathname: "/food/form", params: { id: String(f.id) } }),
    },
    {
      label: "Hapus",
      icon: "trash-can-outline",
      danger: true,
      testID: `food-row-delete-${f.id}`,
      onPress: async () => {
        if (!(await confirmDelete(f.name, "Hapus"))) return;
        try {
          await deleteFood(f.id);
        } catch {
          appAlert("Gagal menghapus", "Periksa koneksi lalu coba lagi.");
        }
        onChanged();
      },
    },
  ];
  return (
    <SwipeRow testID={`food-swipe-${f.id}`} actions={actions}>
      {(openMenu) => (
        <ListRow
          onLongPress={openMenu}
          testID={`food-row-${f.id}`}
          title={f.name}
          subtitle={`${formatTime(f.date)} · ${servingsText(f.servings)} · ${drink ? "Minuman" : "Makanan"}${f.components ? ` · ${f.components.length} komponen` : ""}`}
          onPress={() =>
            pushOnce({
              pathname: "/food/[id]",
              params: { id: String(f.id) },
            })
          }
          trailing={
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: Spacing.one,
              }}
            >
              <ThemedText
                type="label"
                themeColor="primary"
                style={{ fontFamily: Font.bold }}
              >
                {formatNumber(Math.round(f.calories * f.servings))} kkal
              </ThemedText>
              <Icon
                name="chevron-right"
                size={20}
                color={theme.textSecondary}
              />
            </View>
          }
        />
      )}
    </SwipeRow>
  );
}

export default function FoodList() {
  const theme = useTheme();
  const [category, setCategory] = useState<Category | "all">("all");
  const [period, setPeriod] = useState<Period>("today");
  const [day, setDay] = useState<string | null>(null); // hari terpilih di grafik 7 hari
  const [sel, setSel] = useState(dateKey()); // tanggal yang dilihat pada mode Harian
  const { data, error, reload, offline } = useLoad(
    async () => {
      const today = dateKey();
      const weekStart = addDays(today, -6);
      const [week, older, tg] = await Promise.all([
        listFoodBetween(weekStart, addDays(today, 1)),
        sel < weekStart
          ? listFoodBetween(sel, addDays(sel, 1))
          : Promise.resolve([]),
        getTarget(),
      ]);
      return [[...older, ...week], tg] as [
        FoodEntry[],
        Awaited<ReturnType<typeof getTarget>>,
      ];
    },
    sel,
    "food",
  );
  const [text, setText] = useState("");
  const [nonce, setNonce] = useState(0);
  const s = useSearch(
    text,
    (t) => searchFood(t, category === "all" ? undefined : category),
    `${category}${nonce}`,
  );
  const pending = usePending();
  if (error) return <LoadFailed tabbed onRetry={reload} />;
  if (!data) return <ListSkeleton tabbed buttons={3} />;

  const [all, t] = data;
  const today = dateKey();
  const dates =
    period === "today"
      ? [sel]
      : Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const shownDates = period === "week" && day ? [day] : dates;
  const rows = filterCategory(all, category).filter((r) =>
    shownDates.includes(r.date.slice(0, 10)),
  );
  const analytics = foodAnalytics(filterCategory(all, category), dates);
  const add = (meal?: string) =>
    pushOnce({
      pathname: "/food/form",
      params: {
        ...(meal ? { meal } : {}),
        ...(category !== "all" ? { category } : {}),
        ...(period === "today" && sel !== today ? { day: sel } : {}),
      },
    });
  const todayRows = all.filter((r) => r.date.slice(0, 10) === today);
  const eaten = foodTotals(todayRows);
  const protLeft =
    t?.protein_target_g != null
      ? Math.max(0, Math.round(t.protein_target_g - eaten.protein))
      : null;
  const noun =
    category === "drink"
      ? "minuman"
      : category === "food"
        ? "makanan"
        : "makanan atau minuman";

  return (
    <Screen scroll tabbed>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.three,
        }}
      >
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Catatan
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {period === "today" && sel !== today
              ? formatDateLong(sel)
              : formatDayMonth()}
          </ThemedText>
        </View>
        <IconButton
          testID="food-scan"
          icon="barcode-scan"
          label="Pindai makanan"
          onPress={() => pushOnce("/food/scan")}
        />
        <IconButton
          testID="food-add"
          icon="plus"
          label="Tambah catatan"
          onPress={() => add()}
        />
        <ProfileButton />
      </View>

      {offline || pending > 0 ? <OfflineBanner offline={offline} /> : null}

      <Segmented<Category | "all">
        testID="food-filter"
        value={category}
        onChange={setCategory}
        options={[
          { value: "all", label: "Semua", icon: "view-grid-outline" },
          ...CATEGORIES,
        ]}
      />

      <SearchBar
        testID="food-search"
        value={text}
        onChange={setText}
        placeholder="Cari makanan atau minuman"
      />

      {s.term ? (
        <View testID="food-search-results" style={{ gap: Spacing.two }}>
          {s.rows === null ? (
            <ThemedText type="label" themeColor="textSecondary">
              {s.loading
                ? "Mencari…"
                : "Pencarian gagal. Periksa koneksi lalu coba lagi."}
            </ThemedText>
          ) : s.rows.length === 0 ? (
            <EmptyState
              icon="magnify"
              title="Tidak ditemukan"
              message={`Tidak ada catatan yang cocok dengan "${s.term}".`}
            />
          ) : (
            <>
              <ThemedText
                testID="food-search-total"
                type="label"
                themeColor="textSecondary"
              >
                {`${s.rows.length} catatan · ${formatNumber(Math.round(foodTotals(s.rows).calories))} kkal`}
              </ThemedText>
              {s.rows.map((f, i) => (
                <View key={f.id} style={{ gap: Spacing.two }}>
                  {i === 0 ||
                  s.rows![i - 1].date.slice(0, 10) !== f.date.slice(0, 10) ? (
                    <ThemedText
                      type="label"
                      themeColor="textSecondary"
                      style={{
                        fontFamily: Font.bold,
                        marginTop: i ? Spacing.two : 0,
                      }}
                    >
                      {formatDateLong(f.date.slice(0, 10))}
                    </ThemedText>
                  ) : null}
                  <Row f={f} onChanged={() => setNonce((n) => n + 1)} />
                </View>
              ))}
            </>
          )}
        </View>
      ) : (
        <View testID="food-main" style={{ gap: Spacing.three }}>
          <Segmented
            compact
            testID="food-period"
            value={period}
            options={[
              { value: "today", label: "Harian" },
              { value: "week", label: "7 hari" },
            ]}
            onChange={(k) => {
              setPeriod(k);
              setDay(null);
            }}
          />

          {period === "today" ? (
            <View
              testID="food-date-nav"
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: Spacing.two,
              }}
            >
              <IconButton
                testID="food-date-prev"
                icon="chevron-left"
                label="Hari sebelumnya"
                onPress={() => setSel(addDays(sel, -1))}
              />
              <View style={{ flex: 1 }}>
                <DateField
                  testID="food-date"
                  label="Tanggal"
                  value={sel}
                  onChange={setSel}
                />
              </View>
              <IconButton
                testID="food-date-next"
                icon="chevron-right"
                label="Hari berikutnya"
                onPress={() => sel < today && setSel(addDays(sel, 1))}
              />
            </View>
          ) : null}
          {period === "today" && sel !== today ? (
            <Pressable
              testID="food-date-today"
              accessibilityRole="button"
              onPress={() => setSel(today)}
              style={{
                alignSelf: "flex-start",
                paddingHorizontal: 14,
                height: 32,
                borderRadius: 16,
                justifyContent: "center",
                backgroundColor: theme.backgroundSelected,
              }}
            >
              <ThemedText
                type="label"
                themeColor="primary"
                style={{ fontFamily: Font.bold }}
              >
                Kembali ke hari ini
              </ThemedText>
            </Pressable>
          ) : null}

          <FoodAnalyticsCard
            a={analytics}
            target={t?.calorie_target ?? null}
            macroTargets={{
              protein: t?.protein_target_g ?? null,
              carbs: t?.carbs_target_g ?? null,
              fat: t?.fat_target_g ?? null,
            }}
            period={period}
            showSplit={category === "all"}
            day={period === "week" ? day : null}
            onDay={setDay}
          />

          {t ? (
            <AiSuggestCard
              ctx={{
                remaining_kcal: Math.max(
                  0,
                  Math.round(t.calorie_target - eaten.calories),
                ),
                remaining_protein_g: protLeft,
                pref: category === "all" ? "any" : category,
                eaten: todayRows.slice(0, 10).map((r) => r.name),
              }}
            />
          ) : null}

          {rows.length === 0 ? (
            <EmptyState
              icon={
                category === "drink" ? "cup-water" : "silverware-fork-knife"
              }
              title={`Belum ada ${noun}`}
              message={
                period === "today"
                  ? sel === today
                    ? `Catat ${noun} pertamamu hari ini.`
                    : `Belum ada ${noun} tercatat pada ${formatDateLong(sel)}.`
                  : `Tidak ada ${noun} dalam 7 hari terakhir.`
              }
              actionLabel="+ Tambah Catatan"
              onAction={() => add()}
            />
          ) : period === "today" ? (
            MEALS.map((m) => {
              const items = rows.filter((r) => r.meal_type === m.value);
              return (
                <View key={m.value} style={{ gap: Spacing.two }}>
                  <ThemedText type="body" style={{ fontFamily: Font.bold }}>
                    {m.label}
                  </ThemedText>
                  {items.length === 0 ? (
                    <Pressable
                      testID={`food-add-${m.value}`}
                      accessibilityRole="button"
                      onPress={() => add(m.value)}
                      style={({ pressed }) => ({
                        flexDirection: "row",
                        alignItems: "center",
                        gap: Spacing.two,
                        minHeight: 48,
                        paddingHorizontal: Spacing.three,
                        borderRadius: 22,
                        borderWidth: 1,
                        borderStyle: "dashed",
                        borderColor: theme.border,
                        opacity: pressed ? 0.6 : 1,
                      })}
                    >
                      <ThemedText
                        type="label"
                        themeColor="textSecondary"
                        style={{ flex: 1 }}
                      >
                        Belum ada catatan
                      </ThemedText>
                      <Icon name="plus" size={18} color={theme.primary} />
                      <ThemedText
                        type="label"
                        themeColor="primary"
                        style={{ fontFamily: Font.bold }}
                      >
                        Tambah
                      </ThemedText>
                    </Pressable>
                  ) : (
                    items.map((f) => (
                      <Row key={f.id} f={f} onChanged={reload} />
                    ))
                  )}
                </View>
              );
            })
          ) : (
            [...shownDates].reverse().map((d) => {
              const items = rows.filter((r) => r.date.slice(0, 10) === d);
              if (!items.length) return null;
              return (
                <View key={d} style={{ gap: Spacing.two }}>
                  <ThemedText type="body" style={{ fontFamily: Font.bold }}>
                    {d === today ? "Hari ini" : formatDateLong(d)}
                  </ThemedText>
                  {items.map((f) => (
                    <Row key={f.id} f={f} onChanged={reload} />
                  ))}
                </View>
              );
            })
          )}
        </View>
      )}
    </Screen>
  );
}
