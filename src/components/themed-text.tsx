import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Font, Fonts, ThemeColor, Type } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { tr, useLang } from '@/lib/i18n';

export type ThemedTextProps = TextProps & {
  type?: 'display' | 'heading' | 'body' | 'label' | 'caption' | 'default' | 'title' | 'small' | 'smallBold' | 'link' | 'linkPrimary' | 'code';
  themeColor?: ThemeColor;
};

/** Terjemahkan anak teks: string tunggal, atau susunan string/angka (digabung dulu agar pola dinamis cocok). */
function trChildren(c: ReactNode, lang: string): ReactNode {
  if (typeof c === 'string') return tr(c, lang as 'id');
  if (Array.isArray(c) && c.length && c.every((x) => typeof x === 'string' || typeof x === 'number')) {
    const j = c.join('');
    const t = tr(j, lang as 'id');
    return t !== j ? t : c.map((x) => (typeof x === 'string' ? tr(x, lang as 'id') : x));
  }
  if (Array.isArray(c)) return c.map((x) => (typeof x === 'string' ? tr(x, lang as 'id') : x)); // campuran teks + elemen (mis. tautan)
  return c;
}

export function ThemedText({ style, type = 'default', themeColor, children, ...rest }: ThemedTextProps) {
  const theme = useTheme();
  const lang = useLang();

  return <Text style={[{ color: theme[themeColor ?? 'text'] }, type in styles ? styles[type as keyof typeof styles] : Type[type as keyof typeof Type], style]} {...rest}>{trChildren(children, lang)}</Text>;
}

const styles = StyleSheet.create({
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Font.medium,
  },
  smallBold: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: Font.bold,
  },
  default: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: Font.medium,
  },
  link: {
    fontFamily: Font.medium,
    lineHeight: 30,
    fontSize: 14,
  },
  linkPrimary: {
    fontFamily: Font.medium,
    lineHeight: 30,
    fontSize: 14,
    color: '#3c87f7',
  },
  code: {
    fontFamily: Fonts.mono,
    fontWeight: Platform.select({ android: 700 }) ?? 500,
    fontSize: 12,
  },
});
