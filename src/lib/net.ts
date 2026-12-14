/** Gagal karena jaringan/timeout (bukan error server seperti RLS atau constraint). */
export const isNetworkError = (e: unknown): boolean => /network request failed|failed to fetch|fetch failed|network error|timeout|timed out|aborted/i.test(e instanceof Error ? e.message : String(e));
