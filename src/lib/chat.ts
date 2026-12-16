import { createFood } from "@/db/food";
import { addWater } from "@/db/water";
import { saveWeight } from "@/db/weight";
import { createWorkout } from "@/db/workout";
import { fixMeals, parseActions, type ChatAction } from "@/lib/chat-actions";
import { mealFromHour } from "@/lib/food-scan";
import { dateKey } from "@/lib/date";
import { invokeFn } from "@/lib/supabase";

export type ChatTurn = { role: "user" | "assistant"; content: string };
export type ChatSource = { id: string; title: string };
export type ChatReply = {
  reply: string;
  inScope: boolean;
  sources: ChatSource[];
  actions: ChatAction[];
  menus: ChatAction[];
  quick: string[];
  remaining: number | null;
};

export class ChatError extends Error {
  constructor(public kind: "no_credits" | "not_configured" | "failed") {
    super(kind);
  }
}

/** Kirim percakapan (maks 8 giliran terakhir) ke asisten. 1 FL Credit per pesan. */
export async function askAssistant(history: ChatTurn[]): Promise<ChatReply> {
  const now = new Date();
  const meal = mealFromHour(now.getHours());
  const lastUser =
    [...history].reverse().find((m) => m.role === "user")?.content ?? "";
  let res;
  try {
    res = await invokeFn(
      "ai-chat",
      {
        messages: history.slice(-8),
        today: dateKey(now),
        hour: now.getHours(),
      },
      45000,
    );
  } catch {
    throw new ChatError("failed");
  }
  if (res.status === 429) throw new ChatError("no_credits");
  if (res.status === 503) throw new ChatError("not_configured");
  const d = res.data as {
    reply?: string;
    in_scope?: boolean;
    sources?: ChatSource[];
    actions?: unknown;
    menus?: unknown;
    quick?: unknown;
    credits_remaining?: number;
  } | null;
  if (res.status !== 200 || !d || typeof d.reply !== "string")
    throw new ChatError("failed");
  return {
    reply: d.reply,
    inScope: d.in_scope !== false,
    sources: Array.isArray(d.sources) ? d.sources.slice(0, 4) : [],
    actions: fixMeals(parseActions(d.actions), lastUser, meal),
    menus: fixMeals(
      parseActions(d.menus).filter((a) => a.type === "food"),
      lastUser,
      meal,
    ),
    quick: Array.isArray(d.quick)
      ? d.quick
          .filter((q): q is string => typeof q === "string" && !!q.trim())
          .slice(0, 4)
          .map((q) => q.slice(0, 40))
      : [],
    remaining:
      typeof d.credits_remaining === "number" ? d.credits_remaining : null,
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/** Simpan satu aksi lewat lapisan data yang sama dengan form (RLS + antrean offline berlaku). Dipanggil hanya setelah pengguna menekan Simpan. */
export async function saveAction(
  a: ChatAction,
  now = new Date(),
): Promise<void> {
  const day = dateKey(now);
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  switch (a.type) {
    case "food":
      return createFood(
        day,
        a.meal,
        {
          name: a.name,
          time,
          calories: a.calories,
          servings: a.servings,
          protein: a.protein,
          carbs: a.carbs,
          fat: a.fat,
        },
        a.category,
      );
    case "workout":
      return createWorkout({
        date: `${day}T${time}:00`,
        name: a.name,
        seconds: a.minutes * 60,
        notes: null,
        distanceM: a.distance_km ? Math.round(a.distance_km * 1000) : null,
      });
    case "weight":
      return saveWeight(day, a.kg);
    case "water":
      return addWater(a.ml);
  }
}
