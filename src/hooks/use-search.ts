import { useEffect, useState } from 'react';

import { searchTerm } from '@/lib/search';

/** Cari ke database setelah berhenti mengetik (350 ms). `rows` null = sedang memuat / tidak mencari; `failed` bila gagal. */
export function useSearch<T>(q: string, fn: (term: string) => Promise<T[]>, deps = '') {
  const term = searchTerm(q);
  const [res, setRes] = useState<{ key: string; rows: T[] | null }>({ key: '', rows: null });
  const key = `${term}|${deps}`;
  useEffect(() => {
    if (!term) return;
    let live = true;
    const t = setTimeout(() => {
      fn(term).then(
        (rows) => live && setRes({ key, rows }),
        () => live && setRes({ key, rows: null }),
      );
    }, 350);
    return () => {
      live = false;
      clearTimeout(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return { term, rows: term && res.key === key ? res.rows : null, loading: !!term && res.key !== key };
}
