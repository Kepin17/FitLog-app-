import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import { useEffect, useState } from "react";
import { AppState } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { AuroraBlobs, Gradients } from "@/constants/theme";
import { useScheme } from "@/hooks/use-theme";

const SIZE = 460; // ukuran tampil (dp)
const RENDER = SIZE / 2; // digambar setengah resolusi lalu diperbesar 2×: gradien halus, memori ¼

/** True hanya saat aplikasi aktif; animasi latar dihentikan di latar belakang. */
function useActive() {
  const [on, setOn] = useState(AppState.currentState === "active");
  useEffect(() => {
    const sub = AppState.addEventListener("change", (st) =>
      setOn(st === "active"),
    );
    return () => sub.remove();
  }, []);
  return on;
}

/** Satu gumpalan cahaya lembut yang melayang pelan. */
function Blob({
  color,
  opacity,
  x,
  y,
  dx,
  dy,
  duration,
  id,
}: {
  color: string;
  opacity: number;
  x: number;
  y: number;
  dx: number;
  dy: number;
  duration: number;
  id: string;
}) {
  const reduce = useReducedMotion();
  const active = useActive();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!reduce && active)
      t.set(
        withRepeat(
          withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
          -1,
          true,
        ),
      );
    else cancelAnimation(t); // diam di latar belakang / kurangi gerakan
  }, [reduce, active, duration, t]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateX: dx * t.get() },
      { translateY: dy * t.get() },
      { scale: 2 * (1 + 0.12 * t.get()) },
    ],
  }));
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          left: x - RENDER / 2,
          top: y - RENDER / 2,
          width: RENDER,
          height: RENDER,
        },
        style,
      ]}
    >
      <Svg width={RENDER} height={RENDER}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={color} stopOpacity={opacity} />
            <Stop offset="1" stopColor={color} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle
          cx={RENDER / 2}
          cy={RENDER / 2}
          r={RENDER / 2}
          fill={`url(#${id})`}
        />
      </Svg>
    </Animated.View>
  );
}

/** Latar "aurora": gradien (gelap/terang) + tiga cahaya mint/teal/lavender yang bergerak lambat. Dipasang sekali di root. */
export function Aurora() {
  const scheme = useScheme();
  const [a, b, c] = AuroraBlobs[scheme];
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={Gradients[scheme].background}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Blob
        id="a"
        color={a[0]}
        opacity={a[1]}
        x={60}
        y={90}
        dx={90}
        dy={70}
        duration={9000}
      />
      <Blob
        id="b"
        color={b[0]}
        opacity={b[1]}
        x={340}
        y={430}
        dx={-80}
        dy={90}
        duration={11000}
      />
      <Blob
        id="c"
        color={c[0]}
        opacity={c[1]}
        x={80}
        y={760}
        dx={110}
        dy={-80}
        duration={13000}
      />
    </View>
  );
}
