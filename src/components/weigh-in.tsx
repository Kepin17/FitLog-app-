import * as Haptics from 'expo-haptics';

import { pushOnce } from '@/lib/nav-guard';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeIn, FadeInDown, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';

import { BmiBar } from '@/components/bmi-card';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { CountUp } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { bmiInfo, type BmiCategory } from '@/lib/calc';
import { formatFixed } from '@/lib/format';

const WEIGH_MS = 1700;

/**
 * Layar sukses simpan berat: orang naik ke timbangan, angka digital berhitung naik, lalu hasil BMI
 * (kurang / ideal / berlebih / obesitas) menurut tinggi di pengaturan. `cm` null → ajakan mengisi tinggi.
 */
export function WeighIn({ kg, cm, dateLabel, replaced, onDone }: { kg: number; cm: number | null; dateLabel: string; replaced: boolean; onDone: () => void }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [done, setDone] = useState(reduce === true);
  const drop = useSharedValue(reduce ? 0 : -150);
  const squash = useSharedValue(1);

  useEffect(() => {
    if (!reduce) {
      drop.set(withSpring(0, { damping: 9, stiffness: 140 }));
      squash.set(withDelay(380, withSequence(withTiming(0.9, { duration: 120 }), withSpring(1, { damping: 6, stiffness: 200 }))));
    }
    const t = setTimeout(() => {
      setDone(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }, reduce ? 150 : WEIGH_MS);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- animasi sekali jalan saat layar muncul
  }, []);

  const person = useAnimatedStyle(() => ({ transform: [{ translateY: drop.get() }] }));
  const plat = useAnimatedStyle(() => ({ transform: [{ scaleY: squash.get() }, { scaleX: 2 - squash.get() }] }));

  const b = cm != null ? bmiInfo(kg, cm) : null;
  const colors: Record<BmiCategory, string> = { under: theme.weight, normal: theme.primary, over: theme.warning, obese: theme.danger };
  const c = b ? colors[b.category] : theme.primary;

  return (
    <Animated.View testID="weigh-in" entering={FadeIn.duration(220)} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.background, padding: Spacing.four, justifyContent: 'center', gap: Spacing.four }}>
      <View style={{ alignItems: 'center', gap: Spacing.three }}>
        <View style={{ width: 200, height: 190, alignItems: 'center', justifyContent: 'flex-end' }}>
          <Animated.View style={[{ marginBottom: -6 }, person]}>
            <Icon name="human-handsdown" size={104} color={theme.text} />
          </Animated.View>
          <Animated.View style={[{ width: 190, height: 64, borderRadius: 22, backgroundColor: theme.backgroundElement, borderWidth: 2, borderColor: theme.textSecondary, alignItems: 'center', justifyContent: 'center' }, plat]}>
            <View style={{ minWidth: 112, paddingHorizontal: 12, height: 36, borderRadius: 10, backgroundColor: theme.track, alignItems: 'center', justifyContent: 'center' }}>
              <CountUp value={Math.round(kg * 10)} duration={reduce ? 0 : WEIGH_MS - 300} format={(n) => formatFixed(n / 10)} render={(t) => (
                <ThemedText testID="weigh-in-display" type="heading" style={{ fontVariant: ['tabular-nums'], color: theme.primary }}>
                  {`${t} kg`}
                </ThemedText>
              )} />
            </View>
          </Animated.View>
        </View>
        <ThemedText type="title" style={{ textAlign: 'center' }}>
          {done ? (replaced ? 'Catatan berat diganti' : 'Berat badan tersimpan') : 'Sedang menimbang…'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {dateLabel}
        </ThemedText>
      </View>

      {done ? (
        <Animated.View entering={FadeInDown.duration(380)} style={{ gap: Spacing.three }}>
          {b ? (
            <View testID="weigh-in-result" style={{ gap: Spacing.three, padding: Spacing.three, borderRadius: 22, backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
                <View style={{ flex: 1 }}>
                  <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
                    BMI SAAT INI · {formatFixed(cm ?? 0)} CM
                  </ThemedText>
                  <ThemedText type="title" style={{ fontVariant: ['tabular-nums'] }}>
                    {formatFixed(b.value)}
                  </ThemedText>
                </View>
                <View testID="weigh-in-status" style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 34, borderRadius: 17, borderWidth: 1, borderColor: c, backgroundColor: theme.backgroundSelected }}>
                  <Icon name={b.healthy ? 'check-circle-outline' : 'alert-circle-outline'} size={16} color={c} />
                  <ThemedText type="label" style={{ fontFamily: Font.bold, color: c }}>
                    {b.label}
                  </ThemedText>
                </View>
              </View>
              <BmiBar value={b.value} />
              <ThemedText type="label" themeColor="textSecondary">
                {`Berat sehat: ${formatFixed(b.rangeKg.min)}–${formatFixed(b.rangeKg.max)} kg. ${b.deltaKg > 0 ? `${b.category === 'under' ? 'Kurang' : 'Lebih'} ${formatFixed(b.deltaKg)} kg dari rentang.` : 'Beratmu sudah dalam rentang.'}`}
              </ThemedText>
              <ThemedText type="body">{b.advice[0]}</ThemedText>
            </View>
          ) : (
            <View testID="weigh-in-no-height" style={{ gap: Spacing.two, padding: Spacing.three, borderRadius: 22, backgroundColor: theme.backgroundElement, borderWidth: 1, borderColor: theme.border }}>
              <ThemedText type="body" themeColor="textSecondary">
                Isi tinggi badanmu di pengaturan untuk melihat BMI dan status berat badan.
              </ThemedText>
              <Button testID="weigh-in-set-height" variant="secondary" label="Isi tinggi badan" onPress={() => { onDone(); pushOnce('/settings'); }} />
            </View>
          )}
          <Button testID="weigh-in-done" label="Selesai" onPress={onDone} />
        </Animated.View>
      ) : null}
    </Animated.View>
  );
}
