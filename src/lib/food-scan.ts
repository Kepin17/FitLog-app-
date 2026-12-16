/** Hasil pindai (barcode / foto) yang siap mengisi form makanan. Nilai per porsi. */
export type ScanResult = {
  source: 'barcode' | 'photo';
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servings: number;
  /** Penjelasan basis nilai, mis. "Per porsi 30 g" atau "Per 100 g". */
  basis?: string;
  /** Komentar/analisis AI (opsional). */
  comment?: string;
  confidence?: 'rendah' | 'sedang' | 'tinggi';
  /** Porsi yang diasumsikan AI dari foto, mis. "1 piring". */
  assumed?: string;
  /** Jenis (makanan/minuman) dan waktu makan yang disarankan AI (foto); bisa diubah pengguna. */
  category?: 'food' | 'drink';
  meal?: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  mealWhy?: string;
  /** Rincian hidangan: induk = hasil ini, anak = bagian-bagiannya (mis. sate, lontong, bumbu). calories/protein/carbs/fat hasil = jumlah semua komponen. */
  components?: Component[];
};

export type Component = { name: string; calories: number; protein: number; carbs: number; fat: number; /** Berat/volume siap saji hasil taksiran AI (g atau ml). */ grams?: number };

const r1c = (x: number) => Math.round(x * 10) / 10;

/** Jumlah kalori/makro semua komponen (kalori dibulatkan, makro 1 desimal). */
export function sumComponents(cs: Component[]): Pick<Component, 'calories' | 'protein' | 'carbs' | 'fat'> {
  const t = cs.reduce((a, c) => ({ calories: a.calories + c.calories, protein: a.protein + c.protein, carbs: a.carbs + c.carbs, fat: a.fat + c.fat }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
  return { calories: Math.round(t.calories), protein: r1c(t.protein), carbs: r1c(t.carbs), fat: r1c(t.fat) };
}

/** Buang satu komponen dan hitung ulang total induk. Tersisa 0 → null (induk ikut hilang); tersisa 1 → komponen itu menjadi hidangan biasa. */
export function dropComponent(r: ScanResult, k: number): ScanResult | null {
  const cs = (r.components ?? []).filter((_, i) => i !== k);
  if (!cs.length) return null;
  return { ...r, ...sumComponents(cs), ...(cs.length === 1 ? { name: cs[0].name, components: undefined } : { components: cs }) };
}

type OffNutriments = Record<string, number | string | undefined>;
type OffProduct = { product_name?: string; product_name_id?: string; brands?: string; serving_quantity?: number | string; serving_size?: string; nutriments?: OffNutriments };

const n = (v: unknown) => {
  const x = typeof v === 'string' ? Number(v.replace(',', '.')) : (v as number);
  return Number.isFinite(x) ? x : 0;
};
const r1 = (x: number) => Math.round(x * 10) / 10;

/**
 * Ubah produk Open Food Facts → ScanResult. Bila ada ukuran porsi (gram), nilai dihitung per porsi;
 * jika tidak, dipakai nilai per 100 g dengan 1 porsi. Mengembalikan null bila tak ada data kalori.
 */
export function parseOffProduct(p: OffProduct | undefined | null): ScanResult | null {
  const nu = p?.nutriments;
  if (!p || !nu) return null;
  const kcal100 = nu['energy-kcal_100g'] ?? (nu['energy_100g'] != null ? n(nu['energy_100g']) / 4.184 : undefined);
  if (kcal100 == null) return null;
  const grams = n(p.serving_quantity);
  const k = grams > 0 ? grams / 100 : 1;
  const name = (p.product_name_id || p.product_name || '').trim();
  const brand = (p.brands || '').split(',')[0].trim();
  return {
    source: 'barcode',
    name: ([brand, name].filter(Boolean).join(' ') || 'Produk kemasan').slice(0, 60),
    calories: Math.round(n(kcal100) * k),
    protein: r1(n(nu['proteins_100g']) * k),
    carbs: r1(n(nu['carbohydrates_100g']) * k),
    fat: r1(n(nu['fat_100g']) * k),
    servings: 1,
    basis: grams > 0 ? `Per porsi ${p.serving_size || `${grams} g`}` : 'Per 100 g (ukuran porsi tidak tersedia)',
  };
}

/**
 * Barcode produk (GTIN) = 8–14 digit. Kode ITF-14 berawalan 0 dipotong jadi EAN-13.
 * Kode non-angka (QR, kode internal) → null.
 */
export function normalizeBarcode(raw: string): string | null {
  const c = raw.trim();
  if (!/^\d{8,14}$/.test(c)) return null;
  return c.length === 14 && c.startsWith('0') ? c.slice(1) : c;
}

/** Cari produk di Open Food Facts (tanpa kunci). null = tidak ditemukan. */
export async function lookupBarcode(code: string): Promise<ScanResult | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 10000);
  try {
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json?fields=product_name,product_name_id,brands,serving_size,serving_quantity,nutriments`,
      { signal: ctrl.signal, headers: { 'User-Agent': 'FitLog/1.0' } },
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json.status === 0 ? null : parseOffProduct(json.product);
  } finally {
    clearTimeout(t);
  }
}

/** Parameter route untuk mengisi form makanan (semua string). */
export function scanToParams(s: ScanResult): Record<string, string> {
  return {
    scan: s.source,
    name: s.name,
    calories: String(s.calories),
    protein: String(s.protein),
    carbs: String(s.carbs),
    fat: String(s.fat),
    servings: String(s.servings),
    ...(s.basis ? { basis: s.basis } : {}),
    ...(s.comment ? { comment: s.comment } : {}),
    ...(s.confidence ? { confidence: s.confidence } : {}),
    ...(s.category ? { category: s.category } : {}),
    ...(s.meal ? { meal: s.meal } : {}),
  };
}

/** Pengali porsi untuk klarifikasi hasil foto (tanpa panggilan AI): nilai AI = porsi seperti di foto. */
export const PORTION_CHOICES = [
  { k: 0.5, label: 'Setengah' },
  { k: 1, label: 'Sesuai foto' },
  { k: 1.5, label: '1½ kali' },
  { k: 2, label: '2 kali' },
  { k: 3, label: '3 kali' },
] as const;

export const applyPortion = (s: ScanResult, k: number): ScanResult => ({ ...s, servings: s.servings * k });

export const PHOTO_COST = 2; // FL Credit per foto (sama dengan server)
export const MAX_PHOTOS = 6;

export type BatchItem = { status: 'wait' | 'busy' | 'done' | 'error'; results?: ScanResult[] };

/** Benda referensi ukuran yang bisa diletakkan di foto agar AI menaksir porsi lebih akurat. */
export const REFERENCES = [
  { value: 'sendok', label: 'Sendok makan' },
  { value: 'piring', label: 'Piring' },
  { value: 'tangan', label: 'Telapak tangan' },
  { value: 'gelas', label: 'Gelas' },
  { value: 'koin', label: 'Koin Rp1.000' },
] as const;
export type PhotoReference = (typeof REFERENCES)[number]['value'];

/** Ringkasan antrean foto: foto per status, jumlah item terdeteksi, total kkal (semua item), dan biaya FL Credit untuk `n` foto. */
export function batchSummary(items: BatchItem[]) {
  const done = items.filter((i) => i.status === 'done' && i.results?.length);
  const all = done.flatMap((i) => i.results!);
  return {
    done: done.length,
    count: all.length,
    failed: items.filter((i) => i.status === 'error').length,
    working: items.filter((i) => i.status === 'wait' || i.status === 'busy').length,
    kcal: Math.round(all.reduce((s, r) => s + r.calories * r.servings, 0)),
  };
}
export const batchCost = (n: number) => n * PHOTO_COST;

/** Kelompokkan item menurut waktu makan (urutan kemunculan pertama dipertahankan), untuk simpan per waktu makan. */
export function groupByMeal<T extends { meal: string }>(items: T[]): { meal: string; items: T[] }[] {
  const out: { meal: string; items: T[] }[] = [];
  for (const it of items) {
    const g = out.find((x) => x.meal === it.meal);
    if (g) g.items.push(it);
    else out.push({ meal: it.meal, items: [it] });
  }
  return out;
}

/** Waktu makan default menurut jam lokal (0-23). */
/** Waktu makan menurut jam: 05–09 sarapan, 10–14 makan siang, 15–16 camilan, 17–20 makan malam, 21–04 camilan (larut malam). Satu-satunya sumber aturan ini. */
export const mealFromHour = (h: number): 'breakfast' | 'lunch' | 'dinner' | 'snack' => (h >= 5 && h < 10 ? 'breakfast' : h >= 10 && h < 15 ? 'lunch' : h >= 17 && h < 21 ? 'dinner' : 'snack');

export type CelebrationStep = { category: 'food' | 'drink'; name: string; kcal: number };

/**
 * Langkah animasi simpan: satu per jenis yang ada (makanan dulu, lalu minuman). Campuran makan + minum → 2 animasi berurutan.
 * `name` = nama item bila hanya satu, selain itu "N item".
 */
export function celebrationSteps(items: { category: 'food' | 'drink'; name: string; kcal: number }[]): CelebrationStep[] {
  return (['food', 'drink'] as const)
    .map((category) => {
      const g = items.filter((i) => i.category === category);
      return { category, name: g.length === 1 ? g[0].name : `${g.length} item`, kcal: g.reduce((s, i) => s + i.kcal, 0), n: g.length };
    })
    .filter((s) => s.n > 0)
    .map(({ category, name, kcal }) => ({ category, name, kcal }));
}
