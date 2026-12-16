import { celebrate } from "@/lib/auth-mood";

/** Jembatan antara form auth dan layar Auth: sebelum pindah ke layar lain (OTP, lupa sandi), isi form memudar keluar dulu. */
let exit: ((go: () => void) => void) | null = null;

export const registerAuthExit = (f: (go: () => void) => void) => {
  exit = f;
  return () => {
    if (exit === f) exit = null;
  };
};

/** Jalankan `go` (navigasi) setelah animasi keluar selesai; tanpa layar Auth terdaftar → langsung. `celebrate`: Nyala melompat + konfeti dulu (~650 ms). */
export const leaveAuth = (go: () => void, opts?: { celebrate?: boolean }) => {
  const run = go; // navigasi langsung; transisi dari Stack (fade_from_bottom)
  if (!opts?.celebrate) return run();
  celebrate();
  setTimeout(run, 650);
};
