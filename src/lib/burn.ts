/** Perkiraan kalori terbakar dengan rumus MET: kkal = MET × berat (kg) × jam. Perkiraan kasar, bukan angka medis. */
const MET: [RegExp, number][] = [
  [/hiit|lompat tali|tinju|muay|silat/, 10],
  [/futsal|sepak|basket|mendaki|renang|dayung/, 7],
  [/lari|treadmill|jogging/, 9],
  [/sepeda|gowes|cycling/, 7.5],
  [/zumba|senam|menari|elips|kardio|naik tangga|tenis|badminton|voli/, 6],
  [/jalan cepat/, 4.5],
  [/jalan/, 3.5],
  [/angkat|push|sit|pull|squat|plank/, 5],
  [/yoga|pilates|peregangan|tenis meja/, 2.8],
];

/** MET menurut jenis latihan; lari/jalan/sepeda dengan jarak dikoreksi lewat kecepatan rata-rata. */
export function metFor(name: string, speedKmh?: number | null): number {
  const n = name.toLowerCase();
  if (speedKmh && speedKmh > 0) {
    if (/lari|jogging/.test(n)) return speedKmh < 7 ? 6.5 : speedKmh < 9 ? 8.5 : speedKmh < 11 ? 10 : speedKmh < 13 ? 11.5 : 13;
    if (/jalan/.test(n)) return speedKmh < 4 ? 3 : speedKmh < 5.5 ? 3.8 : 5;
    if (/sepeda|gowes|cycling/.test(n)) return speedKmh < 16 ? 6 : speedKmh < 20 ? 8 : 10;
  }
  return MET.find(([re]) => re.test(n))?.[1] ?? 5;
}

/** Kalori terbakar (kkal, dibulatkan). */
export function caloriesBurned(w: { exercise_type: string; duration_seconds: number; distance_m?: number | null }, kg: number): number {
  const hours = w.duration_seconds / 3600;
  const speed = w.distance_m && hours > 0 ? w.distance_m / 1000 / hours : null;
  return Math.round(metFor(w.exercise_type, speed) * kg * hours);
}

export const totalBurned = (ws: Parameters<typeof caloriesBurned>[0][], kg: number) => ws.reduce((s, w) => s + caloriesBurned(w, kg), 0);
