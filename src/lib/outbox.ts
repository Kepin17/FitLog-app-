import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import { useSyncExternalStore } from 'react';

import { isNetworkError } from '@/lib/net';
import { ok, supabase, userId, withTimeout } from '@/lib/supabase';
import { showToast } from '@/lib/toast';

type Op = { id: string; uid: string; table: string; rows: Record<string, unknown>[]; onConflict?: string };

const KEY = 'fitlog.outbox';
let ops: Op[] = [];
let synced = 0; // naik tiap ada catatan yang berhasil disinkronkan (layar memuat ulang)
let syncing = false;
let loaded: Promise<void> | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

function load() {
  loaded ??= AsyncStorage.getItem(KEY).then((raw) => {
    if (raw) ops = [...(JSON.parse(raw) as Op[]), ...ops];
    emit();
  });
  return loaded;
}
const persist = () => AsyncStorage.setItem(KEY, JSON.stringify(ops)).catch(() => {});
const send = async (o: Pick<Op, 'table' | 'rows' | 'onConflict'>) => {
  const q = supabase.from(o.table as never);
  ok(await withTimeout(Promise.resolve(o.onConflict ? q.upsert(o.rows as never, { onConflict: o.onConflict }) : q.insert(o.rows as never)), 12000));
};

/**
 * Tulis ke database; bila gagal karena jaringan, simpan di antrean perangkat dan sinkronkan nanti.
 * Hanya untuk penambahan (insert/upsert). Mengembalikan 'queued' bila tertunda.
 */
export async function writeOrQueue(table: string, rows: Record<string, unknown>[], onConflict?: string): Promise<'sent' | 'queued'> {
  try {
    await send({ table, rows, onConflict });
    return 'sent';
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    await load();
    ops.push({ id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, uid: await userId(), table, rows, onConflict });
    persist();
    emit();
    showToast('cloud-upload-outline', 'Disimpan offline', 'Akan disinkronkan otomatis saat tersambung.');
    return 'queued';
  }
}

/** Kirim antrean milik pengguna ini; berhenti di kegagalan jaringan pertama. Mengembalikan jumlah operasi yang berhasil. */
export async function flush(): Promise<number> {
  if (syncing) return 0;
  syncing = true;
  let done = 0;
  try {
    await load();
    const uid = await userId();
    for (const o of ops.filter((x) => x.uid === uid)) {
      try {
        await send(o);
      } catch (e) {
        if (isNetworkError(e)) break;
        // ditolak server (mis. data tidak valid): buang agar tidak menyumbat antrean
      }
      ops = ops.filter((x) => x.id !== o.id);
      done++;
    }
    if (done) {
      synced++;
      persist();
      emit();
    }
  } catch {
    /* belum masuk / tidak ada koneksi */
  } finally {
    syncing = false;
  }
  return done;
}

AppState.addEventListener('change', (s) => {
  if (s === 'active') flush().catch(() => {});
});

const sub = (f: () => void) => {
  subs.add(f);
  load().catch(() => {});
  return () => subs.delete(f);
};
export const usePending = () => useSyncExternalStore(sub, () => ops.length);
export const useSynced = () => useSyncExternalStore(sub, () => synced);
