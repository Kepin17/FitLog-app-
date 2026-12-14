import { appAlert } from '@/lib/dialog';

/** Pemakaian: `loadSomething().then(...).catch(loadFailed)` agar kegagalan jaringan tidak diam-diam. */
export const loadFailed = () => appAlert('Gagal memuat data', 'Periksa koneksi internetmu lalu coba lagi.');
