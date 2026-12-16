import { CameraView, useCameraPermissions } from "expo-camera";
import * as Haptics from "expo-haptics";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import { useRef, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, View } from "react-native";
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Button } from "@/components/button";
import { Icon } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { Notice } from "@/components/notice";
import { PressableScale } from "@/components/motion";
import { ScanFrame } from "@/components/scan-frame";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Colors, Font, Spacing } from "@/constants/theme";
import { analyzePhoto, commentProduct, FoodAiError } from "@/lib/ai-food";
import { NotFound } from "@/components/not-food";
import { ScanAnalyzing } from "@/components/scan-analyzing";
import { PortionSheet } from "@/components/portion-sheet";
import {
  applyPortion,
  batchCost,
  lookupBarcode,
  MAX_PHOTOS,
  normalizeBarcode,
  REFERENCES,
  scanToParams,
  type PhotoReference,
  type ScanResult,
} from "@/lib/food-scan";
import { PhotoBatch } from "@/components/photo-batch";
import { Image } from "expo-image";
import { toJpegBase64 } from "@/lib/image";
import { stage } from "@/lib/supabase";

type Mode = "barcode" | "photo";
const CELL = 108; // lebar satu tab pada pil mode

const MODES: {
  value: Mode;
  label: string;
  icon: "barcode-scan" | "camera-outline";
}[] = [
  { value: "barcode", label: "Barcode", icon: "barcode-scan" },
  { value: "photo", label: "Foto", icon: "camera-outline" },
];

/** Pindai barcode produk atau foto makanan; hasilnya mengisi form makanan otomatis. */
export default function Scan() {
  const theme = Colors.dark; // layar kamera selalu gelap
  const reduce = useReducedMotion();
  const { top, bottom } = useSafeAreaInsets();
  const [permission, requestPermission] = useCameraPermissions();
  const camera = useRef<CameraView>(null);
  const lock = useRef(false);
  const { mode: initialMode } = useLocalSearchParams<{ mode?: string }>();
  const [mode, setMode] = useState<Mode>(
    initialMode === "photo" ? "photo" : "barcode",
  );
  const [torch, setTorch] = useState(false);
  const [busy, setBusy] = useState<string>();
  const [error, setError] = useState<string>();
  const [pending, setPending] = useState<ScanResult | null>(null); // hasil foto menunggu klarifikasi porsi
  const [shot, setShot] = useState<string>(); // foto yang sedang dianalisis (efek pindai)
  const [tray, setTray] = useState<string[]>([]); // foto yang sudah diambil, menunggu dianalisis
  const [batch, setBatch] = useState(false);
  const [notFood, setNotFood] = useState<{ uri: string; what?: string } | null>(
    null,
  ); // AI: bukan makanan
  const [multi, setMulti] = useState<ScanResult[] | null>(null); // satu foto berisi beberapa item → ditinjau di PhotoBatch
  const [ref, setRef] = useState<PhotoReference | null>(null); // benda ukuran di foto (opsional)
  const [hint, setHint] = useState<"auto" | "food" | "drink">("auto"); // jenis dari pengguna; auto = AI menentukan

  const idx = MODES.findIndex((m) => m.value === mode);
  const pill = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: reduce
          ? idx * CELL
          : withSpring(idx * CELL, { damping: 20, stiffness: 220 }),
      },
    ],
  }));

  if (!permission) return <Screen />;
  if (!permission.granted) {
    return (
      <Screen>
        <View
          style={{
            flex: 1,
            alignItems: "center",
            justifyContent: "center",
            gap: Spacing.three,
          }}
        >
          <View
            style={{
              width: 72,
              height: 72,
              borderRadius: 24,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.backgroundSelected,
            }}
          >
            <Icon name="camera-outline" size={32} color={theme.primary} />
          </View>
          <ThemedText type="title" style={{ textAlign: "center" }}>
            Izinkan kamera
          </ThemedText>
          <ThemedText
            type="body"
            themeColor="textSecondary"
            style={{ textAlign: "center", maxWidth: 300 }}
          >
            Kamera dipakai untuk memindai barcode produk dan memotret makanan
            agar nutrisinya terisi otomatis.
          </ThemedText>
        </View>
        <View style={{ gap: Spacing.two }}>
          <Button
            testID="scan-permission"
            label="Izinkan kamera"
            onPress={requestPermission}
          />
          <Button
            variant="secondary"
            label="Isi manual"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
    );
  }

  function finish(s: ScanResult) {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => {},
    );
    router.replace({ pathname: "/food/form", params: scanToParams(s) });
  }

  function fail(msg: string) {
    setShot(undefined);
    setError(msg);
    setBusy(undefined);
    lock.current = false;
  }

  async function onBarcode(code: string) {
    if (lock.current) return;
    lock.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    setError(undefined);
    setBusy("Mencari produk…");
    try {
      const gtin = normalizeBarcode(code);
      if (!gtin)
        return fail(
          "Kode ini bukan barcode produk (mis. QR atau kode internal). Arahkan ke barcode di kemasan, atau gunakan mode Foto.",
        );
      const found = await lookupBarcode(gtin);
      if (!found)
        return fail(
          "Produk tidak ditemukan di database. Coba foto makanannya, atau isi manual.",
        );
      setBusy("AI menganalisis gizi…");
      finish({ ...found, comment: await commentProduct(found) });
    } catch {
      fail("Gagal mencari produk. Periksa koneksi lalu coba lagi.");
    }
  }

  async function analyze(uri: string) {
    setError(undefined);
    setShot(uri);
    setBusy("AI menganalisis foto…");
    try {
      const b64 = await stage("memproses foto", toJpegBase64(uri), 15000);
      setBusy("AI menganalisis foto…");
      setBusy(undefined);
      const found = await analyzePhoto(b64, {
        category: hint === "auto" ? undefined : hint,
        reference: ref ?? undefined,
      });
      if (found.length > 1 || found[0].components)
        setMulti(found); // beberapa induk atau satu hidangan berkomponen → tinjau
      else setPending(found[0]); // satu item → klarifikasi porsi
    } catch (e) {
      const k = e instanceof FoodAiError ? e.kind : "failed";
      const d =
        e instanceof FoodAiError
          ? e.detail
          : e instanceof Error
            ? e.message
            : undefined;
      if (k === "not_food") {
        setNotFood({ uri, what: d });
        return fail("");
      }
      fail(
        k === "no_credits"
          ? "FL Credit bulan ini habis. Isi manual, atau tunggu awal bulan."
          : k === "not_configured"
            ? "Analisis AI belum diaktifkan di server."
            : `Analisis gagal. Periksa koneksi lalu coba lagi.${d ? ` (${d})` : ""}`,
      );
    }
  }

  async function shoot() {
    if (lock.current || !camera.current) return;
    if (tray.length >= MAX_PHOTOS)
      return setError(`Maksimal ${MAX_PHOTOS} foto sekali analisis.`);
    setError(undefined);
    lock.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    try {
      const pic = await camera.current.takePictureAsync({
        quality: 0.7,
        skipProcessing: true,
      });
      setTray((t) => [...t, pic.uri].slice(0, MAX_PHOTOS));
      lock.current = false;
    } catch {
      fail("Gagal mengambil foto. Coba lagi.");
    }
  }

  async function pick() {
    if (lock.current) return;
    lock.current = true;
    try {
      const room = MAX_PHOTOS - tray.length;
      if (room <= 0) {
        lock.current = false;
        return setError(`Maksimal ${MAX_PHOTOS} foto sekali analisis.`);
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 1,
        allowsMultipleSelection: true,
        selectionLimit: room,
      });
      lock.current = false;
      if (res.canceled) return;
      setError(undefined);
      setTray((t) =>
        [...t, ...res.assets.map((a) => a.uri)].slice(0, MAX_PHOTOS),
      );
    } catch {
      fail("Gagal membuka galeri.");
    }
  }

  const torchBtn = (
    <IconButton
      testID="scan-torch"
      icon={torch ? "flashlight" : "flashlight-off"}
      label="Senter"
      onPress={() => setTorch((t) => !t)}
    />
  );
  const frame = mode === "barcode" ? { w: 290, h: 170 } : { w: 300, h: 300 };

  return (
    <View style={{ flex: 1, backgroundColor: "#000" }}>
      <CameraView
        ref={camera}
        style={StyleSheet.absoluteFill}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{
          barcodeTypes: [
            "ean13",
            "ean8",
            "upc_a",
            "upc_e",
            "code128",
            "code39",
            "code93",
            "itf14",
            "codabar",
            "qr",
            "datamatrix",
            "pdf417",
            "aztec",
          ],
        }}
        onBarcodeScanned={
          mode === "barcode" && !busy ? (e) => onBarcode(e.data) : undefined
        }
      />
      <LinearGradient
        pointerEvents="none"
        colors={["rgba(7,15,16,0.85)", "transparent"]}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: top + 120,
        }}
      />
      <LinearGradient
        pointerEvents="none"
        colors={["transparent", "rgba(7,15,16,0.92)"]}
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: bottom + 300,
        }}
      />

      <View
        style={{
          position: "absolute",
          top: top + Spacing.two,
          left: Spacing.four,
          right: Spacing.four,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <IconButton
          testID="scan-close"
          icon="close"
          label="Tutup"
          onPress={() => router.back()}
        />
        <ThemedText type="heading">Pindai makanan</ThemedText>
        <View style={{ width: 44 }} />
      </View>

      <View
        pointerEvents="none"
        style={[
          StyleSheet.absoluteFill,
          { alignItems: "center", justifyContent: "center" },
        ]}
      >
        <ScanFrame
          key={mode}
          width={frame.w}
          height={frame.h}
          sweep={mode === "barcode" && !busy}
          locked={!!busy}
        />
      </View>

      <View
        style={{
          position: "absolute",
          left: Spacing.four,
          right: Spacing.four,
          bottom: bottom + Spacing.four,
          gap: Spacing.three,
          alignItems: "center",
        }}
      >
        {error ? (
          <View style={{ alignSelf: "stretch" }}>
            <Notice>{error}</Notice>
          </View>
        ) : null}
        <ThemedText
          type="label"
          style={{ textAlign: "center", color: "rgba(255,255,255,0.85)" }}
        >
          {mode === "barcode"
            ? "Arahkan barcode ke dalam bingkai"
            : tray.length
              ? `Tambah foto lain atau analisis sekarang (${tray.length}/${MAX_PHOTOS})`
              : "Bidik makanan dari atas. Bisa ambil beberapa foto sekaligus"}
        </ThemedText>

        {mode === "photo" && tray.length > 0 ? (
          <Animated.View
            entering={FadeIn.duration(180)}
            style={{ alignSelf: "stretch", gap: Spacing.two }}
          >
            <View
              style={{
                flexDirection: "row",
                gap: Spacing.two,
                justifyContent: "center",
              }}
            >
              {tray.map((u, i) => (
                <View
                  key={`${u}-${i}`}
                  testID={`tray-item-${i}`}
                  style={{ width: 52, height: 52 }}
                >
                  <Image
                    source={{ uri: u }}
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 14,
                      borderWidth: 1,
                      borderColor: theme.border,
                    }}
                    contentFit="cover"
                  />
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Hapus foto"
                    hitSlop={6}
                    onPress={() => setTray((t) => t.filter((_, j) => j !== i))}
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      width: 20,
                      height: 20,
                      borderRadius: 10,
                      backgroundColor: theme.danger,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Icon name="close" size={12} color="#fff" />
                  </Pressable>
                </View>
              ))}
            </View>
            <View
              accessibilityRole="radiogroup"
              style={{
                flexDirection: "row",
                alignSelf: "center",
                padding: 3,
                borderRadius: 999,
                backgroundColor: "rgba(14,28,28,0.85)",
                borderWidth: 1,
                borderColor: theme.border,
              }}
            >
              {(["auto", "food", "drink"] as const).map((v) => (
                <Pressable
                  key={v}
                  testID={`scan-hint-${v}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: hint === v }}
                  onPress={() => setHint(v)}
                  style={{
                    paddingHorizontal: 14,
                    height: 34,
                    borderRadius: 999,
                    justifyContent: "center",
                    backgroundColor:
                      hint === v ? theme.backgroundSelected : "transparent",
                  }}
                >
                  <ThemedText
                    type="caption"
                    style={{
                      fontFamily: Font.bold,
                      color: hint === v ? theme.primary : theme.textSecondary,
                    }}
                  >
                    {v === "auto"
                      ? "Jenis: otomatis"
                      : v === "food"
                        ? "Makanan"
                        : "Minuman"}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <View
              accessibilityRole="radiogroup"
              style={{
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: 6,
              }}
            >
              <ThemedText
                type="caption"
                themeColor="textSecondary"
                style={{ alignSelf: "center" }}
              >
                Ada benda ukuran di foto?
              </ThemedText>
              {REFERENCES.map((o) => (
                <Pressable
                  key={o.value}
                  testID={`scan-ref-${o.value}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: ref === o.value }}
                  onPress={() => setRef(ref === o.value ? null : o.value)}
                  style={{
                    paddingHorizontal: 12,
                    height: 30,
                    borderRadius: 999,
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: ref === o.value ? theme.primary : theme.border,
                    backgroundColor:
                      ref === o.value
                        ? theme.backgroundSelected
                        : "rgba(14,28,28,0.85)",
                  }}
                >
                  <ThemedText
                    type="caption"
                    style={{
                      fontFamily: Font.bold,
                      color:
                        ref === o.value ? theme.primary : theme.textSecondary,
                    }}
                  >
                    {o.label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
            <ThemedText
              type="caption"
              themeColor="textSecondary"
              style={{ textAlign: "center" }}
            >
              Foto yang berisi lebih dari satu makanan/minuman: +1 FL Credit.
            </ThemedText>
            <Button
              testID="scan-analyze"
              label={
                tray.length === 1
                  ? "Analisis foto · 2 FL Credit"
                  : `Analisis ${tray.length} foto · mulai ${batchCost(tray.length)} FL Credit`
              }
              onPress={() =>
                tray.length === 1 ? analyze(tray[0]) : setBatch(true)
              }
            />
          </Animated.View>
        ) : null}

        {mode === "photo" ? (
          <Animated.View
            entering={reduce ? undefined : FadeIn.duration(200)}
            exiting={FadeOut.duration(120)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              alignSelf: "stretch",
              paddingHorizontal: Spacing.four,
            }}
          >
            <IconButton
              testID="scan-gallery"
              icon="image-outline"
              label="Pilih dari galeri"
              onPress={pick}
            />
            <PressableScale
              testID="scan-shutter"
              accessibilityRole="button"
              accessibilityLabel="Ambil foto"
              scaleTo={0.9}
              onPress={shoot}
              style={{
                width: 76,
                height: 76,
                borderRadius: 38,
                borderWidth: 4,
                borderColor: "#fff",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  backgroundColor: theme.primary,
                }}
              />
            </PressableScale>
            {torchBtn}
          </Animated.View>
        ) : (
          <Animated.View entering={reduce ? undefined : FadeIn.duration(200)}>
            {torchBtn}
          </Animated.View>
        )}

        <View
          accessibilityRole="tablist"
          style={{
            flexDirection: "row",
            padding: 4,
            borderRadius: 999,
            backgroundColor: "rgba(14,28,28,0.7)",
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: "rgba(255,255,255,0.18)",
          }}
        >
          <Animated.View
            style={[
              {
                position: "absolute",
                left: 4,
                top: 4,
                bottom: 4,
                width: CELL,
                borderRadius: 999,
                backgroundColor: "rgba(255,255,255,0.14)",
              },
              pill,
            ]}
          />
          {MODES.map((m) => (
            <Pressable
              key={m.value}
              testID={`scan-mode-${m.value}`}
              accessibilityRole="tab"
              accessibilityState={{ selected: mode === m.value }}
              onPress={() => (setError(undefined), setMode(m.value))}
              style={{
                width: CELL,
                height: 38,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 7,
              }}
            >
              <Icon
                name={m.icon}
                size={16}
                color={mode === m.value ? "#fff" : "rgba(255,255,255,0.55)"}
              />
              <ThemedText
                type="label"
                style={{
                  fontFamily: Font.bold,
                  color: mode === m.value ? "#fff" : "rgba(255,255,255,0.55)",
                }}
              >
                {m.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </View>

      {shot ? (
        <ScanAnalyzing uri={shot} done={!busy} />
      ) : busy ? (
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
          style={[
            StyleSheet.absoluteFill,
            {
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(7,15,16,0.7)",
            },
          ]}
        >
          <View
            style={{
              alignItems: "center",
              gap: Spacing.three,
              paddingVertical: Spacing.four,
              paddingHorizontal: Spacing.five,
              borderRadius: 26,
              backgroundColor: theme.nav,
              borderWidth: 1,
              borderColor: theme.border,
            }}
          >
            <ActivityIndicator color={theme.primary} size="large" />
            <ThemedText type="heading">{busy}</ThemedText>
          </View>
        </Animated.View>
      ) : null}
      {notFood ? (
        <NotFound
          uri={notFood.uri}
          what={notFood.what}
          onRetry={() => {
            setNotFood(null);
            setTray([]);
          }}
          onManual={() => router.replace("/food/form")}
        />
      ) : null}
      {batch ? (
        <PhotoBatch
          uris={tray}
          hint={hint === "auto" ? undefined : hint}
          reference={ref ?? undefined}
          onClose={() => setBatch(false)}
          onSaved={() => router.back()}
        />
      ) : null}
      {multi ? (
        <PhotoBatch
          uris={[shot ?? tray[0]]}
          preset={multi}
          onClose={() => setMulti(null)}
          onSaved={() => router.back()}
        />
      ) : null}
      <PortionSheet
        result={pending}
        onDone={(p) =>
          pending &&
          finish({
            ...applyPortion(pending, p.k),
            category: p.category,
            meal: p.meal,
          })
        }
      />
    </View>
  );
}
