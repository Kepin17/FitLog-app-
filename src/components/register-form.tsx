import { leaveAuth } from "@/lib/auth-motion";
import { pushOnce } from "@/lib/nav-guard";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { AuthHeader } from "@/components/auth-header";
import { Button } from "@/components/button";
import { GoogleButton } from "@/components/google-button";
import { Notice } from "@/components/notice";
import { OrDivider } from "@/components/or-divider";
import { PasswordStrength } from "@/components/password-strength";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { Icon } from "@/components/icon";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { authMessage } from "@/lib/auth";
import { setMfaOffer } from "@/lib/mfa-offer";
import { REQUIRE_OTP, supabase } from "@/lib/supabase";
import { authField, setAuthState } from "@/lib/auth-mood";
import {
  hasErrors,
  passwordStrength,
  validateRegister,
  type AuthErrors,
  OTP_LENGTH,
} from "@/lib/validate";

export function RegisterForm({
  onSwitch,
  still,
}: {
  onSwitch: () => void;
  still?: boolean;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [agree, setAgree] = useState(false);
  const theme = useTheme();
  const bad = !!formError || hasErrors(errors);
  useEffect(() => setAuthState({ busy, error: bad && !busy }), [busy, bad]);
  useEffect(
    () => setAuthState({ strength: passwordStrength(password) }),
    [password],
  );

  async function submit() {
    const e = validateRegister(email, password, confirm);
    setErrors(e);
    setFormError(undefined);
    if (hasErrors(e)) return;
    if (!agree)
      return setFormError(
        "Setujui Syarat & Ketentuan dan Kebijakan Privasi untuk mendaftar.",
      );
    setBusy(true);
    const addr = email.trim().toLowerCase();
    const { data, error } = await supabase.auth.signUp({
      email: addr,
      password,
      options: { data: { terms_accepted_at: new Date().toISOString() } },
    });
    setBusy(false);
    if (error) return setFormError(authMessage(error));
    setMfaOffer(true); // tawarkan 2FA sekali setelah akun jadi (setelah verifikasi email bila perlu)
    // Email yang sudah terdaftar tidak mengembalikan error (anti-enumerasi), tetapi identities kosong.
    if (data.user && data.user.identities?.length === 0)
      return setFormError(authMessage({ code: "user_already_exists" }));
    if (data.session) return; // masuk langsung
    if (REQUIRE_OTP)
      leaveAuth(
        () => pushOnce({ pathname: "/verify", params: { email: addr } }),
        { celebrate: true },
      ); // kode OTP dikirim ke email
    else
      setFormError(
        'Pendaftaran butuh konfirmasi email. Matikan "Confirm email" di Supabase (Authentication → Sign In / Providers → Email) atau set EXPO_PUBLIC_REQUIRE_OTP=true.',
      );
  }

  return (
    <Screen scroll still={still}>
      <AuthHeader
        mascot
        title="Buat akun"
        subtitle="Data kebugaranmu tersimpan aman dan bisa diakses kapan saja."
      />
      <View style={{ gap: Spacing.three }}>
        {formError ? <Notice>{formError}</Notice> : null}
        <TextField
          testID="register-email"
          label="Email"
          icon="email-outline"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          autoCorrect={false}
          value={email}
          onChangeText={(v) => {
            setEmail(v);
            setAuthState({ textLen: v.length });
          }}
          {...authField("text")}
          error={errors.email}
        />
        <TextField
          testID="register-password"
          label="Kata sandi"
          icon="lock-outline"
          password
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          value={password}
          onChangeText={setPassword}
          {...authField("password")}
          onReveal={(v) => setAuthState({ reveal: v })}
          error={errors.password}
        />
        <PasswordStrength value={password} />
        <TextField
          testID="register-confirm"
          label="Ulangi kata sandi"
          icon="lock-check-outline"
          password
          autoCapitalize="none"
          autoComplete="new-password"
          value={confirm}
          onChangeText={setConfirm}
          onSubmitEditing={submit}
          {...authField("password")}
          onReveal={(v) => setAuthState({ reveal: v })}
          error={
            errors.confirm ??
            (confirm && !password.startsWith(confirm)
              ? "Konfirmasi kata sandi tidak sama"
              : undefined)
          }
          hint={
            confirm && confirm === password ? "✓ Kata sandi cocok" : undefined
          }
        />
        {REQUIRE_OTP ? (
          <ThemedText type="caption" themeColor="textSecondary">
            Kami akan mengirim kode verifikasi {OTP_LENGTH} digit ke emailmu.
          </ThemedText>
        ) : null}
      </View>
      <View
        style={{
          gap: Spacing.three,
          marginTop: "auto",
          paddingTop: Spacing.three,
        }}
      >
        <Pressable
          testID="register-agree"
          accessibilityRole="checkbox"
          accessibilityState={{ checked: agree }}
          onPress={() => setAgree((v) => !v)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.three,
            paddingVertical: Spacing.one,
          }}
        >
          <View
            style={{
              width: 26,
              height: 26,
              borderRadius: 8,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 2,
              borderColor: agree ? theme.primary : theme.border,
              backgroundColor: agree ? theme.primary : "transparent",
            }}
          >
            {agree ? (
              <Icon name="check" size={18} color={theme.onPrimary} />
            ) : null}
          </View>
          <ThemedText
            type="label"
            themeColor="textSecondary"
            style={{ flex: 1 }}
          >
            Saya menyetujui Syarat & Ketentuan dan Kebijakan Privasi
          </ThemedText>
        </Pressable>
        <View style={{ flexDirection: "row", gap: Spacing.two }}>
          {[
            {
              id: "terms",
              href: "/terms",
              label: "Syarat & Ketentuan",
              icon: "file-document-outline",
            },
            {
              id: "privacy",
              href: "/privacy",
              label: "Kebijakan Privasi",
              icon: "shield-lock-outline",
            },
          ].map((l) => (
            <Pressable
              key={l.id}
              testID={`register-${l.id}`}
              accessibilityRole="link"
              onPress={() => pushOnce(l.href as "/terms")}
              style={{
                flex: 1,
                minHeight: 44,
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                paddingHorizontal: Spacing.two,
                borderRadius: 14,
                borderWidth: 1,
                borderColor: theme.border,
                backgroundColor: theme.backgroundElement,
              }}
            >
              <Icon
                name={l.icon as "file-document-outline"}
                size={16}
                color={theme.primary}
              />
              <ThemedText
                type="caption"
                numberOfLines={1}
                style={{ fontFamily: Font.bold, color: theme.primary }}
              >
                {l.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
        <Button
          testID="register-submit"
          label="Daftar"
          onPress={submit}
          loading={busy}
        />
        <OrDivider />
        <GoogleButton
          testID="register-google"
          onError={(m) => setFormError(m || undefined)}
        />
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: Spacing.two,
          }}
        >
          <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
          <ThemedText type="caption" themeColor="textSecondary">
            Sudah punya akun?
          </ThemedText>
          <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
        </View>
        <Button
          testID="register-to-login"
          variant="secondary"
          label="Masuk"
          onPress={onSwitch}
        />
      </View>
    </Screen>
  );
}
