import { useEffect, useId } from "react";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";

import type { Mood } from "@/lib/mascot";

const FLAME =
  "M50 6 C58 24 84 40 84 74 C84 98 68 114 50 114 C32 114 16 98 16 74 C16 52 30 44 36 28 C40 36 42 40 46 40 C46 28 46 16 50 6 Z";
const BELLY =
  "M50 62 C58 72 70 80 70 94 C70 105 61 112 50 112 C39 112 30 105 30 94 C30 80 42 72 50 62 Z";
const INK = "#3B1A0C";

/** Nyala, maskot api FitLog (SVG, tanpa aset gambar). Ekspresi mengikuti `mood`; melayang pelan kecuali saat sedih atau gerakan dikurangi. */
export function Mascot({
  mood,
  size = 96,
  lookX = 0,
}: {
  mood: Mood;
  size?: number;
  /** −1…1: pupil melirik kiri/kanan (layar auth). */ lookX?: number;
}) {
  const id = useId();
  const reduce = useReducedMotion();
  const y = useSharedValue(0);
  useEffect(() => {
    if (reduce || mood === "sad") {
      y.set(0);
      return;
    }
    y.set(
      withRepeat(
        withSequence(
          withTiming(-4, { duration: 900, easing: Easing.inOut(Easing.quad) }),
          withTiming(0, { duration: 900, easing: Easing.inOut(Easing.quad) }),
        ),
        -1,
      ),
    );
  }, [mood, reduce, y]);
  const bob = useAnimatedStyle(() => ({
    transform: [{ translateY: y.get() }],
  }));

  const sad = mood === "sad";
  const joy = mood === "proud" || mood === "crown" || mood === "cheer";
  const dizzy = mood === "dizzy";
  const worry = mood === "worry";
  const think = mood === "think";
  const sleepy = mood === "sleepy";
  const g = `${id}-g`;

  return (
    <Animated.View
      accessible
      accessibilityRole="image"
      accessibilityLabel={`Nyala, maskot FitLog, tampak ${{ sleepy: "mengantuk", happy: "senang", proud: "bangga", crown: "bangga bermahkota", frozen: "berselimut es", sad: "sedih", dizzy: "pusing", think: "berpikir", cheer: "gembira", worry: "cemas" }[mood]}`}
      style={[{ width: size, height: size * 1.2 }, bob]}
    >
      <Svg width={size} height={size * 1.2} viewBox="0 0 100 120">
        <Defs>
          <LinearGradient id={g} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={sad ? "#E8964F" : "#FFB347"} />
            <Stop offset="1" stopColor={sad ? "#D9552F" : "#FF5A36"} />
          </LinearGradient>
        </Defs>
        <Path
          d={FLAME}
          fill={`url(#${g})`}
          transform={sad ? "translate(5 12) scale(0.9)" : undefined}
        />
        <Path
          d={BELLY}
          fill="#FFE08A"
          opacity={0.9}
          transform={sad ? "translate(5 12) scale(0.9)" : undefined}
        />
        {mood === "frozen" ? (
          <Path d={FLAME} fill="#7CC8FF" opacity={0.65} />
        ) : null}

        {/* mata */}
        {sleepy || joy ? (
          <>
            <Path
              d={sleepy ? "M31 74 Q38 79 45 74" : "M31 76 Q38 66 45 76"}
              stroke={INK}
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
            <Path
              d={sleepy ? "M55 74 Q62 79 69 74" : "M55 76 Q62 66 69 76"}
              stroke={INK}
              strokeWidth={3.2}
              strokeLinecap="round"
              fill="none"
            />
          </>
        ) : dizzy ? (
          <>
            <Path
              d="M32 68 L44 80 M44 68 L32 80 M56 68 L68 80 M68 68 L56 80"
              stroke={INK}
              strokeWidth={3.2}
              strokeLinecap="round"
            />
          </>
        ) : (
          <G transform={`translate(${lookX * 2.5} ${think ? -2.5 : 0})`}>
            <Ellipse cx={38} cy={sad ? 80 : 73} rx={6} ry={7.5} fill="#fff" />
            <Ellipse cx={62} cy={sad ? 80 : 73} rx={6} ry={7.5} fill="#fff" />
            <Circle cx={39} cy={sad ? 82 : 74} r={3.6} fill={INK} />
            <Circle cx={63} cy={sad ? 82 : 74} r={3.6} fill={INK} />
            <Circle cx={40.2} cy={sad ? 80.6 : 72.6} r={1.2} fill="#fff" />
            <Circle cx={64.2} cy={sad ? 80.6 : 72.6} r={1.2} fill="#fff" />
          </G>
        )}
        {worry ? (
          <Path d="M72 54 Q76 61 72 65 Q68 61 72 54 Z" fill="#6EC1FF" />
        ) : null}
        {sad ? (
          <Path d="M58 90 Q60 96 58 99 Q56 96 58 90 Z" fill="#6EC1FF" />
        ) : null}

        {/* pipi & mulut */}
        {!sad ? (
          <>
            <Circle cx={30} cy={86} r={4.5} fill="#FF7A8A" opacity={0.55} />
            <Circle cx={70} cy={86} r={4.5} fill="#FF7A8A" opacity={0.55} />
          </>
        ) : null}
        {dizzy ? (
          <Path
            d="M41 94 Q45 89 50 94 T59 94"
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ) : think ? (
          <Circle cx={50} cy={93} r={3.2} fill={INK} />
        ) : worry ? (
          <Path
            d="M43 97 Q50 91 57 97"
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ) : joy ? (
          <Path d="M40 88 Q50 106 60 88 Z" fill={INK} />
        ) : sad ? (
          <Path
            d="M43 100 Q50 94 57 100"
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ) : sleepy ? (
          <Path
            d="M46 92 Q50 95 54 92"
            stroke={INK}
            strokeWidth={3}
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <Path
            d="M41 90 Q50 100 59 90"
            stroke={INK}
            strokeWidth={3.2}
            strokeLinecap="round"
            fill="none"
          />
        )}

        {mood === "crown" ? (
          <Path
            d="M36 36 L37 16 L44 26 L50 10 L56 26 L63 16 L64 36 Z"
            fill="#FFD23F"
            stroke="#C99700"
            strokeWidth={1.5}
            strokeLinejoin="round"
          />
        ) : null}
        {mood === "proud" || mood === "cheer" ? (
          <>
            <Path
              d="M14 30 L16 24 L18 30 L24 32 L18 34 L16 40 L14 34 L8 32 Z"
              fill="#FFE08A"
            />
            <Path
              d="M86 52 L87.5 48 L89 52 L93 53.5 L89 55 L87.5 59 L86 55 L82 53.5 Z"
              fill="#FFE08A"
            />
          </>
        ) : null}
        {mood === "frozen" ? (
          <>
            <Circle cx={20} cy={40} r={2.6} fill="#fff" />
            <Circle cx={82} cy={30} r={2} fill="#fff" />
            <Circle cx={76} cy={104} r={2.4} fill="#fff" />
          </>
        ) : null}
      </Svg>
    </Animated.View>
  );
}
