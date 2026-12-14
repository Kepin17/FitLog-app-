import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import Animated, { Easing, FadeIn, FadeInUp, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { countStep } from '@/lib/format';
import { openWelcome, pendingWelcome, WELCOME_CREDITS } from '@/lib/welcome';

const N = 16; // jumlah konfeti

function Confetti({ i, burst, color }: { i: number; burst: { get(): number }; color: string }) {
  const a = (i / N) * Math.PI * 2 + (i % 3) * 0.2;
  const dist = 90 + (i % 4) * 28;
  const s = useAnimatedStyle(() => {
    const p = burst.get();
    return { opacity: p === 0 ? 0 : 1 - Math.max(0, p - 0.6) / 0.4, transform: [{ translateX: Math.cos(a) * dist * p }, { translateY: Math.sin(a) * dist * p + 40 * p * p }, { rotate: `${p * 360 + i * 30}deg` }, { scale: 1 - 0.4 * p }] };
  });
  return <Animated.View style={[{ position: 'absolute', width: i % 2 ? 10 : 7, height: i % 2 ? 7 : 12, borderRadius: 2, backgroundColor: color }, s]} />;
}

/** Modal hadiah selamat datang: kotak bergoyang → ketuk "Buka" → tutup terbang, konfeti, angka +30 menghitung naik. */
export default function Gift() {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [amount, setAmount] = useState(WELCOME_CREDITS);
  const [opened, setOpened] = useState(false);
  const [shown, setShown] = useState(0);
  const [busy, setBusy] = useState(false);

  const wobble = useSharedValue(0);
  const lid = useSharedValue(0);
  const glow = useSharedValue(0);
  const burst = useSharedValue(0);
  const pop = useSharedValue(reduce ? 1 : 0);
  const colors = useMemo(() => [theme.primary, theme.warning, theme.drink, theme.weight, theme.danger], [theme]);

  useEffect(() => {
    pendingWelcome()
      .then((n) => (n > 0 ? setAmount(n) : router.back()))
      .catch(() => {});
    if (!reduce) wobble.set(withDelay(500, withRepeat(withSequence(withTiming(-5, { duration: 140 }), withTiming(5, { duration: 280 }), withTiming(0, { duration: 140 }), withDelay(1200, withTiming(0, { duration: 1 }))), -1)));
    pop.set(withSpring(1, { damping: 12, stiffness: 140 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- sekali saat modal muncul
  }, []);

  async function open() {
    if (busy) return;
    setBusy(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    openWelcome().catch(() => {}); // tandai sudah dibuka; saldo tetap ada di server
    wobble.set(withTiming(0, { duration: 60 }));
    const d = reduce ? 0 : 1;
    lid.set(withTiming(1, { duration: 520 * d, easing: Easing.out(Easing.back(1.6)) }));
    glow.set(withTiming(1, { duration: 700 * d }));
    burst.set(withTiming(1, { duration: 1100 * d, easing: Easing.out(Easing.cubic) }));
    setTimeout(() => {
      setOpened(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      const steps = reduce ? 1 : 24;
      let i = 0;
      const t = setInterval(() => {
        i++;
        setShown(countStep(amount, i, steps));
        if (i >= steps) clearInterval(t);
      }, 40);
    }, 380 * d);
  }

  const boxStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${wobble.get()}deg` }, { scale: 0.6 + 0.4 * pop.get() }], opacity: pop.get() }));
  const lidStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -110 * lid.get() }, { rotate: `${-28 * lid.get()}deg` }], opacity: 1 - 0.85 * lid.get() }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: 0.55 * glow.get(), transform: [{ scale: 0.4 + 1.3 * glow.get() }] }));

  return (
    <View testID="welcome-gift" style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.62)', alignItems: 'center', justifyContent: 'center', padding: Spacing.four }}>
      <Animated.View entering={FadeIn.duration(250)} style={{ width: '100%', maxWidth: 360, borderRadius: 32, padding: Spacing.four, backgroundColor: theme.background, alignItems: 'center', gap: Spacing.three }}>
        <View style={{ width: 220, height: 200, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={[{ position: 'absolute', width: 190, height: 190, borderRadius: 95, backgroundColor: theme.warning }, glowStyle]} />
          {Array.from({ length: N }, (_, i) => <Confetti key={i} i={i} burst={burst} color={colors[i % colors.length]} />)}
          <Animated.View style={[{ alignItems: 'center' }, boxStyle]}>
            <Animated.View style={[{ width: 128, height: 36, borderRadius: 12, backgroundColor: theme.primary, alignItems: 'center', zIndex: 2 }, lidStyle]}>
              <View style={{ width: 22, height: 36, backgroundColor: theme.warning }} />
              <View style={{ position: 'absolute', top: -14, flexDirection: 'row', gap: 2 }}>
                <View style={{ width: 22, height: 18, borderRadius: 11, borderWidth: 4, borderColor: theme.warning, transform: [{ rotate: '-25deg' }] }} />
                <View style={{ width: 22, height: 18, borderRadius: 11, borderWidth: 4, borderColor: theme.warning, transform: [{ rotate: '25deg' }] }} />
              </View>
            </Animated.View>
            <View style={{ width: 112, height: 88, borderBottomLeftRadius: 14, borderBottomRightRadius: 14, backgroundColor: theme.primary, opacity: 0.88, alignItems: 'center' }}>
              <View style={{ width: 22, height: 88, backgroundColor: theme.warning }} />
            </View>
          </Animated.View>
        </View>

        {opened ? (
          <Animated.View entering={FadeInUp.duration(380)} style={{ alignItems: 'center', gap: Spacing.two }}>
            <ThemedText style={{ fontFamily: Font.bold, fontSize: 52, lineHeight: 60, color: theme.primary }} accessibilityLabel={`Tambah ${amount} FL Credit`}>
              {`+${shown}`}
            </ThemedText>
            <ThemedText type="heading" style={{ fontSize: 20, lineHeight: 26 }}>
              FL Credit untukmu
            </ThemedText>
            <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              Hadiah sekali untuk pengguna baru, di luar kuota bulanan dan tidak hangus tiap bulan. Pakai untuk foto makanan, saran menu, dan lainnya.
            </ThemedText>
          </Animated.View>
        ) : (
          <View style={{ alignItems: 'center', gap: Spacing.one }}>
            <ThemedText type="heading" style={{ fontSize: 22, lineHeight: 28 }}>
              Selamat datang di FitLog!
            </ThemedText>
            <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
              Ada hadiah kecil untukmu karena sudah menyelesaikan pengaturan.
            </ThemedText>
          </View>
        )}

        {opened ? <Button testID="gift-done" label="Mulai" onPress={() => router.back()} style={{ alignSelf: 'stretch' }} /> : <Button testID="gift-open" label="Buka hadiah" onPress={open} loading={busy} style={{ alignSelf: 'stretch' }} />}
      </Animated.View>
    </View>
  );
}
