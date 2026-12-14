/** Terima "72,5" dan "72.5". Kosong → null, tidak valid → NaN. */
export function parseDecimal(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : NaN;
}

type Rule = { label: string; unit: string; min: number; max: number; required: boolean; decimals?: number };

/** Mengembalikan pesan error (Bahasa Indonesia) atau null bila valid. */
export function checkNumber(raw: string, r: Rule): string | null {
  const n = parseDecimal(raw);
  if (n === null) return r.required ? `${r.label} wajib diisi` : null;
  if (Number.isNaN(n)) return `${r.label} harus berupa angka`;
  if (n < 0) return `${r.label} tidak boleh negatif`;
  if (n < r.min || n > r.max) return `${r.label} harus antara ${r.min} dan ${r.max} ${r.unit}`;
  return null;
}

export type TargetInput = { calorie: string; weight: string; protein: string; carbs: string; fat: string };
export type TargetErrors = Partial<Record<keyof TargetInput, string>>;
export type TargetValues = { calorie: number; weight: number; protein: number | null; carbs: number | null; fat: number | null };

const RULES: Record<keyof TargetInput, Rule> = {
  calorie: { label: 'Target kalori', unit: 'kkal', min: 800, max: 10000, required: true },
  weight: { label: 'Berat badan awal', unit: 'kg', min: 20, max: 300, required: true },
  protein: { label: 'Protein', unit: 'g', min: 0, max: 1000, required: false },
  carbs: { label: 'Karbohidrat', unit: 'g', min: 0, max: 1000, required: false },
  fat: { label: 'Lemak', unit: 'g', min: 0, max: 1000, required: false },
};

export function validateTarget(input: TargetInput): { errors: TargetErrors; values?: TargetValues } {
  const errors: TargetErrors = {};
  for (const k of Object.keys(RULES) as (keyof TargetInput)[]) {
    const e = checkNumber(input[k], RULES[k]);
    if (e) errors[k] = e;
  }
  if (Object.keys(errors).length) return { errors };
  const num = (k: keyof TargetInput) => parseDecimal(input[k]);
  return {
    errors,
    values: {
      calorie: Math.round(num('calorie')!),
      weight: Math.round(num('weight')! * 10) / 10,
      protein: num('protein'),
      carbs: num('carbs'),
      fat: num('fat'),
    },
  };
}

export type FoodInput = { name: string; meal: string; time: string; calories: string; servings: string; protein: string; carbs: string; fat: string };
export type FoodErrors = Partial<Record<keyof FoodInput, string>>;
export type FoodValues = { name: string; time: string; calories: number; servings: number; protein: number; carbs: number; fat: number };

const FOOD_RULES = {
  calories: { label: 'Kalori', unit: 'kkal', min: 0, max: 5000, required: true },
  protein: { label: 'Protein', unit: 'g', min: 0, max: 500, required: false },
  carbs: { label: 'Karbohidrat', unit: 'g', min: 0, max: 500, required: false },
  fat: { label: 'Lemak', unit: 'g', min: 0, max: 500, required: false },
} satisfies Record<string, Rule>;

/** "7.30", "07:30" → "07:30"; tidak valid → null. */
export function parseTime(s: string): string | null {
  const m = /^(\d{1,2})[.:](\d{2})$/.exec(s.trim());
  if (!m || +m[1] > 23 || +m[2] > 59) return null;
  return `${m[1].padStart(2, '0')}:${m[2]}`;
}

export function validateFood(input: FoodInput): { errors: FoodErrors; values?: FoodValues } {
  const errors: FoodErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = 'Nama makanan wajib diisi';
  else if (name.length > 60) errors.name = 'Nama makanan maksimal 60 karakter';

  const time = parseTime(input.time);
  if (!time) errors.time = 'Jam makan harus berformat JJ.MM, mis. 07.30';

  for (const k of Object.keys(FOOD_RULES) as (keyof typeof FOOD_RULES)[]) {
    const e = checkNumber(input[k], FOOD_RULES[k]);
    if (e) errors[k] = e;
  }

  const s = parseDecimal(input.servings);
  if (s === null) errors.servings = 'Jumlah porsi wajib diisi';
  else if (Number.isNaN(s)) errors.servings = 'Jumlah porsi harus berupa angka';
  else if (s <= 0) errors.servings = 'Jumlah porsi harus lebih dari 0';
  else if (s > 20) errors.servings = 'Jumlah porsi maksimal 20';
  else if (Math.round(s * 4) !== s * 4) errors.servings = 'Jumlah porsi harus kelipatan 0,25';

  if (Object.keys(errors).length) return { errors };
  const num = (k: keyof typeof FOOD_RULES) => parseDecimal(input[k]) ?? 0;
  return {
    errors,
    values: { name, time: time!, calories: num('calories'), servings: s!, protein: num('protein'), carbs: num('carbs'), fat: num('fat') },
  };
}
