/** Kode TOTP dari aplikasi authenticator selalu 6 digit (terlepas dari panjang OTP email). */
export const TOTP_LENGTH = 6;
export const isTotpCode = (v: string) => /^\d{6}$/.test(v);

/** `qr_code` dari Supabase berupa data URI SVG; ambil markup SVG-nya untuk SvgXml. */
export function qrToSvg(uri: string): string {
  if (!uri.startsWith('data:')) return uri;
  const body = uri.slice(uri.indexOf(',') + 1);
  try {
    return decodeURIComponent(body);
  } catch {
    return body;
  }
}

/** Kode cadangan: huruf/angka saja, huruf besar, 10 karakter (ditampilkan XXXXX-XXXXX). */
export const normalizeBackupCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
export const isBackupCode = (s: string) => normalizeBackupCode(s).length === 10;
