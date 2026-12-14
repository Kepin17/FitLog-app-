import { DMSans_400Regular, DMSans_500Medium, DMSans_700Bold, useFonts } from '@expo-google-fonts/dm-sans';
import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { SQLiteProvider } from 'expo-sqlite';
import { Suspense } from 'react';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { Colors } from '@/constants/theme';
import { DB_NAME, migrate } from '@/db/client';

const NavTheme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: Colors.dark.background, card: Colors.dark.background, primary: Colors.dark.primary } };

SplashScreen.preventAutoHideAsync();

// Belum ada daily_target → dashboard mengarahkan ke /welcome (lihat (tabs)/index.tsx).
export default function RootLayout() {
  const [fontsLoaded] = useFonts({ DMSans_400Regular, DMSans_500Medium, DMSans_700Bold });
  if (!fontsLoaded) return null; // splash tetap tampil

  return (
    <ThemeProvider value={NavTheme}>
      <AnimatedSplashOverlay />
      <Suspense fallback={null}>
        <SQLiteProvider databaseName={DB_NAME} onInit={migrate} useSuspense>
          <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right', animationDuration: 280, contentStyle: { backgroundColor: Colors.dark.background } }}>
            <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
            <Stack.Screen name="food/form" options={{ animation: 'slide_from_bottom' }} />
            <Stack.Screen name="welcome" options={{ gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen
              name="settings"
              options={{
                headerShown: true,
                title: 'Target Harian',
                headerTintColor: Colors.dark.primary,
                headerStyle: { backgroundColor: Colors.dark.background },
                headerTitleStyle: { color: Colors.dark.text },
              }}
            />
            {/* Form tambah/edit dibuka sebagai modal; daftarkan di sini saat file route-nya ada. */}
          </Stack>
        </SQLiteProvider>
      </Suspense>
    </ThemeProvider>
  );
}
