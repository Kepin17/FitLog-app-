import { StatusBar } from "expo-status-bar";
import { Children, isValidElement, useRef, type ReactNode } from "react";
import { ScrollView, View, type ViewProps } from "react-native";
import {
  SafeAreaView,
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import { Reveal } from "@/components/motion";
import { MaxContentWidth, Spacing } from "@/constants/theme";
import { useKeyboardHeight } from "@/hooks/use-keyboard-height";
import { useScheme } from "@/hooks/use-theme";

/** Bungkus tiap anak dengan Reveal bertahap, kecuali yang mengatur tata letaknya sendiri (flex / marginTop auto). */
function stagger(children: ReactNode) {
  return Children.toArray(children).map((c, i) => {
    const st = isValidElement<{
      style?: { flex?: number; marginTop?: unknown };
    }>(c)
      ? c.props.style
      : undefined;
    const own =
      st &&
      !Array.isArray(st) &&
      typeof st === "object" &&
      (st.flex != null || st.marginTop === "auto");
    return own ? (
      c
    ) : (
      <Reveal key={i} index={i}>
        {c}
      </Reveal>
    );
  });
}

/** `onEndReached` (hanya `scroll`): dipanggil sekali tiap kali gulir mendekati dasar (muat otomatis data berikutnya). */
export function Screen({
  scroll,
  tabbed,
  still,
  style,
  children,
  onEndReached,
  ...rest
}: ViewProps & {
  scroll?: boolean;
  tabbed?: boolean;
  /** Tanpa animasi masuk bertahap: isi langsung tampil. */
  still?: boolean;
  onEndReached?: () => void;
}) {
  const inner = {
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: tabbed ? 110 : Spacing.four,
    gap: Spacing.three,
    width: "100%",
    maxWidth: MaxContentWidth,
    alignSelf: "center",
  } as const;
  const kb = useKeyboardHeight();
  const scheme = useScheme();
  const insets = useSafeAreaInsets();
  const near = useRef(false);
  return (
    <SafeAreaView
      style={{ flex: 1, paddingBottom: Math.max(0, kb - insets.bottom) }}
    >
      <StatusBar style={scheme === "dark" ? "light" : "dark"} />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[inner, { flexGrow: 1 }]}
          keyboardShouldPersistTaps="handled"
          scrollEventThrottle={onEndReached ? 100 : undefined}
          onScroll={
            onEndReached
              ? (e) => {
                  const {
                    layoutMeasurement: l,
                    contentOffset: o,
                    contentSize: c,
                  } = e.nativeEvent;
                  const isNear = l.height + o.y >= c.height - 600;
                  if (isNear && !near.current) onEndReached();
                  near.current = isNear;
                }
              : undefined
          }
        >
          {still ? children : stagger(children)}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, inner, style]} {...rest}>
          {still ? children : stagger(children)}
        </View>
      )}
    </SafeAreaView>
  );
}
