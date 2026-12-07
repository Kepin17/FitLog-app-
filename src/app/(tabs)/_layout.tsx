import { MaterialCommunityIcons } from '@expo/vector-icons';
import type { Href } from 'expo-router';
import { TabList, Tabs, TabSlot, TabTrigger, type TabListProps, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, View, type PressableProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Colors, Radius } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const TABS: { name: string; href: Href; label: string; icon: React.ComponentProps<typeof MaterialCommunityIcons>['name'] }[] = [
  { name: 'index', href: '/', label: 'Hari ini', icon: 'home-variant-outline' },
  { name: 'food', href: '/food', label: 'Makanan', icon: 'silverware-fork-knife' },
  { name: 'workout', href: '/workout', label: 'Latihan', icon: 'dumbbell' },
  { name: 'weight', href: '/weight', label: 'Berat', icon: 'scale-bathroom' },
];

/** Tab bar melayang bergaya Figma: pil kaca di bawah layar, tab aktif berlatar mint transparan. */
function Bar(props: TabListProps) {
  const theme = useTheme();
  const { bottom } = useSafeAreaInsets();
  return (
    <View
      {...props}
      style={{
        position: 'absolute',
        left: 14,
        right: 14,
        bottom: Math.max(bottom, 12) + 6,
        height: 66,
        flexDirection: 'row',
        alignItems: 'center',
        padding: 3,
        borderRadius: Radius.nav,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: theme.nav,
        shadowColor: '#041311',
        shadowOpacity: 0.21,
        shadowRadius: 11,
        shadowOffset: { width: 0, height: 7 },
        elevation: 8,
      }}
    />
  );
}

function TabButton({ isFocused, label, icon, ...props }: TabTriggerSlotProps & { label: string; icon: (typeof TABS)[number]['icon'] }) {
  const theme = useTheme();
  const color = isFocused ? theme.primary : theme.textSecondary;
  return (
    <Pressable
      {...(props as PressableProps)}
      accessibilityLabel={label}
      style={{
        flex: 1,
        height: 57,
        gap: 4,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: isFocused ? theme.backgroundSelected : 'transparent',
      }}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
      <ThemedText type="caption" style={{ color, fontFamily: 'DMSans_700Bold' }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

export default function TabsLayout() {
  return (
    <Tabs style={{ flex: 1, backgroundColor: Colors.dark.background }}>
      <TabSlot style={{ flex: 1, backgroundColor: Colors.dark.background }} />
      <TabList asChild>
        <Bar>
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
