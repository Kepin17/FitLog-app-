import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Badge, LevelInfo } from '@/lib/achievements';
import { showToast } from '@/lib/toast';

type Seen = { badges: string[]; level: number };

/**
 * Bandingkan lencana/level sekarang dengan yang terakhir dilihat pengguna ini dan tampilkan toast untuk yang baru.
 * Pertama kali (belum ada catatan) hanya menyimpan baseline, supaya pengguna lama tidak dibanjiri toast.
 */
export async function celebrate(uid: string, badges: Badge[], level: LevelInfo): Promise<void> {
  const key = `fitlog.seen.${uid}`;
  const unlocked = badges.filter((b) => b.unlocked);
  const raw = await AsyncStorage.getItem(key);
  await AsyncStorage.setItem(key, JSON.stringify({ badges: unlocked.map((b) => b.id), level: level.level } satisfies Seen));
  if (!raw) return;
  const seen = JSON.parse(raw) as Seen;
  unlocked.filter((b) => !seen.badges.includes(b.id)).forEach((b) => showToast(b.icon, `Lencana baru: ${b.title}`, b.desc));
  if (level.level > seen.level) showToast('star-circle-outline', `Naik ke level ${level.level}`, `Gelar baru: ${level.title}`);
}
