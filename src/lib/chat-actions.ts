/** Tindakan "catat cepat" dari asisten. Datang dari model (tidak tepercaya), jadi diperiksa ketat sebelum ditampilkan/disimpan. */
export type ChatAction =
  | {
      type: "food";
      name: string;
      category: "food" | "drink";
      meal: "breakfast" | "lunch" | "dinner" | "snack";
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
      servings: number;
    }
  | { type: "workout"; name: string; minutes: number; distance_km?: number }
  | { type: "weight"; kg: number }
  | { type: "water"; ml: number };

const MEALS = ["breakfast", "lunch", "dinner", "snack"] as const;
const inRange = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isFinite(v) && v >= min && v <= max;
const name = (v: unknown): v is string =>
  typeof v === "string" && v.trim().length >= 1 && v.trim().length <= 60;

/** Buang aksi yang bentuk/rentangnya salah (tidak diperbaiki diam-diam). Maks 5. */
export function parseActions(raw: unknown): ChatAction[] {
  const out: ChatAction[] = [];
  for (const a of (Array.isArray(raw) ? raw : []).slice(0, 20) as Record<
    string,
    unknown
  >[]) {
    if (out.length >= 5) break;
    if (
      a?.type === "food" &&
      name(a.name) &&
      inRange(a.calories, 0, 5000) &&
      inRange(a.protein, 0, 500) &&
      inRange(a.carbs, 0, 500) &&
      inRange(a.fat, 0, 500) &&
      inRange(a.servings, 0.25, 20) &&
      Math.round((a.servings as number) * 4) === (a.servings as number) * 4 &&
      MEALS.includes(a.meal as (typeof MEALS)[number]) &&
      (a.category === "food" || a.category === "drink")
    ) {
      out.push({
        type: "food",
        name: (a.name as string).trim(),
        category: a.category,
        meal: a.meal as (typeof MEALS)[number],
        calories: a.calories as number,
        protein: a.protein as number,
        carbs: a.carbs as number,
        fat: a.fat as number,
        servings: a.servings as number,
      });
    } else if (
      a?.type === "workout" &&
      name(a.name) &&
      inRange(a.minutes, 1, 720) &&
      (a.distance_km === undefined || inRange(a.distance_km, 0.05, 500))
    ) {
      out.push({
        type: "workout",
        name: (a.name as string).trim(),
        minutes: Math.round(a.minutes as number),
        ...(a.distance_km !== undefined
          ? { distance_km: a.distance_km as number }
          : {}),
      });
    } else if (a?.type === "weight" && inRange(a.kg, 20, 300))
      out.push({ type: "weight", kg: Math.round((a.kg as number) * 10) / 10 });
    else if (a?.type === "water" && inRange(a.ml, 50, 3000))
      out.push({ type: "water", ml: Math.round(a.ml as number) });
  }
  return out;
}

const n1 = (v: number) => String(Math.round(v * 10) / 10).replace(".", ",");
const MEAL_ID: Record<string, string> = {
  breakfast: "Sarapan",
  lunch: "Makan siang",
  dinner: "Makan malam",
  snack: "Camilan",
};

/** Judul & rincian satu baris kartu aksi. */
export function describeAction(a: ChatAction): {
  icon: string;
  title: string;
  detail: string;
} {
  switch (a.type) {
    case "food":
      return {
        icon: a.category === "drink" ? "cup-water" : "silverware-fork-knife",
        title: a.name,
        detail: `${MEAL_ID[a.meal]} · ${n1(a.servings)} porsi · ${Math.round(a.calories * a.servings)} kkal`,
      };
    case "workout":
      return {
        icon: "run",
        title: a.name,
        detail: `${a.minutes} menit${a.distance_km ? ` · ${n1(a.distance_km)} km` : ""}`,
      };
    case "weight":
      return {
        icon: "scale-bathroom",
        title: "Berat badan",
        detail: `${n1(a.kg)} kg`,
      };
    case "water":
      return { icon: "cup-water", title: "Air minum", detail: `${a.ml} ml` };
  }
}

const MEAL_WORDS =
  /sarapan|makan pagi|makan siang|makan malam|camilan|ngemil|snack|breakfast|lunch|dinner/i;

/** Waktu makan mengikuti jam sekarang, kecuali pengguna menyebutnya sendiri ("sarapan …", "makan malam …"). Aksi makanan dikembalikan baru. */
export function fixMeals(
  actions: ChatAction[],
  userText: string,
  meal: Extract<ChatAction, { type: "food" }>["meal"],
): ChatAction[] {
  if (MEAL_WORDS.test(userText)) return actions;
  return actions.map((a) => (a.type === "food" ? { ...a, meal } : a));
}
