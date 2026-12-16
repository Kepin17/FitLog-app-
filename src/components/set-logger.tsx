import * as Haptics from "expo-haptics";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { Icon } from "@/components/icon";
import { OptionPicker } from "@/components/option-picker";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { GYM_MOVES } from "@/lib/exercises";
import { tr, useLang } from "@/lib/i18n";
import {
  customKg,
  customName,
  customReps,
  idNum,
  KG_OPTIONS,
  REPS_OPTIONS,
} from "@/lib/set-options";
import {
  clock,
  MAX_SETS,
  type SetGroupDraft,
  type SetGroupErrors,
} from "@/lib/sets";

const RESTS = [60, 90, 120, 180] as const;

const MOVE_OPTIONS = GYM_MOVES.map((m) => ({ value: m, label: m }));

/** Pencatat set & repetisi + timer istirahat (dihitung dari selisih waktu, bukan tick). Menambah set otomatis memulai istirahat. */
export function SetLogger({
  groups,
  onChange,
  errors,
}: {
  groups: SetGroupDraft[];
  onChange: (g: SetGroupDraft[]) => void;
  errors: SetGroupErrors;
}) {
  const theme = useTheme();
  const lang = useLang();
  const [restLen, setRestLen] = useState<number>(90);
  const [endAt, setEndAt] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const total = groups.reduce((n, g) => n + g.sets.length, 0);

  useEffect(() => {
    if (endAt === null) return;
    const tick = () => {
      const s = Math.ceil((endAt - Date.now()) / 1000);
      if (s <= 0) {
        setEndAt(null);
        setLeft(0);
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      } else setLeft(s);
    };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [endAt]);

  const startRest = () => setEndAt(Date.now() + restLen * 1000);
  const patch = (gi: number, f: (g: SetGroupDraft) => SetGroupDraft) =>
    onChange(groups.map((g, i) => (i === gi ? f(g) : g)));
  const addSet = (gi: number) => {
    if (total >= MAX_SETS) return;
    patch(gi, (g) => ({
      ...g,
      sets: [
        ...g.sets,
        { ...(g.sets[g.sets.length - 1] ?? { kg: "", reps: "" }) },
      ],
    }));
    if (groups[gi].sets.length) startRest(); // set sebelumnya selesai → istirahat
  };
  const chip = (
    label: string,
    on: boolean,
    onPress: () => void,
    testID: string,
  ) => (
    <Pressable
      key={testID}
      testID={testID}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={{
        minHeight: 32,
        justifyContent: "center",
        paddingHorizontal: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: on ? theme.primaryBorder : theme.border,
        backgroundColor: on ? theme.backgroundSelected : "transparent",
      }}
    >
      <ThemedText
        type="caption"
        style={{
          fontFamily: Font.bold,
          color: on ? theme.primary : theme.textSecondary,
        }}
      >
        {label}
      </ThemedText>
    </Pressable>
  );

  return (
    <View testID="set-logger" style={{ gap: Spacing.two }}>
      <ThemedText type="label" themeColor="textSecondary">
        Set & repetisi • opsional
      </ThemedText>

      {groups.map((g, gi) => {
        const ge = errors[gi];
        return (
          <View
            key={gi}
            testID={`set-group-${gi}`}
            style={{
              gap: Spacing.two,
              padding: Spacing.three,
              borderRadius: 20,
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.backgroundElement,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: Spacing.two,
              }}
            >
              <OptionPicker
                testID={`set-name-${gi}`}
                title="Nama gerakan"
                icon="dumbbell"
                value={g.name}
                options={MOVE_OPTIONS}
                custom={customName}
                searchPlaceholder="Cari atau ketik nama gerakan"
                placeholder="Pilih gerakan, mis. Bench press"
                error={ge?.name}
                onChange={(v) => patch(gi, (x) => ({ ...x, name: v }))}
              />
              <Pressable
                testID={`set-group-remove-${gi}`}
                accessibilityRole="button"
                accessibilityLabel={tr("Hapus gerakan", lang)}
                hitSlop={8}
                onPress={() => onChange(groups.filter((_, i) => i !== gi))}
                style={{
                  width: 44,
                  height: 44,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Icon
                  name="trash-can-outline"
                  size={20}
                  color={theme.textSecondary}
                />
              </Pressable>
            </View>
            {ge?.name ? (
              <ThemedText type="caption" style={{ color: theme.danger }}>
                {ge.name}
              </ThemedText>
            ) : null}

            {g.sets.map((s, si) => (
              <View
                key={si}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: Spacing.two,
                }}
              >
                <ThemedText
                  type="label"
                  themeColor="textSecondary"
                  style={{ width: 52 }}
                >
                  {`${tr("Set", lang)} ${si + 1}`}
                </ThemedText>
                <OptionPicker
                  variant="cell"
                  testID={`set-kg-${gi}-${si}`}
                  title="Beban (kg)"
                  value={s.kg}
                  display={s.kg === "0" ? "0" : `${idNum(s.kg)} kg`}
                  options={KG_OPTIONS}
                  custom={customKg}
                  keyboardType="decimal-pad"
                  searchPlaceholder="Cari atau ketik beban (kg)"
                  placeholder="kg"
                  error={ge?.sets[si]?.kg}
                  onChange={(v) =>
                    patch(gi, (x) => ({
                      ...x,
                      sets: x.sets.map((y, j) =>
                        j === si ? { ...y, kg: v } : y,
                      ),
                    }))
                  }
                />
                <ThemedText type="label" themeColor="textSecondary">
                  ×
                </ThemedText>
                <OptionPicker
                  variant="cell"
                  testID={`set-reps-${gi}-${si}`}
                  title="Repetisi"
                  value={s.reps}
                  display={`${s.reps} reps`}
                  options={REPS_OPTIONS}
                  custom={customReps}
                  keyboardType="number-pad"
                  searchPlaceholder="Cari atau ketik repetisi"
                  placeholder="reps"
                  error={ge?.sets[si]?.reps}
                  onChange={(v) =>
                    patch(gi, (x) => ({
                      ...x,
                      sets: x.sets.map((y, j) =>
                        j === si ? { ...y, reps: v } : y,
                      ),
                    }))
                  }
                />
                <Pressable
                  testID={`set-remove-${gi}-${si}`}
                  accessibilityRole="button"
                  accessibilityLabel={tr("Hapus set", lang)}
                  hitSlop={8}
                  onPress={() =>
                    patch(gi, (x) => ({
                      ...x,
                      sets: x.sets.filter((_, j) => j !== si),
                    }))
                  }
                  style={{
                    width: 32,
                    height: 44,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Icon name="close" size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            ))}
            {g.sets.some((_, si) => ge?.sets[si]?.kg || ge?.sets[si]?.reps) ? (
              <ThemedText type="caption" style={{ color: theme.danger }}>
                Periksa beban (0–500 kg) dan repetisi (bilangan bulat 1–999).
              </ThemedText>
            ) : null}
            <Pressable
              testID={`set-add-${gi}`}
              accessibilityRole="button"
              onPress={() => addSet(gi)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 6,
                minHeight: 40,
              }}
            >
              <Icon
                name="plus-circle-outline"
                size={20}
                color={theme.primary}
              />
              <ThemedText
                type="label"
                themeColor="primary"
                style={{ fontFamily: Font.bold }}
              >
                Tambah set
              </ThemedText>
            </Pressable>
          </View>
        );
      })}

      {endAt !== null ? (
        <View
          testID="rest-timer"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.three,
            padding: Spacing.three,
            borderRadius: 18,
            backgroundColor: theme.backgroundSelected,
            borderWidth: 1,
            borderColor: theme.primaryBorder,
          }}
        >
          <Icon name="timer-sand" size={22} color={theme.primary} />
          <ThemedText
            testID="rest-timer-left"
            type="heading"
            themeColor="primary"
            style={{ flex: 1, fontVariant: ["tabular-nums"] }}
          >
            {`${tr("Istirahat", lang)} ${clock(left)}`}
          </ThemedText>
          <Pressable
            testID="rest-plus"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setEndAt((e) => (e ?? Date.now()) + 15000)}
          >
            <ThemedText
              type="label"
              themeColor="primary"
              style={{ fontFamily: Font.bold }}
            >
              +15 dtk
            </ThemedText>
          </Pressable>
          <Pressable
            testID="rest-skip"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => setEndAt(null)}
          >
            <ThemedText
              type="label"
              themeColor="textSecondary"
              style={{ fontFamily: Font.bold }}
            >
              Lewati
            </ThemedText>
          </Pressable>
        </View>
      ) : null}

      <Pressable
        testID="set-add-group"
        accessibilityRole="button"
        onPress={() =>
          total < MAX_SETS &&
          onChange([...groups, { name: "", sets: [{ kg: "", reps: "" }] }])
        }
        style={{
          minHeight: 48,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          borderRadius: 16,
          borderWidth: 1,
          borderStyle: "dashed",
          borderColor: theme.primaryBorder,
        }}
      >
        <Icon name="dumbbell" size={20} color={theme.primary} />
        <ThemedText
          type="label"
          themeColor="primary"
          style={{ fontFamily: Font.bold }}
        >
          {groups.length ? "Tambah gerakan" : "Catat set & repetisi"}
        </ThemedText>
      </Pressable>

      {groups.length ? (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.two,
            flexWrap: "wrap",
          }}
        >
          <ThemedText type="caption" themeColor="textSecondary">
            Waktu istirahat:
          </ThemedText>
          {RESTS.map((r) =>
            chip(
              `${r} dtk`,
              r === restLen,
              () => setRestLen(r),
              `rest-len-${r}`,
            ),
          )}
        </View>
      ) : null}
    </View>
  );
}
