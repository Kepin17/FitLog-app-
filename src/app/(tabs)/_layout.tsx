import { NativeTabs } from 'expo-router/native-tabs';

import { useTheme } from '@/hooks/use-theme';

// ponytail: ikon Android masih placeholder png template; ganti dengan ikon Material per tab.
const android = require('@/assets/images/tabIcons/home.png');

const TABS = [
  { name: 'index', label: 'Hari ini', sf: 'house' },
  { name: 'food', label: 'Makanan', sf: 'fork.knife' },
  { name: 'workout', label: 'Latihan', sf: 'figure.run' },
  { name: 'weight', label: 'Berat', sf: 'scalemass' },
] as const;

export default function TabsLayout() {
  const theme = useTheme();
  return (
    <NativeTabs
      backgroundColor={theme.nav}
      indicatorColor={theme.backgroundSelected}
      tintColor={theme.primary}
      labelStyle={{ default: { color: theme.textSecondary }, selected: { color: theme.primary } }}>
      {TABS.map((t) => (
        <NativeTabs.Trigger key={t.name} name={t.name}>
          <NativeTabs.Trigger.Label>{t.label}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon sf={t.sf} src={android} renderingMode="template" />
        </NativeTabs.Trigger>
      ))}
    </NativeTabs>
  );
}
