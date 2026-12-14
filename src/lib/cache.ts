import AsyncStorage from '@react-native-async-storage/async-storage';

import { isNetworkError } from '@/lib/net';
import { userId, withTimeout } from '@/lib/supabase';

const PREFIX = 'fitlog.cache.';

/**
 * Jalankan `loader`; bila berhasil simpan salinannya di perangkat. Bila gagal karena jaringan dan ada salinan lama,
 * kembalikan salinan itu dengan `stale: true` (mode offline). Salinan dipisah per pengguna dan dihapus saat keluar.
 */
export async function cached<T>(name: string, loader: () => Promise<T>, ms = 15000): Promise<{ data: T; stale: boolean }> {
  const key = `${PREFIX}${await userId()}.${name}`;
  try {
    const data = await withTimeout(loader(), ms);
    if (data != null) AsyncStorage.setItem(key, JSON.stringify(data)).catch(() => {});
    return { data, stale: false };
  } catch (e) {
    const raw = isNetworkError(e) ? await AsyncStorage.getItem(key) : null;
    if (raw != null) return { data: JSON.parse(raw) as T, stale: true };
    throw e;
  }
}

/** Hapus semua salinan data (dipanggil saat keluar akun agar tidak tertinggal di perangkat bersama). */
export async function clearCache(): Promise<void> {
  const keys = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX));
  if (keys.length) await AsyncStorage.multiRemove(keys);
}
