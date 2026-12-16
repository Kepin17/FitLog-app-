import { useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  withSpring,
} from "react-native-reanimated";

import { Icon, type IconName } from "@/components/icon";
import { ThemedText } from "@/components/themed-text";
import { Font } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";

export type SegOption<T extends string> = {
  value: T;
  label: string;
  icon?: IconName;
};

/** Segmen pilihan tunggal dengan sorotan yang meluncur. `compact` = lebar menurut isi (tidak memenuhi baris). */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  testID,
  compact,
}: {
  options: readonly SegOption<T>[];
  value: T;
  onChange: (v: T) => void;
  testID: string;
  compact?: boolean;
}) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const cell = w > 0 ? (w - 8) / options.length : 0;
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value),
  );
  const slide = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: reduce
          ? idx * cell
          : withSpring(idx * cell, { damping: 20, stiffness: 230 }),
      },
    ],
  }));
  return (
    <View
      testID={testID}
      accessibilityRole="tablist"
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{
        flexDirection: "row",
        padding: 4,
        borderRadius: 16,
        backgroundColor: theme.backgroundElement,
        borderWidth: 1,
        borderColor: theme.border,
        ...(compact ? { alignSelf: "flex-start" } : null),
      }}
    >
      {cell > 0 ? (
        <Animated.View
          style={[
            {
              position: "absolute",
              left: 4,
              top: 4,
              bottom: 4,
              width: cell,
              borderRadius: 12,
              backgroundColor: theme.backgroundSelected,
              borderWidth: 1,
              borderColor: theme.primaryBorder,
            },
            slide,
          ]}
        />
      ) : null}
      {options.map((o) => {
        const on = o.value === value;
        const color = on ? theme.primary : theme.textSecondary;
        return (
          <Pressable
            key={o.value}
            testID={`${testID}-${o.value}`}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{
              flex: compact ? undefined : 1,
              width: compact ? 96 : undefined,
              height: 38,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
            }}
          >
            {o.icon ? <Icon name={o.icon} size={16} color={color} /> : null}
            <ThemedText type="label" style={{ fontFamily: Font.bold, color }}>
              {o.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}
