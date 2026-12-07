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
