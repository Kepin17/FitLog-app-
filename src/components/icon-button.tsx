import { PressableScale } from '@/components/motion';
import { Icon, type IconName } from '@/components/icon';
import { useTheme } from '@/hooks/use-theme';

/** Tombol ikon kaca 44×44 (Figma: tombol pengaturan / tambah). */
export function IconButton({ icon, label, onPress, testID }: { icon: IconName; label: string; onPress: () => void; testID?: string }) {
  const theme = useTheme();
  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={4}
      onPress={onPress}
      style={({ pressed }) => ({
        width: 44,
        height: 44,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.border,
        backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
        alignItems: 'center',
        justifyContent: 'center',
      })}>
      <Icon name={icon} color={theme.primary} />
    </PressableScale>
  );
}
