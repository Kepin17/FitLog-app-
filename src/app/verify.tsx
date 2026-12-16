import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';

import { AuthHeader } from '@/components/auth-header';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { OtpInput } from '@/components/otp-input';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { authMessage } from '@/lib/auth';
import { celebrate, setAuthState } from '@/lib/auth-mood';
import { setRecovering } from '@/lib/recovery';
import { supabase } from '@/lib/supabase';
import { isValidOtp, maskEmail, OTP_LENGTH } from '@/lib/validate';

const COOLDOWN = 60; // detik antar pengiriman ulang

/** Verifikasi email dengan kode OTP 6 digit. Berhasil → sesi terbentuk dan layout otomatis masuk ke aplikasi. */
export default function Verify() {
  const { email = '', resend, mode } = useLocalSearchParams<{ email?: string; resend?: string; mode?: string }>();
  const login = mode === 'login'; // OTP langkah kedua saat masuk (bukan verifikasi pendaftaran)
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [info, setInfo] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [until, setUntil] = useState(() => Date.now() + COOLDOWN * 1000);
  const didResend = useRef(false);

  // Detak tiap detik untuk hitung mundur kirim ulang.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  // Datang dari login dengan email belum terverifikasi: kirim kode baru sekali.
  useEffect(() => {
    if (resend !== '1' || didResend.current || !email) return;
    didResend.current = true;
    supabase.auth.resend({ type: 'signup', email }).then(({ error: e }) => (e ? setError(authMessage(e)) : setInfo('Kode baru telah dikirim.')));
  }, [resend, email]);

  // Meninggalkan layar tanpa selesai: lepas tahanan agar login berikutnya normal.
  useEffect(
    () => () => {
      if (login) setRecovering(false);
    },
    [login],
  );

  useEffect(() => setAuthState({ busy, error: !!error && !busy, otpLen: OTP_LENGTH }), [busy, error]);

  const left = Math.max(0, Math.ceil((until - now) / 1000));

  async function verify(token: string) {
    if (busy || !isValidOtp(token)) return;
    setBusy(true);
    setError(undefined);
    const { error: e } = await supabase.auth.verifyOtp({ email, token, type: login ? 'email' : 'signup' });
    setBusy(false);
    if (!e) {
      celebrate();
      setRecovering(false); // sesi terbentuk → layout masuk ke aplikasi
    }
    if (e) {
      setError(authMessage(e));
      setShake((n) => n + 1);
      setCode('');
    }
    // sukses: onAuthStateChange mengarahkan ke aplikasi
  }

  async function sendAgain() {
    setError(undefined);
    setInfo(undefined);
    const { error: e } = login ? await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } }) : await supabase.auth.resend({ type: 'signup', email });
    if (e) return setError(authMessage(e));
    setUntil(Date.now() + COOLDOWN * 1000);
    setNow(Date.now());
    setInfo('Kode baru telah dikirim.');
  }

  return (
    <Screen scroll>
      <AuthHeader mascot title={login ? 'Verifikasi masuk' : 'Verifikasi email'} subtitle={`Masukkan kode ${OTP_LENGTH} digit yang kami kirim ke ${maskEmail(email)}.`} />
      <View style={{ gap: Spacing.three }}>
        {error ? <Notice>{error}</Notice> : null}
        {info && !error ? <Notice tone="primary">{info}</Notice> : null}
        <OtpInput
          testID="verify-code"
          focusDelay={450}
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
      </View>
      <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
        <Button testID="verify-submit" label="Verifikasi" onPress={() => verify(code)} loading={busy} disabled={!isValidOtp(code)} />
        <Button testID="verify-resend" variant="secondary" label={left > 0 ? `Kirim ulang kode (${left} dtk)` : 'Kirim ulang kode'} onPress={sendAgain} disabled={left > 0} />
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold, textAlign: 'center', paddingVertical: Spacing.two }} onPress={() => router.back()} accessibilityRole="link">
          {login ? 'Kembali ke masuk' : 'Ganti email'}
        </ThemedText>
      </View>
    </Screen>
  );
}
