import { router, useLocalSearchParams } from "expo-router";
import { pushOnce } from "@/lib/nav-guard";
import { View } from "react-native";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Icon, type IconName } from "@/components/icon";
import { IconButton } from "@/components/icon-button";
import { Screen } from "@/components/screen";
import { Section } from "@/components/section";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { articleById, isHealth, KIND_LABEL } from "@/lib/articles";

/** Detail artikel/tutorial: manfaat, langkah, tips, dan tombol mulai sesi (stopwatch dengan jenis latihan terisi). */
export default function ArticleDetail() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const a = articleById(id);
  if (!a) {
    return (
      <Screen>
        <IconButton
          testID="article-back"
          icon="chevron-left"
          label="Kembali"
          onPress={() => router.back()}
        />
        <ThemedText type="body" themeColor="textSecondary">
          Artikel tidak ditemukan.
        </ThemedText>
      </Screen>
    );
  }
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
          testID="article-back"
          icon="chevron-left"
          label="Kembali"
          onPress={() => router.back()}
        />
        <ThemedText type="label" themeColor="textSecondary" style={{ flex: 1 }}>
          {isHealth(a)
            ? `${KIND_LABEL[a.kind]} · ${a.minutes} menit baca`
            : `${KIND_LABEL[a.kind]} · ${a.minutes} menit · ${a.level === "pemula" ? "Pemula" : "Menengah"}`}
        </ThemedText>
      </View>

      <View style={{ gap: Spacing.two }}>
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: 19,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.backgroundSelected,
          }}
        >
          <Icon name={a.icon as IconName} size={28} color={theme.primary} />
        </View>
        <ThemedText type="title" accessibilityRole="header">
          {a.title}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {a.summary}
        </ThemedText>
      </View>

      {a.equipment?.length || a.schedule ? (
        <Section title="PERSIAPAN">
          <Card style={{ gap: Spacing.two }}>
            {a.equipment?.length ? (
              <View style={{ gap: 2 }}>
                <ThemedText
                  type="caption"
                  themeColor="textSecondary"
                  style={{ fontFamily: Font.bold }}
                >
                  Alat
                </ThemedText>
                <ThemedText type="body">{a.equipment.join(" · ")}</ThemedText>
              </View>
            ) : null}
            {a.schedule ? (
              <View style={{ gap: 2 }}>
                <ThemedText
                  type="caption"
                  themeColor="textSecondary"
                  style={{ fontFamily: Font.bold }}
                >
                  Jadwal
                </ThemedText>
                <ThemedText type="body">{a.schedule}</ThemedText>
              </View>
            ) : null}
          </Card>
        </Section>
      ) : null}

      <Section title={isHealth(a) ? "POIN PENTING" : "MANFAAT"}>
        <Card style={{ gap: Spacing.two }}>
          {a.benefits.map((b) => (
            <View key={b} style={{ flexDirection: "row", gap: Spacing.two }}>
              <Icon
                name="check-circle-outline"
                size={18}
                color={theme.primary}
              />
              <ThemedText type="body" style={{ flex: 1 }}>
                {b}
              </ThemedText>
            </View>
          ))}
        </Card>
      </Section>

      <Section title={isHealth(a) ? "PANDUAN" : "LANGKAH"}>
        <View style={{ gap: Spacing.two }}>
          {a.steps.map((s, i) => (
            <Card
              key={s.title}
              style={{ flexDirection: "row", gap: Spacing.three }}
            >
              <View
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: theme.primary,
                }}
              >
                <ThemedText
                  type="label"
                  style={{ color: theme.onPrimary, fontFamily: Font.bold }}
                >
                  {i + 1}
                </ThemedText>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <ThemedText type="body" style={{ fontFamily: Font.bold }}>
                  {s.title}
                </ThemedText>
                <ThemedText
                  type="label"
                  themeColor="textSecondary"
                  style={{ fontSize: 14, lineHeight: 20 }}
                >
                  {s.detail}
                </ThemedText>
              </View>
            </Card>
          ))}
        </View>
      </Section>

      <Section title="TIPS">
        <Card style={{ gap: Spacing.two }}>
          {a.tips.map((t) => (
            <View key={t} style={{ flexDirection: "row", gap: Spacing.two }}>
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginTop: 8,
                  backgroundColor: theme.warning,
                }}
              />
              <ThemedText type="body" style={{ flex: 1 }}>
                {t}
              </ThemedText>
            </View>
          ))}
        </Card>
      </Section>

      {a.progression?.length ? (
        <Bullets
          testID="article-progression"
          title="PROGRESI"
          items={a.progression}
          color={theme.primary}
        />
      ) : null}
      {a.mistakes?.length ? (
        <Bullets
          testID="article-mistakes"
          title={isHealth(a) ? "MITOS & KESALAHAN UMUM" : "KESALAHAN UMUM"}
          items={a.mistakes}
          color={theme.danger}
        />
      ) : null}
      {a.avoid?.length ? (
        <Bullets
          testID="article-avoid"
          title="HINDARI / KAPAN KE DOKTER"
          items={a.avoid}
          color={theme.danger}
          icon="alert-circle-outline"
        />
      ) : null}

      <ThemedText type="caption" themeColor="textSecondary">
        Panduan umum untuk dewasa sehat, bukan pengganti saran tenaga kesehatan.
        Hentikan latihan bila nyeri dada, pusing, atau sesak.
      </ThemedText>

      {a.exercise ? (
        <View style={{ marginTop: "auto", paddingTop: Spacing.three }}>
          <Button
            testID="article-start"
            label={`Mulai sesi ${a.exercise.toLowerCase()}`}
            onPress={() =>
              pushOnce({
                pathname: "/workout/stopwatch",
                params: { exercise: a.exercise },
              })
            }
          />
        </View>
      ) : null}
    </Screen>
  );
}

function Bullets({
  title,
  items,
  color,
  icon,
  testID,
}: {
  title: string;
  items: string[];
  color: string;
  icon?: IconName;
  testID: string;
}) {
  return (
    <Section title={title}>
      <Card testID={testID} style={{ gap: Spacing.two }}>
        {items.map((t) => (
          <View key={t} style={{ flexDirection: "row", gap: Spacing.two }}>
            {icon ? (
              <Icon name={icon} size={18} color={color} />
            ) : (
              <View
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  marginTop: 8,
                  backgroundColor: color,
                }}
              />
            )}
            <ThemedText type="body" style={{ flex: 1 }}>
              {t}
            </ThemedText>
          </View>
        ))}
      </Card>
    </Section>
  );
}
