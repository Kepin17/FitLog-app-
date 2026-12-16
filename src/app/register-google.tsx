import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { AuthHeader } from '@/components/auth-header';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';
import { setMfaOffer } from '@/lib/mfa-offer';
import { pushOnce } from '@/lib/nav-guard';
import { supabase } from '@/lib/supabase';

/** Akun Google baru: lengkapi pendaftaran (setuju Syarat & Privasi) sebelum masuk ke aplikasi. Batal = keluar. */
export default function RegisterGoogle() {
  const theme = useTheme();
  const { session } = useAuth();
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const email = session?.user.email ?? '';
  const name = (session?.user.user_metadata?.full_name as string | undefined) ?? '';

  async function submit() {
    if (!agree) return setError('Setujui Syarat & Ketentuan dan Kebijakan Privasi untuk mendaftar.');
    setBusy(true);
    setError(undefined);
    const { error: e } = await supabase.auth.updateUser({ data: { terms_accepted_at: new Date().toISOString() } });
    setBusy(false);
    if (e) return setError('Gagal menyelesaikan pendaftaran. Coba lagi.');
    setMfaOffer(true); // layout membuka aplikasi lalu menawarkan 2FA sekali
  }

  return (
    <Screen scroll>
      <AuthHeader title="Lengkapi pendaftaran" subtitle="Akun Google ini belum terdaftar di FitLog. Setujui ketentuan untuk membuat akunmu." />
      <View style={{ gap: Spacing.three }}>
        {error ? <Notice>{error}</Notice> : null}
        <Card testID="register-google-account" style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three }}>
          <Icon name="google" size={24} color={theme.text} />
          <View style={{ flex: 1 }}>
            {name ? (
              <ThemedText type="body" numberOfLines={1} style={{ fontFamily: Font.bold }}>
                {name}
              </ThemedText>
            ) : null}
            <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
              {email}
            </ThemedText>
          </View>
        </Card>
      </View>
      <View style={{ gap: Spacing.three, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Pressable testID="register-google-agree" accessibilityRole="checkbox" accessibilityState={{ checked: agree }} onPress={() => setAgree((v) => !v)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.one }}>
          <View style={{ width: 26, height: 26, borderRadius: 8, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: agree ? theme.primary : theme.border, backgroundColor: agree ? theme.primary : 'transparent' }}>
            {agree ? <Icon name="check" size={18} color={theme.onPrimary} /> : null}
          </View>
          <ThemedText type="label" themeColor="textSecondary" style={{ flex: 1 }}>
            Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi
          </ThemedText>
        </Pressable>
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          {[
            { id: 'terms', href: '/terms', label: 'Syarat & Ketentuan', icon: 'file-document-outline' },
            { id: 'privacy', href: '/privacy', label: 'Kebijakan Privasi', icon: 'shield-lock-outline' },
          ].map((l) => (
            <Pressable key={l.id} testID={`register-google-${l.id}`} accessibilityRole="link" onPress={() => pushOnce(l.href as '/terms')} style={{ flex: 1, minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: Spacing.two, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
              <Icon name={l.icon as 'file-document-outline'} size={16} color={theme.primary} />
              <ThemedText type="caption" numberOfLines={1} style={{ fontFamily: Font.bold, color: theme.primary }}>
                {l.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
        <Button testID="register-google-submit" label="Buat akun" onPress={submit} loading={busy} />
        <Button testID="register-google-cancel" variant="secondary" label="Batal" onPress={() => supabase.auth.signOut()} />
      </View>
    </Screen>
  );
}
