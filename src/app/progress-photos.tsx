import { Image } from "expo-image";
import { useCallback, useState } from "react";
import { Pressable, useWindowDimensions, View } from "react-native";
import { useFocusEffect } from "expo-router";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { confirmDelete } from "@/components/confirm-delete";
import { EmptyState } from "@/components/empty-state";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { PhotoViewer } from "@/components/photo-viewer";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { dateKey, diffDays, formatDateLong } from "@/lib/date";
import { appAlert } from "@/lib/dialog";
import { pickPhoto } from "@/lib/pick-photo";
import { listWeights, type WeightEntry } from "@/db/weight";
import { formatNumber } from "@/lib/format";
import { pushOnce } from "@/lib/nav-guard";
import {
  deletePhoto,
  listPhotos,
  orderPair,
  photoError,
  photoProgress,
  uploadPhoto,
  weightNear,
  type Photo,
} from "@/lib/progress-photo";
import { showToast } from "@/lib/toast";

const COLS = 3;
const GAP = Spacing.two;
const PAGE = 30; // foto yang dirender sekaligus; sisanya dimuat otomatis saat gulir mendekati dasar (hemat memori)

/** Foto progres tubuh: ambil/pilih (otomatis jadi WebP), galeri per tanggal, bandingkan sebelum–sesudah. */
export default function ProgressPhotos() {
  const theme = useTheme();
  const { width } = useWindowDimensions();
  const cell = Math.floor((width - Spacing.four * 2 - GAP * (COLS - 1)) / COLS);
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [weights, setWeights] = useState<WeightEntry[]>([]);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState<Photo | null>(null);
  const [compare, setCompare] = useState(false);
  const [picked, setPicked] = useState<number[]>([]);
  const [shown, setShown] = useState(PAGE);

  const load = useCallback(() => {
    listWeights().then(setWeights, () => {}); // tanpa data berat foto tetap tampil
    listPhotos().then(
      (p) => {
        setPhotos(p);
        setFailed(false);
      },
      () => setFailed(true),
    );
  }, []);
  useFocusEffect(load);

  async function add(source: "camera" | "library") {
    if (busy) return;
    const uri = await pickPhoto(source);
    if (!uri) return;
    setBusy(true);
    try {
      const p = await uploadPhoto(uri, dateKey());
      setPhotos((l) => [p, ...(l ?? [])]);
      showToast("image-check-outline", "Foto tersimpan");
    } catch (e) {
      appAlert("Gagal menyimpan", (e as Error).message || photoError(null));
    }
    setBusy(false);
  }

  async function remove(p: Photo) {
    if (!(await confirmDelete(`foto ${formatDateLong(p.date)}`, "Hapus")))
      return;
    try {
      await deletePhoto(p.id);
      setPhotos((l) => (l ?? []).filter((x) => x.id !== p.id));
      setPicked((l) => l.filter((id) => id !== p.id));
      setView(null);
    } catch (e) {
      appAlert("Gagal menghapus", (e as Error).message || photoError(null));
    }
  }

  const tap = (p: Photo) => {
    if (!compare) return setView(p);
    setPicked((l) =>
      l.includes(p.id) ? l.filter((id) => id !== p.id) : [...l, p.id].slice(-2),
    );
  };
  const kg = (n: number) => `${formatNumber(n, 1)} kg`;
  const sign = (n: number) =>
    `${n > 0 ? "+" : n < 0 ? "−" : ""}${formatNumber(Math.abs(n), 1)} kg`;
  const today = dateKey();
  const noToday = !weights.some((w) => w.date === today);
  const first = photos && photos.length > 1 ? photos[photos.length - 1] : null;
  const summary =
    first && photos ? photoProgress(first, photos[0], weights) : null;
  const pair =
    picked.length === 2 && photos
      ? orderPair(
          photos.find((p) => p.id === picked[0])!,
          photos.find((p) => p.id === picked[1])!,
        )
      : null;

  const prog = pair ? photoProgress(pair[0], pair[1], weights) : null;
  const deltaColor = (d: number) =>
    d === 0 ? theme.textSecondary : theme.primary;

  return (
    <Screen
      scroll
      onEndReached={() =>
        setShown((n) => (photos && n < photos.length ? n + PAGE : n))
      }
    >
      <View style={{ flexDirection: "row", gap: Spacing.two }}>
        <View style={{ flex: 1 }}>
          <Button
            testID="photos-camera"
            label="Foto sekarang"
            loading={busy}
            onPress={() => add("camera")}
          />
        </View>
        <IconButton
          testID="photos-library"
          icon="image-plus"
          label="Pilih dari galeri"
          onPress={() => add("library")}
        />
        <IconButton
          testID="photos-compare"
          icon="compare-horizontal"
          label={compare ? "Selesai membandingkan" : "Bandingkan foto"}
          onPress={() => {
            setCompare((v) => !v);
            setPicked([]);
          }}
        />
      </View>
      <ThemedText type="caption" themeColor="textSecondary">
        Foto diubah ke WebP agar ringan, lalu disimpan di penyimpanan pribadimu.
      </ThemedText>

      {!compare && summary && summary.delta !== null && first && photos ? (
        <Card
          testID="photos-summary"
          style={{ padding: Spacing.three, gap: 2 }}
        >
          <ThemedText type="caption" themeColor="textSecondary">
            {`Sejak foto pertama (${formatDateLong(first.date)})`}
          </ThemedText>
          <ThemedText
            type="heading"
            style={{ color: deltaColor(summary.delta) }}
          >
            {`${sign(summary.delta)} dalam ${summary.days} hari`}
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            {`${kg(summary.from!.kg)} → ${kg(summary.to!.kg)}${summary.perWeek !== null ? ` · ${sign(summary.perWeek)}/minggu` : ""}`}
          </ThemedText>
        </Card>
      ) : null}

      {!compare && noToday && photos && photos.length > 0 ? (
        <Pressable
          testID="photos-log-weight"
          accessibilityRole="button"
          onPress={() => pushOnce("/weight/form")}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.two,
            padding: Spacing.three,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: theme.primaryBorder,
            backgroundColor: theme.backgroundSelected,
          }}
        >
          <Icon name="scale-bathroom" size={22} color={theme.primary} />
          <ThemedText type="label" style={{ flex: 1 }}>
            Catat berat hari ini agar fotomu punya angka pembanding.
          </ThemedText>
          <Icon name="chevron-right" size={20} color={theme.textSecondary} />
        </Pressable>
      ) : null}

      {compare ? (
        <Card
          testID="photos-compare-card"
          style={{ padding: Spacing.three, gap: Spacing.two }}
        >
          {pair ? (
            <>
              <View style={{ flexDirection: "row", gap: Spacing.two }}>
                {(["Sebelum", "Sesudah"] as const).map((l, i) => (
                  <View key={l} style={{ flex: 1, gap: Spacing.one }}>
                    <Image
                      source={{ uri: pair[i].url }}
                      style={{
                        width: "100%",
                        aspectRatio: 3 / 4,
                        borderRadius: 14,
                      }}
                      contentFit="cover"
                      accessibilityLabel={l}
                    />
                    <ThemedText
                      type="label"
                      style={{ fontFamily: Font.bold, textAlign: "center" }}
                    >
                      {l}
                    </ThemedText>
                    <ThemedText
                      type="caption"
                      themeColor="textSecondary"
                      style={{ textAlign: "center" }}
                    >
                      {formatDateLong(pair[i].date)}
                    </ThemedText>
                    {prog && (i ? prog.to : prog.from) ? (
                      <ThemedText
                        type="label"
                        style={{ fontFamily: Font.bold, textAlign: "center" }}
                      >
                        {`${(i ? prog.to : prog.from)!.exact ? "" : "≈ "}${kg((i ? prog.to : prog.from)!.kg)}`}
                      </ThemedText>
                    ) : null}
                  </View>
                ))}
              </View>
              <ThemedText
                testID="photos-compare-gap"
                type="label"
                themeColor="textSecondary"
                style={{ textAlign: "center" }}
              >
                {`Selisih ${diffDays(pair[0].date, pair[1].date)} hari`}
              </ThemedText>
              {prog && prog.delta !== null ? (
                <ThemedText
                  testID="photos-compare-delta"
                  type="heading"
                  style={{ textAlign: "center", color: deltaColor(prog.delta) }}
                >
                  {`${sign(prog.delta)}${prog.perWeek !== null ? ` · ${sign(prog.perWeek)}/minggu` : ""}`}
                </ThemedText>
              ) : (
                <ThemedText
                  type="caption"
                  themeColor="textSecondary"
                  style={{ textAlign: "center" }}
                >
                  Belum ada catatan berat di sekitar tanggal foto ini. Catat
                  berat agar perubahannya terhitung.
                </ThemedText>
              )}
            </>
          ) : (
            <ThemedText type="label" themeColor="textSecondary">
              {`Pilih 2 foto di bawah (${picked.length}/2).`}
            </ThemedText>
          )}
        </Card>
      ) : null}

      {failed && !photos ? (
        <EmptyState
          icon="cloud-off-outline"
          title="Gagal memuat"
          message="Periksa koneksi lalu coba lagi."
          actionLabel="Coba lagi"
          onAction={load}
        />
      ) : photos && photos.length === 0 ? (
        <EmptyState
          icon="camera-outline"
          title="Belum ada foto"
          message="Ambil foto pertama untuk mulai membandingkan perubahan tubuhmu dari waktu ke waktu."
        />
      ) : (
        <View
          testID="photos-grid"
          style={{ flexDirection: "row", flexWrap: "wrap", gap: GAP }}
        >
          {(photos ?? []).slice(0, shown).map((p) => {
            const on = picked.includes(p.id);
            return (
              <Pressable
                key={p.id}
                testID={`photo-${p.id}`}
                accessibilityRole="button"
                accessibilityLabel={formatDateLong(p.date)}
                accessibilityState={{ selected: on }}
                onPress={() => tap(p)}
                style={{ width: cell, gap: 2 }}
              >
                <Image
                  source={{ uri: p.url }}
                  style={{
                    width: cell,
                    height: Math.round(cell * 1.25),
                    borderRadius: 14,
                    borderWidth: on ? 3 : 0,
                    borderColor: theme.primary,
                  }}
                  contentFit="cover"
                  recyclingKey={String(p.id)}
                />
                <ThemedText
                  type="caption"
                  themeColor="textSecondary"
                  numberOfLines={1}
                >
                  {p.date.slice(8)}/{p.date.slice(5, 7)}/{p.date.slice(2, 4)}
                </ThemedText>
                {(() => {
                  const w = weightNear(weights, p.date);
                  return w ? (
                    <ThemedText
                      type="caption"
                      numberOfLines={1}
                      style={{ fontFamily: Font.bold }}
                    >
                      {`${w.exact ? "" : "≈ "}${kg(w.kg)}`}
                    </ThemedText>
                  ) : null;
                })()}
              </Pressable>
            );
          })}
        </View>
      )}

      <PhotoViewer
        photo={view}
        onClose={() => setView(null)}
        onDelete={remove}
      />
    </Screen>
  );
}
