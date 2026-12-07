import { View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  icon: IconName;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon, title, message, actionLabel, onAction }: Props) {
  const theme = useTheme();
  return (
    <View style={{ alignItems: 'center', gap: Spacing.two, padding: Spacing.four }}>
      <Icon name={icon} size={48} color={theme.textSecondary} />
      <ThemedText type="heading">{title}</ThemedText>
      <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        {message}
      </ThemedText>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} style={{ alignSelf: 'stretch', marginTop: Spacing.two }} /> : null}
    </View>
  );
}
