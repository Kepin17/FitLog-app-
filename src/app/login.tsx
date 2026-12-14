import { useState } from 'react';
import { StyleSheet } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { LoginForm } from '@/components/login-form';
import { RegisterForm } from '@/components/register-form';

type Mode = 'login' | 'register';

/**
 * Masuk dan Daftar berada di satu layar; berpindah dengan efek membalik halaman buku.
 * Maju (ke Daftar): halaman terbuka ke kiri dengan engsel di kiri. Mundur: sebaliknya.
 */
export default function Auth() {
  const [mode, setMode] = useState<Mode>('login');
  const reduce = useReducedMotion();
  const angle = useSharedValue(0); // derajat putaran sumbu Y
  const dir = useSharedValue(1);
  const busy = useSharedValue(false);

  function swap(next: Mode) {
    setMode(next);
  }

  function flip() {
    if (busy.get()) return;
    const next: Mode = mode === 'login' ? 'register' : 'login';
    if (reduce) return swap(next);
    const d = next === 'register' ? 1 : -1;
    dir.set(d);
    busy.set(true);
    angle.set(
      withTiming(-90 * d, { duration: 300, easing: Easing.in(Easing.cubic) }, (done) => {
        if (!done) return;
        scheduleOnRN(swap, next);
        angle.set(90 * d);
        angle.set(
          withTiming(0, { duration: 380, easing: Easing.out(Easing.cubic) }, () => {
            busy.set(false);
          }),
        );
      }),
    );
  }

  const page = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(angle.get()), [0, 90], [1, 0.35]),
    transformOrigin: dir.get() > 0 ? 'left center' : 'right center',
    transform: [{ perspective: 1400 }, { rotateY: `${angle.get()}deg` }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, page]}>{mode === 'login' ? <LoginForm onSwitch={flip} /> : <RegisterForm onSwitch={flip} />}</Animated.View>
  );
}
