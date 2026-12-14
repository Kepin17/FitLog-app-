
import { pushOnce } from '@/lib/nav-guard';

import { PressableScale } from '@/components/motion';
import { ThemedText } from '@/components/themed-text';
import { Font } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';

/** Tombol profil bulat (inisial nama) di header semua halaman tab; mengetuk membuka Profil. */
export function ProfileButton() {
  const theme = useTheme();
  const user = useAuth().session?.user;
  const name = ((user?.user_metadata?.full_name as string | undefined) ?? '').trim() || (user?.email ?? '').split('@')[0] || '?';
  return (
    <PressableScale testID="profile-button" accessibilityRole="button" accessibilityLabel="Profil" hitSlop={4} onPress={() => pushOnce('/profile')} style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.primaryBorder }}>
      <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
        {name.charAt(0).toUpperCase()}
      </ThemedText>
    </PressableScale>
  );
}
