import { useEffect } from 'react';
import { Image } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';

import { clearFade, useFadeShot } from '@/lib/theme-fade';

/**
 * Transisi ganti tema: gambar layar lama ditaruh di atas, tema langsung diganti di bawahnya,
 * lalu gambar memudar (crossfade) sehingga perubahan warna terasa halus, bukan berkedip.
 */
export function ThemeFadeHost() {
  const uri = useFadeShot();
  const o = useSharedValue(0);
  useEffect(() => {
    if (!uri) return;
    o.set(1);
    // jeda singkat agar tema baru sudah tergambar di bawah sebelum gambar lama memudar
    o.set(withDelay(120, withTiming(0, { duration: 600, easing: Easing.inOut(Easing.quad) }, (done) => done && runOnJS(clearFade)())));
  }, [uri, o]);
  const style = useAnimatedStyle(() => ({ opacity: o.get() }));
  if (!uri) return null;
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 999 }, style]}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" fadeDuration={0} />
    </Animated.View>
  );
}
