import { router, useLocalSearchParams } from "expo-router";
import { ModalSheet } from "@/components/modal-sheet";
import { useEffect, useState } from "react";
import { View } from "react-native";

import { loadFailed } from "@/components/load-error";
import { Button } from "@/components/button";
import { FormSkeleton } from '@/components/skeletons';
import { Screen } from "@/components/screen";
import { DateField } from "@/components/date-field";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { Spacing } from "@/constants/theme";
import { WeighIn } from "@/components/weigh-in";
import { getTarget } from "@/db/target";
import {
  getWeight,
  getWeightByDate,
  saveWeight,
  updateWeight,
} from "@/db/weight";
import { dateKey, formatDateLong } from "@/lib/date";
import { formatFixed } from "@/lib/format";
import { validateWeight } from "@/lib/validate";
import { appAlert } from "@/lib/dialog";
import { Image } from "expo-image";
import { Pressable } from "react-native";
import { Icon } from "@/components/icon";
import { useTheme } from "@/hooks/use-theme";
import { pickPhoto } from "@/lib/pick-photo";
import { photoError, uploadPhoto } from "@/lib/progress-photo";

/** Catat berat (tanpa ?id; tanggal dipilih, satu entri per hari) atau edit (?id=; tanggal tetap). */
function WeightFormInner() {
  const { id: idParam } = useLocalSearchParams<{ id?: string }>();
  const id = idParam ? Number(idParam) : null;
  const [day, setDay] = useState(dateKey());
  const [kg, setKg] = useState("");
  const [error, setError] = useState<string>();
  const theme = useTheme();
  const [photo, setPhoto] = useState<string | null>(null); // foto opsional, diunggah setelah berat tersimpan
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState(id == null);
  const [result, setResult] = useState<{
    kg: number;
    cm: number | null;
    replaced: boolean;
  } | null>(null);

  useEffect(() => {
    if (id == null) return;
    getWeight(id)
      .then((w) => {
        if (!w) return router.back();
        setDay(w.date);
        setKg(formatFixed(w.weight_kg));
        setLoaded(true);
      })
      .catch(loadFailed);
  }, [id]);

  async function write(value: number, replaced: boolean) {
    setSaving(true);
    try {
      if (id == null) await saveWeight(day, value);
      else await updateWeight(id, value);
      const cm = await getTarget()
        .then((t) => t?.height_cm ?? null)
        .catch(() => null);
      if (photo) {
        try {
          await uploadPhoto(photo, day);
        } catch (e) {
          appAlert("Berat tersimpan, foto belum", (e as Error).message || photoError(null));
        }
      }
      setResult({ kg: value, cm, replaced });
    } catch {
      appAlert("Gagal menyimpan data. Coba lagi.");
    } finally {
      setSaving(false);
    }
  }

  async function save() {
    const res = validateWeight(kg);
    setError(res.error);
    if (res.value === undefined) return;
    const value = res.value;
    if (id == null) {
      const existing = await getWeightByDate(day);
      if (existing) {
        return appAlert(
          "Ganti catatan berat?",
          `Sudah ada catatan untuk ${formatDateLong(day)}. Simpan berat baru pada tanggal yang sama.\n\n${formatFixed(existing.weight_kg)} kg → ${formatFixed(value)} kg`,
          [
            { text: "Batal", style: "cancel" },
            { text: "Ganti catatan", onPress: () => write(value, true) },
          ],
        );
      }
    }
    await write(value, false);
  }

  if (!loaded) return <FormSkeleton fields={2} />;

  return (
    <View style={{ flex: 1 }}>
      <Screen scroll>
        <View style={{ gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            {id == null ? "Catat berat" : "Edit berat"}
          </ThemedText>
          <ThemedText type="body" themeColor="textSecondary">
            {id == null
              ? "Satu catatan per tanggal."
              : "Ubah berat badan pada tanggal ini."}
          </ThemedText>
        </View>

        {id == null ? (
          <DateField
            testID="weight-form-day"
            label="Tanggal"
            value={day}
            onChange={setDay}
          />
        ) : (
          <TextField
            label="Tanggal"
            value={formatDateLong(day)}
            onChangeText={() => {}}
            editable={false}
          />
        )}
        <TextField
          testID="weight-form-kg"
          label="Berat badan • wajib"
          unit="kg"
          keyboardType="decimal-pad"
          placeholder="72,5"
          value={kg}
          onChangeText={setKg}
          error={error}
        />

        <View style={{ gap: Spacing.two }}>
          <ThemedText type="label" themeColor="textSecondary">
            Foto progres • opsional
          </ThemedText>
          {photo ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: Spacing.three }}>
              <Image source={{ uri: photo }} style={{ width: 72, height: 90, borderRadius: 12 }} contentFit="cover" />
              <Pressable testID="weight-form-photo-remove" accessibilityRole="button" onPress={() => setPhoto(null)} style={{ flexDirection: "row", alignItems: "center", gap: 6, minHeight: 44 }}>
                <Icon name="close-circle-outline" size={20} color={theme.textSecondary} />
                <ThemedText type="label" themeColor="textSecondary">
                  Ganti / hapus foto
                </ThemedText>
              </Pressable>
            </View>
          ) : (
            <View style={{ flexDirection: "row", gap: Spacing.two }}>
              {([["camera", "camera-plus-outline", "Foto sekarang"], ["library", "image-plus", "Dari galeri"]] as const).map(([src, icon, label]) => (
                <Pressable key={src} testID={`weight-form-photo-${src}`} accessibilityRole="button" onPress={async () => setPhoto((await pickPhoto(src)) ?? null)} style={{ flex: 1, minHeight: 48, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, borderRadius: 16, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
                  <Icon name={icon} size={20} color={theme.primary} />
                  <ThemedText type="label" themeColor="primary" style={{ fontFamily: "DMSans_700Bold" }}>
                    {label}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        <View
          style={{
            gap: Spacing.two,
            marginTop: "auto",
            paddingTop: Spacing.three,
          }}
        >
          <Button
            testID="weight-form-save"
            label={id == null ? "Simpan" : "Simpan perubahan"}
            onPress={save}
            loading={saving}
          />
          <Button
            testID="weight-form-back"
            variant="secondary"
            label="Kembali"
            onPress={() => router.back()}
          />
        </View>
      </Screen>
      {result ? (
        <WeighIn
          kg={result.kg}
          cm={result.cm}
          replaced={result.replaced}
          dateLabel={formatDateLong(day)}
          onDone={() => router.back()}
        />
      ) : null}
    </View>
  );
}

export default function WeightForm() {
  return (
    <ModalSheet>
      <WeightFormInner />
    </ModalSheet>
  );
}
