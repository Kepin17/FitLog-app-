/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

/** Palet "mint gelap" dari Figma. Aplikasi hanya punya satu tema (gelap); light/dark diisi sama. */
const palette = {
  text: '#F0FFF8',
  textSecondary: '#AFC6C0',
  background: '#0B1A1A',
  /** Permukaan kaca: card, input, tombol sekunder */
  backgroundElement: 'rgba(189,255,227,0.09)',
  /** Aktif / pressed (tab aktif, segmen terpilih) */
  backgroundSelected: 'rgba(183,246,139,0.13)',
  /** Card utama yang menonjol (ringkasan kalori) */
  surfaceStrong: 'rgba(123,202,177,0.16)',
  /** Bar tab melayang */
  nav: 'rgba(32,59,54,0.91)',
  /** Rel progress bar */
  track: '#527269',
  border: 'rgba(212,255,240,0.18)',
  primary: '#B7F68B',
  onPrimary: '#0B1A1A',
  food: '#FFC99D',
  workout: '#B7F68B',
  weight: '#C7B7FF',
  warning: '#FFC25C',
  danger: '#FF8A8A',
} as const;

export const Colors = { light: palette, dark: palette } as const;

/** Gradien latar layar (Figma "Gradien latar"). */
export const BackgroundGradient = ['#183937', '#0D201F', '#0A1819'] as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { sm: 14, md: 16, lg: 22, nav: 24 } as const;

/** Nama font DM Sans (dimuat di app/_layout.tsx). Bobot dipilih lewat fontFamily, bukan fontWeight. */
export const Font = { regular: 'DMSans_400Regular', medium: 'DMSans_500Medium', bold: 'DMSans_700Bold' } as const;

/** Tipografi (DESIGN.md §2.2). */
export const Type = {
  display: { fontFamily: Font.bold, fontSize: 51, lineHeight: 56, letterSpacing: -2 },
  title: { fontFamily: Font.bold, fontSize: 32, lineHeight: 38, letterSpacing: -0.8 },
  heading: { fontFamily: Font.bold, fontSize: 21, lineHeight: 28 },
  body: { fontFamily: Font.regular, fontSize: 16, lineHeight: 24 },
  label: { fontFamily: Font.medium, fontSize: 13, lineHeight: 18 },
  caption: { fontFamily: Font.medium, fontSize: 11, lineHeight: 14 },
} as const;

export const BottomTabInset = Platform.select({ ios: 50, android: 80 }) ?? 0;
export const MaxContentWidth = 800;
