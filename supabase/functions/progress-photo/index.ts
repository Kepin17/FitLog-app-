import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Kunci & folder tidak pernah ada di aplikasi. Atur lewat:
//   supabase secrets set FIVEMANAGE_API_KEY=... FIVEMANAGE_FOLDER=fitlog --project-ref <project-ref>
const KEY = Deno.env.get('FIVEMANAGE_API_KEY');
const FOLDER = (Deno.env.get('FIVEMANAGE_FOLDER') ?? 'fitlog').replace(/[^\w\-/]/g, '').replace(/^\/+|\/+$/g, '') || 'fitlog';
const API = 'https://api.fivemanage.com/api/v3/file';
const MAX_BYTES = 2_500_000;
const MAX_PHOTOS = 200;

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

/** WebP = "RIFF" .... "WEBP"; tolak format lain agar hanya file ringan yang tersimpan. */
const isWebp = (b: Uint8Array) => b.length > 12 && String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (!KEY) return json({ error: 'not_configured' }, 503);

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data: u } = await db.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return json({ error: 'auth' }, 401);
  // Insert/hapus baris memakai service role (tabel hanya mengizinkan pengguna membaca/mengubah catatan).
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);

  let b: { action?: string; base64?: string; date?: string; note?: string; id?: number };
  try {
    b = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }

  if (b.action === 'delete') {
    const { data: row } = await db.from('progress_photo').select('id, file_id').eq('id', Number(b.id)).maybeSingle();
    if (!row) return json({ error: 'not_found' }, 404);
    const r = await fetch(`${API}/${encodeURIComponent(row.file_id)}`, { method: 'DELETE', headers: { Authorization: KEY } });
    if (!r.ok && r.status !== 404) return json({ error: 'storage_failed' }, 502);
    const { error } = await admin.from('progress_photo').delete().eq('id', row.id).eq('user_id', uid);
    return error ? json({ error: 'db_failed' }, 500) : json({ ok: true });
  }

  if (b.action !== 'upload') return json({ error: 'bad_request' }, 400);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date ?? '')) return json({ error: 'bad_date' }, 400);
  const note = typeof b.note === 'string' ? b.note.trim().slice(0, 120) || null : null;
  let bytes: Uint8Array;
  try {
    bytes = Uint8Array.from(atob(b.base64 ?? ''), (c) => c.charCodeAt(0));
  } catch {
    return json({ error: 'bad_image' }, 400);
  }
  if (bytes.length > MAX_BYTES) return json({ error: 'too_large' }, 413);
  if (!isWebp(bytes)) return json({ error: 'not_webp' }, 400);

  const { count } = await db.from('progress_photo').select('id', { count: 'exact', head: true });
  if ((count ?? 0) >= MAX_PHOTOS) return json({ error: 'limit' }, 409);

  const form = new FormData();
  form.append('file', new Blob([bytes], { type: 'image/webp' }), `${b.date}-${Date.now()}.webp`);
  form.append('path', `${FOLDER}/${uid}`);
  form.append('filename', `${b.date}-${Date.now()}.webp`);
  const up = await fetch(API, { method: 'POST', headers: { Authorization: KEY }, body: form });
  const out = await up.json().catch(() => null);
  const url = out?.data?.url as string | undefined;
  const fileId = out?.data?.id as string | undefined;
  if (!up.ok || !url || !fileId) return json({ error: 'storage_failed' }, 502);

  const { data: row, error } = await admin.from('progress_photo').insert({ user_id: uid, date: b.date, url, file_id: fileId, note }).select('id, date, url, note, created_at').single();
  if (error) {
    await fetch(`${API}/${encodeURIComponent(fileId)}`, { method: 'DELETE', headers: { Authorization: KEY } }).catch(() => {}); // jangan tinggalkan file yatim
    return json({ error: 'db_failed' }, 500);
  }
  return json({ photo: row });
});
