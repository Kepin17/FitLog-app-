import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Kunci tidak pernah ada di aplikasi. Atur lewat:
//   supabase secrets set DEEPSEEK_API_KEY=... DEEPSEEK_MODEL=deepseek-flash
const KEY = Deno.env.get('DEEPSEEK_API_KEY');
const MODEL = Deno.env.get('DEEPSEEK_MODEL') ?? 'deepseek-flash';
const BASE = Deno.env.get('DEEPSEEK_BASE_URL') ?? 'https://api.deepseek.com';

const COST = 2; // kredit per analisis

/** Potong kredit atas nama pengguna (JWT dari request). Atomik di database; null = tidak boleh. */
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

const SYSTEM = `Kamu pelatih kebugaran yang ramah untuk aplikasi pencatat makanan, latihan, dan berat badan.
Terima ringkasan 7 hari terakhir pengguna (JSON) dan beri analisis singkat dalam Bahasa Indonesia, nada suportif, tanpa menghakimi.
Hanya gunakan angka dari data; jangan mengarang. Bukan saran medis; jangan beri diagnosis atau diet ekstrem.
Balas HANYA JSON: {"headline": string (maks 60 karakter), "insights": [string, string, string] (tiap maks 140 karakter), "tip": string (satu langkah konkret, maks 140 karakter)}.`;

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!KEY) return json({ error: 'not_configured' }, 503);

  let stats: unknown;
  let lang = 'id';
  try {
    const b = await req.json();
    stats = b.stats;
    lang = b.lang === 'en' ? 'en' : 'id';
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const text = JSON.stringify(stats ?? null);
  if (!stats || text.length > 4000) return json({ error: 'bad_request' }, 400);

  const paid = await charge(req, COST, 'insights');
  if (paid.error) return json({ error: paid.error, remaining: 0 }, paid.error === 'no_credits' ? 429 : 401);
  const refund = () => paid.refund!();
  const L = lang === 'en' ? '\n\nLANGUAGE: write every text value (headline, insights, tip) in natural English. Keep the JSON keys exactly as specified.' : '';

  const res = await fetch(`${BASE}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: 'system', content: SYSTEM + L },
        { role: 'user', content: text },
      ],
      thinking: { type: 'disabled' },
      response_format: { type: 'json_object' },
      temperature: 0.4,
      max_tokens: 600,
    }),
  });
  if (!res.ok) {
    await refund();
    return json({ error: 'upstream', status: res.status }, 502);
  }

  try {
    const content = (await res.json()).choices[0].message.content;
    const out = JSON.parse(content);
    if (typeof out.headline !== 'string' || !Array.isArray(out.insights) || typeof out.tip !== 'string') throw new Error('shape');
    return json({ headline: out.headline, insights: out.insights.slice(0, 3).map(String), tip: out.tip, credits_remaining: paid.remaining });
  } catch {
    await refund();
    return json({ error: 'bad_output' }, 502);
  }
});
