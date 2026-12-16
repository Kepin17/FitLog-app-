/** Kata cari siap pakai untuk `ilike`: dipangkas, karakter khusus (% _ \ , ( ) *) dibuang. Kosong bila < 2 huruf. */
export function searchTerm(q: string): string {
  const t = q.replace(/[%_\\,()*]/g, ' ').replace(/\s+/g, ' ').trim();
  return t.length >= 2 ? t : '';
}
