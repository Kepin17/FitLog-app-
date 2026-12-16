import { useEffect, useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Radius, Spacing, Type } from '@/constants/theme';
import { tr, useLang } from '@/lib/i18n';
import { useTheme } from '@/hooks/use-theme';
import { hasMathOp, resolveMath } from '@/lib/validate';

const OPS = ['+', '−', '×', '÷', '(', ')'];

type Props = Omit<TextInputProps, 'value' | 'onChangeText'> & {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
  /** Petunjuk di bawah field (mis. rentang nilai); disembunyikan saat ada error. */
  hint?: string;
  unit?: string;
  /** Ikon di kiri (mis. email-outline). */
  icon?: IconName;
  /** Kolom kata sandi: tombol tampil/sembunyi di kanan. */
  password?: boolean;
  /** Dipanggil saat sandi ditampilkan/disembunyikan. */
  onReveal?: (visible: boolean) => void;
};

/** Field kaca dengan label di dalam kotak, satuan di kanan, error di bawah. Border beranimasi saat fokus / error. */
export function TextField({ label, error, hint, unit, icon, password, onReveal, style, testID, onFocus, onBlur, onChangeText, ...rest }: Props) {
  const lang = useLang();
  const theme = useTheme();
  const numeric = rest.keyboardType === 'decimal-pad' || rest.keyboardType === 'numeric';
  const calc = (v: string) => {
    if (!hasMathOp(v)) return;
    const r = resolveMath(v);
    if (r !== null) onChangeText(r);
  };
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const target = error ? theme.danger : focused ? theme.primary : theme.border;
  const color = useSharedValue(target);
  useEffect(() => {
    color.set(withTiming(target, { duration: 180 }));
  }, [target, color]);
  const box = useAnimatedStyle(() => ({ borderColor: color.get() }));

  // Label mengambang: di tengah seperti placeholder saat kosong, mengecil ke atas saat fokus / terisi.
  const reduce = useReducedMotion();
  const floated = focused || rest.value.length > 0;
  const p = useSharedValue(floated ? 1 : 0);
  useEffect(() => {
    p.set(reduce ? (floated ? 1 : 0) : withTiming(floated ? 1 : 0, { duration: 180 }));
  }, [floated, reduce, p]);
  const labelStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(p.get(), [0, 1], [11, -1]) }, { scale: interpolate(p.get(), [0, 1], [1, 0.72]) }],
  }));

  return (
    <View style={{ gap: Spacing.one }}>
      <Animated.View
        style={[
          {
            flexDirection: 'row',
            alignItems: 'center',
            gap: Spacing.two + Spacing.one,
            paddingHorizontal: Spacing.three,
            paddingVertical: Spacing.two,
            borderRadius: Radius.lg,
            borderWidth: 1,
            backgroundColor: focused ? theme.surfaceStrong : theme.backgroundElement,
          },
          box,
        ]}>
        {icon ? <Icon name={icon} size={20} color={focused ? theme.primary : theme.textSecondary} /> : null}
        <View style={{ flex: 1, height: 46 }}>
          <Animated.Text
            pointerEvents="none"
            numberOfLines={1}
            style={[{ position: 'absolute', left: 0, top: 0, ...Type.body, lineHeight: 24, color: focused ? theme.primary : theme.textSecondary, transformOrigin: 'left center' }, labelStyle]}>
            {tr(label, lang)}
          </Animated.Text>
          <View style={{ position: 'absolute', left: 0, right: 0, top: 18, height: 26, flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <TextInput
              testID={testID}
              accessibilityLabel={tr(label, lang)}
              placeholderTextColor={theme.textSecondary}
              selectionColor={theme.primary}
              secureTextEntry={password && hidden}
              onFocus={(e) => {
                setFocused(true);
                onFocus?.(e);
              }}
              onBlur={(e) => {
                setFocused(false);
                if (numeric) calc(rest.value);
                onBlur?.(e);
              }}
              style={[{ flex: 1, height: 26, paddingVertical: 0, color: theme.text, fontVariant: ['tabular-nums'], ...Type.body }, style]}
              {...rest}
              onChangeText={onChangeText}
              placeholder={focused && rest.placeholder ? tr(rest.placeholder, lang) : undefined}
            />
            {unit && floated ? (
              <ThemedText type="body" themeColor="textSecondary">
                {unit}
              </ThemedText>
            ) : null}
          </View>
        </View>
        {password ? (
          <Pressable accessibilityRole="button" accessibilityLabel={hidden ? 'Tampilkan kata sandi' : 'Sembunyikan kata sandi'} hitSlop={10} onPress={() => {
              setHidden(!hidden);
              onReveal?.(hidden);
            }}>
            <Icon name={hidden ? 'eye-outline' : 'eye-off-outline'} size={20} color={theme.textSecondary} />
          </Pressable>
        ) : null}
      </Animated.View>
      {numeric && focused ? (
        <View testID={testID && `${testID}-ops`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.one }}>
          {OPS.map((o) => (
            <Pressable key={o} accessibilityRole="button" accessibilityLabel={`Operator ${o}`} onPress={() => onChangeText(rest.value + o)} style={{ flexGrow: 1, minWidth: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
              <ThemedText type="label" style={{ fontFamily: Font.bold, color: theme.primary }}>
                {o}
              </ThemedText>
            </Pressable>
          ))}
          <Pressable testID={testID && `${testID}-equals`} accessibilityRole="button" accessibilityLabel="Hitung" onPress={() => calc(rest.value)} style={{ flexGrow: 1, minWidth: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold, color: theme.onPrimary }}>
              =
            </ThemedText>
          </Pressable>
        </View>
      ) : null}
      {hint && !error ? (
        <ThemedText type="caption" themeColor="textSecondary" style={{ paddingHorizontal: Spacing.two }}>
          {hint}
        </ThemedText>
      ) : null}
      {error ? (
        <Animated.View>
          <ThemedText type="label" themeColor="danger" testID={testID && `${testID}-error`} accessibilityLiveRegion="polite">
            {error}
          </ThemedText>
        </Animated.View>
      ) : null}
    </View>
  );
}
