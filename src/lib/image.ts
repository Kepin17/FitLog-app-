import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Perkecil (lebar 1024: cukup detail untuk menaksir porsi) dan ubah ke JPEG base64 tanpa prefix; batas server 1,5 MB. */
export async function toJpegBase64(uri: string): Promise<string> {
  const img = await ImageManipulator.manipulate(uri).resize({ width: 1024 }).renderAsync();
  const out = await img.saveAsync({ format: SaveFormat.JPEG, compress: 0.7, base64: true });
  if (!out.base64) throw new Error('gagal memproses gambar');
  return out.base64;
}
