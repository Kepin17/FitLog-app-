import { useEffect, useRef } from 'react';
import { Image } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useScheme } from '@/hooks/use-theme';
import { clearFade, useFadeShot } from '@/lib/theme-fade';

/**
 * Transisi ganti tema: gambar layar lama ditaruh di atas, tema diganti di bawahnya, lalu gambar memudar (crossfade).
 * Pemudaran baru dimulai setelah skema warna benar-benar berganti dan layar baru selesai digambar (2 frame),
 * karena pemudaran berbasis waktu: kalau mulai saat render berat masih berjalan, awalnya akan "melompat".
 */
export function ThemeFadeHost() {
  const uri = useFadeShot();
  const scheme = useScheme();
  const from = useRef(scheme);
  const o = useSharedValue(0);

  useEffect(() => {
    if (!uri) return;
    from.current = scheme;
    o.set(1);
  }, [uri]); // eslint-disable-line react-hooks/exhaustive-deps -- hanya saat tangkapan baru; skema awal = skema saat itu

  useEffect(() => {
    if (!uri) return;
    let raf = 0;
    let alive = true;
    const go = () => {
      if (!alive) return;
      alive = false;
      o.set(withTiming(0, { duration: 520, easing: Easing.inOut(Easing.cubic) }, (done) => done && runOnJS(clearFade)()));
    };
    // tunggu 2 frame setelah skema berubah agar render berat sudah selesai
    if (scheme !== from.current) raf = requestAnimationFrame(() => (raf = requestAnimationFrame(go)));
    const t = setTimeout(go, 900); // jaga-jaga: skema tidak berubah (mis. "ikuti sistem" yang hasilnya sama)
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [uri, scheme, o]);

  const style = useAnimatedStyle(() => ({ opacity: o.get() }));
  if (!uri) return null;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }, style]}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" fadeDuration={0} />
    </Animated.View>
  );
}
