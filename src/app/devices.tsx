import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Icon } from '@/components/icon';
import { LoadFailed } from '@/components/load-state';
import { Notice } from '@/components/notice';
import { OtpInput } from '@/components/otp-input';
import { Screen } from '@/components/screen';
import { Skeleton } from '@/components/skeleton';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useLoad } from '@/hooks/use-load';
import { useTheme } from '@/hooks/use-theme';
import { authMessage, useAuth } from '@/lib/auth';
import { nowMs, timeAgo } from '@/lib/date';
import { listDevices, revokeWithCode, sendConfirmCode, sessionIdOf, type DeviceRow } from '@/lib/devices';
import { appAlert } from '@/lib/dialog';
import { isValidOtp, maskEmail, OTP_LENGTH } from '@/lib/validate';

const COOLDOWN = 60;
type Target = { id: string | null; label: string }; // id null = semua perangkat lain

/** Perangkat terhubung: daftar sesi login aktif; mengeluarkan perangkat lain wajib konfirmasi OTP email. */
export default function Devices() {
  const theme = useTheme();
  const { session } = useAuth();
  const email = session?.user.email ?? '';
  const mine = sessionIdOf(session);
  const { data, error: loadError, reload } = useLoad(listDevices);
  const [target, setTarget] = useState<Target | null>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(nowMs);
  const [until, setUntil] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(nowMs()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((until - now) / 1000));

  async function start(t: Target) {
    setBusy(true);
    setError(undefined);
    const { error: e } = await sendConfirmCode(email);
    setBusy(false);
    if (e) return appAlert('Gagal mengirim kode', authMessage(e));
    setCode('');
    setTarget(t);
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
  }

  async function confirm(token: string) {
    if (busy || !target || !isValidOtp(token)) return;
    setBusy(true);
    setError(undefined);
    try {
      const n = await revokeWithCode(email, token, target.id, mine);
      setTarget(null);
      reload();
      appAlert('Perangkat dikeluarkan', n > 1 ? `${n} perangkat telah dikeluarkan dari akunmu.` : `${target.label} telah dikeluarkan dari akunmu.`);
    } catch (e) {
      const code_ = (e as { code?: string }).code;
      setError(code_ === 'otp_expired' || code_ === 'invalid_otp' || (e as { status?: number }).status === 403 ? 'Kode salah atau sudah kedaluwarsa.' : 'Gagal mengeluarkan perangkat. Coba lagi.');
      setShake((k) => k + 1);
      setCode('');
    }
    setBusy(false);
  }

  if (loadError) return <LoadFailed onRetry={reload} />;

  if (target) {
    return (
      <Screen scroll>
        <View style={{ gap: Spacing.one }}>
          <ThemedText type="title" accessibilityRole="header">
            Konfirmasi dengan OTP
          </ThemedText>
          <ThemedText type="body" themeColor="textSecondary">
            {`Untuk mengeluarkan ${target.label}, masukkan kode ${OTP_LENGTH} digit yang dikirim ke ${maskEmail(email)}.`}
          </ThemedText>
        </View>
        {error ? <Notice>{error}</Notice> : null}
        <OtpInput
          testID="devices-code"
          autoFocus
          value={code}
          error={!!error}
          shakeKey={shake}
          onChange={(v) => {
            setCode(v);
            setError(undefined);
            if (isValidOtp(v)) confirm(v);
          }}
        />
        <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
          <Button testID="devices-confirm" variant="danger" label="Keluarkan perangkat" onPress={() => confirm(code)} loading={busy} disabled={!isValidOtp(code)} />
          <Button testID="devices-resend" variant="secondary" label={left > 0 ? `Kirim ulang kode (${left} dtk)` : 'Kirim ulang kode'} onPress={() => start(target)} disabled={left > 0 || busy} />
          <Button testID="devices-cancel" variant="secondary" label="Batal" onPress={() => setTarget(null)} />
        </View>
      </Screen>
    );
  }

  const others = (data ?? []).filter((d) => !d.current);
  const row = (d: DeviceRow) => {
    const detail = [d.os, d.app ? `FitLog ${d.app}` : null].filter(Boolean).join(' · ');
    return (
      <Card key={d.id} testID={`device-${d.id}`} style={{ gap: Spacing.two }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.backgroundSelected }}>
            <Icon name={d.platform ? 'cellphone' : 'help-circle-outline'} size={24} color={d.current ? theme.primary : theme.textSecondary} />
          </View>
          <View style={{ flex: 1 }}>
            <ThemedText type="label" numberOfLines={1} style={{ fontFamily: Font.bold }}>
              {d.name}
            </ThemedText>
            {detail ? (
              <ThemedText type="caption" themeColor="textSecondary" numberOfLines={1}>
                {detail}
              </ThemedText>
            ) : null}
            <ThemedText type="caption" themeColor={d.current ? 'primary' : 'textSecondary'} style={d.current ? { fontFamily: Font.bold } : undefined}>
              {d.current ? 'Perangkat ini · aktif sekarang' : `Aktif ${timeAgo(d.last_seen).toLowerCase()}`}
            </ThemedText>
          </View>
        </View>
        {!d.current ? <Button testID={`device-revoke-${d.id}`} variant="secondary" label="Keluarkan" onPress={() => start({ id: d.id, label: d.name })} loading={busy} /> : null}
      </Card>
    );
  };

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Perangkat terhubung
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Perangkat yang sedang masuk ke akunmu. Tidak mengenali salah satunya? Keluarkan lalu ganti kata sandi.
        </ThemedText>
      </View>
      {data ? <View style={{ gap: Spacing.two }}>{data.map(row)}</View> : <View style={{ gap: Spacing.two }}>
          {[0, 1].map((i) => (
            <Card key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
              <Skeleton w={44} h={44} r={14} />
              <View style={{ flex: 1, gap: 8 }}>
                <Skeleton w="55%" h={16} />
                <Skeleton w="75%" h={12} />
              </View>
            </Card>
          ))}
        </View>}
      {others.length > 0 ? (
        <Button testID="devices-revoke-all" variant="danger" label={`Keluarkan semua perangkat lain (${others.length})`} onPress={() => start({ id: null, label: `${others.length} perangkat lain` })} loading={busy} />
      ) : null}
      <ThemedText type="caption" themeColor="textSecondary">
        Perangkat yang dikeluarkan langsung tidak bisa memperbarui sesinya; paling lama sekitar 1 jam sampai aplikasinya benar-benar meminta masuk lagi.
      </ThemedText>
    </Screen>
  );
}
