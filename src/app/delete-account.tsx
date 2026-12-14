import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';
import { invokeFn, supabase } from '@/lib/supabase';
import { DELETE_PHRASE, isDeletePhrase } from '@/lib/validate';

const LOST = ['Semua catatan makanan dan minuman', 'Semua catatan latihan, jarak, dan rute', 'Riwayat berat badan dan target', 'Catatan air minum, pencapaian, dan FL Credit'];

/** Hapus akun permanen. Tombol aktif hanya bila frasa diketik PERSIS sama (huruf besar, tanpa spasi lebih). */
export default function DeleteAccount() {
  const theme = useTheme();
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const match = isDeletePhrase(text);

  async function remove() {
    if (!match || busy) return;
    setBusy(true);
    setError(undefined);
    try {
      const res = await invokeFn('delete-account', { confirm: text }, 30000);
      if (res.status !== 200) throw new Error(`kode ${res.status}`);
      await supabase.auth.signOut({ scope: 'local' }).catch(() => {}); // sesi sudah tidak berlaku; router kembali ke login
      appAlert('Akun dihapus', 'Akun dan seluruh datamu sudah dihapus permanen.');
    } catch {
      setError('Gagal menghapus akun. Periksa koneksi lalu coba lagi.');
      setBusy(false);
    }
  }

  return (
    <Screen scroll>
      <View style={{ alignItems: 'center', gap: Spacing.two }}>
        <View style={{ width: 64, height: 64, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.danger }}>
          <Icon name="alert-outline" size={32} color={theme.danger} />
        </View>
        <ThemedText type="title" accessibilityRole="header" style={{ textAlign: 'center' }}>
          Hapus akun?
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center' }}>
          Tindakan ini permanen dan tidak bisa dibatalkan.
        </ThemedText>
      </View>

      <Card testID="delete-warning" style={{ gap: Spacing.two, borderColor: theme.danger }}>
        <ThemedText type="label" style={{ fontFamily: Font.bold, color: theme.danger }}>
          YANG AKAN HILANG SELAMANYA
        </ThemedText>
        {LOST.map((l) => (
          <View key={l} style={{ flexDirection: 'row', gap: Spacing.two }}>
            <Icon name="close-circle-outline" size={18} color={theme.danger} />
            <ThemedText type="body" style={{ flex: 1 }}>
              {l}
            </ThemedText>
          </View>
        ))}
        <ThemedText type="caption" themeColor="textSecondary">
          Kamu bisa mendaftar lagi dengan email yang sama, tetapi datanya tidak bisa dipulihkan.
        </ThemedText>
      </Card>

      <View style={{ gap: Spacing.two }}>
        <ThemedText type="body">
          Untuk melanjutkan, ketik persis:
        </ThemedText>
        <View testID="delete-phrase" style={{ alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: theme.track }}>
          <ThemedText selectable style={{ fontFamily: Font.bold, letterSpacing: 1, color: theme.danger }}>
            {DELETE_PHRASE}
          </ThemedText>
        </View>
        <TextField testID="delete-input" label="Ketik frasa di atas" autoCapitalize="characters" autoCorrect={false} autoComplete="off" value={text} onChangeText={setText} error={text.length > 0 && !match ? 'Belum sama persis. Perhatikan huruf besar dan spasi.' : undefined} />
        {match ? (
          <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
            ✓ Frasa sudah sama
          </ThemedText>
        ) : null}
      </View>

      {error ? <Notice>{error}</Notice> : null}

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="delete-confirm" variant="danger" label="Hapus akun saya selamanya" onPress={remove} loading={busy} disabled={!match} />
      </View>
    </Screen>
  );
}
