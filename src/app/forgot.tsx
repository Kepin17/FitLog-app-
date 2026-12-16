import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth-header';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Notice } from '@/components/notice';
import { OtpInput } from '@/components/otp-input';
import { PasswordStrength } from '@/components/password-strength';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { setAuthState } from '@/lib/auth-mood';
import { authMessage } from '@/lib/auth';
import { nowMs } from '@/lib/date';
import { setRecovering } from '@/lib/recovery';
import { supabase } from '@/lib/supabase';
import { isValidOtp, maskEmail, validateEmail, validateNewPassword, OTP_LENGTH } from '@/lib/validate';

const COOLDOWN = 60;
type Step = 'email' | 'code' | 'password';

/** Lupa kata sandi: email → kode OTP 6 digit → kata sandi baru. Sesi dari OTP baru dianggap "masuk" setelah sandi tersimpan. */
export default function Forgot() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ email?: string; pw?: string; confirm?: string }>({});
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(nowMs);
  const [until, setUntil] = useState(0);
  const finished = useRef(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Keluar di tengah alur (setelah OTP terverifikasi) → batalkan sesi sementara.
  useEffect(
    () => () => {
      if (!finished.current) {
        setRecovering(false);
        supabase.auth.signOut({ scope: 'local' }).catch(() => {});
      }
    },
    [],
  );

  const addr = email.trim().toLowerCase();
  const left = Math.max(0, Math.ceil((until - now) / 1000));

  async function sendCode() {
    const e = validateEmail(email);
    setErrors({ email: e });
    setError(undefined);
    if (e) return;
    setBusy(true);
    const { error: err } = await supabase.auth.resetPasswordForEmail(addr);
    setBusy(false);
    if (err) return setError(authMessage(err));
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
    setInfo(`Jika email terdaftar, kode ${OTP_LENGTH} digit sudah dikirim.`);
    setStep('code');
  }

  async function verify(token: string) {
    if (busy || !isValidOtp(token)) return;
    setBusy(true);
    setError(undefined);
    setRecovering(true); // cegah router menganggap sesi OTP sebagai "sudah masuk"
    const { error: err } = await supabase.auth.verifyOtp({ email: addr, token, type: 'recovery' });
    setBusy(false);
    if (err) {
      setRecovering(false);
      setError(authMessage(err));
      setShake((n) => n + 1);
      setCode('');
      return;
    }
    setInfo(undefined);
    setStep('password');
  }

  async function resend() {
    setError(undefined);
    const { error: err } = await supabase.auth.resetPasswordForEmail(addr);
    if (err) return setError(authMessage(err));
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
    setInfo('Kode baru telah dikirim.');
  }

  async function savePassword() {
    const p = validateNewPassword(pw);
    const c = confirm !== pw ? 'Konfirmasi kata sandi tidak sama' : undefined;
    setErrors({ pw: p, confirm: c });
    if (p || c) return;
    setBusy(true);
    setError(undefined);
    const { error: err } = await supabase.auth.updateUser({ password: pw });
    setBusy(false);
    if (err) return setError(authMessage(err));
    finished.current = true;
    setRecovering(false); // sesi sah → router masuk ke aplikasi
  }

  useEffect(() => setAuthState({ busy, error: !!error && !busy, otpLen: OTP_LENGTH }), [busy, error]);

  const subtitle = { email: `Masukkan email akunmu. Kami kirim kode verifikasi ${OTP_LENGTH} digit.`, code: `Masukkan kode yang dikirim ke ${maskEmail(addr)}.`, password: 'Kode benar. Buat kata sandi baru untuk akunmu.' }[step];

  return (
    <Screen scroll>
      <AuthHeader mascot title={step === 'password' ? 'Kata sandi baru' : 'Lupa kata sandi'} subtitle={subtitle} />
      <View style={{ gap: Spacing.three }}>
        {error ? <Notice>{error}</Notice> : null}
        {info && !error ? <Notice tone="primary">{info}</Notice> : null}

        {step === 'email' ? (
          <Card style={{ padding: Spacing.four }}>
            <TextField testID="forgot-email" label="Email" icon="email-outline" keyboardType="email-address" autoCapitalize="none" autoComplete="email" textContentType="emailAddress" autoCorrect={false} value={email} onChangeText={setEmail} onSubmitEditing={sendCode} error={errors.email} />
          </Card>
        ) : null}

        {step === 'code' ? (
          <>
            <OtpInput
              testID="forgot-code"
              autoFocus
              value={code}
              error={!!error}
              shakeKey={shake}
              onChange={(v) => {
                setCode(v);
                setError(undefined);
                setAuthState({ otpFilled: v.length });
                if (isValidOtp(v)) verify(v);
              }}
            />
            <ThemedText type="caption" themeColor="textSecondary">
              Tidak menerima email? Periksa folder spam. Kode berlaku beberapa menit.
            </ThemedText>
          </>
        ) : null}

        {step === 'password' ? (
          <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
            <TextField testID="forgot-password" label="Kata sandi baru" icon="lock-outline" password autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" value={pw} onChangeText={setPw} error={errors.pw} />
            <PasswordStrength value={pw} />
            <TextField testID="forgot-confirm" label="Ulangi kata sandi" icon="lock-check-outline" password autoCapitalize="none" autoComplete="new-password" textContentType="newPassword" value={confirm} onChangeText={setConfirm} onSubmitEditing={savePassword} error={errors.confirm} />
          </Card>
        ) : null}
      </View>

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        {step === 'email' ? <Button testID="forgot-send" label="Kirim kode" onPress={sendCode} loading={busy} /> : null}
        {step === 'code' ? (
          <>
            <Button testID="forgot-verify" label="Verifikasi" onPress={() => verify(code)} loading={busy} disabled={!isValidOtp(code)} />
            <Button testID="forgot-resend" variant="secondary" label={left > 0 ? `Kirim ulang kode (${left} dtk)` : 'Kirim ulang kode'} onPress={resend} disabled={left > 0} />
          </>
        ) : null}
        {step === 'password' ? <Button testID="forgot-save" label="Simpan kata sandi" onPress={savePassword} loading={busy} /> : null}
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold, textAlign: 'center', paddingVertical: Spacing.two }} onPress={() => router.back()} accessibilityRole="link">
          Kembali ke masuk
        </ThemedText>
      </View>
    </Screen>
  );
}
