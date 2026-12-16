import { leaveAuth } from "@/lib/auth-motion";
import { pushOnce } from "@/lib/nav-guard";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";

import { AuthHeader } from "@/components/auth-header";
import { Button } from "@/components/button";
import { GoogleButton } from "@/components/google-button";
import { Icon } from "@/components/icon";
import { Notice } from "@/components/notice";
import { OrDivider } from "@/components/or-divider";
import { Screen } from "@/components/screen";
import { TextField } from "@/components/text-field";
import { ThemedText } from "@/components/themed-text";
import { Font, Spacing } from "@/constants/theme";
import { useTheme } from "@/hooks/use-theme";
import { authMessage } from "@/lib/auth";
import { authField, setAuthState } from "@/lib/auth-mood";
import { setRecovering } from "@/lib/recovery";
import { REQUIRE_OTP, supabase } from "@/lib/supabase";
import { hasErrors, validateLogin, type AuthErrors } from "@/lib/validate";

export function LoginForm({
  onSwitch,
  still,
}: {
  onSwitch: () => void;
  still?: boolean;
}) {
  const theme = useTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [formError, setFormError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const bad = !!formError || hasErrors(errors);
  useEffect(() => setAuthState({ busy, error: bad && !busy }), [busy, bad]);

  async function submit() {
    const e = validateLogin(email, password);
    setErrors(e);
    setFormError(undefined);
    if (hasErrors(e)) return;
    setBusy(true);
    const addr = email.trim().toLowerCase();
    if (REQUIRE_OTP) setRecovering(true); // tahan: sandi benar belum berarti masuk, tunggu OTP
    const { error } = await supabase.auth.signInWithPassword({
      email: addr,
      password,
    });
    if (!error && REQUIRE_OTP) {
      // Langkah 2: sandi benar → buang sesi sementara, kirim kode OTP; sesi sungguhan baru terbentuk setelah kode benar.
      await supabase.auth.signOut({ scope: "local" });
      const { error: otpErr } = await supabase.auth.signInWithOtp({
        email: addr,
        options: { shouldCreateUser: false },
      });
      setBusy(false);
      if (otpErr) {
        setRecovering(false);
        return setFormError(authMessage(otpErr));
      }
      return leaveAuth(
        () =>
          pushOnce({
            pathname: "/verify",
            params: { email: addr, mode: "login" },
          }),
        { celebrate: true },
      );
    }
    setBusy(false);
    if (!error) return; // sesi masuk → layout mengarahkan ke aplikasi
    setRecovering(false);
    if (REQUIRE_OTP && error.code === "email_not_confirmed")
      return leaveAuth(() =>
        pushOnce({ pathname: "/verify", params: { email: addr, resend: "1" } }),
      );
    setFormError(authMessage(error));
  }

  return (
    <Screen scroll still={still}>
      <AuthHeader
        mascot
        title="Selamat datang kembali"
        subtitle="Masuk untuk melanjutkan pencatatan kebugaranmu."
      />
      <View style={{ gap: Spacing.three }}>
        {formError ? <Notice>{formError}</Notice> : null}
        <TextField
          testID="login-email"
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
          testID="login-password"
          label="Kata sandi"
          icon="lock-outline"
          password
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
          {...authField("password")}
          onReveal={(v) => setAuthState({ reveal: v })}
          error={errors.password}
        />
        <Pressable
          testID="login-forgot"
          accessibilityRole="link"
          hitSlop={8}
          onPress={() => leaveAuth(() => pushOnce("/forgot"))}
          style={{
            alignSelf: "flex-end",
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            minHeight: 36,
          }}
        >
          <Icon name="lock-question" size={18} color={theme.primary} />
          <ThemedText
            type="label"
            themeColor="primary"
            style={{ fontFamily: Font.bold }}
          >
            Lupa kata sandi?
          </ThemedText>
        </Pressable>
      </View>
      <View
        style={{
          gap: Spacing.three,
          marginTop: "auto",
          paddingTop: Spacing.three,
        }}
      >
        <Button
          testID="login-submit"
          label="Masuk"
          onPress={submit}
          loading={busy}
        />
        <OrDivider />
        <GoogleButton
          testID="login-google"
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
            Belum punya akun?
          </ThemedText>
          <View style={{ flex: 1, height: 1, backgroundColor: theme.border }} />
        </View>
        <Button
          testID="login-to-register"
          variant="secondary"
          label="Daftar"
          onPress={onSwitch}
        />
      </View>
    </Screen>
  );
}
