import { useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from "react-native";

import { Icon, type IconName } from "@/components/icon";
import { ThemedText } from "@/components/themed-text";
import { Font, Radius, Spacing } from "@/constants/theme";
import { useDebounced } from "@/hooks/use-debounced";
import { useTheme } from "@/hooks/use-theme";
import { tr, useLang } from "@/lib/i18n";
import { filterOpts, type Opt } from "@/lib/set-options";

type Props = {
  title: string;
  value: string;
  options: readonly Opt[];
  onChange: (v: string) => void;
  /** Teks tombol saat belum ada nilai. */
  placeholder: string;
  /** Teks tombol bila nilai ada (bawaan: label opsi atau nilainya). */
  display?: string;
  /** Ketikan pengguna → nilai sah di luar daftar, atau null. Bila diberikan, muncul baris "Gunakan …". */
  custom?: (q: string) => string | null;
  keyboardType?: KeyboardTypeOptions;
  searchPlaceholder: string;
  icon?: IconName;
  /** `field`: kotak lebar (nama); `cell`: kotak ringkas rata tengah (angka). */
  variant?: "field" | "cell";
  error?: string;
  testID: string;
};

/** Dropdown dengan kolom cari (sheet bawah). Opsi lengkap + (opsional) nilai ketikan sendiri. */
export function OptionPicker({
  title,
  value,
  options,
  onChange,
  placeholder,
  display,
  custom,
  keyboardType,
  searchPlaceholder,
  icon,
  variant = "field",
  error,
  testID,
}: Props) {
  const theme = useTheme();
  const lang = useLang();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const query = useDebounced(q, 150);
  const results = filterOpts(options, query);
  const typed = custom ? custom(q) : null;
  const extra = typed && !options.some((o) => o.value === typed) ? typed : null;
  const label =
    display ?? options.find((o) => o.value === value)?.label ?? value;

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
  };
  const show = () => {
    setQ("");
    setOpen(true);
  };
  const cell = variant === "cell";

  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${tr(title, lang)}: ${value ? label : tr(placeholder, lang)}`}
        onPress={show}
        style={({ pressed }) => ({
          flex: 1,
          minHeight: 44,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: cell ? "center" : "flex-start",
          gap: 6,
          paddingHorizontal: cell ? 6 : Spacing.three,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          backgroundColor: pressed
            ? theme.backgroundSelected
            : theme.backgroundElement,
        })}
      >
        {icon && !cell ? (
          <Icon name={icon} size={18} color={theme.primary} />
        ) : null}
        <ThemedText
          type="body"
          numberOfLines={1}
          style={{
            flex: cell ? undefined : 1,
            fontFamily: value ? Font.bold : Font.regular,
            color: value ? theme.text : theme.textSecondary,
            fontSize: cell ? 15 : 16,
          }}
        >
          {value ? label : tr(placeholder, lang)}
        </ThemedText>
        <Icon
          name="chevron-down"
          size={cell ? 14 : 18}
          color={theme.textSecondary}
        />
      </Pressable>
      <Modal
        visible={open}
        transparent
        animationType="slide"
        onRequestClose={() => setOpen(false)}
        statusBarTranslucent
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.55)",
            justifyContent: "flex-end",
          }}
        >
          <Pressable
            accessibilityLabel="Tutup"
            onPress={() => setOpen(false)}
            style={{ flex: 1 }}
          />
          <View
            style={{
              height: "70%",
              backgroundColor: theme.background,
              borderTopLeftRadius: 28,
              borderTopRightRadius: 28,
              borderWidth: 1,
              borderBottomWidth: 0,
              borderColor: theme.border,
              padding: Spacing.four,
              gap: Spacing.three,
            }}
          >
            <View
              style={{
                alignSelf: "center",
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.track,
              }}
            />
            <ThemedText type="heading">{title}</ThemedText>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: Spacing.two,
                paddingHorizontal: Spacing.three,
                height: 48,
                borderRadius: Radius.lg,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.backgroundElement,
              }}
            >
              <Icon name="magnify" size={20} color={theme.textSecondary} />
              <TextInput
                testID={`${testID}-search`}
                autoFocus
                value={q}
                onChangeText={setQ}
                keyboardType={keyboardType}
                placeholder={tr(searchPlaceholder, lang)}
                placeholderTextColor={theme.textSecondary}
                maxLength={40}
                returnKeyType="done"
                style={{
                  flex: 1,
                  color: theme.text,
                  fontFamily: Font.regular,
                  fontSize: 15,
                }}
              />
              {q ? (
                <Pressable
                  accessibilityLabel="Hapus pencarian"
                  hitSlop={10}
                  onPress={() => setQ("")}
                >
                  <Icon
                    name="close-circle"
                    size={18}
                    color={theme.textSecondary}
                  />
                </Pressable>
              ) : null}
            </View>
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={
                extra
                  ? [{ value: extra, label: extra, custom: true }, ...results]
                  : results
              }
              keyExtractor={(i) => i.value}
              initialNumToRender={20}
              contentContainerStyle={{ gap: Spacing.one }}
              ListEmptyComponent={
                <ThemedText
                  type="body"
                  themeColor="textSecondary"
                  style={{ textAlign: "center", paddingVertical: Spacing.four }}
                >
                  Tidak ada hasil.
                </ThemedText>
              }
              renderItem={({ item }) => {
                const isCustom = "custom" in item;
                const on = item.value === value;
                return (
                  <Pressable
                    testID={`${testID}-opt-${item.value}`}
                    accessibilityRole="button"
                    onPress={() => pick(item.value)}
                    style={({ pressed }) => ({
                      minHeight: 48,
                      flexDirection: "row",
                      alignItems: "center",
                      gap: Spacing.two,
                      paddingHorizontal: Spacing.three,
                      borderRadius: Radius.md,
                      backgroundColor:
                        on || pressed
                          ? theme.backgroundSelected
                          : "transparent",
                    })}
                  >
                    {isCustom ? (
                      <Icon
                        name="plus-circle-outline"
                        size={18}
                        color={theme.primary}
                      />
                    ) : null}
                    <ThemedText
                      type="body"
                      themeColor={on || isCustom ? "primary" : "text"}
                      style={{ flex: 1 }}
                      numberOfLines={1}
                    >
                      {isCustom
                        ? `${tr("Gunakan", lang)} "${item.label}"`
                        : item.label}
                    </ThemedText>
                    {on ? (
                      <Icon name="check" size={20} color={theme.primary} />
                    ) : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
