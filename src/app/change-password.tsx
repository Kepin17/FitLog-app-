import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Notice } from '@/components/notice';
import { OtpInput } from '@/components/otp-input';
import { PasswordStrength } from '@/components/password-strength';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { authMessage, useAuth } from '@/lib/auth';
import { sendConfirmCode } from '@/lib/devices';
import { nowMs } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { changePasswordWithCode, checkPassword } from '@/lib/password';
import { isValidOtp, maskEmail, OTP_LENGTH, validateNewPassword } from '@/lib/validate';

const COOLDOWN = 60;

/** Ubah kata sandi: sandi lama + sandi baru → kode OTP ke email → sandi diganti. */
export default function ChangePassword() {
  const { session } = useAuth();
  const email = session?.user.email ?? '';
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(nowMs);
  const [until, setUntil] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((until - now) / 1000));

  async function sendCode(): Promise<boolean> {
    const { error: err } = await sendConfirmCode(email);
    if (err) {
      setError(authMessage(err));
      return false;
    }
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
    return true;
  }

  async function submit() {
    const e = {
      current: current ? undefined : 'Kata sandi saat ini wajib diisi',
      next: validateNewPassword(next) ?? (next === current ? 'Kata sandi baru harus berbeda dari yang lama' : undefined),
      confirm: confirm !== next ? 'Konfirmasi kata sandi tidak sama' : undefined,
    };
    setErrors(e);
    setError(undefined);
    if (e.current || e.next || e.confirm) return;
    setBusy(true);
    if (!(await checkPassword(email, current))) {
      setBusy(false);
      return setErrors({ current: 'Kata sandi salah' });
    }
    const sent = await sendCode();
    setBusy(false);
    if (sent) setStep('code');
  }

  async function verify(token: string) {
    if (busy || !isValidOtp(token)) return;
    setBusy(true);
    setError(undefined);
    const r = await changePasswordWithCode(email, token, next);
    setBusy(false);
    if (r === 'ok') {
      appAlert('Kata sandi diubah', 'Gunakan kata sandi baru saat masuk berikutnya.', [{ text: 'Selesai', onPress: () => router.back() }], { cancelable: false });
      return;
    }
    if (r === 'bad_code') {
      setError(authMessage({ code: 'invalid_otp' }));
      setShake((n) => n + 1);
    } else {
      setError(r === 'same' ? 'Kata sandi baru harus berbeda dari yang lama.' : r === 'weak' ? 'Kata sandi terlalu lemah. Gunakan kombinasi yang lebih kuat.' : 'Gagal mengubah kata sandi. Periksa koneksi lalu coba lagi.');
    }
    setCode('');
  }

  async function resend() {
    setError(undefined);
    if (await sendCode()) setInfo('Kode baru telah dikirim.');
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {step === 'form' ? 'Ubah kata sandi' : 'Verifikasi'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {step === 'form' ? `Kami kirim kode ${OTP_LENGTH} digit ke emailmu sebelum kata sandi diganti.` : `Masukkan kode yang dikirim ke ${maskEmail(email)}.`}
        </ThemedText>
      </View>

      {error ? <Notice>{error}</Notice> : null}
      {info && !error ? <Notice tone="primary">{info}</Notice> : null}

      {step === 'form' ? (
        <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
          <TextField testID="change-password-current" label="Kata sandi saat ini" icon="lock-outline" password autoCapitalize="none" autoComplete="current-password" value={current} onChangeText={setCurrent} error={errors.current} />
          <TextField testID="change-password-new" label="Kata sandi baru" icon="lock-plus-outline" password autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" value={next} onChangeText={setNext} error={errors.next} />
          <PasswordStrength value={next} />
          <TextField testID="change-password-confirm" label="Ulangi kata sandi baru" icon="lock-check-outline" password autoCapitalize="none" autoComplete="new-password" value={confirm} onChangeText={setConfirm} onSubmitEditing={submit} error={errors.confirm} />
        </Card>
      ) : (
        <View style={{ gap: Spacing.three }}>
          <OtpInput
            testID="change-password-code"
            autoFocus
            value={code}
            error={!!error}
            shakeKey={shake}
            onChange={(v) => {
              setCode(v);
              setError(undefined);
              if (isValidOtp(v)) verify(v);
            }}
          />
          <ThemedText type="caption" themeColor="textSecondary">
            Tidak menerima email? Periksa folder spam.
          </ThemedText>
        </View>
      )}

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        {step === 'form' ? (
          <Button testID="change-password-send" label="Kirim kode" onPress={submit} loading={busy} />
        ) : (
          <>
            <Button testID="change-password-verify" label="Ubah kata sandi" onPress={() => verify(code)} loading={busy} disabled={!isValidOtp(code)} />
            <Button testID="change-password-resend" variant="secondary" label={left > 0 ? `Kirim ulang kode (${left} dtk)` : 'Kirim ulang kode'} onPress={resend} disabled={left > 0} />
          </>
        )}
      </View>
    </Screen>
  );
}
