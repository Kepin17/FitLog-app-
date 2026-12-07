import { View } from 'react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  icon: SymbolViewProps['name'];
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, message, actionLabel, onAction }: Props) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: Spacing.two, padding: Spacing.four }}>
      <SymbolView name={icon} size={48} tintColor={theme.textSecondary} />
      <ThemedText type="heading">{title}</ThemedText>
      <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        {message}
      </ThemedText>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={{ alignSelf: 'stretch', marginTop: Spacing.two }} /> : null}
    </View>
  );
}
