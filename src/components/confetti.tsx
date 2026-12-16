import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

const COLORS = [
  "#FFB347",
  "#FF5A36",
  "#FF7A8A",
  "#6EC1FF",
  "#7BD88F",
  "#FFE08A",
];
const N = 18;
// Arah & kecepatan tetap (deterministik) agar ringan dan tidak berubah tiap render.
const PARTS = Array.from({ length: N }, (_, i) => {
  const a = (i / N) * Math.PI * 2 + (i % 3) * 0.2;
  return {
    dx: Math.cos(a) * (70 + (i % 4) * 14),
    dy: Math.sin(a) * (60 + (i % 3) * 12) - 40,
    r: (i % 2 ? 1 : -1) * (180 + i * 20),
    c: COLORS[i % COLORS.length],
    w: 6 + (i % 3) * 2,
  };
});

function Piece({
  p,
  t,
}: {
  p: (typeof PARTS)[number];
  t: { get: () => number };
}) {
  const st = useAnimatedStyle(() => {
    const v = t.get();
    return {
      opacity: v === 0 ? 0 : 1 - Math.max(0, (v - 0.6) / 0.4),
      transform: [
        { translateX: p.dx * v },
        { translateY: p.dy * v + 90 * v * v },
        { rotate: `${p.r * v}deg` },
      ],
    };
  });
  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: p.w,
          height: p.w * 1.6,
          borderRadius: 2,
          backgroundColor: p.c,
        },
        st,
      ]}
    />
  );
}

/** Letusan konfeti dari tengah; jalan setiap `burstKey` bertambah. Tanpa gerakan bila "kurangi gerakan". */
export function Confetti({ burstKey }: { burstKey: number }) {
  const reduce = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (burstKey === 0 || reduce) return;
    t.set(0);
    t.set(
      withTiming(
        1,
        { duration: 1000, easing: Easing.out(Easing.quad) },
        (done) => {
          if (done) t.set(0);
        },
      ),
    );
  }, [burstKey, reduce, t]);
  return (
    <View
      testID="auth-confetti"
      pointerEvents="none"
      style={{
        position: "absolute",
        left: "50%",
        top: "40%",
        width: 0,
        height: 0,
      }}
    >
      {PARTS.map((p, i) => (
        <Piece key={i} p={p} t={t} />
      ))}
    </View>
  );
}
