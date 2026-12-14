import { Image } from "expo-image";
import { useEffect, useState } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

import { Icon } from "@/components/icon";
import { ThemedText } from "@/components/themed-text";
import { Colors, Font, Spacing } from "@/constants/theme";

const C = Colors.dark; // layar kamera selalu gelap
const DIM = "rgba(4,10,10,0.68)";
const ARM = 30;
const STEPS = [
  "Memotong area makanan…",
  "Mendeteksi objek…",
  "Menghitung perkiraan gizi…",
];
/** Titik deteksi (posisi relatif di dalam kotak) — murni efek visual. */
const DOTS: [number, number][] = [
  [0.28, 0.32],
  [0.66, 0.5],
  [0.42, 0.72],
];

function Dot({
  x,
  y,
  delay,
  box,
  on,
}: {
  x: number;
  y: number;
  delay: number;
  box: number;
  on: boolean;
}) {
  const reduce = useReducedMotion();
  const p = useSharedValue(0);
  useEffect(() => {
    if (!on || reduce) return p.set(0.4);
    p.set(
      withDelay(
        delay,
        withRepeat(
          withSequence(
            withTiming(1, { duration: 900, easing: Easing.out(Easing.quad) }),
            withTiming(0, { duration: 0 }),
          ),
          -1,
        ),
      ),
    );
  }, [on, reduce, delay, p]);
  const ring = useAnimatedStyle(() => ({
    opacity: 1 - p.get(),
    transform: [{ scale: 1 + p.get() * 2.2 }],
  }));
  return (
    <Animated.View
      entering={FadeIn.delay(delay + 500).duration(300)}
      style={{
        position: "absolute",
        left: x * box - 7,
        top: y * box - 7,
        width: 14,
        height: 14,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Animated.View
        style={[
          {
            position: "absolute",
            width: 14,
            height: 14,
            borderRadius: 7,
            borderWidth: 1.5,
            borderColor: C.primary,
          },
          ring,
        ]}
      />
      <View
        style={{
          width: 6,
          height: 6,
          borderRadius: 3,
          backgroundColor: C.primary,
        }}
      />
    </Animated.View>
  );
}

/**
 * Efek "memindai" setelah foto diambil: foto dibekukan, area gelap menyempit ke kotak potong persegi
 * (seperti mengecrop), garis pindai menyapu, titik deteksi berdenyut, dan langkah proses berganti.
 * Murni visual — analisis sebenarnya berjalan di server. `done` = analisis selesai (bingkai terkunci).
 */
export function ScanAnalyzing({ uri, done }: { uri: string; done: boolean }) {
  const reduce = useReducedMotion();
  const { width: W, height: H } = useWindowDimensions();
  const S = Math.min(W - 64, 320);
  const p = useSharedValue(reduce ? 1 : 0); // 0 = layar penuh, 1 = kotak potong
  const s = useSharedValue(0); // sapuan garis
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!reduce)
      p.set(
        withTiming(1, { duration: 750, easing: Easing.inOut(Easing.cubic) }),
      );
    const t1 = setTimeout(() => setStep(1), 1200);
    const t2 = setTimeout(() => setStep(2), 3200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reduce, p]);
  useEffect(() => {
    if (done || reduce) return s.set(0);
    s.set(
      withDelay(
        500,
        withRepeat(
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.quad) }),
          -1,
          true,
        ),
      ),
    );
  }, [done, reduce, s]);

  const bw = (v: number) => {
    'worklet';
    return W - (W - S) * v;
  };
  const bh = (v: number) => {
    'worklet';
    return H - (H - S) * v;
  };
  const box = useAnimatedStyle(() => ({
    width: bw(p.get()),
    height: bh(p.get()),
    borderRadius: 6 + 14 * p.get(),
  }));
  const top = useAnimatedStyle(() => ({ height: (H - bh(p.get())) / 2 }));
  const side = useAnimatedStyle(() => ({
    width: (W - bw(p.get())) / 2,
    top: (H - bh(p.get())) / 2,
    bottom: (H - bh(p.get())) / 2,
  }));
  const line = useAnimatedStyle(() => ({
    opacity: done ? 0 : 1,
    transform: [{ translateY: s.get() * (bh(p.get()) - 4) }],
  }));

  const c = done ? C.primary : "rgba(255,255,255,0.92)";
  const corner = (pos: object, b: object) => (
    <View
      style={[
        {
          position: "absolute",
          width: ARM,
          height: ARM,
          borderColor: c,
          borderRadius: 8,
        },
        pos,
        b,
      ]}
    />
  );

  return (
    <Animated.View
      entering={FadeIn.duration(120)}
      style={[StyleSheet.absoluteFill, { backgroundColor: "#000" }]}
    >
      <Image
        source={{ uri }}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
      />
      <View pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View
          style={[
            {
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              backgroundColor: DIM,
            },
            top,
          ]}
        />
        <Animated.View
          style={[
            {
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: DIM,
            },
            top,
          ]}
        />
        <Animated.View
          style={[
            { position: "absolute", left: 0, backgroundColor: DIM },
            side,
          ]}
        />
        <Animated.View
          style={[
            { position: "absolute", right: 0, backgroundColor: DIM },
            side,
          ]}
        />
        <View
          style={{
            ...StyleSheet.absoluteFill,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Animated.View style={[{ overflow: "hidden" }, box]}>
            {corner(
              { top: 0, left: 0 },
              { borderTopWidth: 4, borderLeftWidth: 4 },
            )}
            {corner(
              { top: 0, right: 0 },
              { borderTopWidth: 4, borderRightWidth: 4 },
            )}
            {corner(
              { bottom: 0, left: 0 },
              { borderBottomWidth: 4, borderLeftWidth: 4 },
            )}
            {corner(
              { bottom: 0, right: 0 },
              { borderBottomWidth: 4, borderRightWidth: 4 },
            )}
            <Animated.View
              style={[
                {
                  position: "absolute",
                  left: 8,
                  right: 8,
                  top: 0,
                  height: 2,
                  borderRadius: 1,
                  backgroundColor: C.primary,
                  shadowColor: C.primary,
                  shadowOpacity: 0.95,
                  shadowRadius: 10,
                  shadowOffset: { width: 0, height: 0 },
                },
                line,
              ]}
            />
            <View
              style={{
                ...StyleSheet.absoluteFill,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <View style={{ width: S, height: S }}>
                {DOTS.map(([x, y], i) => (
                  <Dot key={i} x={x} y={y} box={S} delay={i * 350} on={!done} />
                ))}
              </View>
            </View>
          </Animated.View>
        </View>
      </View>

      <View
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: H * 0.12,
          alignItems: "center",
        }}
      >
        <View
          testID="scan-analyzing-status"
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.two,
            paddingHorizontal: Spacing.three,
            height: 44,
            borderRadius: 22,
            backgroundColor: C.nav,
            borderWidth: 1,
            borderColor: C.border,
          }}
        >
          <Icon
            name={done ? "check-circle" : "creation"}
            size={18}
            color={C.primary}
          />
          <ThemedText
            type="label"
            style={{ fontFamily: Font.bold, color: C.text }}
          >
            {done ? "Makanan terdeteksi" : STEPS[step]}
          </ThemedText>
        </View>
      </View>
    </Animated.View>
  );
}
