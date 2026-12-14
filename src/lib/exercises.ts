export const EXERCISES = [
  'Lari', 'Lari santai', 'Jalan kaki', 'Jalan cepat', 'Bersepeda', 'Renang', 'Yoga', 'Pilates', 'Senam', 'Zumba', 'Menari',
  'Angkat beban', 'Push up', 'Sit up', 'Plank', 'Pull up', 'Squat', 'HIIT', 'Kardio', 'Treadmill', 'Elips', 'Lompat tali',
  'Futsal', 'Sepak bola', 'Basket', 'Badminton', 'Voli', 'Tenis', 'Tenis meja', 'Mendaki', 'Naik tangga', 'Dayung',
  'Tinju', 'Muay Thai', 'Pencak silat', 'Peregangan',
] as const;

const norm = (s: string) => s.toLowerCase().trim();

/** Cocokkan jenis latihan: awalan kata didahulukan, lalu yang memuat kata kunci. Kosong → semua. */
export function searchExercises(query: string, list: readonly string[] = EXERCISES): string[] {
  const q = norm(query);
  if (!q) return [...list];
  const starts = list.filter((e) => norm(e).startsWith(q));
  const has = list.filter((e) => !norm(e).startsWith(q) && norm(e).includes(q));
  return [...starts, ...has];
}

const ICONS: [RegExp, string][] = [
  [/lari|jogging|treadmill/, 'run'],
  [/jalan|langkah|naik tangga/, 'walk'],
  [/sepeda|gowes|cycling/, 'bike'],
  [/renang/, 'swim'],
  [/yoga|pilates|peregangan|stretch/, 'meditation'],
  [/sepak|futsal/, 'soccer'],
  [/basket/, 'basketball'],
  [/voli/, 'volleyball'],
  [/tenis|badminton/, 'tennis'],
  [/tinju|muay|silat/, 'boxing-glove'],
  [/mendaki|hiking/, 'hiking'],
  [/hiit|kardio|zumba|senam|menari|lompat/, 'heart-pulse'],
];

/** Nama ikon MaterialCommunityIcons untuk jenis latihan (bawaan: dumbbell). */
export const exerciseIcon = (name: string): string => ICONS.find(([re]) => re.test(name.toLowerCase()))?.[1] ?? 'dumbbell';
