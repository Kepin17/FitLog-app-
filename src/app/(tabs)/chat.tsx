import { useRef, useState, type ComponentRef } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from "react-native";

import { Icon, type IconName } from "@/components/icon";
import { ProfileButton } from "@/components/profile-button";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useKeyboardHeight } from "@/hooks/use-keyboard-height";
import { useTheme } from "@/hooks/use-theme";
import {
  askAssistant,
  ChatError,
  saveAction,
  type ChatSource,
} from "@/lib/chat";
import { describeAction, type ChatAction } from "@/lib/chat-actions";
import { appAlert } from "@/lib/dialog";
import { tr, useLang } from "@/lib/i18n";
import { showToast } from "@/lib/toast";

type Msg = {
  id: number;
  role: "user" | "assistant";
  text: string;
  error?: boolean;
  sources?: ChatSource[];
  actions?: {
    a: ChatAction;
    state: "new" | "saved" | "skipped";
    menu?: boolean;
  }[];
  quick?: string[];
};

const SUGGEST = [
  "Saran menu sarapan sehat",
  "Makan malam apa yang pas buat sisa kalori saya?",
  "Catat sarapan: nasi goreng telur dan teh manis",
  "Sisa kalori hari ini berapa?",
  "Lari 5 km 30 menit tadi pagi",
];
const ERRORS = {
  no_credits: "FL Credit habis. Isi ulang tiap bulan; cek sisanya di Profil.",
  not_configured: "Asisten belum aktif di server.",
  failed:
    "Asisten tidak bisa menjawab sekarang. Periksa koneksi lalu coba lagi.",
} as const;

/** Chat asisten: tanya jawab (dibatasi panduan FitLog + datamu) dan catat cepat dengan kalimat bebas (selalu minta konfirmasi). */
export default function Chat() {
  const theme = useTheme();
  const lang = useLang();
  const kb = useKeyboardHeight();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const seq = useRef(0);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const toEnd = () =>
    setTimeout(() => scroll.current?.scrollToEnd({ animated: true }), 60);

  async function send(raw: string) {
    const t = raw.trim();
    if (!t || busy) return;
    const mine: Msg = {
      id: ++seq.current,
      role: "user",
      text: t.slice(0, 500),
    };
    const next = [...msgs, mine];
    setMsgs(next);
    setText("");
    setBusy(true);
    toEnd();
    try {
      const r = await askAssistant(
        next
          .filter((m) => !m.error)
          .map((m) => ({ role: m.role, content: m.text })),
      );
      if (r.remaining !== null) setLeft(r.remaining);
      setMsgs((l) => [
        ...l,
        {
          id: ++seq.current,
          role: "assistant",
          text: r.reply,
          sources: r.sources,
          actions: [
            ...r.actions.map((a) => ({ a, state: "new" as const })),
            ...r.menus.map((a) => ({ a, state: "new" as const, menu: true })),
          ],
          quick: r.quick,
        },
      ]);
    } catch (e) {
      const kind = e instanceof ChatError ? e.kind : "failed";
      setMsgs((l) => [
        ...l,
        {
          id: ++seq.current,
          role: "assistant",
          text: ERRORS[kind],
          error: true,
        },
      ]);
    }
    setBusy(false);
    toEnd();
  }

  const mark = (mid: number, idx: number[], state: "saved" | "skipped") =>
    setMsgs((l) =>
      l.map((m) =>
        m.id === mid
          ? {
              ...m,
              actions: m.actions?.map((x, i) =>
                idx.includes(i) && x.state === "new" ? { ...x, state } : x,
              ),
            }
          : m,
      ),
    );

  async function save(m: Msg, idx: number[]) {
    const todo = idx.filter((i) => m.actions?.[i]?.state === "new");
    let ok = 0;
    for (const i of todo) {
      try {
        await saveAction(m.actions![i].a);
        mark(m.id, [i], "saved");
        ok++;
      } catch {
        appAlert("Gagal menyimpan", "Periksa koneksi lalu coba lagi.");
        break;
      }
    }
    if (ok)
      showToast(
        "check-circle-outline",
        ok > 1 ? `${ok} catatan tersimpan` : "Catatan tersimpan",
      );
  }

  const bubble = (m: Msg) => {
    const mine = m.role === "user";
    const pending =
      m.actions?.filter((x) => x.state === "new" && !x.menu).length ?? 0;
    return (
      <View
        key={m.id}
        style={{
          alignItems: mine ? "flex-end" : "flex-start",
          gap: Spacing.two,
        }}
      >
        <View
          testID={`chat-msg-${m.id}`}
          style={{
            maxWidth: "88%",
            paddingHorizontal: Spacing.three,
            paddingVertical: Spacing.two + 2,
            borderRadius: 20,
            borderBottomRightRadius: mine ? 6 : 20,
            borderBottomLeftRadius: mine ? 20 : 6,
            backgroundColor: mine
              ? theme.primary
              : m.error
                ? theme.backgroundSelected
                : theme.backgroundElement,
            borderWidth: mine ? 0 : 1,
            borderColor: m.error ? theme.danger : theme.border,
          }}
        >
          <ThemedText
            type="body"
            selectable
            style={{ color: mine ? theme.onPrimary : theme.text }}
          >
            {m.text}
          </ThemedText>
        </View>
        {m.sources?.length ? (
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              gap: Spacing.one + 2,
              maxWidth: "92%",
            }}
          >
            <Icon
              name="book-open-variant"
              size={14}
              color={theme.textSecondary}
            />
            {m.sources.map((s) => (
              <View
                key={s.id}
                testID={`chat-source-${s.id}`}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 10,
                  backgroundColor: theme.backgroundSelected,
                }}
              >
                <ThemedText type="caption" themeColor="textSecondary">
                  {s.title}
                </ThemedText>
              </View>
            ))}
          </View>
        ) : null}
        {m.actions?.length ? (
          <View style={{ width: "100%", gap: Spacing.two }}>
            {m.actions.map((x, i) => {
              const d = describeAction(x.a);
              return (
                <View
                  key={i}
                  testID={`chat-action-${m.id}-${i}`}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: Spacing.three,
                    padding: Spacing.three,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor:
                      x.state === "saved" ? theme.primaryBorder : theme.border,
                    backgroundColor: theme.backgroundElement,
                    opacity: x.state === "skipped" ? 0.5 : 1,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 13,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.backgroundSelected,
                    }}
                  >
                    <Icon
                      name={
                        (x.state === "saved" ? "check" : d.icon) as IconName
                      }
                      size={20}
                      color={theme.primary}
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <ThemedText
                      type="label"
                      style={{ fontFamily: Font.bold }}
                    >
                      {d.title}
                    </ThemedText>
                    <ThemedText
                      type="caption"
                      themeColor="textSecondary"
                    >
                      {d.detail}
                    </ThemedText>
                  </View>
                  {x.state === "new" ? (
                    <View
                      style={{
                        flexDirection: "row",
                        gap: Spacing.three,
                        alignItems: "center",
                      }}
                    >
                      {x.menu ? null : (
                        <Pressable
                          testID={`chat-skip-${m.id}-${i}`}
                          accessibilityRole="button"
                          hitSlop={8}
                          onPress={() => mark(m.id, [i], "skipped")}
                        >
                          <ThemedText
                            type="label"
                            themeColor="textSecondary"
                            style={{ fontFamily: Font.bold }}
                          >
                            Lewati
                          </ThemedText>
                        </Pressable>
                      )}
                      <Pressable
                        testID={`chat-save-${m.id}-${i}`}
                        accessibilityRole="button"
                        hitSlop={8}
                        onPress={() => save(m, [i])}
                      >
                        <ThemedText
                          type="label"
                          themeColor="primary"
                          style={{ fontFamily: Font.bold }}
                        >
                          {x.menu ? "Catat" : "Simpan"}
                        </ThemedText>
                      </Pressable>
                    </View>
                  ) : (
                    <ThemedText
                      type="caption"
                      themeColor={
                        x.state === "saved" ? "primary" : "textSecondary"
                      }
                    >
                      {x.state === "saved" ? "Tersimpan" : "Dilewati"}
                    </ThemedText>
                  )}
                </View>
              );
            })}
            {pending > 1 ? (
              <Pressable
                testID={`chat-save-all-${m.id}`}
                accessibilityRole="button"
                onPress={() =>
                  save(
                    m,
                    m.actions!.flatMap((x, i) => (x.menu ? [] : [i])),
                  )
                }
                style={{
                  alignSelf: "flex-end",
                  minHeight: 40,
                  justifyContent: "center",
                  paddingHorizontal: 16,
                  borderRadius: 20,
                  backgroundColor: theme.primary,
                }}
              >
                <ThemedText
                  type="label"
                  style={{ fontFamily: Font.bold, color: theme.onPrimary }}
                >
                  {`Simpan semua (${pending})`}
                </ThemedText>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {m.quick?.length && m.id === msgs[msgs.length - 1]?.id && !busy ? (
          <View
            style={{ flexDirection: "row", flexWrap: "wrap", gap: Spacing.two }}
          >
            {m.quick.map((q, i) => (
              <Pressable
                key={q}
                testID={`chat-quick-${i}`}
                accessibilityRole="button"
                onPress={() => send(q)}
                style={{
                  paddingHorizontal: 14,
                  paddingVertical: 8,
                  borderRadius: 18,
                  borderWidth: 1,
                  borderColor: theme.primaryBorder,
                  backgroundColor: theme.backgroundSelected,
                }}
              >
                <ThemedText
                  type="label"
                  themeColor="primary"
                  style={{ fontFamily: Font.bold }}
                >
                  {q}
                </ThemedText>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    );
  };

  return (
    // Layar tab tanpa `tabbed`: padding bawah 110 (di atas bar melayang) hanya saat keyboard tertutup.
    <Screen style={{ paddingBottom: kb > 0 ? Spacing.three : 110 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: Spacing.three,
        }}
      >
        <View style={{ flex: 1, gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Asisten
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            Tanya dan catat cepat
          </ThemedText>
        </View>
        <ProfileButton />
      </View>
      <ScrollView
        ref={scroll}
        testID="chat-list"
        style={{ flex: 1 }}
        contentContainerStyle={{
          gap: Spacing.three,
          paddingBottom: Spacing.two,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {msgs.length === 0 ? (
          <View style={{ gap: Spacing.three }}>
            <View style={{ gap: Spacing.one }}>
              <ThemedText type="body" themeColor="textSecondary">
                Tanya soal gizi, latihan, dan datamu, atau catat cepat dengan
                kalimat biasa. Jawaban hanya dari panduan FitLog dan catatanmu
                sendiri.
              </ThemedText>
            </View>
            <View style={{ gap: Spacing.two }}>
              {SUGGEST.map((s, i) => (
                <Pressable
                  key={s}
                  testID={`chat-suggest-${i}`}
                  accessibilityRole="button"
                  onPress={() => send(tr(s, lang))}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: Spacing.two,
                    padding: Spacing.three,
                    borderRadius: 18,
                    borderWidth: 1,
                    borderColor: theme.border,
                    backgroundColor: theme.backgroundElement,
                  }}
                >
                  <Icon
                    name="chat-processing-outline"
                    size={18}
                    color={theme.primary}
                  />
                  <ThemedText type="label" style={{ flex: 1 }}>
                    {s}
                  </ThemedText>
                </Pressable>
              ))}
            </View>
          </View>
        ) : (
          msgs.slice(-60).map(bubble)
        )}
        {busy ? (
          <View
            testID="chat-typing"
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.two,
            }}
          >
            <ActivityIndicator color={theme.primary} />
            <ThemedText type="caption" themeColor="textSecondary">
              Asisten sedang menjawab…
            </ThemedText>
          </View>
        ) : null}
      </ScrollView>

      <View style={{ gap: Spacing.two }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "flex-end",
            gap: Spacing.two,
          }}
        >
          <TextInput
            testID="chat-input"
            value={text}
            onChangeText={setText}
            placeholder={tr('Tanya atau catat, mis. "makan nasi padang"', lang)}
            placeholderTextColor={theme.textSecondary}
            multiline
            maxLength={500}
            accessibilityLabel={tr("Pesan untuk asisten", lang)}
            style={{
              flex: 1,
              minHeight: 48,
              maxHeight: 120,
              borderRadius: 24,
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.backgroundElement,
              color: theme.text,
              fontFamily: Font.regular,
              fontSize: 16,
              paddingHorizontal: Spacing.three,
              paddingTop: 13,
              paddingBottom: 13,
            }}
          />
          <Pressable
            testID="chat-send"
            accessibilityRole="button"
            accessibilityLabel={tr("Kirim", lang)}
            disabled={busy || !text.trim()}
            onPress={() => send(text)}
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primary,
              opacity: busy || !text.trim() ? 0.4 : 1,
            }}
          >
            <Icon name="send" size={20} color={theme.onPrimary} />
          </Pressable>
        </View>
        <ThemedText
          type="caption"
          themeColor="textSecondary"
          style={{ textAlign: "center" }}
        >
          {`Bukan saran medis · 1 FL Credit per pesan${left !== null ? ` · sisa ${left}` : ""}`}
        </ThemedText>
        <ThemedText
          testID="chat-disclaimer"
          type="caption"
          themeColor="textSecondary"
          style={{ textAlign: "center" }}
        >
          AI bisa salah, periksa kembali jawabannya. Jangan kirim data pribadi
          (NIK, kata sandi, nomor kartu, alamat).
        </ThemedText>
      </View>
    </Screen>
  );
}
