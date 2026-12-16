import { useEffect, useRef } from "react";
import { Pressable, TextInput } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { ThemedText } from "@/components/themed-text";
import { Font, Radius } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { OTP_LENGTH } from "@/lib/validate";

type TextInputRef = React.ComponentRef<typeof TextInput>;

const LEN = OTP_LENGTH;

function Cell({
  char,
  active,
  error,
  len,
}: {
  char: string;
  active: boolean;
  error: boolean;
  len: number;
}) {
  const theme = useTheme();
  const pop = useSharedValue(1);
  useEffect(() => {
    if (char) {
      pop.set(
        withSequence(
          withTiming(1.14, { duration: 80 }),
          withSpring(1, { damping: 8, stiffness: 260 }),
        ),
      );
    }
  }, [char, pop]);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));
  return (
    <Animated.View
      style={[
        {
          flex: 1,
          height: 56,
          borderRadius: Radius.md,
          borderWidth: 1.5,
          alignItems: "center",
          justifyContent: "center",
          borderColor: error
            ? theme.danger
            : active
              ? theme.primary
              : char
                ? theme.textSecondary
                : theme.border,
          backgroundColor: active
            ? theme.surfaceStrong
            : theme.backgroundElement,
        },
        anim,
      ]}
    >
      <ThemedText
        style={{
          fontFamily: Font.bold,
          fontSize: len > 6 ? 22 : 26,
          color: error ? theme.danger : theme.text,
        }}
      >
        {char || (active ? "|" : "")}
      </ThemedText>
    </Animated.View>
  );
}

type Props = {
  value: string;
  onChange: (v: string) => void;
  error?: boolean;
  shakeKey?: number;
  autoFocus?: boolean;
  /** Fokus (keyboard) setelah ms ini; dipakai agar keyboard tidak muncul di tengah animasi masuk layar. */
  focusDelay?: number;
  testID?: string;
  length?: number;
};

/** Kolom kode OTP: satu TextInput tersembunyi (mendukung isi otomatis kode dari SMS/email), satu kotak per digit sebagai tampilan. */
export function OtpInput({
  value,
  onChange,
  error,
  shakeKey = 0,
  autoFocus,
  focusDelay,
  testID,
  length = LEN,
}: Props) {
  const ref = useRef<TextInputRef>(null);
  useEffect(() => {
    if (focusDelay == null) return;
    const t = setTimeout(() => ref.current?.focus(), focusDelay);
    return () => clearTimeout(t);
  }, [focusDelay]);
  const x = useSharedValue(0);
  useEffect(() => {
    if (shakeKey > 0)
      x.set(
        withSequence(
          withTiming(-10, { duration: 50 }),
          withRepeat(withTiming(10, { duration: 90 }), 5, true),
          withTiming(0, { duration: 50 }),
        ),
      );
  }, [shakeKey, x]);
  const shake = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }],
  }));

  return (
    <Pressable
      onPress={() => ref.current?.focus()}
      accessibilityLabel={`Kode verifikasi ${length} digit`}
      accessibilityRole="none"
    >
      <Animated.View
        style={[{ flexDirection: "row", gap: length > 6 ? 6 : 8 }, shake]}
      >
        {Array.from({ length }, (_, i) => (
          <Cell
            key={i}
            char={value[i] ?? ""}
            active={i === Math.min(value.length, length - 1)}
            error={!!error}
            len={length}
          />
        ))}
      </Animated.View>
      <TextInput
        ref={ref}
        testID={testID}
        value={value}
        onChangeText={(t) => onChange(t.replace(/\D/g, "").slice(0, length))}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={length}
        autoFocus={autoFocus}
        caretHidden
        style={{ position: "absolute", opacity: 0, height: 1, width: 1 }}
      />
    </Pressable>
  );
}
