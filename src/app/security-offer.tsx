import { router } from 'expo-router';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { setMfaOffer } from '@/lib/mfa-offer';

/** Tawaran sekali setelah daftar: aktifkan verifikasi 2 langkah sekarang, atau lewati (bisa nanti di Profil). */
export default function SecurityOffer() {
  const theme = useTheme();
  const done = (next: () => void) => {
    setMfaOffer(false);
    next();
  };
  return (
    <Screen scroll>
      <View style={{ alignItems: 'center', gap: Spacing.three, paddingTop: Spacing.five }}>
        <View style={{ width: 84, height: 84, borderRadius: 28, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
          <Icon name="shield-lock-outline" size={44} color={theme.primary} />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={{ textAlign: 'center', fontSize: 28, lineHeight: 34 }}>
          Amankan akunmu
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Akunmu sudah jadi. Aktifkan verifikasi 2 langkah agar masuk butuh kode dari aplikasi authenticator, bukan hanya sandi.
        </ThemedText>
      </View>
      <Card testID="security-offer-note" style={{ flexDirection: 'row', gap: Spacing.three, padding: Spacing.three, borderColor: theme.warning }}>
        <Icon name="alert-circle-outline" size={22} color={theme.warning} />
        <View style={{ flex: 1, gap: 2 }}>
          <ThemedText type="label" style={{ fontFamily: Font.bold }}>
            Ini penting
          </ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Data kebugaran dan kesehatanmu tersimpan di akun ini. Tanpa 2FA, sandi yang bocor sudah cukup untuk membukanya. Pengaturan hanya butuh satu menit.
          </ThemedText>
        </View>
      </Card>
      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="security-offer-enable" label="Aktifkan sekarang" onPress={() => done(() => router.replace('/two-factor'))} />
        <Button testID="security-offer-skip" variant="secondary" label="Lewati (opsional)" onPress={() => done(() => router.replace('/'))} />
        <ThemedText type="caption" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Kamu bisa mengaktifkannya kapan saja di Profil → Verifikasi 2 langkah.
        </ThemedText>
      </View>
    </Screen>
  );
}
