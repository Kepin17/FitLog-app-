import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Palet tema bertema olahraga (pratinjau mockup; tidak mengubah tema aplikasi yang sebenarnya). */
export const SPORT_THEMES = [
  { id: 'lintasan', name: 'Lintasan', sport: 'Atletik', icon: 'run-fast', bg: '#1A1412', surface: '#291E19', primary: '#E8553D', accent: '#F2D3A0', text: '#FBF1E6' },
  { id: 'gelanggang', name: 'Gelanggang', sport: 'Basket', icon: 'basketball', bg: '#15110D', surface: '#241C15', primary: '#F28C28', accent: '#C9A27A', text: '#FFF4E5' },
  { id: 'samudra', name: 'Samudra', sport: 'Renang', icon: 'swim', bg: '#0A1620', surface: '#112433', primary: '#2EC4D6', accent: '#9AD7F2', text: '#E8F8FF' },
  { id: 'lapangan', name: 'Lapangan', sport: 'Sepak bola', icon: 'soccer', bg: '#0C1A12', surface: '#13281C', primary: '#5FD38A', accent: '#E7F5C4', text: '#EDFFF3' },
  { id: 'alpine', name: 'Alpine', sport: 'Gunung & ski', icon: 'hiking', bg: '#12161C', surface: '#1B222C', primary: '#A8C7FF', accent: '#E8EEF7', text: '#F2F6FF' },
] as const satisfies readonly { id: string; name: string; sport: string; icon: IconName; bg: string; surface: string; primary: string; accent: string; text: string }[];

const R = 34;
const CIRC = 2 * Math.PI * R;

/** Pemilih + pratinjau mini dashboard dengan palet tema olahraga. Hanya tampilan. */
export function SportThemePreview({ onApply }: { onApply: (name: string) => void }) {
  const theme = useTheme();
  const [id, setId] = useState<(typeof SPORT_THEMES)[number]['id']>('lintasan');
  const t = SPORT_THEMES.find((x) => x.id === id)!;

  return (
    <View testID="sport-themes" style={{ gap: Spacing.three }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
        {SPORT_THEMES.map((x) => {
          const on = x.id === id;
          return (
            <Pressable key={x.id} testID={`sport-theme-${x.id}`} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setId(x.id)} style={{ width: 104, padding: Spacing.two, gap: 6, borderRadius: 18, borderWidth: on ? 2 : 1, borderColor: on ? theme.primary : theme.border, backgroundColor: theme.backgroundElement }}>
              <View style={{ flexDirection: 'row' }}>
                {[x.bg, x.primary, x.accent].map((c, i) => (
                  <View key={c} style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: c, marginLeft: i ? -6 : 0, borderWidth: 1, borderColor: theme.border }} />
                ))}
              </View>
              <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold }}>
                {x.name}
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                {x.sport}
              </ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>

      <View testID="sport-theme-preview" style={{ padding: Spacing.three, gap: Spacing.three, borderRadius: 24, backgroundColor: t.bg, borderWidth: 1, borderColor: t.surface }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View>
            <ThemedText style={{ color: t.accent, fontSize: 12, fontFamily: Font.bold, letterSpacing: 0.6 }}>{t.sport.toUpperCase()}</ThemedText>
            <ThemedText type="heading" style={{ color: t.text }}>{`Halo, ${t.name}`}</ThemedText>
          </View>
          <View style={{ width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: t.surface }}>
            <Icon name={t.icon} size={22} color={t.primary} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 20, backgroundColor: t.surface }}>
          <Svg width={84} height={84}>
            <Circle cx={42} cy={42} r={R} stroke={t.bg} strokeWidth={9} fill="none" />
            <Circle cx={42} cy={42} r={R} stroke={t.primary} strokeWidth={9} fill="none" strokeLinecap="round" strokeDasharray={`${CIRC * 0.68} ${CIRC}`} transform="rotate(-90 42 42)" />
          </Svg>
          <View style={{ flex: 1 }}>
            <ThemedText style={{ color: t.text, fontSize: 26, fontFamily: Font.bold }}>1.360</ThemedText>
            <ThemedText style={{ color: t.accent, fontSize: 12 }}>dari 2.000 kkal</ThemedText>
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          {['Protein 82 g', 'Karbo 150 g'].map((c) => (
            <View key={c} style={{ paddingHorizontal: 12, height: 30, borderRadius: 15, justifyContent: 'center', backgroundColor: t.surface }}>
              <ThemedText style={{ color: t.text, fontSize: 12, fontFamily: Font.bold }}>{c}</ThemedText>
            </View>
          ))}
        </View>
        <View style={{ height: 44, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: t.primary }}>
          <ThemedText style={{ color: t.bg, fontFamily: Font.bold }}>Catat makanan</ThemedText>
        </View>
      </View>

      <Pressable testID="sport-theme-apply" accessibilityRole="button" onPress={() => onApply(t.name)} style={{ height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.primary }}>
        <ThemedText type="label" style={{ fontFamily: Font.bold, color: theme.primary }}>{`Pakai tema ${t.name}`}</ThemedText>
      </Pressable>
    </View>
  );
}
