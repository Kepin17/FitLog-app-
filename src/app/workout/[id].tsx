import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/lib/nav-guard";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { loadFailed } from "@/components/load-error";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { RouteMap } from "@/components/route-map";
import { formatDistance, formatPace } from "@/lib/geo";
import { confirmDelete } from "@/components/confirm-delete";
import { ManageSheet } from "@/components/manage-sheet";
import { DetailSkeleton } from "@/components/skeletons";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { getLatestWeight } from "@/db/weight";
import { getTarget } from "@/db/target";
import { caloriesBurned } from "@/lib/burn";
import {
  deleteWorkout,
  getWorkout,
  listForRecords,
  type WorkoutEntry,
} from "@/db/workout";
import { Icon } from "@/components/icon";
import {
  formatRecord,
  KIND_LABEL,
  sessionRecords,
  type RecordHit,
} from "@/lib/records";
import { groupSets, totalVolume } from "@/lib/sets";
import { formatDayMonth, formatTime, parseDateKey } from "@/lib/date";
import { formatDuration, formatDurationLong, formatNumber } from "@/lib/format";
import { useTheme } from "@/hooks/use-theme";
import { appAlert } from "@/lib/dialog";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        gap: Spacing.three,
        paddingVertical: Spacing.one + 2,
      }}
    >
      <ThemedText type="label" themeColor="textSecondary">
        {label}
      </ThemedText>
      <ThemedText
        type="label"
        style={{ fontFamily: Font.bold, flexShrink: 1, textAlign: "right" }}
      >
        {value}
      </ThemedText>
    </View>
  );
}

export default function WorkoutDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [w, setW] = useState<WorkoutEntry | null>(null);
  const [sheet, setSheet] = useState(false);
  const [kg, setKg] = useState<number | null>(null);
  const [hits, setHits] = useState<RecordHit[]>([]);

  useFocusEffect(
    useCallback(() => {
      Promise.all([getLatestWeight(), getTarget()])
        .then(([lw, t]) => setKg(lw?.weight_kg ?? t?.start_weight_kg ?? null))
        .catch(() => {});
      getWorkout(Number(id))
        .then((r) => (r ? setW(r) : router.back()))
        .catch(loadFailed);
      listForRecords().then(
        (all) => {
          const me = all.find((x) => x.id === Number(id));
          setHits(me ? sessionRecords(me, all) : []);
        },
        () => {},
      );
    }, [id]),
  );

  if (!w) return <DetailSkeleton />;
  const entry = w;

  async function remove() {
    setSheet(false);
    if (!(await confirmDelete(entry.exercise_type, "Hapus"))) return;
    try {
      await deleteWorkout(entry.id);
      router.back();
    } catch {
      appAlert("Gagal menghapus data. Coba lagi.");
    }
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Detail latihan
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {formatDayMonth(parseDateKey(entry.date))} · {formatTime(entry.date)}
        </ThemedText>
      </View>

      <Card strong testID="workout-detail-card">
        <ThemedText
          type="caption"
          themeColor="primary"
          style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}
        >
          {entry.exercise_type.toUpperCase()}
        </ThemedText>
        <ThemedText type="title" style={{ fontSize: 40, lineHeight: 48 }}>
          {formatDuration(entry.duration_seconds)}
        </ThemedText>
        <View
          style={{
            height: 1,
            backgroundColor: theme.border,
            marginVertical: Spacing.one,
          }}
        />
        <Row
          label="Jenis pencatatan"
          value={entry.started_at ? "Stopwatch" : "Durasi manual"}
        />
        {entry.started_at ? (
          <Row
            label="Durasi bersih"
            value={formatDurationLong(entry.duration_seconds)}
          />
        ) : null}
        {entry.distance_m ? (
          <Row label="Jarak" value={formatDistance(entry.distance_m)} />
        ) : null}
        {entry.distance_m &&
        formatPace(entry.distance_m, entry.duration_seconds) ? (
          <Row
            label="Pace"
            value={`${formatPace(entry.distance_m, entry.duration_seconds)} /km`}
          />
        ) : null}
        {kg ? (
          <Row
            label="Kalori terbakar"
            value={`≈ ${formatNumber(caloriesBurned(entry, kg))} kkal`}
          />
        ) : null}
        {entry.notes ? <Row label="Catatan" value={entry.notes} /> : null}
      </Card>

      {hits.length ? (
        <Card
          testID="workout-detail-records"
          style={{ gap: Spacing.two, borderColor: theme.warning }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.two,
            }}
          >
            <Icon name="trophy" size={20} color={theme.warning} />
            <ThemedText type="heading">Rekor baru!</ThemedText>
          </View>
          {hits.map((h) => (
            <Row
              key={h.key}
              label={`${h.label} · ${KIND_LABEL[h.kind]}`}
              value={`${formatRecord(h.kind, h.value)} (sebelumnya ${formatRecord(h.kind, h.prev)})`}
            />
          ))}
        </Card>
      ) : null}

      {entry.sets?.length ? (
        <Card testID="workout-detail-sets" style={{ gap: Spacing.three }}>
          <ThemedText
            type="caption"
            themeColor="primary"
            style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}
          >
            SET & REPETISI
          </ThemedText>
          {groupSets(entry.sets).map((g) => (
            <View key={g.name} style={{ gap: Spacing.one }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  gap: Spacing.three,
                }}
              >
                <ThemedText
                  type="body"
                  style={{ fontFamily: Font.bold, flex: 1 }}
                >
                  {g.name}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary">
                  {g.volume
                    ? `${formatNumber(g.volume)} kg volume`
                    : `${g.sets.reduce((a, s) => a + s.reps, 0)} reps`}
                </ThemedText>
              </View>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: Spacing.two,
                }}
              >
                {g.sets.map((s, i) => (
                  <View
                    key={i}
                    style={{
                      paddingHorizontal: 12,
                      paddingVertical: 6,
                      borderRadius: 12,
                      backgroundColor: theme.backgroundSelected,
                    }}
                  >
                    <ThemedText
                      type="label"
                      style={{
                        fontFamily: Font.bold,
                        fontVariant: ["tabular-nums"],
                      }}
                    >
                      {s.kg
                        ? `${String(s.kg).replace(".", ",")} kg × ${s.reps}`
                        : `${s.reps} reps`}
                    </ThemedText>
                  </View>
                ))}
              </View>
            </View>
          ))}
          {totalVolume(entry.sets) ? (
            <Row
              label="Total volume"
              value={`${formatNumber(Math.round(totalVolume(entry.sets)))} kg`}
            />
          ) : null}
        </Card>
      ) : null}

      {entry.route && entry.route.length >= 2 ? (
        <RouteMap
          testID="workout-detail-route"
          route={entry.route}
          height={260}
          seconds={entry.duration_seconds}
        />
      ) : null}

      <View
        style={{
          gap: Spacing.two,
          marginTop: "auto",
          paddingTop: Spacing.three,
        }}
      >
        <Button
          testID="workout-detail-manage"
          label="Kelola catatan"
          onPress={() => setSheet(true)}
        />
        <Button
          testID="workout-detail-back"
          variant="secondary"
          label="Kembali"
          onPress={() => router.back()}
        />
      </View>

      <ManageSheet
        visible={sheet}
        title={entry.exercise_type}
        editLabel="Edit latihan"
        deleteLabel="Hapus latihan"
        onClose={() => setSheet(false)}
        onEdit={() => {
          setSheet(false);
          pushOnce({
            pathname: "/workout/form",
            params: { id: String(entry.id) },
          });
        }}
        onDelete={remove}
      />
    </Screen>
  );
}
