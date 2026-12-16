import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { photoError, type Photo } from '@/lib/photo-util';
import { invokeFn, ok, supabase } from '@/lib/supabase';

export { orderPair, photoError, photoProgress, weightNear, type Photo } from '@/lib/photo-util';

/** Semua format (HEIC/PNG/JPEG…) → WebP lebar maks 1080 px, kualitas 0,8 (≈ 100–250 KB), base64 tanpa prefix. */
export async function toWebpBase64(uri: string): Promise<string> {
  const img = await ImageManipulator.manipulate(uri).resize({ width: 1080 }).renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.WEBP, compress: 0.8, base64: true });
  if (!out.base64) throw new Error('gagal memproses gambar');
  return out.base64;
}

export async function listPhotos(): Promise<Photo[]> {
  return ok(await supabase.from('progress_photo').select('id, date, url, note, created_at').order('date', { ascending: false }).order('id', { ascending: false }).limit(200)) as Photo[];
}

export async function listPhotosByDate(date: string): Promise<Photo[]> {
  return ok(await supabase.from('progress_photo').select('id, date, url, note, created_at').eq('date', date).order('id', { ascending: false })) as Photo[];
}

async function call(body: object, ms: number) {
  const { status, data } = await invokeFn('progress-photo', body, ms);
  const d = data as { error?: string; photo?: Photo } | null;
  if (status !== 200 || !d) throw new Error(photoError(d?.error));
  return d;
}

export async function uploadPhoto(uri: string, date: string): Promise<Photo> {
  const base64 = await toWebpBase64(uri);
  return (await call({ action: 'upload', base64, date }, 60000)).photo as Photo;
}

export const deletePhoto = async (id: number): Promise<void> => void (await call({ action: 'delete', id }, 20000));
