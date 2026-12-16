import { useEffect, useState } from "react";
import { View } from "react-native";

import { AuthHeader } from "@/components/auth-header";
import { Button } from "@/components/button";
import { Notice } from "@/components/notice";
import { OtpInput } from "@/components/otp-input";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { TextField } from "@/components/text-field";
import { authMessage } from "@/lib/auth";
import { backupError, redeemBackupCode } from "@/lib/mfa-backup";
import {
  isBackupCode,
  isTotpCode,
  TOTP_LENGTH,
  normalizeBackupCode,
  verifiedFactor,
  verifyTotp,
} from "@/lib/mfa";
import { supabase } from "@/lib/supabase";

/** Langkah 2FA saat masuk: kode 6 digit dari aplikasi authenticator. Berhasil → sesi naik ke AAL2 dan layout membuka aplikasi. */
export default function Mfa() {
  const [factor, setFactor] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [backup, setBackup] = useState(false);
  const [bcode, setBcode] = useState("");

  useEffect(() => {
    verifiedFactor()
      .then((f) => setFactor(f?.id ?? null))
      .catch((e) => setError(authMessage(e)));
  }, []);

  async function submit(token: string) {
    if (busy || !factor || !isTotpCode(token)) return;
    setBusy(true);
    setError(undefined);
    try {
      await verifyTotp(factor, token); // sukses: onAuthStateChange → gerbang 2FA terbuka
    } catch (e) {
      setError(authMessage(e as { code?: string }));
      setShake((n) => n + 1);
      setCode("");
    }
    setBusy(false);
  }

  async function submitBackup() {
    if (busy || !isBackupCode(bcode)) return;
    setBusy(true);
    setError(undefined);
    try {
      await redeemBackupCode(bcode); // sukses: 2FA dimatikan, sesi disegarkan → gerbang terbuka
    } catch (e) {
      setError(backupError(e));
    }
    setBusy(false);
  }

  if (backup)
    return (
      <Screen scroll>
        <AuthHeader
          title="Kode cadangan"
          subtitle="Masukkan salah satu kode cadangan yang kamu simpan saat mengaktifkan 2FA."
        />
        <View style={{ gap: Spacing.three }}>
          {error ? <Notice>{error}</Notice> : null}
          <TextField
            testID="mfa-backup-code"
            label="Kode cadangan"
            value={bcode}
            onChangeText={(v) => (
              setBcode(v.length > 10 ? normalizeBackupCode(v) : v),
              setError(undefined)
            )}
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={11}
            placeholder="XXXXX-XXXXX"
          />
          <ThemedText type="caption" themeColor="textSecondary">
            Memakai kode cadangan akan mematikan verifikasi 2 langkah. Aktifkan
            lagi di Profil setelah masuk.
          </ThemedText>
        </View>
        <View
          style={{
            gap: Spacing.two,
            marginTop: "auto",
            paddingTop: Spacing.three,
          }}
        >
          <Button
            testID="mfa-backup-submit"
            label="Pakai kode"
            onPress={submitBackup}
            loading={busy}
            disabled={!isBackupCode(bcode)}
          />
          <ThemedText
            testID="mfa-backup-back"
            type="label"
            themeColor="primary"
            style={{
              fontFamily: Font.bold,
              textAlign: "center",
              paddingVertical: Spacing.two,
            }}
            onPress={() => (setBackup(false), setError(undefined))}
            accessibilityRole="link"
          >
            Kembali ke kode authenticator
          </ThemedText>
        </View>
      </Screen>
    );

  return (
    <Screen scroll>
      <AuthHeader
        title="Verifikasi 2 langkah"
        subtitle="Masukkan kode 6 digit dari aplikasi authenticator-mu."
      />
      <View style={{ gap: Spacing.three }}>
        {error ? <Notice>{error}</Notice> : null}
        <OtpInput
          testID="mfa-code"
          length={TOTP_LENGTH}
          autoFocus
          value={code}
          error={!!error}
          shakeKey={shake}
          onChange={(v) => {
            setCode(v);
            setError(undefined);
            if (isTotpCode(v)) submit(v);
          }}
        />
        <ThemedText type="caption" themeColor="textSecondary">
          Buka Google Authenticator, Authy, atau sejenisnya, lalu pilih akun
          FitLog. Kode berganti tiap 30 detik.
        </ThemedText>
      </View>
      <View
        style={{
          gap: Spacing.two,
          marginTop: "auto",
          paddingTop: Spacing.three,
        }}
      >
        <Button
          testID="mfa-submit"
          label="Verifikasi"
          onPress={() => submit(code)}
          loading={busy}
          disabled={!isTotpCode(code) || !factor}
        />
        <ThemedText
          testID="mfa-use-backup"
          type="label"
          themeColor="primary"
          style={{
            fontFamily: Font.bold,
            textAlign: "center",
            paddingVertical: Spacing.two,
          }}
          onPress={() => (setBackup(true), setError(undefined))}
          accessibilityRole="link"
        >
          Pakai kode cadangan
        </ThemedText>
        <ThemedText
          testID="mfa-logout"
          type="label"
          themeColor="primary"
          style={{
            fontFamily: Font.bold,
            textAlign: "center",
            paddingVertical: Spacing.two,
          }}
          onPress={() => supabase.auth.signOut()}
          accessibilityRole="link"
        >
          Keluar
        </ThemedText>
      </View>
    </Screen>
  );
}
