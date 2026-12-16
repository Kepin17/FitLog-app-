import { useState } from 'react';
import { ActivityIndicator, Pressable } from 'react-native';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { signInWithGoogle } from '@/lib/google-auth';

/** "Lanjutkan dengan Google": akun lama langsung masuk; akun baru diarahkan layout ke langkah daftar. */
export function GoogleButton({ onError, testID }: { onError: (msg: string) => void; testID: string }) {
  const theme = useTheme();
  const [busy, setBusy] = useState(false);
  async function go() {
    if (busy) return;
    setBusy(true);
    onError('');
    try {
      await signInWithGoogle();
    } catch {
      onError('Masuk dengan Google gagal. Coba lagi.');
    }
    setBusy(false);
  }
  return (
    <Pressable testID={testID} accessibilityRole="button" disabled={busy} onPress={go} style={({ pressed }) => ({ minHeight: 52, borderRadius: 26, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement, opacity: pressed || busy ? 0.7 : 1 })}>
      {busy ? <ActivityIndicator color={theme.primary} /> : <Icon name="google" size={20} color={theme.text} />}
      <ThemedText type="body" style={{ fontFamily: Font.bold }}>
        Lanjutkan dengan Google
      </ThemedText>
    </Pressable>
  );
}
