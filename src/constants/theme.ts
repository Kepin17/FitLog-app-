/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://unistyl.es/), etc.
 */

import '@/global.css';

import { Platform } from 'react-native';

/** Palet "mint gelap" dari Figma. */
const dark = {
  text: '#F0FFF8',
  textSecondary: '#AFC6C0',
  background: '#070F10',
  /** Permukaan kaca: card, input, tombol sekunder */
  backgroundElement: 'rgba(200,255,235,0.06)',
  /** Aktif / pressed (tab aktif, segmen terpilih) */
  backgroundSelected: 'rgba(183,246,139,0.13)',
  /** Card utama yang menonjol (ringkasan kalori) */
  surfaceStrong: 'rgba(140,230,200,0.12)',
  /** Bar tab melayang */
  nav: 'rgba(14,28,28,0.92)',
  /** Rel progress bar */
  track: 'rgba(200,255,235,0.12)',
  border: 'rgba(212,255,240,0.11)',
  /** Bingkai elemen terpilih */
  primaryBorder: 'rgba(183,246,139,0.45)',
  primary: '#B7F68B',
  onPrimary: '#0B1A1A',
  food: '#FFC99D',
  workout: '#B7F68B',
  weight: '#C7B7FF',
  drink: '#7CC8FF',
  warning: '#FFC25C',
  danger: '#FF8A8A',
  /** Gradien kartu biasa / menonjol, ubin, ujung cincin progres */
  cardA: 'rgba(255,255,255,0.07)',
  cardB: 'rgba(255,255,255,0.01)',
  strongA: 'rgba(183,246,139,0.16)',
  strongB: 'rgba(47,201,214,0.05)',
  tileA: 'rgba(183,246,139,0.14)',
  tileB: 'rgba(47,201,214,0.04)',
  ringEnd: '#5FE0D0',
};

type Palette = { [K in keyof typeof dark]: string };

/**
 * Palet terang: latar sage lembut (bukan putih murni) agar tidak silau, teks hijau-gelap (kontras >10:1),
 * aksen dituakan supaya teks/ikon berwarna tetap terbaca (≥4,5:1) di atas latar terang.
 */
const light: Palette = {
  text: '#16241F',
  textSecondary: '#4B5F58',
  background: '#EEF3EC',
  backgroundElement: 'rgba(255,255,255,0.62)',
  backgroundSelected: 'rgba(43,122,71,0.12)',
  surfaceStrong: 'rgba(43,122,71,0.10)',
  nav: 'rgba(248,251,246,0.95)',
  track: 'rgba(22,36,31,0.10)',
  border: 'rgba(22,36,31,0.12)',
  primaryBorder: 'rgba(43,122,71,0.5)',
  primary: '#2B7A47',
  onPrimary: '#F6FFF8',
  food: '#A84C14',
  workout: '#2B7A47',
  weight: '#6A4FC8',
  drink: '#1F6EAD',
  warning: '#8F5A00',
  danger: '#C0392B',
  cardA: 'rgba(255,255,255,0.8)',
  cardB: 'rgba(255,255,255,0.5)',
  strongA: 'rgba(43,122,71,0.14)',
  strongB: 'rgba(42,120,184,0.05)',
  tileA: 'rgba(43,122,71,0.12)',
  tileB: 'rgba(42,120,184,0.04)',
  ringEnd: '#3AA38F',
};

export const Colors: { light: Palette; dark: Palette } = { light, dark };

/** Gradien latar layar & gradien tombol utama / logo per tema. */
export const Gradients = {
  dark: { background: ['#0E2423', '#081415', '#060D0E'], primary: ['#D2FFA8', '#8EEAB4'] },
  light: { background: ['#F4F8F2', '#EAF1EC', '#E2ECE7'], primary: ['#2F8049', '#276E40'] },
} as const;

/** Gumpalan cahaya latar (warna, opasitas) per tema; di tema terang dibuat sangat tipis. */
export const AuroraBlobs = {
  dark: [['#7CF5B8', 0.28], ['#2FC9D6', 0.2], ['#B7A6FF', 0.16]],
  light: [['#7CDDA8', 0.22], ['#7CC4E0', 0.16], ['#C4B8F5', 0.14]],
} as const;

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

export const Radius = { sm: 14, md: 18, lg: 26, nav: 30 } as const;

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
