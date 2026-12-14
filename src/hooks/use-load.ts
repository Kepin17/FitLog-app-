import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

import { cached } from '@/lib/cache';
import { flush, useSynced } from '@/lib/outbox';
import { withTimeout } from '@/lib/supabase';

/**
 * Muat data layar: sekali saat layar tampil, lalu ulang tiap layar fokus lagi (agar berubah setelah CRUD).
 * Dengan `cacheName`, hasil disalin ke perangkat dan dipakai saat offline (`offline` true).
 * Gagal / lebih dari 15 dtk tanpa salinan → `error` true (layar menampilkan tombol coba lagi), bukan kosong selamanya.
 */
export function useLoad<T>(loader: () => Promise<T>, key?: string, cacheName?: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState(false);
  const [offline, setOffline] = useState(false);
  const synced = useSynced();
  const first = useRef(true);
  const loaderRef = useRef(loader);
  useEffect(() => {
    loaderRef.current = loader;
  });

  const run = useCallback(() => {
    const p = cacheName ? cached(`${cacheName}:${key ?? ''}`, () => loaderRef.current()) : withTimeout(loaderRef.current(), 15000).then((d) => ({ data: d, stale: false }));
    p.then(
      ({ data: d, stale }) => {
        setData(d);
        setError(false);
        setOffline(stale);
        if (!stale) flush().catch(() => {}); // koneksi pulih → kirim catatan yang tertunda
      },
      () => setError(true),
    );
  }, [cacheName, key]);

  useEffect(() => {
    run(); // juga dijalankan ulang saat `key` berubah (mis. tanggal dipilih) atau antrean offline tersinkron
  }, [run, synced]);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false; // pemuatan pertama sudah dilakukan efek di atas
        return;
      }
      run();
    }, [run]),
  );

  return { data, error: error && !data, reload: run, offline };
}
