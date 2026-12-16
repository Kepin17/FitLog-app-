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

/** Gerakan umum latihan beban: saran nama di pencatat set. */
export const GYM_MOVES: readonly string[] = [
  // Dada
  'Bench press', 'Incline bench press', 'Decline bench press', 'Dumbbell press', 'Incline dumbbell press', 'Dumbbell fly', 'Cable fly', 'Chest press machine', 'Pec deck', 'Push up', 'Dips',
  // Punggung
  'Deadlift', 'Romanian deadlift', 'Barbell row', 'Dumbbell row', 'T-bar row', 'Seated cable row', 'Lat pulldown', 'Pull up', 'Chin up', 'Inverted row', 'Face pull', 'Back extension', 'Shrug',
  // Bahu
  'Overhead press', 'Dumbbell shoulder press', 'Arnold press', 'Lateral raise', 'Front raise', 'Rear delt fly', 'Upright row',
  // Lengan
  'Bicep curl', 'Hammer curl', 'Barbell curl', 'Preacher curl', 'Concentration curl', 'Tricep pushdown', 'Skull crusher', 'Overhead tricep extension', 'Close grip bench press', 'Tricep kickback', 'Wrist curl',
  // Kaki
  'Squat', 'Front squat', 'Goblet squat', 'Bulgarian split squat', 'Hack squat', 'Leg press', 'Leg extension', 'Leg curl', 'Lunge', 'Walking lunge', 'Step up', 'Hip thrust', 'Glute bridge', 'Good morning', 'Cable kickback', 'Hip abduction', 'Hip adduction', 'Calf raise', 'Seated calf raise',
  // Inti
  'Plank', 'Side plank', 'Crunch', 'Sit up', 'Leg raise', 'Hanging leg raise', 'Russian twist', 'Cable crunch', 'Ab wheel rollout', 'Mountain climber', 'Dead bug', 'Bird dog',
  // Seluruh tubuh
  'Clean and press', 'Kettlebell swing', 'Farmer walk', 'Burpee', 'Thruster',
];
