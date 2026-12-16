
import { pushOnce } from '@/lib/nav-guard';
import { useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon, type IconName } from '@/components/icon';
import { Section } from '@/components/section';
import { SettingsGroup, SettingsRow } from '@/components/settings-row';
import { LoadFailed } from '@/components/load-state';
import { Notice } from '@/components/notice';
import { ProgressBar } from '@/components/progress-bar';
import { Screen } from '@/components/screen';
import { Skeleton } from '@/components/skeleton';
import { LanguagePicker } from '@/components/language-picker';
import { ThemePicker } from '@/components/theme-picker';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { PressableScale } from '@/components/motion';
import { Font, Spacing } from '@/constants/theme';
import { getStats } from '@/db/stats';
import { getTarget } from '@/db/target';
import { useLoad } from '@/hooks/use-load';
import { useGradients, useTheme } from '@/hooks/use-theme';
import { useAuth } from '@/lib/auth';
import { formatReset, getCredits } from '@/lib/credits';
import { supabase } from '@/lib/supabase';
import { appAlert } from '@/lib/dialog';
import { linkGoogle } from '@/lib/google-auth';
import { showToast } from '@/lib/toast';

const COSTS = [
  ['Analisis mingguan', 2],
  ['Foto makanan', 2],
  ['Komentar produk (barcode)', 1],
] as const;

export default function Profile() {
  const theme = useTheme();
  const grad = useGradients();
  const { session } = useAuth();
  const user = session?.user;
  const email = user?.email ?? '';
  const saved = (user?.user_metadata?.full_name as string | undefined) ?? '';
  const [name, setName] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'primary' | 'danger'; text: string }>();
  const { data, error, reload } = useLoad(async () => ({ credits: await getCredits(), target: await getTarget(), st: await getStats() }));

  const providers = (user?.identities ?? []).map((i) => i.provider);
  const hasGoogle = providers.includes('google');
  const hasEmail = providers.includes('email') || providers.length === 0; // tanpa data identitas: anggap akun email
  async function link() {
    try {
      if (await linkGoogle()) showToast('check-circle-outline', 'Google tertaut');
    } catch {
      appAlert('Gagal menautkan Google', 'Coba lagi. Pastikan "Manual linking" aktif di Supabase.');
    }
  }

  const shown = name.trim() || email.split('@')[0] || 'Pengguna';

  async function saveName() {
    setBusy(true);
    setMsg(undefined);
    const { error: e } = await supabase.auth.updateUser({ data: { full_name: name.trim() } });
    setBusy(false);
    setMsg(e ? { tone: 'danger', text: 'Gagal menyimpan nama. Coba lagi.' } : { tone: 'primary', text: 'Nama tersimpan.' });
  }

  if (error) return <LoadFailed onRetry={reload} />;
  const c = data?.credits;
  const t = data?.target;
  const st = data?.st;
  const dirty = name.trim() !== saved.trim();

  const stat = (icon: IconName, color: string, value: string, label: string, testID?: string) => (
    <View testID={testID} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: Spacing.three }}>
      <Icon name={icon} size={20} color={color} />
      <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
      <ThemedText type="caption" themeColor="textSecondary">
        {label}
      </ThemedText>
    </View>
  );

  return (
    <Screen scroll>
      {/* identitas */}
      <View style={{ alignItems: 'center', gap: Spacing.two, paddingTop: Spacing.two }}>
        <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' }}>
          <ThemedText type="title" style={{ color: theme.onPrimary }}>
            {shown.charAt(0).toUpperCase()}
          </ThemedText>
        </LinearGradient>
        <View style={{ alignItems: 'center' }}>
          <ThemedText type="heading" testID="profile-name">
            {shown}
          </ThemedText>
          <ThemedText type="label" themeColor="textSecondary">
            {email}
          </ThemedText>
        </View>
      </View>

      {/* ringkasan */}
      <View style={{ flexDirection: 'row', borderRadius: 22, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
        {stat('fire', (st?.stats.streak ?? 0) > 0 ? theme.warning : theme.textSecondary, String(st?.stats.streak ?? '–'), 'hari beruntun', 'profile-streak')}
        <View style={{ width: 1, marginVertical: Spacing.three, backgroundColor: theme.border }} />
        {stat('trophy-outline', theme.primary, String(st?.stats.longest ?? '–'), 'rekor terpanjang')}
        <View style={{ width: 1, marginVertical: Spacing.three, backgroundColor: theme.border }} />
        {stat('creation', theme.weight, c ? (c.unlimited ? '∞' : String(c.remaining)) : '–', 'FL Credit')}
      </View>

      {/* level */}
      {st ? (
        <Card testID="profile-level" style={{ gap: Spacing.two }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
            <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
              <ThemedText type="heading" themeColor="primary">
                {st.level.level}
              </ThemedText>
            </View>
            <View style={{ flex: 1 }}>
              <ThemedText type="heading">{st.level.title}</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Level {st.level.level} · {st.xp} XP
              </ThemedText>
            </View>
          </View>
          <ProgressBar value={st.level.into} max={st.level.span} />
          <ThemedText type="caption" themeColor="textSecondary">
            {st.level.span - st.level.into} XP lagi ke level {st.level.level + 1}. XP dari hari tercatat, latihan, timbang, target air & kalori, dan lencana.
          </ThemedText>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <Icon name="snowflake" size={16} color={st.freezeUsed ? theme.textSecondary : theme.primary} />
            <ThemedText type="caption" themeColor={st.freezeUsed ? 'textSecondary' : 'primary'} style={{ flex: 1 }}>
              {st.freezeUsed ? 'Pembeku streak bulan ini sudah terpakai.' : 'Pembeku streak siap: 1 hari bolong bulan ini tidak memutus streak.'}
            </ThemedText>
          </View>
        </Card>
      ) : null}

      {/* paket (mockup) */}
      <PressableScale testID="profile-plans" accessibilityRole="button" accessibilityLabel="Lihat paket dan tema olahraga" onPress={() => pushOnce('/plans')}>
        <LinearGradient colors={grad.primary} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 26 }}>
          <View style={{ width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.22)' }}>
            <Icon name="crown" size={26} color={theme.onPrimary} />
          </View>
          <View style={{ flex: 1, gap: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
              <ThemedText type="heading" style={{ color: theme.onPrimary }}>
                Naik ke Plus
              </ThemedText>
              <View style={{ paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999, backgroundColor: theme.onPrimary }}>
                <ThemedText type="caption" style={{ fontFamily: Font.bold, color: theme.primary, fontSize: 10 }}>
                  BARU
                </ThemedText>
              </View>
            </View>
            <ThemedText type="caption" style={{ color: theme.onPrimary, opacity: 0.85 }}>
              Lihat paket dan tema olahraga
            </ThemedText>
          </View>
          <Icon name="chevron-right" size={24} color={theme.onPrimary} />
        </LinearGradient>
      </PressableScale>

      {/* kredit AI */}
      <Section title="FL CREDIT" testID="profile-credits">
        <Card style={{ gap: Spacing.two }}>
          {c ? (
            <>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
                <ThemedText type="heading" themeColor="primary">{c.unlimited ? 'Tanpa batas' : `${c.remaining} / ${c.limit}`}</ThemedText>
                {c.unlimited ? null : (
                  <ThemedText type="caption" themeColor="textSecondary">
                    diisi ulang {formatReset(c.resets_at)}
                  </ThemedText>
                )}
              </View>
              {c.unlimited ? null : <ProgressBar value={c.used} max={c.limit} color={c.remaining <= 5 ? 'danger' : 'primary'} />}
            </>
          ) : (
            <View style={{ gap: 10 }}>
              <Skeleton w={110} h={22} />
              <Skeleton h={10} r={5} />
            </View>
          )}
          <ThemedText type="caption" themeColor="textSecondary">
            {COSTS.map(([l, n]) => `${l} ${n}`).join(" · ")} FL Credit
          </ThemedText>
        </Card>
      </Section>

      {/* pencapaian */}
      {st ? (
        <Section title="PENCAPAIAN" testID="profile-achievements">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }} style={{ flexGrow: 0 }}>
            {st.badges.map((b) => (
              <Card key={b.id} testID={`badge-${b.id}`} style={{ width: 150, gap: 6, opacity: b.unlocked ? 1 : 0.6 }}>
                <Icon name={b.icon as IconName} size={24} color={b.unlocked ? theme.warning : theme.textSecondary} />
                <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold }}>
                  {b.title}
                </ThemedText>
                <ThemedText type="caption" themeColor="textSecondary" numberOfLines={2} style={{ minHeight: 28 }}>
                  {b.desc}
                </ThemedText>
                <ProgressBar value={b.value} max={b.goal} color={b.unlocked ? 'primary' : 'weight'} />
                <ThemedText type="caption" themeColor={b.unlocked ? 'primary' : 'textSecondary'}>
                  {b.unlocked ? 'Terbuka ✓' : `${b.value}/${b.goal}`}
                </ThemedText>
              </Card>
            ))}
          </ScrollView>
        </Section>
      ) : null}

      {/* profil */}
      <Section title="PROFIL">
        <Card style={{ gap: Spacing.three }}>
          <TextField testID="profile-name-input" label="Nama tampilan" maxLength={40} value={name} onChangeText={setName} />
          {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}
          {dirty ? <Button testID="profile-save" label="Simpan nama" onPress={saveName} loading={busy} /> : null}
        </Card>
        <SettingsGroup>
          <SettingsRow testID="profile-settings" icon="target" title="Target harian" value={t ? `${t.calorie_target.toLocaleString('id-ID')} kkal · berat awal ${String(t.start_weight_kg).replace('.', ',')} kg` : 'Atur target kalori dan berat'} onPress={() => pushOnce('/settings')} />
          <SettingsRow testID="profile-reminders" icon="bell-outline" title="Pengingat" value="Makan, minum, timbang" onPress={() => pushOnce('/reminders')} />
        </SettingsGroup>
      </Section>

      {/* keamanan & masuk */}
      <Section title="KEAMANAN & MASUK">
        <SettingsGroup>
          {hasEmail ? <SettingsRow testID="profile-change-email" icon="email-edit-outline" title="Ubah email" value={email} onPress={() => pushOnce('/change-email')} /> : null}
          {hasEmail ? <SettingsRow testID="profile-change-password" icon="lock-reset" title="Ubah kata sandi" value="Dengan verifikasi OTP" onPress={() => pushOnce('/change-password')} /> : null}
          <SettingsRow
            testID="profile-google"
            icon="google"
            title="Masuk dengan Google"
            value={hasGoogle ? (hasEmail ? 'Tertaut. Bisa masuk dengan Google atau kata sandi.' : 'Tertaut. Kamu masuk dengan akun Google.') : 'Tautkan agar bisa masuk dengan satu ketukan'}
            onPress={hasGoogle ? () => appAlert('Google sudah tertaut', 'Di layar masuk, ketuk "Lanjutkan dengan Google" memakai akun Google yang sama.') : link}
          />
          <SettingsRow testID="profile-two-factor" icon="shield-key-outline" title="Verifikasi 2 langkah" value="Kode dari aplikasi authenticator" onPress={() => pushOnce('/two-factor')} />
          <SettingsRow testID="profile-devices" icon="cellphone-link" title="Perangkat terhubung" value="Pantau dan keluarkan perangkat lain" onPress={() => pushOnce('/devices')} />
        </SettingsGroup>
      </Section>

      {/* data */}
      <Section title="DATA">
        <SettingsGroup>
          <SettingsRow testID="profile-report" icon="share-variant-outline" title="Laporan mingguan" value="Ringkasan untuk dibagikan" onPress={() => pushOnce('/report')} />
          <SettingsRow testID="profile-export" icon="download-outline" title="Ekspor data" value="CSV" onPress={() => pushOnce('/export')} />
        </SettingsGroup>
      </Section>

      {/* tampilan: tiap pemilih membawa judulnya sendiri */}
      <LanguagePicker />
      <ThemePicker />

      <Section title="TENTANG">
        <SettingsGroup>
          <SettingsRow testID="profile-privacy" icon="shield-lock-outline" title="Kebijakan privasi" onPress={() => pushOnce('/privacy')} />
          <SettingsRow testID="profile-terms" icon="file-document-outline" title="Syarat & ketentuan" onPress={() => pushOnce('/terms')} />
        </SettingsGroup>
      </Section>

      {/* sesi */}
      <Section title="SESI">
        <SettingsGroup>
          <SettingsRow
            testID="profile-logout"
            icon="logout"
            title="Keluar"
            onPress={() =>
              appAlert('Keluar dari akun?', 'Kamu perlu masuk lagi untuk melihat datamu.', [
                { text: 'Batal', style: 'cancel' },
                { text: 'Keluar', style: 'destructive', onPress: () => supabase.auth.signOut() },
              ])
            }
          />
          <SettingsRow testID="profile-delete" icon="trash-can-outline" title="Hapus akun" value="Hapus permanen akun dan seluruh datamu" danger onPress={() => pushOnce('/delete-account')} />
        </SettingsGroup>
      </Section>
    </Screen>
  );
}
