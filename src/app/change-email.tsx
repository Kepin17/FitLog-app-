import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Notice } from '@/components/notice';
import { OtpInput } from '@/components/otp-input';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { authMessage, useAuth } from '@/lib/auth';
import { nowMs } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { supabase } from '@/lib/supabase';
import { isValidOtp, maskEmail, validateEmail, OTP_LENGTH } from '@/lib/validate';

const COOLDOWN = 60;

/**
 * Ubah email dengan verifikasi OTP wajib. Alur: sandi saat ini + email baru → kode OTP.
 * Bila Supabase mengaktifkan "Secure email change", ada dua kode (email baru dan email lama): kode kedua diminta otomatis.
 */
export default function ChangeEmail() {
  const { session } = useAuth();
  const current = session?.user.email ?? '';
  const [step, setStep] = useState<'form' | 'code'>('form');
  const [next, setNext] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [target, setTarget] = useState(''); // alamat yang kodenya sedang diminta
  const [now, setNow] = useState(nowMs);
  const [until, setUntil] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const addr = next.trim().toLowerCase();

  async function submit() {
    const e: typeof errors = { email: validateEmail(next), password: password ? undefined : 'Kata sandi wajib diisi' };
    if (!e.email && addr === current.toLowerCase()) e.email = 'Email baru sama dengan email saat ini';
    setErrors(e);
    setError(undefined);
    if (e.email || e.password) return;
    setBusy(true);
    // Konfirmasi identitas: sandi saat ini harus benar sebelum email boleh diganti.
    const check = await supabase.auth.signInWithPassword({ email: current, password });
    if (check.error) {
      setBusy(false);
      return setErrors({ password: 'Kata sandi salah' });
    }
    const { error: err } = await supabase.auth.updateUser({ email: addr });
    setBusy(false);
    if (err) return setError(err.code === 'email_exists' ? 'Email ini sudah dipakai akun lain.' : authMessage(err));
    setTarget(addr);
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
    setStep('code');
  }

  async function verify(token: string) {
    if (busy || !isValidOtp(token)) return;
    setBusy(true);
    setError(undefined);
    // Kode untuk email baru; bila ditolak, coba sebagai kode email lama (mode "secure email change").
    const tries = target === addr ? [addr, current] : [current, addr];
    let ok: string | null = null;
    for (const email of tries) {
      const { error: err } = await supabase.auth.verifyOtp({ email, token, type: 'email_change' });
      if (!err) {
        ok = email;
        break;
      }
    }
    if (!ok) {
      setBusy(false);
      setError(authMessage({ code: 'invalid_otp' }));
      setShake((n) => n + 1);
      setCode('');
      return;
    }
    const { data } = await supabase.auth.getUser();
    setBusy(false);
    if (data.user?.email?.toLowerCase() === addr) {
      appAlert('Email berhasil diubah', `Akunmu sekarang memakai ${addr}.`, [{ text: 'Selesai', onPress: () => router.back() }], { cancelable: false });
      return;
    }
    // Masih menunggu kode dari alamat lainnya.
    const other = ok.toLowerCase() === addr ? current : addr;
    setTarget(other);
    setCode('');
    setInfo(`Satu langkah lagi: masukkan kode yang dikirim ke ${maskEmail(other)}.`);
  }

  async function resend() {
    setError(undefined);
    const { error: err } = await supabase.auth.updateUser({ email: addr });
    if (err) return setError(authMessage(err));
    setUntil(nowMs() + COOLDOWN * 1000);
    setNow(nowMs());
    setInfo('Kode baru telah dikirim.');
  }

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          {step === 'form' ? 'Ubah email' : 'Verifikasi email'}
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          {step === 'form' ? `Email saat ini: ${current}. Kami kirim kode verifikasi ${OTP_LENGTH} digit sebelum email diganti.` : `Masukkan kode yang dikirim ke ${maskEmail(target)}.`}
        </ThemedText>
      </View>

      {error ? <Notice>{error}</Notice> : null}
      {info && !error ? <Notice tone="primary">{info}</Notice> : null}

      {step === 'form' ? (
        <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
          <TextField testID="change-email-new" label="Email baru" icon="email-outline" keyboardType="email-address" autoCapitalize="none" autoComplete="email" autoCorrect={false} value={next} onChangeText={setNext} error={errors.email} />
          <TextField testID="change-email-password" label="Kata sandi saat ini" icon="lock-outline" password autoCapitalize="none" autoComplete="current-password" value={password} onChangeText={setPassword} onSubmitEditing={submit} error={errors.password} />
        </Card>
      ) : (
        <View style={{ gap: Spacing.three }}>
          <OtpInput
            testID="change-email-code"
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
            Tidak menerima email? Periksa folder spam. Email baru tidak berlaku sebelum kode dimasukkan.
          </ThemedText>
        </View>
      )}

      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        {step === 'form' ? (
          <Button testID="change-email-send" label="Kirim kode" onPress={submit} loading={busy} />
        ) : (
          <>
            <Button testID="change-email-verify" label="Verifikasi" onPress={() => verify(code)} loading={busy} disabled={!isValidOtp(code)} />
            <Button testID="change-email-resend" variant="secondary" label={left > 0 ? `Kirim ulang kode (${left} dtk)` : 'Kirim ulang kode'} onPress={resend} disabled={left > 0} />
          </>
        )}
      </View>
    </Screen>
  );
}
