import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'jsr:@supabase/supabase-js@2';

// Kode cadangan 2FA: disimpan sebagai hash, sekali pakai. Memakai satu kode = 2FA dimatikan (pengguna mengatur ulang sendiri).
const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // tanpa 0/O/1/I
const COUNT = 8;
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60_000;

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const norm = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
async function hash(uid: string, code: string) {
  const d = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${uid}:${norm(code)}`));
  return Array.from(new Uint8Array(d), (b) => b.toString(16).padStart(2, '0')).join('');
}
function newCode() {
  const r = crypto.getRandomValues(new Uint8Array(10));
  const s = Array.from(r, (b) => ALPHABET[b % 32]).join('');
  return `${s.slice(0, 5)}-${s.slice(5)}`;
}
const aalOf = (req: Request) => {
  try {
    const p = (req.headers.get('Authorization') ?? '').split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(p)).aal as string;
  } catch {
    return '';
  }
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const url = Deno.env.get('SUPABASE_URL')!;
  const user = createClient(url, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } });
  const { data: u } = await user.auth.getUser();
  const uid = u.user?.id;
  if (!uid) return json({ error: 'auth' }, 401);
  const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!);
  let b: { action?: string; code?: string };
  try {
    b = await req.json();
  } catch {
    return json({ error: 'bad_request' }, 400);
  }
  const factors = async () => ((await admin.auth.admin.mfa.listFactors({ userId: uid })).data?.factors ?? []).filter((f) => f.status === 'verified');

  if (b.action === 'status') {
    const has = (await factors()).length > 0;
    if (!has) await admin.from('mfa_backup_code').delete().eq('user_id', uid); // 2FA mati → kode lama tidak berlaku
    const { count } = await admin.from('mfa_backup_code').select('id', { count: 'exact', head: true }).eq('user_id', uid);
    return json({ remaining: has ? (count ?? 0) : 0 });
  }

  if (b.action === 'generate') {
    // Hanya sesi yang sudah lolos 2FA (aal2) pada akun ber-2FA.
    if (!(await factors()).length || aalOf(req) !== 'aal2') return json({ error: 'aal2_required' }, 403);
    const codes = Array.from({ length: COUNT }, newCode);
    await admin.from('mfa_backup_code').delete().eq('user_id', uid);
    const { error } = await admin.from('mfa_backup_code').insert(await Promise.all(codes.map(async (c) => ({ user_id: uid, code_hash: await hash(uid, c) }))));
    return error ? json({ error: 'db_failed' }, 500) : json({ codes });
  }

  if (b.action === 'use') {
    const code = norm(b.code ?? '');
    if (code.length !== 10) return json({ error: 'invalid' }, 400);
    const { data: a } = await admin.from('mfa_backup_attempt').select('fails, window_start').eq('user_id', uid).maybeSingle();
    const fresh = !a || Date.now() - new Date(a.window_start).getTime() > WINDOW_MS;
    const fails = fresh ? 0 : a!.fails;
    if (fails >= MAX_FAILS) return json({ error: 'locked' }, 429);
    const { data: hit } = await admin.from('mfa_backup_code').select('id').eq('user_id', uid).eq('code_hash', await hash(uid, code)).maybeSingle();
    if (!hit) {
      await admin.from('mfa_backup_attempt').upsert({ user_id: uid, fails: fails + 1, window_start: fresh ? new Date().toISOString() : a!.window_start });
      return json({ error: 'invalid' }, 400);
    }
    await admin.from('mfa_backup_code').delete().eq('user_id', uid); // sekali pakai, semua kode hangus
    await admin.from('mfa_backup_attempt').delete().eq('user_id', uid);
    for (const f of await factors()) await admin.auth.admin.mfa.deleteFactor({ id: f.id, userId: uid });
    return json({ ok: true });
  }
  return json({ error: 'bad_request' }, 400);
});
