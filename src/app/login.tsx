import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Keyboard, StyleSheet, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { LoginForm } from "@/components/login-form";
import { RegisterForm } from "@/components/register-form";
import { registerAuthExit } from "@/lib/auth-motion";
import { resetAuthState } from "@/lib/auth-mood";

type Mode = "login" | "register";

/**
 * Masuk dan Daftar berada di satu layar; berpindah dengan "fade-through" bergeser (shared axis):
 * isi lama memudar sambil bergeser sedikit ke arah berlawanan, isi baru muncul dari arah tujuan dengan skala halus.
 * Maju (ke Daftar): bergeser ke kiri; mundur: ke kanan.
 */
const SHIFT = 28; // dp

export default function Auth() {
  const [mode, setMode] = useState<Mode>("login");
  const [keys, setKeys] = useState({ login: 0, register: 0 }); // naik → form dibuat ulang (input kosong)
  const [swapped, setSwapped] = useState(false); // setelah pergantian pertama: isi langsung tampil, tanpa stagger
  const reduce = useReducedMotion();
  const x = useSharedValue(0);
  const o = useSharedValue(1);
  const busy = useSharedValue(false);

  function swap(next: Mode) {
    setMode(next);
    setSwapped(true);
  }

  function flip() {
    if (busy.get()) return;
    const next: Mode = mode === "login" ? "register" : "login";
    if (reduce) return swap(next);
    const d = next === "register" ? 1 : -1;
    // Langsung ganti isi (tanpa menunggu fade-out): isi baru masuk dari sisi tujuan.
    busy.set(true);
    o.set(0.4);
    x.set(SHIFT * d * 0.5);
    swap(next);
    resetAuthState();
    // Form yang ditinggalkan dikosongkan setelah animasi, saat sudah tersembunyi.
    setTimeout(() => setKeys((k) => ({ ...k, [mode]: k[mode] + 1 })), 350);
    o.set(withTiming(1, { duration: 160, easing: Easing.out(Easing.cubic) }));
    x.set(
      withTiming(0, { duration: 200, easing: Easing.out(Easing.cubic) }, () => {
        busy.set(false);
      }),
    );
  }

  // Menuju layar lain (OTP, lupa sandi): isi memudar & bergeser keluar dulu, baru navigasi (layar tujuan tanpa animasi bawaan, masuk dengan Reveal bertahap).
  useEffect(
    () =>
      registerAuthExit((go) => {
        Keyboard.dismiss();
        if (reduce) return go();
        busy.set(true);
        o.set(withTiming(0, { duration: 180, easing: Easing.in(Easing.quad) }));
        x.set(
          withTiming(
            -SHIFT,
            { duration: 180, easing: Easing.in(Easing.quad) },
            (done) => {
              if (done) scheduleOnRN(go);
            },
          ),
        );
      }),
    [reduce, busy, o, x],
  );
  // Kembali dari layar tujuan: isi masuk lagi dari kiri.
  useFocusEffect(
    useCallback(() => {
      if (o.get() >= 1 && x.get() === 0) return;
      o.set(withTiming(1, { duration: 200, easing: Easing.out(Easing.cubic) }));
      x.set(
        withTiming(0, { duration: 320, easing: Easing.out(Easing.cubic) }, () =>
          busy.set(false),
        ),
      );
    }, [o, x, busy]),
  );

  const page = useAnimatedStyle(() => ({
    opacity: o.get(),
    transform: [
      { translateX: x.get() },
      { scale: 1 - Math.min(1, Math.abs(x.get()) / SHIFT) * 0.015 },
    ],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, page]}>
      {/* Dua form tetap terpasang; yang tak aktif disembunyikan, jadi pergantian tanpa biaya mount ulang. */}
      <View
        style={[StyleSheet.absoluteFill, mode !== "login" && styles.hidden]}
        pointerEvents={mode === "login" ? "auto" : "none"}
      >
        <LoginForm key={keys.login} onSwitch={flip} still={swapped} />
      </View>
      <View
        style={[StyleSheet.absoluteFill, mode !== "register" && styles.hidden]}
        pointerEvents={mode === "register" ? "auto" : "none"}
      >
        <RegisterForm key={keys.register} onSwitch={flip} still />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ hidden: { display: "none" } });
