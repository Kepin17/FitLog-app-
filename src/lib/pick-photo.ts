import * as ImagePicker from 'expo-image-picker';

import { appAlert } from '@/lib/dialog';

/** Ambil foto dari kamera / galeri. Mengembalikan uri, atau null bila dibatalkan atau izin ditolak (pengguna diberi tahu). */
export async function pickPhoto(source: 'camera' | 'library'): Promise<string | null> {
  const perm = source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    appAlert('Izin dibutuhkan', source === 'camera' ? 'Izinkan kamera di pengaturan perangkat.' : 'Izinkan akses foto di pengaturan perangkat.');
    return null;
  }
  const res = source === 'camera' ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 }) : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  return res.canceled ? null : (res.assets[0]?.uri ?? null);
}
