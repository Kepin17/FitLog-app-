import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, useFonts } from '@expo-google-fonts/dm-sans';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';

const NavTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: Colors.dark.background, card: Colors.dark.background, primary: Colors.dark.primary } };

SplashScreen.preventAutoHideAsync();

// TODO (Anggota 1): redirect ke /onboarding bila daily_target kosong, setelah db/target.ts ada.
export default function RootLayout() {
  const [fontsLoaded] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold });
  if (!fontsLoaded) return null; // splash tetap tampil

  return (
    <ThemeProvider value={NavTheme}>
      <AnimatedSplashOverlay />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        {/* Form tambah/edit dibuka sebagai modal; daftarkan di sini saat file route-nya ada. */}
      </Stack>
    </ThemeProvider>
  );
}
