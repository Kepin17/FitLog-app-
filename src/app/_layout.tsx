import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, useFonts } from '@expo-google-fonts/dm-sans';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import * as SplashScreen from 'expo-splash-screen';

import { DialogHost } from '@/components/dialog-host';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ToastHost } from '@/components/toast-host';
import { ThemeFadeHost } from '@/components/theme-fade-host';
import { initNotifications } from '@/lib/notify';
import { registerCapture } from '@/lib/theme-fade';
import { captureRef } from 'react-native-view-shot';
import { View } from 'react-native';
import { useEffect, useRef, type ComponentRef } from 'react';
import { Aurora } from '@/components/aurora';
import { SplashOverlay } from '@/components/splash-overlay';
import { Colors } from '@/constants/theme';
import { useScheme } from '@/hooks/use-theme';
import { useRecovering } from '@/lib/recovery';
import '@/lib/theme-pref';
import { tr, useLang } from '@/lib/i18n';
import { AuthProvider, useAuth } from '@/lib/auth';

const navTheme = (scheme: 'light' | 'dark') => {
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  return { ...base, colors: { ...base.colors, background: 'transparent', card: Colors[scheme].background, primary: Colors[scheme].primary } };
};

SplashScreen.preventAutoHideAsync();

const screenOptions = {
  headerShown: false,
  animation: 'slide_from_right',
  animationDuration: 320,
  fullScreenGestureEnabled: true,
  contentStyle: { backgroundColor: 'transparent' },
} as const;

/** Belum masuk → login/daftar/verifikasi. Sudah masuk → aplikasi (belum ada daily_target → dashboard mengarahkan ke /welcome). */
function Routes() {
  const lang = useLang();
  const c = Colors[useScheme()];
  const { session, loading } = useAuth();
  const recovering = useRecovering();
  if (loading) return null; // splash tetap tampil
  const signedIn = !!session && !recovering; // reset sandi: sesi OTP belum dianggap masuk
  return (
    <Stack screenOptions={screenOptions}>
      <Stack.Protected guard={!signedIn}>
        <Stack.Screen name="login" options={{ animation: 'fade' }} />
        <Stack.Screen name="verify" />
        <Stack.Screen name="forgot" />
      </Stack.Protected>
      <Stack.Protected guard={signedIn}>
        <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
        <Stack.Screen name="food/form" options={{ presentation: 'transparentModal', animation: 'fade', animationDuration: 300, contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="gift" options={{ presentation: 'transparentModal', animation: 'fade', animationDuration: 260, contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="food/library" options={{ headerShown: true, title: tr('Catat ulang', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen name="food/library-form" options={{ headerShown: true, title: tr('Pustaka makanan', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen name="food/quick" options={{ headerShown: true, title: tr('Catat dengan teks', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen name="food/scan" options={{ animation: 'fade', animationDuration: 240 }} />
        <Stack.Screen name="workout/form" options={{ presentation: 'transparentModal', animation: 'fade', animationDuration: 300, contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="weight/form" options={{ presentation: 'transparentModal', animation: 'fade', animationDuration: 300, contentStyle: { backgroundColor: 'transparent' } }} />
        <Stack.Screen name="workout/stopwatch" options={{ animation: 'fade', animationDuration: 260 }} />
        <Stack.Screen name="welcome" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen
          name="profile"
          options={{
            headerShown: true,
            title: tr('Profil', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
        <Stack.Screen
          name="settings"
          options={{
            headerShown: true,
            title: tr('Pengaturan', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
        <Stack.Screen name="plans" options={{ headerShown: true, title: tr('Paket', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen name="export" options={{ headerShown: true, title: tr('Ekspor data', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen name="reminders" options={{ headerShown: true, title: tr('Pengingat', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }} />
        <Stack.Screen
          name="change-password"
          options={{
            headerShown: true,
            title: tr('Ubah kata sandi', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
        <Stack.Screen
          name="change-email"
          options={{
            headerShown: true,
            title: tr('Ubah email', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
        <Stack.Screen
          name="devices"
          options={{
            headerShown: true,
            title: tr('Perangkat', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
        <Stack.Screen
          name="delete-account"
          options={{
            headerShown: true,
            title: tr('Hapus akun', lang),
            headerTintColor: c.primary,
            headerStyle: { backgroundColor: c.background },
            headerTitleStyle: { color: c.text },
          }}
        />
      </Stack.Protected>
    <Stack.Screen
        name="privacy"
        options={{
          headerShown: true,
          title: tr('Kebijakan privasi', lang),
          headerTintColor: c.primary,
          headerStyle: { backgroundColor: c.background },
          headerTitleStyle: { color: c.text },
        }}
      />
    <Stack.Screen
        name="terms"
        options={{
          headerShown: true,
          title: tr('Syarat & ketentuan', lang),
          headerTintColor: c.primary,
          headerStyle: { backgroundColor: c.background },
          headerTitleStyle: { color: c.text },
        }}
      />
      <Stack.Screen
        name="report"
        options={{ headerShown: true, title: tr('Laporan mingguan', lang), headerTintColor: c.primary, headerStyle: { backgroundColor: c.background }, headerTitleStyle: { color: c.text } }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  const scheme = useScheme();
  const [fontsLoaded] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold });
  useEffect(() => initNotifications(), []);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  useEffect(() => {
    registerCapture(async () => (rootRef.current ? captureRef(rootRef, { format: 'jpg', quality: 0.85, result: 'tmpfile' }) : null));
    return () => registerCapture(null);
  }, []);
  if (!fontsLoaded) return null; // splash tetap tampil

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: Colors[scheme].background }}>
      <View ref={rootRef} collapsable={false} style={{ flex: 1 }}>
      <Aurora />
      <ThemeProvider value={navTheme(scheme)}>
        <AuthProvider>
          <Routes />
          <DialogHost />
          <ToastHost />
          <SplashOverlay />
          <ThemeFadeHost />
        </AuthProvider>
      </ThemeProvider>
      </View>
    </GestureHandlerRootView>
  );
}
