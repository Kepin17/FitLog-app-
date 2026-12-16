import { router } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { AiPlanCard } from "@/components/ai-plan-card";
import { ArticleTile } from "@/components/article-tile";
import { IconButton } from "@/components/icon-button";
import { LoadFailed } from "@/components/load-state";
import { ListSkeleton } from "@/components/skeletons";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { getLatestWeight } from "@/db/weight";
import { getTarget } from "@/db/target";
import { listWorkoutsBetween } from "@/db/workout";
import { useLoad } from "@/hooks/use-load";
import { useTheme } from "@/hooks/use-theme";
import { ARTICLES, isHealth, KIND_LABEL, type Kind } from "@/lib/articles";
import { addDays, dateKey } from "@/lib/date";
import { buildReco, recommend } from "@/lib/recommend";

const KINDS: (Kind | "all")[] = [
  "all",
  "kardio",
  "kekuatan",
  "hiit",
  "fleksibilitas",
  "kesehatan",
];

/** Pusat latihan: rencana mingguan AI + semua artikel/tutorial (disaring per jenis). */
export default function Learn() {
  const theme = useTheme();
  const [kind, setKind] = useState<Kind | "all">("all");
  const { data, error, reload } = useLoad(async () => {
    const today = dateKey();
    const [t, w, ws] = await Promise.all([
      getTarget(),
      getLatestWeight(),
      listWorkoutsBetween(addDays(today, -6), addDays(today, 1)),
    ]);
    return buildReco(t, w?.weight_kg ?? null, ws);
  });
  if (error) return <LoadFailed onRetry={reload} />;
  if (!data) return <ListSkeleton chart={false} buttons={0} />;

  const picks = recommend(data.reco, ARTICLES.length).map((a) => a.id);
  const rest = ARTICLES.filter(
    (a) => (kind === "all" || a.kind === kind) && picks.includes(a.id),
  ).sort((x, y) => picks.indexOf(x.id) - picks.indexOf(y.id));
  const health =
    kind === "all" || kind === "kesehatan" ? ARTICLES.filter(isHealth) : [];

  return (
    <Screen scroll>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.three,
        }}
      >
        <IconButton
          testID="learn-back"
          icon="chevron-left"
          label="Kembali"
          onPress={() => router.back()}
        />
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText
            type="title"
            accessibilityRole="header"
            style={{ fontSize: 26, lineHeight: 32 }}
          >
            Pusat latihan
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            Tutorial & rencana sesuai kondisimu
          </ThemedText>
        </View>
      </View>

      <AiPlanCard ctx={data.plan} />

      <View style={{ gap: Spacing.three }}>
        <ThemedText type="heading">Artikel & tutorial</ThemedText>
        <View
          style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.two }}
        >
          {KINDS.map((k) => {
            const on = k === kind;
            return (
              <Pressable
                key={k}
                testID={`learn-kind-${k}`}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                onPress={() => setKind(k)}
                style={{
                  paddingHorizontal: 14,
                  height: 34,
                  borderRadius: 17,
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: on ? theme.primaryBorder : theme.border,
                  backgroundColor: on
                    ? theme.backgroundSelected
                    : "transparent",
                }}
              >
                <ThemedText
                  type="label"
                  style={{
                    fontFamily: Font.bold,
                    color: on ? theme.primary : theme.textSecondary,
                  }}
                >
                  {k === "all" ? "Semua" : KIND_LABEL[k]}
                </ThemedText>
              </Pressable>
            );
          })}
        </View>
        <View style={{ gap: Spacing.two }}>
          {rest.map((a) => (
            <ArticleTile key={a.id} a={a} />
          ))}
        </View>
        {health.length ? (
          <View testID="learn-health" style={{ gap: Spacing.two }}>
            {kind === "all" ? (
              <ThemedText type="heading" style={{ marginTop: Spacing.two }}>
                Artikel kesehatan
              </ThemedText>
            ) : null}
            {health.map((a) => (
              <ArticleTile key={a.id} a={a} />
            ))}
          </View>
        ) : null}
      </View>
    </Screen>
  );
}
