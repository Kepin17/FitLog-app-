import { pushOnce } from "@/lib/nav-guard";
import { useState } from "react";
import { SearchBar } from "@/components/search-bar";
import { useSearch } from "@/hooks/use-search";
import { View } from "react-native";

import { EmptyState } from "@/components/empty-state";
import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { LoadFailed } from "@/components/load-state";
import { PillTabs } from "@/components/pill-tabs";
import { PressableScale } from "@/components/motion";
import { RecordsCard } from "@/components/records-card";
import { bestRecords, recordSessionIds } from "@/lib/records";
import { OfflineBanner } from "@/components/offline-banner";
import { usePending } from "@/lib/outbox";
import { ProfileButton } from "@/components/profile-button";
import { ListSkeleton } from "@/components/skeletons";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { WorkoutAnalyticsCard } from "@/components/workout-analytics";
import { Font, Spacing } from "@/constants/theme";
import {
  listForRecords,
  listWorkoutsBetween,
  searchWorkouts,
  type WorkoutEntry,
} from "@/db/workout";
import { useLoad } from "@/hooks/use-load";
import { useTheme } from "@/hooks/use-theme";
import { workoutAnalytics } from "@/lib/calc";
import {
  addDays,
  dateKey,
  formatDateLong,
  formatTime,
  formatWeekRange,
  weekDays,
} from "@/lib/date";
import { caloriesBurned, totalBurned } from "@/lib/burn";
import { getLatestWeight } from "@/db/weight";
import { getTarget } from "@/db/target";
import { exerciseIcon } from "@/lib/exercises";
import { formatDistance } from "@/lib/geo";
import { formatNumber } from "@/lib/format";

type Period = "week" | "month";

function Row({ w, kg, pr }: { w: WorkoutEntry; kg: number; pr?: boolean }) {
  const theme = useTheme();
  return (
    <PressableScale
      testID={`workout-row-${w.id}`}
      accessibilityRole="button"
      onPress={() =>
        pushOnce({ pathname: "/workout/[id]", params: { id: String(w.id) } })
      }
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: Spacing.three,
        padding: Spacing.three,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.backgroundElement,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 15,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: theme.backgroundSelected,
        }}
      >
        <Icon
          name={exerciseIcon(w.exercise_type) as IconName}
          size={22}
          color={theme.primary}
        />
      </View>
      <View style={{ flex: 1 }}>
        <ThemedText
          type="body"
          numberOfLines={1}
          style={{ fontFamily: Font.bold }}
        >
          {w.exercise_type}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
          {`${formatTime(w.date)}${w.distance_m ? ` · ${formatDistance(w.distance_m)}` : ""}${w.sets?.length ? ` · ${w.sets.length} set` : ""}${w.started_at ? " · Stopwatch" : ""}`}
        </ThemedText>
      </View>
      {pr ? <Icon name="trophy" size={18} color={theme.warning} /> : null}
      <View style={{ alignItems: "flex-end" }}>
        <ThemedText
          type="label"
          themeColor="primary"
          style={{ fontFamily: Font.bold }}
        >
          {`${Math.max(1, Math.round(w.duration_seconds / 60))} menit`}
        </ThemedText>
        <ThemedText type="caption" themeColor="textSecondary">
          {`≈ ${caloriesBurned(w, kg)} kkal`}
        </ThemedText>
      </View>
      <Icon name="chevron-right" size={20} color={theme.textSecondary} />
    </PressableScale>
  );
}

export default function WorkoutList() {
  const [period, setPeriod] = useState<Period>("week");
  const [day, setDay] = useState<string | null>(null);
  // 60 hari cukup untuk periode ini + pembandingnya (minggu lalu / 30 hari sebelumnya)
  const { data, error, reload, offline } = useLoad(
    async () => {
      const today = dateKey();
      const [list, lw, t, all] = await Promise.all([
        listWorkoutsBetween(addDays(today, -59), addDays(today, 1)),
        getLatestWeight().catch(() => null),
        getTarget().catch(() => null),
        listForRecords().catch(() => []),
      ]);
      return {
        list,
        kg: lw?.weight_kg ?? t?.start_weight_kg ?? 60,
        records: bestRecords(all).slice(0, 4),
        prIds: recordSessionIds(all),
      };
    },
    undefined,
    "workout",
  );
  const [text, setText] = useState("");
  const s = useSearch(text, searchWorkouts);
  const pending = usePending();
  if (error) return <LoadFailed tabbed onRetry={reload} />;
  if (!data) return <ListSkeleton tabbed buttons={3} />;

  const today = dateKey();
  const dates =
    period === "week"
      ? weekDays()
      : Array.from({ length: 30 }, (_, i) => addDays(today, i - 29));
  const prevDates = dates.map((d) => addDays(d, period === "week" ? -7 : -30));
  const { list, kg, records, prIds } = data;
  const analytics = workoutAnalytics(list, dates, prevDates);
  const shown = day ? [day] : dates;
  const rows = list.filter((r) => shown.includes(r.date.slice(0, 10)));
  const add = () => pushOnce("/workout/form");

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
            Latihan
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {period === "week"
              ? `Minggu ini · ${formatWeekRange()}`
              : "30 hari terakhir"}
          </ThemedText>
        </View>
        <IconButton
          testID="workout-stopwatch"
          icon="timer-outline"
          label="Stopwatch"
          onPress={() => pushOnce("/workout/stopwatch")}
        />
        <IconButton
          testID="workout-add"
          icon="plus"
          label="Tambah latihan"
          onPress={add}
        />
        <ProfileButton />
      </View>

      {offline || pending > 0 ? <OfflineBanner offline={offline} /> : null}

      <SearchBar
        testID="workout-search"
        value={text}
        onChange={setText}
        placeholder="Cari jenis latihan"
      />

      {s.term ? (
        <View testID="workout-search-results" style={{ gap: Spacing.two }}>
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
              message={`Tidak ada latihan yang cocok dengan "${s.term}".`}
            />
          ) : (
            <>
              <ThemedText
                testID="workout-search-total"
                type="label"
                themeColor="textSecondary"
              >
                {`${s.rows.length} sesi · ${formatNumber(Math.round(s.rows.reduce((a, w) => a + w.duration_seconds, 0) / 60))} menit · ≈ ${formatNumber(totalBurned(s.rows, kg))} kkal`}
              </ThemedText>
              {s.rows.map((w, i) => (
                <View key={w.id} style={{ gap: Spacing.two }}>
                  {i === 0 ||
                  s.rows![i - 1].date.slice(0, 10) !== w.date.slice(0, 10) ? (
                    <ThemedText
                      type="label"
                      themeColor="textSecondary"
                      style={{
                        fontFamily: Font.bold,
                        marginTop: i ? Spacing.two : 0,
                      }}
                    >
                      {formatDateLong(w.date.slice(0, 10))}
                    </ThemedText>
                  ) : null}
                  <Row w={w} kg={kg} pr={prIds.has(w.id)} />
                </View>
              ))}
            </>
          )}
        </View>
      ) : (
        <View testID="workout-main" style={{ gap: Spacing.three }}>
          <PillTabs
            testID="workout-period"
            value={period}
            options={
              [
                ["week", "Minggu ini"],
                ["month", "30 hari"],
              ] as const
            }
            onChange={(k) => {
              setPeriod(k);
              setDay(null);
            }}
          />

          <ThemedText
            testID="workout-burned"
            type="label"
            themeColor="textSecondary"
          >
            {`Terbakar ${day ? "hari itu" : period === "week" ? "minggu ini" : "30 hari"}: ≈ ${formatNumber(
              totalBurned(
                list.filter((r) => shown.includes(r.date.slice(0, 10))),
                kg,
              ),
            )} kkal`}
          </ThemedText>

          <WorkoutAnalyticsCard
            a={analytics}
            period={period}
            day={day}
            onDay={setDay}
          />

          <RecordsCard records={records} />

          {rows.length === 0 ? (
            <EmptyState
              icon="dumbbell"
              title="Belum ada latihan"
              message={
                day
                  ? "Tidak ada latihan pada hari ini."
                  : "Catat manual atau pakai stopwatch."
              }
              actionLabel="+ Tambah Latihan"
              onAction={add}
            />
          ) : (
            <View testID="workout-history" style={{ gap: Spacing.three }}>
              <ThemedText type="heading">Riwayat</ThemedText>
              {[...shown].reverse().map((d) => {
                const items = rows
                  .filter((r) => r.date.slice(0, 10) === d)
                  .sort((a, b) => b.date.localeCompare(a.date));
                if (!items.length) return null;
                return (
                  <View key={d} style={{ gap: Spacing.two }}>
                    <ThemedText
                      type="label"
                      themeColor="textSecondary"
                      style={{ fontFamily: Font.bold }}
                    >
                      {d === today ? "Hari ini" : formatDateLong(d)}
                    </ThemedText>
                    {items.map((w) => (
                      <Row key={w.id} w={w} kg={kg} pr={prIds.has(w.id)} />
                    ))}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </Screen>
  );
}
