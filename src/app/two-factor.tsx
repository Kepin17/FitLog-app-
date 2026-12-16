import { useCallback, useEffect, useState } from "react";
import { Share, View } from "react-native";
import { SvgXml } from "react-native-svg";

import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { Icon } from "@/components/icon";
import { Notice } from "@/components/notice";
import { OtpInput } from "@/components/otp-input";
import { Screen } from "@/components/screen";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { authMessage } from "@/lib/auth";
import { backupRemaining, generateBackupCodes } from "@/lib/mfa-backup";
import {
  disableTotp,
  enrollTotp,
  isTotpCode,
  TOTP_LENGTH,
  verifiedFactor,
  verifyTotp,
} from "@/lib/mfa";
import { showToast } from "@/lib/toast";

type Enroll = { id: string; secret: string; svg: string };

/** Profil → Verifikasi 2 langkah: aktifkan TOTP (QR + kode konfirmasi) atau matikan (wajib kode). */
export default function TwoFactor() {
  const theme = useTheme();
  const [factor, setFactor] = useState<string | null | undefined>(undefined); // undefined = memuat
  const [enroll, setEnroll] = useState<Enroll | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string>();
  const [shake, setShake] = useState(0);
  const [busy, setBusy] = useState(false);
  const [codes, setCodes] = useState<string[] | null>(null); // kode cadangan baru (sekali tampil)
  const [left, setLeft] = useState<number | null>(null);

  const load = useCallback(() => {
    verifiedFactor()
      .then((f) => setFactor(f?.id ?? null))
      .catch((e) => {
        setFactor(null);
        setError(authMessage(e));
      });
  }, []);
  useEffect(load, [load]);
  useEffect(() => {
    if (factor) backupRemaining().then(setLeft, () => setLeft(null));
  }, [factor]);

  async function newCodes() {
    setBusy(true);
    try {
      setCodes(await generateBackupCodes());
      setLeft(8);
    } catch {
      setError("Gagal membuat kode cadangan. Coba lagi.");
    }
    setBusy(false);
  }

  const fail = (e: unknown) => {
    setError(authMessage(e as { code?: string }));
    setShake((n) => n + 1);
    setCode("");
  };

  async function start() {
    setBusy(true);
    setError(undefined);
    try {
      setEnroll(await enrollTotp());
    } catch (e) {
      setError(authMessage(e as { code?: string }));
    }
    setBusy(false);
  }

  async function confirm(token: string) {
    if (busy || !enroll || !isTotpCode(token)) return;
    setBusy(true);
    setError(undefined);
    try {
      await verifyTotp(enroll.id, token);
      setFactor(enroll.id);
      setEnroll(null);
      setCode("");
      showToast(
        "shield-check",
        "Verifikasi 2 langkah aktif",
        "Mulai sekarang masuk meminta kode dari authenticator.",
      );
      await newCodes();
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  }

  async function turnOff(token: string) {
    if (busy || !factor || !isTotpCode(token)) return;
    setBusy(true);
    setError(undefined);
    try {
      await disableTotp(factor, token);
      setFactor(null);
      setCodes(null);
      setLeft(null);
      setCode("");
      showToast("shield-off-outline", "Verifikasi 2 langkah dimatikan");
    } catch (e) {
      fail(e);
    }
    setBusy(false);
  }

  const codeInput = (onDone: (v: string) => void) => (
    <OtpInput
      testID="twofactor-code"
      length={TOTP_LENGTH}
      value={code}
      error={!!error}
      shakeKey={shake}
      onChange={(v) => {
        setCode(v);
        setError(undefined);
        if (isTotpCode(v)) onDone(v);
      }}
    />
  );

  return (
    <Screen scroll>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" accessibilityRole="header">
          Verifikasi 2 langkah
        </ThemedText>
        <ThemedText type="body" themeColor="textSecondary">
          Tambahkan lapisan keamanan: selain sandi, masuk butuh kode 6 digit
          dari aplikasi authenticator.
        </ThemedText>
      </View>
      {error ? <Notice>{error}</Notice> : null}

      {factor === undefined ? (
        <ThemedText type="body" themeColor="textSecondary">
          Memuat
        </ThemedText>
      ) : enroll ? (
        <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
          <ThemedText type="heading">1. Pindai kode QR</ThemedText>
          <ThemedText type="caption" themeColor="textSecondary">
            Buka Google Authenticator, Authy, atau sejenisnya, lalu tambahkan
            akun dengan memindai kode ini.
          </ThemedText>
          <View
            testID="twofactor-qr"
            style={{
              alignSelf: "center",
              padding: Spacing.two,
              borderRadius: 16,
              backgroundColor: "#fff",
            }}
          >
            <SvgXml xml={enroll.svg} width={188} height={188} />
          </View>
          <ThemedText type="caption" themeColor="textSecondary">
            Tidak bisa memindai? Masukkan kunci ini secara manual:
          </ThemedText>
          <ThemedText
            testID="twofactor-secret"
            selectable
            style={{
              fontFamily: Font.bold,
              letterSpacing: 1.5,
              textAlign: "center",
            }}
          >
            {enroll.secret}
          </ThemedText>
          <Button
            testID="twofactor-share"
            variant="secondary"
            label="Bagikan kunci"
            onPress={() =>
              Share.share({ message: enroll.secret }).catch(() => {})
            }
          />
          <ThemedText type="heading">2. Masukkan kode</ThemedText>
          {codeInput(confirm)}
          <Button
            testID="twofactor-confirm"
            label="Aktifkan"
            onPress={() => confirm(code)}
            loading={busy}
            disabled={!isTotpCode(code)}
          />
          <Button
            testID="twofactor-cancel"
            variant="secondary"
            label="Batal"
            onPress={() => {
              setEnroll(null);
              setCode("");
              setError(undefined);
            }}
          />
        </Card>
      ) : factor ? (
        <>
          {codes ? (
            <Card
              testID="twofactor-codes"
              style={{
                gap: Spacing.three,
                padding: Spacing.four,
                borderColor: theme.warning,
              }}
            >
              <ThemedText type="heading">Simpan kode cadangan</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Kalau ponselmu hilang, satu kode ini bisa mematikan verifikasi 2
                langkah supaya kamu bisa masuk lagi. Tiap kode sekali pakai dan
                hanya tampil sekali ini. Simpan di tempat aman.
              </ThemedText>
              <View
                style={{
                  flexDirection: "row",
                  flexWrap: "wrap",
                  gap: Spacing.two,
                }}
              >
                {codes.map((c) => (
                  <ThemedText
                    key={c}
                    selectable
                    style={{
                      width: "47%",
                      fontFamily: Font.bold,
                      letterSpacing: 1.2,
                    }}
                  >
                    {c}
                  </ThemedText>
                ))}
              </View>
              <Button
                testID="twofactor-codes-share"
                variant="secondary"
                label="Bagikan / salin kode"
                onPress={() =>
                  Share.share({ message: codes.join("\n") }).catch(() => {})
                }
              />
              <Button
                testID="twofactor-codes-done"
                label="Sudah saya simpan"
                onPress={() => setCodes(null)}
              />
            </Card>
          ) : null}
          <Card
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.three,
              padding: Spacing.four,
            }}
            testID="twofactor-status"
          >
            <Icon name="shield-check" size={28} color={theme.primary} />
            <View style={{ flex: 1 }}>
              <ThemedText type="heading">Aktif</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Akunmu meminta kode authenticator setiap kali masuk.
              </ThemedText>
            </View>
          </Card>
          {!codes ? (
            <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
              <ThemedText type="heading">Kode cadangan</ThemedText>
              <ThemedText
                testID="twofactor-codes-left"
                type="caption"
                themeColor="textSecondary"
              >
                {left === null
                  ? "Memuat"
                  : left > 0
                    ? `${left} kode tersisa. Membuat kode baru menghanguskan yang lama.`
                    : "Belum ada kode cadangan. Buat sekarang agar tidak terkunci bila ponselmu hilang."}
              </ThemedText>
              <Button
                testID="twofactor-codes-new"
                variant="secondary"
                label={left ? "Buat kode baru" : "Buat kode cadangan"}
                onPress={newCodes}
                loading={busy}
              />
            </Card>
          ) : null}
          <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
            <ThemedText type="heading">Matikan</ThemedText>
            <ThemedText type="caption" themeColor="textSecondary">
              Masukkan kode saat ini untuk mematikan verifikasi 2 langkah.
            </ThemedText>
            {codeInput(turnOff)}
            <Button
              testID="twofactor-disable"
              variant="danger"
              label="Matikan verifikasi 2 langkah"
              onPress={() => turnOff(code)}
              loading={busy}
              disabled={!isTotpCode(code)}
            />
          </Card>
        </>
      ) : (
        <Card style={{ gap: Spacing.three, padding: Spacing.four }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: Spacing.three,
            }}
          >
            <Icon
              name="shield-lock-outline"
              size={28}
              color={theme.textSecondary}
            />
            <View style={{ flex: 1 }}>
              <ThemedText type="heading">Belum aktif</ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Sandi dicuri tidak cukup untuk membuka akunmu bila ini aktif.
              </ThemedText>
            </View>
          </View>
          <Button
            testID="twofactor-start"
            label="Aktifkan"
            onPress={start}
            loading={busy}
          />
        </Card>
      )}
    </Screen>
  );
}
