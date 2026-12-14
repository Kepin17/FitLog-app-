import { addDays } from '@/lib/date';

/**
 * Hari beruntun mencatat dengan "pembeku streak": satu hari bolong per bulan otomatis dijembatani
 * (hanya bila hari sebelumnya tercatat), jadi streak tidak putus karena sehari lupa.
 * Bila hari ini belum dicatat, hitungan tetap berjalan dari kemarin. `frozen` = hari yang dijembatani.
 */
export function streakRun(days: Iterable<string>, today: string): { n: number; frozen: string[] } {
  const set = new Set(days);
  const used = new Set<string>();
  const frozen: string[] = [];
  let d = set.has(today) ? today : addDays(today, -1);
  let n = 0;
  for (;;) {
    if (set.has(d)) {
      n++;
    } else if (set.has(addDays(d, -1)) && !used.has(d.slice(0, 7))) {
      used.add(d.slice(0, 7));
      frozen.push(d);
    } else break;
    d = addDays(d, -1);
  }
  return { n, frozen };
}

export const currentStreak = (days: Iterable<string>, today: string): number => streakRun(days, today).n;

export function longestStreak(days: Iterable<string>): number {
  const sorted = [...new Set(days)].sort();
  let best = 0;
  let run = 0;
  let used = new Set<string>();
  sorted.forEach((d, i) => {
    const gap = i > 0 ? addDays(sorted[i - 1], 1) : '';
    if (i > 0 && gap === d) run++;
    else if (i > 0 && addDays(gap, 1) === d && !used.has(gap.slice(0, 7))) {
      used.add(gap.slice(0, 7));
      run++;
    } else {
      run = 1;
      used = new Set();
    }
    best = Math.max(best, run);
  });
  return best;
}

/** Jumlah hari "target kalori tercapai": asupan 80%–105% dari target. */
export const calorieGoalDays = (daily: { kcal: number }[], target: number): number => daily.filter((d) => d.kcal >= target * 0.8 && d.kcal <= target * 1.05).length;

export type Stats = { streak: number; longest: number; calorieGoalDays: number; workouts: number; waterGoalDays: number; weights: number; loggedDays: number };
export type Badge = { id: string; title: string; desc: string; icon: string; value: number; goal: number; unlocked: boolean };

const B = (id: string, title: string, desc: string, icon: string, value: number, goal: number): Badge => ({ id, title, desc, icon, value: Math.min(value, goal), goal, unlocked: value >= goal });

/** Daftar lencana + progresnya (streak memakai rekor terpanjang agar lencana tidak hilang saat streak putus). */
export function buildBadges(s: Stats): Badge[] {
  return [
    B('first', 'Langkah pertama', 'Catat makanan atau minuman', 'flag-checkered', s.loggedDays, 1),
    B('streak7', '7 hari beruntun', 'Mencatat 7 hari berturut-turut', 'fire', s.longest, 7),
    B('streak30', '30 hari beruntun', 'Mencatat 30 hari berturut-turut', 'medal', s.longest, 30),
    B('goal5', 'Tepat sasaran', 'Target kalori tercapai 5 kali', 'bullseye-arrow', s.calorieGoalDays, 5),
    B('goal20', 'Konsisten', 'Target kalori tercapai 20 kali', 'trophy', s.calorieGoalDays, 20),
    B('water7', 'Si penghidrasi', 'Target air minum tercapai 7 hari', 'cup-water', s.waterGoalDays, 7),
    B('workout10', 'Rajin gerak', '10 sesi latihan tercatat', 'dumbbell', s.workouts, 10),
    B('weigh10', 'Rutin menimbang', '10 catatan berat badan', 'scale-bathroom', s.weights, 10),
  ];
}

/** Poin pengalaman, dihitung dari data (tanpa penyimpanan terpisah): tiap hari tercatat, latihan, timbang, dst. memberi poin. */
export const xpOf = (s: Stats, unlockedBadges: number): number => s.loggedDays * 10 + s.workouts * 20 + s.weights * 10 + s.waterGoalDays * 5 + s.calorieGoalDays * 15 + unlockedBadges * 50;

const TITLES = ['Pemula', 'Pejuang', 'Disiplin', 'Atlet', 'Juara', 'Legenda'];
export type LevelInfo = { level: number; title: string; into: number; span: number };

/** Level dari XP: naik ke level L+1 butuh 50·L·(L+1) XP total (100, 300, 600, 1000, …). Gelar berganti tiap 2 level. */
export function levelInfo(xp: number): LevelInfo {
  let level = 1;
  while (xp >= 50 * level * (level + 1)) level++;
  return { level, title: TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))], into: xp - 50 * (level - 1) * level, span: 100 * level };
}

/** Tantangan mingguan bertingkat (syarat & hadiah dihitung ulang di server: fungsi SQL `challenge_progress` / `claim_challenge`). */
export type ChallengeKind = 'log5' | 'move3' | 'water5' | 'cal4' | 'min150' | 'all';
export type Tier = 'Mudah' | 'Sedang' | 'Sulit' | 'Bonus';
export const CHALLENGES: { kind: ChallengeKind; tier: Tier; title: string; desc: string; icon: string; goal: number; unit: string; reward: number }[] = [
  { kind: 'log5', tier: 'Mudah', title: 'Rajin mencatat', desc: 'Catat makanan di 5 hari berbeda', icon: 'notebook-check-outline', goal: 5, unit: 'hari', reward: 10 },
  { kind: 'move3', tier: 'Mudah', title: 'Gerak 3 kali', desc: 'Catat 3 sesi latihan', icon: 'run-fast', goal: 3, unit: 'sesi', reward: 10 },
  { kind: 'water5', tier: 'Sedang', title: 'Hidrasi terjaga', desc: 'Capai target air minum di 5 hari', icon: 'cup-water', goal: 5, unit: 'hari', reward: 15 },
  { kind: 'cal4', tier: 'Sedang', title: 'Tepat sasaran', desc: 'Kalori 80–105% target di 4 hari', icon: 'bullseye-arrow', goal: 4, unit: 'hari', reward: 20 },
  { kind: 'min150', tier: 'Sulit', title: '150 menit aktif', desc: 'Total latihan 150 menit (anjuran WHO)', icon: 'heart-pulse', goal: 150, unit: 'menit', reward: 30 },
  { kind: 'all', tier: 'Bonus', title: 'Tuntaskan semua', desc: 'Klaim kelima tantangan di atas', icon: 'trophy-award', goal: 5, unit: 'tantangan', reward: 25 },
];
