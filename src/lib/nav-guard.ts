import { router } from 'expo-router';

/** Ketukan beruntun ke tujuan yang sama (≤ 900 ms) hanya diproses sekali, agar halaman tidak menumpuk dua kali. */
const WINDOW = 900;
let last = { key: '', at: 0 };

export function pushOnce(href: Parameters<typeof router.push>[0]) {
  const key = JSON.stringify(href);
  const now = Date.now();
  if (key === last.key && now - last.at < WINDOW) return;
  last = { key, at: now };
  router.push(href);
}
