/** Ada operator hitung (selain minus di depan)? */
export const hasMathOp = (s: string) => /[+*/×÷()xX]|.-/.test(s.trim());

/** Hitung ekspresi sederhana: + − × ÷ ( ) dengan koma/titik desimal, mis. "250+100*2". Tidak valid → null. */
export function evalMath(s: string): number | null {
  const src = s.replace(/\s/g, '').replace(/,/g, '.').replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  if (!src || /[^0-9.+\-*/()]/.test(src)) return null;
  let i = 0;
  const peek = () => src[i];
  const expr = (): number => {
    let v = term();
    while (peek() === '+' || peek() === '-') v = src[i++] === '+' ? v + term() : v - term();
    return v;
  };
  const term = (): number => {
    let v = unary();
    while (peek() === '*' || peek() === '/') v = src[i++] === '*' ? v * unary() : v / unary();
    return v;
  };
  const unary = (): number => (peek() === '-' ? (i++, -unary()) : atom());
  const atom = (): number => {
    if (peek() === '(') {
      i++;
      const v = expr();
      if (peek() !== ')') return NaN;
      i++;
      return v;
    }
    const m = /^\d+(\.\d+)?|^\.\d+/.exec(src.slice(i));
    if (!m) return NaN;
    i += m[0].length;
    return Number(m[0]);
  };
  const v = expr();
  return i === src.length && Number.isFinite(v) ? v : null;
}

/** Hasil ekspresi untuk ditaruh kembali di field: maks 2 desimal, koma desimal. Tidak valid → null. */
export function resolveMath(s: string): string | null {
  const v = evalMath(s);
  return v === null ? null : String(Math.round(v * 100) / 100).replace('.', ',');
}

/** Terima "72,5", "72.5", dan ekspresi hitung ("250+100"). Kosong → null, tidak valid → NaN. */
export function parseDecimal(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (t === '') return null;
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  const v = hasMathOp(s) ? evalMath(s) : null;
  return v === null ? NaN : v;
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

export type TargetInput = { calorie: string; weight: string; height: string; goal: string; water: string; protein: string; carbs: string; fat: string };
export type TargetErrors = Partial<Record<keyof TargetInput, string>>;
export type TargetValues = { calorie: number; weight: number; height: number | null; goal: number | null; water: number | null; protein: number | null; carbs: number | null; fat: number | null };

/** Petunjuk rentang di bawah field, mis. "Minimum 800, maksimum 10.000 kkal". */
export function rangeHint(r: Pick<Rule, 'min' | 'max' | 'unit' | 'required'>): string {
  const f = (n: number) => n.toLocaleString('id-ID');
  return `${r.required ? '' : 'Opsional · '}Minimum ${f(r.min)}, maksimum ${f(r.max)} ${r.unit}`;
}

export const RULES: Record<keyof TargetInput, Rule> = {
  calorie: { label: 'Target kalori', unit: 'kkal', min: 800, max: 10000, required: true },
  weight: { label: 'Berat badan awal', unit: 'kg', min: 20, max: 300, required: true },
  height: { label: 'Tinggi badan', unit: 'cm', min: 100, max: 250, required: false },
  goal: { label: 'Berat tujuan', unit: 'kg', min: 20, max: 300, required: false },
  water: { label: 'Target air minum', unit: 'ml', min: 500, max: 10000, required: false },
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
      height: num('height') == null ? null : Math.round(num('height')! * 10) / 10,
      goal: num('goal') == null ? null : Math.round(num('goal')! * 10) / 10,
      water: num('water') == null ? null : Math.round(num('water')!),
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

export type WorkoutInput = { name: string; day: string; time: string; minutes: string; notes: string };
export type WorkoutErrors = Partial<Record<keyof WorkoutInput, string>>;
export type WorkoutValues = { name: string; time: string; minutes: number; notes: string | null };

export function validateWorkout(input: WorkoutInput): { errors: WorkoutErrors; values?: WorkoutValues } {
  const errors: WorkoutErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = 'Jenis latihan wajib diisi';
  else if (name.length > 60) errors.name = 'Jenis latihan maksimal 60 karakter';

  const time = parseTime(input.time);
  if (!time) errors.time = 'Jam mulai harus berformat JJ.MM, mis. 17.30';

  const m = parseDecimal(input.minutes);
  if (m === null) errors.minutes = 'Durasi wajib diisi';
  else if (Number.isNaN(m)) errors.minutes = 'Durasi harus berupa angka';
  else if (m < 1) errors.minutes = 'Durasi minimal 1 menit';
  else if (m > 720) errors.minutes = 'Durasi maksimal 12 jam (720 menit)';

  const notes = input.notes.trim();
  if (notes.length > 200) errors.notes = 'Catatan maksimal 200 karakter';

  if (Object.keys(errors).length) return { errors };
  return { errors, values: { name, time: time!, minutes: Math.round(m!), notes: notes || null } };
}

/** Berat badan 20–300 kg, dibulatkan 1 desimal. */
export function validateWeight(raw: string): { error?: string; value?: number } {
  const error = checkNumber(raw, { label: 'Berat badan', unit: 'kg', min: 20, max: 300, required: true });
  return error ? { error } : { value: Math.round(parseDecimal(raw)! * 10) / 10 };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const validateEmail = (v: string): string | undefined => {
  const e = v.trim();
  if (!e) return 'Email wajib diisi';
  return EMAIL.test(e) ? undefined : 'Format email tidak valid';
};

/** Kata sandi baru: minimal 8 karakter, memuat huruf dan angka. */
export const validateNewPassword = (v: string): string | undefined => {
  if (!v) return 'Kata sandi wajib diisi';
  if (v.length < 8) return 'Kata sandi minimal 8 karakter';
  if (v.length > 72) return 'Kata sandi maksimal 72 karakter';
  return /[A-Za-z]/.test(v) && /\d/.test(v) ? undefined : 'Kata sandi harus memuat huruf dan angka';
};

export type AuthErrors = { email?: string; password?: string; confirm?: string };

export function validateLogin(email: string, password: string): AuthErrors {
  return { email: validateEmail(email), password: password ? undefined : 'Kata sandi wajib diisi' };
}

export function validateRegister(email: string, password: string, confirm: string): AuthErrors {
  return {
    email: validateEmail(email),
    password: validateNewPassword(password),
    confirm: confirm !== password ? 'Konfirmasi kata sandi tidak sama' : undefined,
  };
}

export const hasErrors = (e: Record<string, string | undefined>) => Object.values(e).some(Boolean);

/** Panjang kode OTP email; harus sama dengan "Email OTP Length" di Supabase (Authentication → Providers → Email). Bisa diganti lewat EXPO_PUBLIC_OTP_LENGTH. */
export const OTP_LENGTH = Number(process.env.EXPO_PUBLIC_OTP_LENGTH) || 6;

/** Kode OTP email: tepat OTP_LENGTH digit. */
export const isValidOtp = (v: string) => new RegExp(`^\\d{${OTP_LENGTH}}$`).test(v);

/** Kekuatan kata sandi 0–4 (panjang, huruf besar+kecil, angka, simbol/panjang ≥ 12). Hanya indikator visual. */
export function passwordStrength(v: string): number {
  if (!v) return 0;
  let s = 0;
  if (v.length >= 8) s++;
  if (/[a-z]/.test(v) && /[A-Z]/.test(v)) s++;
  if (/\d/.test(v)) s++;
  if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) s++;
  return Math.max(1, s);
}

/** Frasa yang harus diketik persis (huruf besar, tanpa spasi tambahan) untuk menghapus akun. */
export const DELETE_PHRASE = 'HAPUS AKUN SAYA';
export const isDeletePhrase = (v: string) => v === DELETE_PHRASE;

/** "budi.santoso@gmail.com" → "b***@gmail.com" */
export function maskEmail(e: string): string {
  const [name, domain] = e.split('@');
  return domain ? `${name.slice(0, 1)}***@${domain}` : e;
}
