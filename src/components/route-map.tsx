import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDistance, projectRoute, type Route } from '@/lib/geo';
import { formatDuration } from '@/lib/format';
import { cumulative, kmMarks, pointAt } from '@/lib/route-replay';

const REPLAY_MS = 8000;
const MAX_ZOOM = 8;

type Props = { route: Route; height?: number; testID?: string; /** Durasi bersih (detik) untuk waktu di replay. */ seconds?: number; /** Mode langsung (stopwatch): tanpa replay. */ live?: boolean };

/**
 * Jalur latihan (SVG, tanpa tile peta): cubit untuk zoom, geser untuk menjelajah, ketuk dua kali untuk reset.
 * Penanda tiap km, dan replay: pelari bergerak menyusuri rute dengan jarak/waktu berjalan (geser bilah untuk loncat).
 */
export function RouteMap({ route, height = 220, testID, seconds, live }: Props) {
  const theme = useTheme();
  const [w, setW] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [p, setP] = useState(live ? 1 : 0); // pecahan replay 0–1
  const [playing, setPlaying] = useState(false);
  const raf = useRef<number | null>(null);
  const barW = useRef(0);

  const pts = w ? projectRoute(route, w, height) : [];
  const cum = cumulative(route);
  const total = cum[cum.length - 1] ?? 0;
  const marks = kmMarks(cum);
  const at = (f: number) => {
    if (!pts.length) return null;
    const { i, t, dist } = pointAt(cum, f);
    const a = pts[i];
    const b = pts[Math.min(i + 1, pts.length - 1)];
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, i, dist };
  };
  const cur = at(p);

  // zoom / geser
  const s = useSharedValue(1);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const s0 = useSharedValue(1);
  const x0 = useSharedValue(0);
  const y0 = useSharedValue(0);
  const clamp = (v: number, lim: number) => {
    'worklet';
    return Math.min(lim, Math.max(-lim, v));
  };
  const gesture = Gesture.Race(
    Gesture.Tap()
      .numberOfTaps(2)
      .onEnd(() => {
        s.set(withTiming(1));
        tx.set(withTiming(0));
        ty.set(withTiming(0));
        scheduleOnRN(setZoom, 1);
      }),
    Gesture.Simultaneous(
      Gesture.Pinch()
        .onStart(() => s0.set(s.get()))
        .onUpdate((e) => s.set(Math.min(MAX_ZOOM, Math.max(1, s0.get() * e.scale))))
        .onEnd(() => scheduleOnRN(setZoom, s.get())),
      Gesture.Pan()
        .minPointers(1)
        .onStart(() => {
          x0.set(tx.get());
          y0.set(ty.get());
        })
        .onUpdate((e) => {
          tx.set(clamp(x0.get() + e.translationX, (w * (s.get() - 1)) / 2 + 40));
          ty.set(clamp(y0.get() + e.translationY, (height * (s.get() - 1)) / 2 + 40));
        }),
    ),
  );
  const canvas = useAnimatedStyle(() => ({ transform: [{ translateX: tx.get() }, { translateY: ty.get() }, { scale: s.get() }] }));

  // replay
  useEffect(() => {
    if (!playing) return;
    const start = performance.now() - p * REPLAY_MS;
    const tick = (now: number) => {
      const f = Math.min(1, (now - start) / REPLAY_MS);
      setP(f);
      if (f >= 1) setPlaying(false);
      else raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current != null) cancelAnimationFrame(raf.current);
    };
    // p sengaja tidak jadi dependensi: loop memakai waktu mulai dari p saat play ditekan
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing]);

  function toggle() {
    if (!playing && p >= 1) setP(0);
    setPlaying((v) => !v);
  }

  const lw = (n: number) => n / zoom; // garis & titik tetap tipis saat diperbesar
  const trail = cur ? pts.slice(0, cur.i + 1).concat({ x: cur.x, y: cur.y }) : [];
  const dFull = pts.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
  const dTrail = trail.map((q, i) => `${i ? 'L' : 'M'}${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' ');
  const last = pts[pts.length - 1];
  const showReplay = !live && p > 0;

  return (
    <View style={{ gap: Spacing.two }}>
      <View testID={testID} onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height, borderRadius: 20, overflow: 'hidden', backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
        {w ? (
          <GestureDetector gesture={gesture}>
            <Animated.View style={[{ width: w, height }, canvas]}>
              <Svg width={w} height={height}>
                {[0.25, 0.5, 0.75].map((f) => (
                  <Line key={`h${f}`} x1={0} x2={w} y1={height * f} y2={height * f} stroke={theme.border} strokeWidth={lw(1)} strokeDasharray="4 6" />
                ))}
                {[0.25, 0.5, 0.75].map((f) => (
                  <Line key={`v${f}`} y1={0} y2={height} x1={w * f} x2={w * f} stroke={theme.border} strokeWidth={lw(1)} strokeDasharray="4 6" />
                ))}
                {dFull ? <Path d={dFull} stroke={showReplay ? theme.border : theme.primary} strokeWidth={lw(4)} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
                {showReplay && dTrail ? <Path d={dTrail} stroke={theme.primary} strokeWidth={lw(4)} strokeLinecap="round" strokeLinejoin="round" fill="none" /> : null}
                {marks.map((m) => {
                  const q = at(m.f);
                  return q ? (
                    <G key={m.km}>
                      <Circle cx={q.x} cy={q.y} r={lw(5)} fill={theme.background} stroke={theme.primary} strokeWidth={lw(2)} />
                      <SvgText x={q.x} y={q.y - lw(9)} fontSize={lw(10)} fontWeight="bold" fill={theme.textSecondary} textAnchor="middle">
                        {`${m.km} km`}
                      </SvgText>
                    </G>
                  ) : null;
                })}
                {pts[0] ? <Circle cx={pts[0].x} cy={pts[0].y} r={lw(6)} fill={theme.primary} stroke={theme.background} strokeWidth={lw(3)} /> : null}
                {live || !showReplay ? (last ? <Circle cx={last.x} cy={last.y} r={lw(7)} fill={theme.text} stroke={theme.primary} strokeWidth={lw(3)} /> : null) : cur ? <Circle cx={cur.x} cy={cur.y} r={lw(8)} fill={theme.text} stroke={theme.primary} strokeWidth={lw(3)} /> : null}
              </Svg>
            </Animated.View>
          </GestureDetector>
        ) : null}
        {zoom > 1 ? (
          <View pointerEvents="none" style={{ position: 'absolute', right: 10, top: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, backgroundColor: theme.background }}>
            <ThemedText type="caption" themeColor="textSecondary">{`${zoom.toFixed(1)}×`}</ThemedText>
          </View>
        ) : null}
      </View>

      {!live && total > 0 ? (
        <View testID={testID && `${testID}-replay`} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
          <Pressable testID={testID && `${testID}-play`} accessibilityRole="button" accessibilityLabel={playing ? 'Jeda replay' : 'Putar replay rute'} onPress={toggle} style={{ width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary }}>
            <Icon name={playing ? 'pause' : 'play'} size={22} color={theme.onPrimary} />
          </Pressable>
          <View
            style={{ flex: 1, height: 28, justifyContent: 'center' }}
            onStartShouldSetResponder={() => true}
            onResponderGrant={(e) => scrub(e.nativeEvent.locationX)}
            onResponderMove={(e) => scrub(e.nativeEvent.locationX)}
            onLayout={(e) => (barW.current = e.nativeEvent.layout.width)}>
            <View style={{ height: 6, borderRadius: 3, backgroundColor: theme.border }}>
              <View style={{ width: `${p * 100}%`, height: 6, borderRadius: 3, backgroundColor: theme.primary }} />
            </View>
            <View style={{ position: 'absolute', left: `${p * 100}%`, marginLeft: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: theme.text, borderWidth: 3, borderColor: theme.primary }} />
          </View>
          <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, minWidth: 92, textAlign: 'right' }}>
            {`${formatDistance(pointAt(cum, p).dist)}${seconds ? ` · ${formatDuration(Math.round(seconds * p))}` : ''}`}
          </ThemedText>
        </View>
      ) : null}
    </View>
  );

  function scrub(x: number) {
    if (!barW.current) return;
    setPlaying(false);
    setP(Math.min(1, Math.max(0, x / barW.current)));
  }
}

