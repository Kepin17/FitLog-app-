import { MaterialCommunityIcons } from '@expo/vector-icons';
import { usePathname, type Href } from 'expo-router';
import { useState } from 'react';
import { TabList, Tabs, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Platform, View, type PressableProps } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TABS: { name: string; href: Href; label: string; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }[] = [
  { name: 'index', href: '/', label: 'Hari ini', icon: 'home-variant-outline' },
  { name: 'food', href: '/food', label: 'Makanan', icon: 'silverware-fork-knife' },
  { name: 'workout', href: '/workout', label: 'Latihan', icon: 'dumbbell' },
  { name: 'weight', href: '/weight', label: 'Berat', icon: 'scale-bathroom' },
  { name: 'chat', href: '/chat', label: 'Asisten', icon: 'chat-processing-outline' },
];

/** Tab bar melayang bergaya Figma: pil kaca di bawah layar, tab aktif berlatar mint transparan. */
function Bar({ active = 0, children, ...props }: TabListProps & { active?: number }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const cell = w > 0 ? (w - 6) / TABS.length : 0;
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: reduce ? active * cell : withSpring(active * cell, { damping: 18, stiffness: 190, mass: 0.8 }) }] }));
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      {...props}
      onLayout={(e) => setW(e.nativeEvent.layout.width)}
      style={{
        position: 'absolute',
        left: 14,
        right: 14,
        bottom: Math.max(bottom, 12) + 6,
        height: 68,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 3,
        borderRadius: Radius.nav,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.nav,
        // Bayangan hanya di iOS: elevation Android menembus latar translusen dan menimbulkan kotak gelap di belakang bar.
        ...Platform.select({ ios: { shadowColor: '#041311', shadowOpacity: 0.21, shadowRadius: 11, shadowOffset: { width: 0, height: 7 } } }),
      }}>
      {cell > 0 ? <Animated.View style={[{ position: 'absolute', left: 3, top: 3, width: cell, height: 60, borderRadius: Radius.nav - 3, backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.primaryBorder }, pill]} /> : null}
      {children}
    </View>
  );
}

function TabButton({ isFocused, label, icon, ...props }: TabTriggerSlotProps & { label: string; icon: (typeof TABS)[number]['icon'] }) {
  const theme = useTheme();
  const reduce = useReducedMotion();
  const color = isFocused ? theme.primary : theme.textSecondary;
  // Latar aktif = pil yang meluncur di Bar; di sini ikon membesar berpegas.
  const pop = useAnimatedStyle(() => ({ transform: [{ scale: reduce ? 1 : withSpring(isFocused ? 1.1 : 1, { damping: 14, stiffness: 240 }) }] }));
  return (
    <PressableScale
      {...(props as PressableProps)}
      accessibilityLabel={label}
      scaleTo={0.94}
      style={{ flex: 1, height: 57, gap: 4, borderRadius: 24, alignItems: 'center', justifyContent: 'center' }}>
      <Animated.View style={pop}>
        <MaterialCommunityIcons name={icon} size={22} color={color} />
      </Animated.View>
      <ThemedText type="caption" style={{ color, fontFamily: 'DMSans_700Bold' }}>
        {label}
      </ThemedText>
    </PressableScale>
  );
}

export default function TabsLayout() {
  const path = usePathname();
  const active = Math.max(0, TABS.findIndex((t) => (t.name === 'index' ? path === '/' : path.startsWith(`/${t.name}`))));
  return (
    <Tabs style={{ flex: 1, backgroundColor: 'transparent' }}>
      <TabSlot style={{ flex: 1, backgroundColor: 'transparent' }} />
      <TabList asChild>
        <Bar active={active}>
          {TABS.map((t) => (
            <TabTrigger key={t.name} name={t.name} href={t.href} asChild>
              <TabButton label={t.label} icon={t.icon} />
            </TabTrigger>
          ))}
        </Bar>
      </TabList>
    </Tabs>
  );
}
