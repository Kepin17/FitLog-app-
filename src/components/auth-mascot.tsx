import { useFocusEffect } from "expo-router";
import { useCallback, useEffect } from "react";
import { Pressable } from "react-native";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Ellipse } from "react-native-svg";

import { Confetti } from "@/components/confetti";
import { Mascot } from "@/components/mascot";
import { useKeyboardHeight } from "@/hooks/use-keyboard-height";
import { resetAuthState, useAuthPose, useBurstKey } from "@/lib/auth-mood";

const SIZE = 96;
const K = SIZE / 100; // px per unit viewBox
const NO_LID = ["sleepy", "dizzy", "cheer"];

/** Nyala di layar auth: pupil mengikuti ketikan, menutup mata saat sandi, pusing saat error, melompat + konfeti saat sukses, kedip acak, ketuk untuk memantul. */
export function AuthMascot() {
  const pose = useAuthPose();
  const burst = useBurstKey();
  const reduce = useReducedMotion();
  const kb = useKeyboardHeight();

  useFocusEffect(useCallback(() => resetAuthState, []));

  const y = useSharedValue(0);
  const x = useSharedValue(0);
  const rot = useSharedValue(0);
  const sc = useSharedValue(1);
  const hands = useSharedValue(0); // 0 turun, 0.5 mengintip, 1 menutup
  const lid = useSharedValue(0);
  const fit = useSharedValue(1); // 1 penuh, 0 kecil (keyboard terbuka)

  const jump = () => {
    y.set(
      withSequence(
        withTiming(-22, { duration: 160, easing: Easing.out(Easing.quad) }),
        withSpring(0, { damping: 6, stiffness: 180 }),
      ),
    );
  };
  const blink = () =>
    lid.set(
      withSequence(
        withTiming(1, { duration: 70 }),
        withTiming(0, { duration: 90 }),
      ),
    );

  // Melambai (goyang) sekali saat muncul.
  useEffect(() => {
    if (reduce) return;
    rot.set(
      withSequence(
        withTiming(-10, { duration: 140 }),
        withTiming(10, { duration: 140 }),
        withTiming(-6, { duration: 120 }),
        withTiming(0, { duration: 140 }),
      ),
    );
  }, [reduce, rot]);

  // Kedip acak 3–5 dtk.
  useEffect(() => {
    if (reduce) return;
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      blink();
      t = setTimeout(loop, 3000 + Math.random() * 2000);
    };
    t = setTimeout(loop, 1500);
    return () => clearTimeout(t);
  }, [reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  // Reaksi pada mood.
  useEffect(() => {
    if (reduce) return;
    if (pose.mood === "dizzy")
      x.set(
        withSequence(
          withTiming(-8, { duration: 60 }),
          withTiming(8, { duration: 100 }),
          withTiming(-6, { duration: 100 }),
          withTiming(6, { duration: 100 }),
          withTiming(0, { duration: 80 }),
        ),
      );
    if (pose.mood === "cheer") jump();
  }, [pose.mood, reduce]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    hands.set(
      reduce
        ? pose.cover
        : withSpring(pose.cover, { damping: 14, stiffness: 160 }),
    );
  }, [pose.cover, reduce, hands]);
  useEffect(() => {
    sc.set(reduce ? 1 : withSpring(1 + pose.effort * 0.12, { damping: 12 }));
  }, [pose.effort, reduce, sc]);
  useEffect(() => {
    fit.set(
      reduce ? (kb > 0 ? 0 : 1) : withTiming(kb > 0 ? 0 : 1, { duration: 220 }),
    );
  }, [kb, reduce, fit]);

  const body = useAnimatedStyle(() => ({
    transform: [
      { translateX: x.get() },
      { translateY: y.get() },
      { rotate: `${rot.get()}deg` },
      { scale: sc.get() },
    ],
  }));
  const box = useAnimatedStyle(() => ({
    height: interpolate(fit.get(), [0, 1], [SIZE * 0.7, SIZE * 1.2 + 8]),
  }));
  const scale = useAnimatedStyle(() => ({
    transform: [{ scale: interpolate(fit.get(), [0, 1], [0.62, 1]) }],
  }));
  const handsStyle = useAnimatedStyle(() => ({
    opacity: interpolate(hands.get(), [0, 0.2, 1], [0, 1, 1]),
    transform: [
      { translateY: interpolate(hands.get(), [0, 0.5, 1], [34 * K, 9 * K, 0]) },
    ],
  }));
  const lidStyle = useAnimatedStyle(() => ({ opacity: lid.get() }));

  return (
    <Animated.View
      style={[{ alignItems: "center", justifyContent: "center" }, box]}
    >
      <Pressable
        testID="auth-mascot"
        accessibilityRole="button"
        accessibilityLabel="Nyala"
        onPress={() => (reduce ? undefined : (jump(), blink()))}
        hitSlop={8}
      >
        <Animated.View style={[{ width: SIZE, height: SIZE * 1.2 }, scale]}>
          <Animated.View style={[{ width: SIZE, height: SIZE * 1.2 }, body]}>
            <Mascot mood={pose.mood} size={SIZE} lookX={pose.lookX} />
            {NO_LID.includes(pose.mood) ? null : (
              <Animated.View
                pointerEvents="none"
                style={[{ position: "absolute", left: 0, top: 0 }, lidStyle]}
              >
                <Svg width={SIZE} height={SIZE * 1.2} viewBox="0 0 100 120">
                  <Ellipse cx={38} cy={73} rx={7} ry={8.5} fill="#FF9A42" />
                  <Ellipse cx={62} cy={73} rx={7} ry={8.5} fill="#FF9A42" />
                </Svg>
              </Animated.View>
            )}
            <Animated.View
              pointerEvents="none"
              style={[{ position: "absolute", left: 0, top: 0 }, handsStyle]}
            >
              <Svg width={SIZE} height={SIZE * 1.2} viewBox="0 0 100 120">
                <Ellipse
                  cx={36}
                  cy={74}
                  rx={12}
                  ry={9}
                  fill="#FFB347"
                  stroke="#D9552F"
                  strokeWidth={1.5}
                />
                <Ellipse
                  cx={64}
                  cy={74}
                  rx={12}
                  ry={9}
                  fill="#FFB347"
                  stroke="#D9552F"
                  strokeWidth={1.5}
                />
              </Svg>
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </Pressable>
      <Confetti burstKey={burst} />
    </Animated.View>
  );
}
