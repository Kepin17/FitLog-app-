import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import { useEffect, useState, type ReactNode } from 'react';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSpring } from 'react-native-reanimated';

const APressable = Animated.createAnimatedComponent(Pressable);

/** Masuk bertahap: fade + naik. `index` mengatur jeda (dibatasi agar daftar panjang tidak lambat). Memakai shared value (bukan layout animation) agar andal di layar tab yang dipasang belakangan. */
export function Reveal({ index = 0, children, style }: { index?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const reduce = useReducedMotion();
  const p = useSharedValue(reduce ? 1 : 0);
  useEffect(() => {
    if (!reduce) p.set(withDelay(Math.min(index, 8) * 60, withSpring(1, { damping: 18, stiffness: 140 })));
  }, [reduce, index, p]);
  const anim = useAnimatedStyle(() => ({ opacity: Math.min(1, p.get() * 1.4), transform: [{ translateY: (1 - p.get()) * 18 }] }));
  return <Animated.View style={[style, anim]}>{children}</Animated.View>;
}

/**
 * Pressable dengan efek menekan (mengecil berpegas). Menghormati "kurangi gerakan".
 * Animated(Pressable) tidak mendukung style berbentuk fungsi, jadi status `pressed` dilacak sendiri
 * dan style fungsi diselesaikan di sini.
 */
export function PressableScale({ style, onPressIn, onPressOut, scaleTo = 0.96, ...rest }: PressableProps & { scaleTo?: number }) {
  const reduce = useReducedMotion();
  const [pressed, setPressed] = useState(false);
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  const resolved = typeof style === 'function' ? style({ pressed, hovered: false }) : style;
  return (
    <APressable
      {...rest}
      onPressIn={(e) => {
        setPressed(true);
        if (!reduce) s.set(withSpring(scaleTo, { damping: 16, stiffness: 320 }));
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        if (!reduce) s.set(withSpring(1, { damping: 12, stiffness: 260 }));
        onPressOut?.(e);
      }}
      style={[resolved, anim]}
    />
  );
}

/** Angka yang berhitung naik dari nilai sebelumnya ke `value` (ease-out). Kurangi gerakan → langsung tampil. */
export function CountUp({ value, format = String, duration = 900, render }: { value: number; format?: (n: number) => string; duration?: number; render: (text: string) => ReactNode }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    const from = shown;
    const start = Date.now();
    const tick = () => {
      const k = Math.min(1, (Date.now() - start) / duration);
      setShown(from + (value - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animasi hanya dimulai ulang saat target berubah
  }, [value, duration, reduce]);
  return <>{render(format(Math.round(reduce ? value : shown)))}</>;
}
