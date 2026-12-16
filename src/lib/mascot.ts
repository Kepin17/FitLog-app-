export type Mood = 'sleepy' | 'happy' | 'proud' | 'crown' | 'frozen' | 'sad' | 'dizzy' | 'think' | 'cheer' | 'worry';

export type MascotInput = { name: string; streak: number; longest: number; loggedToday: boolean; frozeRecently: boolean; hour: number };

/** Suasana & kalimat Nyala. Nadanya selalu menyemangati, tidak menyalahkan (aplikasi kesehatan). */
export function mascotState(i: MascotInput): { mood: Mood; line: string } {
  const { name, streak: n } = i;
  if (n === 0) {
    return i.longest > 0
      ? { mood: 'sad', line: `Streak-mu sempat berhenti di ${i.longest} hari. Tidak apa-apa, mulai lagi hari ini ya, ${name}.` }
      : { mood: 'sleepy', line: `Halo ${name}! Catat makanan pertamamu, aku siap menemani.` };
  }
  if (i.frozeRecently && n < 30) return { mood: 'frozen', line: `Kemarin bolong, tapi pembeku streak menjagamu. Streak ${n} hari aman!` };
  const mood: Mood = n >= 30 ? 'crown' : n >= 7 ? 'proud' : i.loggedToday ? 'happy' : i.hour >= 18 ? 'sleepy' : 'happy';
  if (i.loggedToday) return { mood, line: n >= 30 ? `${n} hari beruntun! Kamu legenda, ${name}.` : n >= 7 ? `${n} hari beruntun, keren sekali ${name}!` : `Hari ini sudah tercatat. ${n} hari beruntun, mantap!` };
  return { mood, line: i.hour >= 18 ? `Satu catatan kecil cukup untuk menjaga ${n} hari-mu malam ini.` : `Hari ke-${n + 1} menunggumu. Yuk catat sarapanmu!` };
}
