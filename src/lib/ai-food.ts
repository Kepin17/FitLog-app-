import { invokeFn, stage } from '@/lib/supabase';
import type { Component, PhotoReference, ScanResult } from '@/lib/food-scan';

export class FoodAiError extends Error {
  constructor(
    public kind: 'not_configured' | 'not_food' | 'no_credits' | 'failed',
    public detail?: string,
  ) {
    super(kind);
  }
}

async function call<T>(body: object): Promise<T> {
  let res;
  try {
    res = await invokeFn('ai-food', body, 40000);
  } catch (e) {
    throw new FoodAiError('failed', (e as Error).message);
  }
  if (res.status !== 200) throw new FoodAiError(res.status === 503 ? 'not_configured' : res.status === 422 ? 'not_food' : res.status === 429 ? 'no_credits' : 'failed', res.status === 422 ? ((res.data as { what?: string } | null)?.what || undefined) : `kode ${res.status}`);
  const data = res.data;
  return data as T;
}

type PhotoItem = { components?: Component[]; name: string; calories: number; protein: number; carbs: number; fat: number; category?: 'food' | 'drink'; meal?: ScanResult['meal']; meal_why?: string; assumed?: string };

/** Kenali semua makanan/minuman pada satu foto (JPEG base64 tanpa prefix). `reference` = benda ukuran di foto. 2 FL Credit per foto. */
export async function analyzePhoto(base64: string, opts: { category?: 'food' | 'drink'; reference?: PhotoReference } = {}): Promise<ScanResult[]> {
  const r = await call<PhotoItem & { items?: PhotoItem[]; confidence: 'rendah' | 'sedang' | 'tinggi'; comment: string }>({ kind: 'photo', image: base64, hour: new Date().getHours(), ...(opts.category ? { category: opts.category } : {}), ...(opts.reference ? { reference: opts.reference } : {}) });
  return (r.items?.length ? r.items : [r]).map((x) => ({ source: 'photo' as const, name: x.name, calories: x.calories, protein: x.protein, carbs: x.carbs, fat: x.fat, servings: 1, comment: r.comment, confidence: r.confidence, basis: 'Perkiraan AI dari foto', assumed: x.assumed || undefined, category: x.category, meal: x.meal, mealWhy: x.meal_why || undefined, components: x.components && x.components.length > 1 ? x.components : undefined }));
}

/** Komentar AI untuk produk hasil barcode. Gagal → undefined (tidak menghalangi alur). */
export async function commentProduct(s: ScanResult): Promise<string | undefined> {
  try {
    const r = await stage('komentar', call<{ comment: string }>({ kind: 'product', product: { name: s.name, basis: s.basis, calories: s.calories, protein_g: s.protein, carbs_g: s.carbs, fat_g: s.fat } }), 20000);
    return r.comment || undefined;
  } catch {
    return undefined;
  }
}

export type Suggestion = { name: string; category: 'food' | 'drink'; calories: number; protein: number; carbs: number; fat: number; why: string };
export type SuggestCtx = { remaining_kcal: number; remaining_protein_g: number | null; meal: string; pref: 'food' | 'drink' | 'any'; eaten: string[] };

/** 3 saran menu yang muat di sisa kalori hari ini (1 FL Credit). */
export async function suggestMenu(ctx: SuggestCtx): Promise<Suggestion[]> {
  const r = await stage('saran menu', call<{ suggestions: Suggestion[] }>({ kind: 'suggest', ctx }), 45000);
  return r.suggestions;
}

export type PlanCtx = { bmi: string | null; goal: string | null; sessions_last_week: number; avg_minutes: number; recent: string[]; level: 'pemula' | 'menengah' };
export type PlanDay = { day: string; rest: boolean; exercise: string; minutes: number; note: string };

/** Rencana latihan 7 hari dari AI (2 FL Credit). */
export async function planWeek(ctx: PlanCtx): Promise<PlanDay[]> {
  const r = await stage('rencana latihan', call<{ days: PlanDay[] }>({ kind: 'plan', ctx }), 50000);
  return r.days;
}

export type ParsedItem = { name: string; category: 'food' | 'drink'; calories: number; protein: number; carbs: number; fat: number; portion: string };

/** Pecah kalimat bebas ("nasi goreng telur dan es teh") jadi item bergizi (1 FL Credit). */
export async function parseMeal(text: string): Promise<ParsedItem[]> {
  const r = await stage('membaca catatan', call<{ items: ParsedItem[] }>({ kind: 'parse', text }), 45000);
  return r.items;
}

/** Satu kalimat insight untuk kartu laporan mingguan (1 FL Credit). */
export async function reportInsight(ctx: object): Promise<string> {
  const r = await stage('insight', call<{ insight: string }>({ kind: 'report', ctx }), 30000);
  return r.insight;
}
