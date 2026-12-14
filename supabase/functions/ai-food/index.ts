import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Kunci hanya di server: supabase secrets set DEEPSEEK_API_KEY=... DEEPSEEK_MODEL=deepseek-flash
const KEY = Deno.env.get('DEEPSEEK_API_KEY');
const MODEL = Deno.env.get('DEEPSEEK_MODEL') ?? 'deepseek-flash';
const BASE = Deno.env.get('DEEPSEEK_BASE_URL') ?? 'https://api.deepseek.com';

const MULTI_EXTRA = 1; // kredit tambahan bila satu foto berisi >1 item
const COSTS = { photo: 2, product: 1, suggest: 1, plan: 2, parse: 1, report: 1 } as const; // kredit

/** Potong kredit atas nama pengguna (JWT dari request). Atomik di database. */
async function charge(req: Request, cost: number, kind: string) {
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data, error } = await db.rpc('consume_ai_credits', { p_cost: cost, p_kind: kind });
  if (error) return { db, error: error.message.includes('insufficient_credits') ? 'no_credits' : 'auth' };
  // Refund hanya lewat klien service-role di server (fungsi publik refund_ai_credits dicabut dari pengguna).
  const { data: u } = await db.auth.getUser();
  const uid = u.user?.id as string;
  const id = data.id as number;
  const refund = () => createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!).rpc('refund_ai_credits_admin', { p_id: id, p_user: uid });
  return { db, id, remaining: data.remaining as number, refund };
}

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const clamp = (v: unknown, max: number) => Math.min(max, Math.max(0, Math.round(Number(v) || 0)));

const PHOTO = `Kamu ahli gizi yang teliti untuk makanan Indonesia. Tugas: dari foto, kenali makanan dan minuman lalu KELOMPOKKAN menjadi "induk" (maksimal 5). Satu piring/hidangan yang menyatu = SATU induk; bagian-bagiannya (lauk, nasi/lontong, bumbu, kondimen, sambal, acar, topping) = komponen anak. Makanan/minuman lain yang berdiri sendiri (mis. segelas kopi di samping sate) = induk terpisah. Hidangan sederhana cukup satu komponen. Contoh: sate ayam + lontong + bumbu kacang + kopi susu → 2 induk: "Sate ayam" (komponen: Sate ayam 10 tusuk, Lontong, Bumbu kacang) dan "Kopi susu".

CARA MENAKSIR (ikuti urutan, jangan loncat ke angka):
1. Hanya catat yang BENAR-BENAR terlihat. Jangan menambah komponen yang tidak tampak; jangan mengira isi yang tertutup.
2. Taksir BERAT SIAP SAJI tiap komponen dalam gram (grams; untuk minuman cukup ml sebagai grams) memakai skala di foto: piring makan ±24 cm, gelas ±250 ml, sendok makan ±15 ml, telapak tangan ±18 cm, koin Rp1.000 ±2,4 cm. Bila ada benda referensi dari pengguna (reference), pakai itu sebagai skala utama. Tanpa benda skala, asumsikan ukuran standar dan turunkan confidence.
3. Hitung gizi tiap komponen = berat × nilai per gram bahan matang. Patokan per 100 g siap saji: nasi putih 130 kkal (P2.7 K28 L0.3); lontong/ketupat 120; mi kuah/goreng 140–190; ayam panggang/bakar tanpa kulit 165 (P31); ayam goreng berkulit 250–300; daging sapi/sate sapi 200–250; ikan bakar 130–180; ikan goreng 200–250; telur rebus 155 (1 butir ±50 g = 78); telur dadar/ceplok 190–220 (menyerap minyak); tempe goreng 330, tahu goreng 270, tempe/tahu bacem 200; sayur bening/tumis 30–80; gado-gado berbumbu ±150; bumbu kacang 220–300 (1 sendok makan = 55); sambal 40–80; gorengan (bakwan, pisang goreng) 250–300; kerupuk 450; buah segar 40–90; roti tawar 265 (1 lembar ±25 g).
4. Perhitungkan lemak/gula TERSEMBUNYI: minyak goreng ditumis atau digoreng (+30–60% kalori), santan, margarin, gula dan susu kental manis pada minuman manis (teh manis 1 gelas ±100–130 kkal, kopi susu gula ±120–180, es teh/ jus tambah gula ±100–150). Air putih = 0.
5. Pastikan kalori setiap komponen ≈ 4×protein + 4×karbo + 9×lemak (selisih wajar maks 15%).
6. Bulatkan wajar; jangan angka bulat berlebihan yang menandakan menebak. Lebih baik sedikit konservatif daripada melebih-lebihkan.

confidence: "tinggi" hanya bila porsi dan bahan jelas terlihat; "sedang" bila ada bagian yang ditaksir kasar; "rendah" bila foto gelap/blur/dari jauh atau porsi tidak bisa ditaksir. Isi "comment" dengan dasar taksiran (mis. "nasi ±150 g seukuran 1 centong") dan SATU hal yang membuat hasil bisa meleset.

Pesan pengguna memuat jam lokal (hour, 0-23), opsional category_hint ("food"|"drink"; bila ada, jadikan jenis semua induk), dan opsional reference: "sendok" | "piring" | "tangan" | "gelas" | "koin" (benda yang diletakkan pengguna di foto sebagai skala).

Balas HANYA JSON: {"items":[{"name": string (nama induk, Bahasa Indonesia, maks 40 karakter), "category": "food"|"drink" (minuman = segala yang diminum: kopi, teh, jus, susu, smoothie, air manis), "meal": "breakfast"|"lunch"|"dinner"|"snack" (waktu makan paling cocok pada jam tersebut; camilan, kue, buah, gorengan, dan minuman ringan umumnya snack), "meal_why": string (maks 60 karakter), "assumed": string (maks 30 karakter, mis. "1 piring" atau "1 gelas"), "components":[{"name": string (maks 40), "grams": number (berat/volume siap saji), "calories": number, "protein": number (g), "carbs": number (g), "fat": number (g)}] (1-6 komponen)}], "confidence": "rendah"|"sedang"|"tinggi", "comment": string (maks 160 karakter)}. Jangan menghitung total induk; server yang menjumlahkan.
Jika foto bukan makanan/minuman, balas {"error":"not_food","what": string (maks 30 karakter, Bahasa Indonesia: benda utama yang terlihat, mis. "kucing" atau "laptop")}. Ini perkiraan, bukan saran medis.`;

const PRODUCT = `Kamu ahli gizi yang ramah. Terima data gizi satu produk kemasan (JSON) dan beri penilaian singkat dalam Bahasa Indonesia, suportif, tanpa menghakimi.
Gunakan hanya angka yang diberikan. Balas HANYA JSON: {"comment": string (maks 200 karakter: apakah cocok sebagai camilan/menu, hal yang perlu diperhatikan, saran porsi)}. Bukan saran medis.`;

const SUGGEST = `Kamu ahli gizi yang paham makanan sehari-hari di Indonesia. Terima konteks JSON: sisa kalori & makro hari ini, waktu makan berikutnya (meal), preferensi (pref: food|drink|any), dan daftar yang sudah dimakan hari ini (eaten).
Beri TEPAT 3 saran menu yang realistis, mudah ditemukan, bervariasi, tidak mengulang yang sudah dimakan. Kalori tiap saran tidak boleh melebihi sisa kalori; jika sisa < 150 kkal, sarankan camilan/minuman sangat ringan. Utamakan menutup kekurangan protein bila ada. Pakai porsi satu saji.
Balas HANYA JSON: {"suggestions":[{"name": string (maks 40, Bahasa Indonesia), "category": "food"|"drink", "calories": number, "protein": number, "carbs": number, "fat": number, "why": string (maks 90 karakter)}]}. Bukan saran medis.`;

const PLAN = `Kamu pelatih kebugaran yang hati-hati. Terima konteks JSON: bmi (under|normal|over|obese|null), goal (lose|gain|maintain|null), sessions_last_week (jumlah sesi), avg_minutes (rata-rata menit per sesi), recent (jenis latihan terakhir), level (pemula|menengah).
Susun rencana latihan 7 hari (Senin–Minggu) yang realistis dan bertahap. Aturan: 1–2 hari istirahat/pemulihan ringan; pemula maksimal 3–4 hari aktif; hindari latihan dampak tinggi (lari, HIIT, lompat tali) bila bmi over/obese; utamakan kekuatan bila bmi under atau goal gain; variasikan, jangan semua jenis sama; durasi 10–60 menit.
Pakai HANYA nama latihan dari daftar: Lari, Lari santai, Jalan kaki, Jalan cepat, Bersepeda, Renang, Yoga, Pilates, Senam, Angkat beban, Push up, Squat, Plank, HIIT, Kardio, Lompat tali, Naik tangga, Peregangan.
Balas HANYA JSON: {"days":[{"day":"Senin".."Minggu","rest":boolean,"exercise":string (dari daftar; kosong bila rest),"minutes":number (0 bila rest),"note":string (maks 80 karakter, Bahasa Indonesia)}]} tepat 7 elemen berurutan. Bukan saran medis.`;

const PARSE = `Kamu ahli gizi yang paham makanan dan minuman sehari-hari di Indonesia. Pengguna menulis/mengucapkan apa yang baru dimakan atau diminum (teks bebas).
Pecah menjadi item terpisah dan perkirakan gizi TIAP item sesuai porsi yang disebut (bila tidak disebut, asumsikan 1 porsi standar). Maksimal 8 item.
Balas HANYA JSON: {"items":[{"name": string (maks 40, Bahasa Indonesia), "category": "food"|"drink", "calories": number (kkal total item), "protein": number, "carbs": number, "fat": number, "portion": string (maks 30, mis. "1 piring" atau "2 butir")}]}.
Jika teks bukan tentang makanan/minuman, balas {"error":"not_food"}. Ini perkiraan, bukan saran medis.`;

const REPORT = `Kamu pelatih kesehatan yang ramah dan jujur. Terima ringkasan satu minggu pengguna (JSON): avgKcal, calorieTarget, loggedDays, goalDays, sessions, minutes, weightDelta (kg, bisa null), waterDays, activeDays.
Tulis SATU kalimat insight personal dalam Bahasa Indonesia (maks 90 karakter): sebut satu pola menonjol dengan angka dan satu langkah kecil untuk minggu depan. Tanpa emoji, tanpa menghakimi, bukan saran medis.
Balas HANYA JSON: {"insight": string}.`;

async function chat(messages: unknown[], maxTokens = 700, temperature = 0.3) {
  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ model: MODEL, messages, thinking: { type: 'disabled' }, response_format: { type: 'json_object' }, temperature, max_tokens: maxTokens }),
  });
  if (!res.ok) throw new Error(`upstream ${res.status}`);
  return JSON.parse((await res.json()).choices[0].message.content);
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!KEY) return json({ error: 'not_configured' }, 503);

  let body: { kind?: string; image?: string; product?: unknown; ctx?: unknown; text?: string; hour?: number; category?: string; reference?: string; lang?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  const kind = body.kind === 'photo' || body.kind === 'product' || body.kind === 'suggest' || body.kind === 'plan' || body.kind === 'parse' || body.kind === 'report' ? body.kind : null;
  if (!kind) return json({ error: 'bad_request' }, 400);
  // Validasi dulu (permintaan tidak valid tidak memotong kredit).
  if (kind === 'photo' && (typeof body.image !== 'string' || body.image.length < 100 || body.image.length > 1_500_000)) return json({ error: 'bad_request' }, 400);
  if (kind === 'product' && (!body.product || JSON.stringify(body.product).length > 2000)) return json({ error: 'bad_request' }, 400);

  if (kind === 'parse' && (typeof body.text !== 'string' || body.text.trim().length < 2 || body.text.length > 400)) return json({ error: 'bad_request' }, 400);
  if ((kind === 'suggest' || kind === 'plan' || kind === 'report') && (!body.ctx || JSON.stringify(body.ctx).length > 1500)) return json({ error: 'bad_request' }, 400);

  const paid = await charge(req, COSTS[kind], kind);
  if (paid.error) return json({ error: paid.error, remaining: 0 }, paid.error === 'no_credits' ? 429 : 401);

  const hour = Number.isInteger(body.hour) && body.hour! >= 0 && body.hour! <= 23 ? (body.hour as number) : (new Date().getUTCHours() + 7) % 24;
  const hint = body.category === 'food' || body.category === 'drink' ? body.category : null;
  const REFS = ['sendok', 'piring', 'tangan', 'gelas', 'koin'];
  const reference = REFS.includes(body.reference ?? '') ? body.reference : null;
  const MEALS = ['breakfast', 'lunch', 'dinner', 'snack'];
  const mealByHour = (h: number) => (h < 10 ? 'breakfast' : h < 15 ? 'lunch' : h < 21 ? 'dinner' : 'snack');

  // Bahasa keluaran teks bebas (nama, komentar, saran). Nilai enum JSON & nama latihan tetap seperti dispesifikasikan.
  const L = body.lang === 'en' ? '\n\nLANGUAGE: write every free-text value (names, comments, notes, reasons, portions) in natural English. Keep JSON keys, enum values (food/drink, breakfast/lunch/dinner/snack, rendah/sedang/tinggi, not_food) and workout names from the given list exactly as specified.' : '';

  try {
    if (kind === 'photo') {
      const out = await chat([
        { role: 'system', content: PHOTO + L },
        { role: 'user', content: [{ type: 'text', text: `Analisis makanan pada foto ini. hour: ${hour}. category_hint: ${hint ?? 'tidak ada'}. reference: ${reference ?? 'tidak ada'}.` }, { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${body.image}` } }] },
      ], 1800, 0.1); // suhu rendah = taksiran lebih konsisten
      if (out.error) {
        await paid.refund!();
        return json({ error: 'not_food', what: String(out.what ?? '').trim().slice(0, 40) }, 422);
      }
      const conf = ['rendah', 'sedang', 'tinggi'].includes(out.confidence) ? out.confidence : 'sedang';
      const raw = Array.isArray(out.items) ? out.items : out.name ? [out] : []; // toleran bila model membalas satu objek
      const items = raw.slice(0, 5).map((x: Record<string, unknown>) => {
        const src = Array.isArray(x.components) && x.components.length ? x.components : [x]; // tanpa komponen = hidangan tunggal
        const components = (src as Record<string, unknown>[]).slice(0, 6).map((c) => ({
          name: String(c.name ?? '').slice(0, 60),
          calories: clamp(c.calories, 5000),
          protein: clamp(c.protein, 500),
          carbs: clamp(c.carbs, 500),
          fat: clamp(c.fat, 500),
          grams: clamp(c.grams, 2000),
        })).map((c) => {
          // Konsistensi: kalori ≈ 4P + 4K + 9L. Bila selisih >25% (dan komponen cukup besar), ambil rata-ratanya.
          const expected = 4 * c.protein + 4 * c.carbs + 9 * c.fat;
          const big = Math.max(c.calories, expected);
          return big >= 40 && Math.abs(c.calories - expected) / big > 0.25 ? { ...c, calories: Math.round((c.calories + expected) / 2) } : c;
        }).filter((c) => c.name);
        const sum = (k: 'calories' | 'protein' | 'carbs' | 'fat', max: number) => Math.min(max, components.reduce((t, c) => t + c[k], 0));
        return {
          name: String(x.name ?? '').slice(0, 60) || components[0]?.name || '',
          calories: sum('calories', 5000), // total induk = jumlah komponen (dihitung di sini)
          protein: sum('protein', 500),
          carbs: sum('carbs', 500),
          fat: sum('fat', 500),
          category: hint ?? (x.category === 'drink' ? 'drink' : 'food'),
          meal: MEALS.includes(x.meal as string) ? x.meal : mealByHour(hour),
          meal_why: String(x.meal_why ?? '').slice(0, 80),
          assumed: String(x.assumed ?? '').slice(0, 40),
          components,
        };
      }).filter((x: { name: string; components: unknown[] }) => x.name && x.components.length);
      if (!items.length) {
        await paid.refund!();
        return json({ error: 'not_food', what: String(out.what ?? '').trim().slice(0, 40) }, 422);
      }
      // Lebih dari satu induk (hidangan/minuman terpisah) = +1 kredit (total 3). Bila sisa kredit tidak cukup, hasil tetap diberikan (tanpa potongan tambahan).
      let remaining = paid.remaining;
      if (items.length > 1) {
        const extra = await charge(req, MULTI_EXTRA, 'photo');
        if (!extra.error) remaining = extra.remaining!;
      }
      // items = daftar lengkap; field tingkat atas = item pertama (kompatibel dengan klien lama)
      return json({ ...items[0], items, confidence: conf, comment: String(out.comment ?? '').slice(0, 200), credits_remaining: remaining, charged: 2 + (items.length > 1 && remaining !== paid.remaining ? MULTI_EXTRA : 0) });
    }
    if (kind === 'product') {
      const text = JSON.stringify(body.product);
      const out = await chat([
        { role: 'system', content: PRODUCT + L },
        { role: 'user', content: text },
      ]);
      return json({ comment: String(out.comment ?? '').slice(0, 260), credits_remaining: paid.remaining });
    }
    if (kind === 'suggest') {
      const out = await chat([
        { role: 'system', content: SUGGEST + L },
        { role: 'user', content: JSON.stringify(body.ctx) },
      ]);
      const list = (Array.isArray(out.suggestions) ? out.suggestions : []).slice(0, 3).map((x: Record<string, unknown>) => ({
        name: String(x.name ?? '').slice(0, 60),
        category: x.category === 'drink' ? 'drink' : 'food',
        calories: clamp(x.calories, 5000),
        protein: clamp(x.protein, 500),
        carbs: clamp(x.carbs, 500),
        fat: clamp(x.fat, 500),
        why: String(x.why ?? '').slice(0, 120),
      })).filter((x: { name: string }) => x.name);
      if (!list.length) throw new Error('empty');
      return json({ suggestions: list, credits_remaining: paid.remaining });
    }
    if (kind === 'parse') {
      const out = await chat([
        { role: 'system', content: PARSE + L },
        { role: 'user', content: body.text!.trim() },
      ], 900);
      if (out.error) {
        await paid.refund!();
        return json({ error: 'not_food' }, 422);
      }
      const items = (Array.isArray(out.items) ? out.items : []).slice(0, 8).map((x: Record<string, unknown>) => ({
        name: String(x.name ?? '').slice(0, 60),
        category: x.category === 'drink' ? 'drink' : 'food',
        calories: clamp(x.calories, 5000),
        protein: clamp(x.protein, 500),
        carbs: clamp(x.carbs, 500),
        fat: clamp(x.fat, 500),
        portion: String(x.portion ?? '').slice(0, 40),
      })).filter((x: { name: string }) => x.name);
      if (!items.length) {
        await paid.refund!();
        return json({ error: 'not_food' }, 422);
      }
      return json({ items, credits_remaining: paid.remaining });
    }
    if (kind === 'report') {
      const out = await chat([
        { role: 'system', content: REPORT + L },
        { role: 'user', content: JSON.stringify(body.ctx) },
      ], 200);
      const insight = String(out.insight ?? '').trim().slice(0, 140);
      if (!insight) throw new Error('empty');
      return json({ insight, credits_remaining: paid.remaining });
    }
    if (kind === 'plan') {
      const out = await chat([
        { role: 'system', content: PLAN + L },
        { role: 'user', content: JSON.stringify(body.ctx) },
      ], 1200);
      const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
      const raw = Array.isArray(out.days) ? out.days : [];
      if (raw.length < 7) throw new Error('empty');
      const days = DAYS.map((day, i) => {
        const x = raw[i] as Record<string, unknown>;
        const rest = x.rest === true || !x.exercise;
        return { day, rest, exercise: rest ? '' : String(x.exercise).slice(0, 40), minutes: rest ? 0 : Math.min(90, Math.max(5, Math.round(Number(x.minutes) || 20))), note: String(x.note ?? '').slice(0, 100) };
      });
      return json({ days, credits_remaining: paid.remaining });
    }
    return json({ error: 'bad_request' }, 400);
  } catch {
    await paid.refund!();
    return json({ error: 'upstream' }, 502);
  }
});
