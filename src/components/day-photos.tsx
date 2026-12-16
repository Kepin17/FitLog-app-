import { Image } from 'expo-image';
import { useCallback, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, View } from 'react-native';
import { useFocusEffect } from 'expo-router';

import { Card } from '@/components/card';
import { confirmDelete } from '@/components/confirm-delete';
import { Icon } from '@/components/icon';
import { PhotoViewer } from '@/components/photo-viewer';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatDateLong } from '@/lib/date';
import { appAlert } from '@/lib/dialog';
import { pushOnce } from '@/lib/nav-guard';
import { pickPhoto } from '@/lib/pick-photo';
import { deletePhoto, listPhotosByDate, photoError, uploadPhoto, type Photo } from '@/lib/progress-photo';
import { showToast } from '@/lib/toast';

const SIZE = 104;

/** Foto progres pada satu tanggal (di detail berat): tambah, lihat, hapus, dan jalan pintas ke galeri/bandingkan. */
export function DayPhotos({ date }: { date: string }) {
  const theme = useTheme();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [view, setView] = useState<Photo | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    listPhotosByDate(date).then(setPhotos, () => setPhotos([]));
  }, [date]);
  useFocusEffect(load);

  async function add(source: 'camera' | 'library') {
    if (busy) return;
    const uri = await pickPhoto(source);
    if (!uri) return;
    setBusy(true);
    try {
      const p = await uploadPhoto(uri, date);
      setPhotos((l) => [p, ...(l ?? [])]);
      showToast('image-check-outline', 'Foto tersimpan');
    } catch (e) {
      appAlert('Gagal menyimpan', (e as Error).message || photoError(null));
    }
    setBusy(false);
  }

  async function remove(p: Photo) {
    if (!(await confirmDelete(`foto ${formatDateLong(p.date)}`, 'Hapus'))) return;
    try {
      await deletePhoto(p.id);
      setPhotos((l) => (l ?? []).filter((x) => x.id !== p.id));
      setView(null);
    } catch (e) {
      appAlert('Gagal menghapus', (e as Error).message || photoError(null));
    }
  }

  const tile = { width: SIZE, height: Math.round(SIZE * 1.25), borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement } as const;
  return (
    <Card testID="weight-photos-card" style={{ gap: Spacing.three }}>
      <ThemedText type="caption" themeColor="primary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
        FOTO PROGRES
      </ThemedText>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: Spacing.two }}>
        {(photos ?? []).map((p) => (
          <Pressable key={p.id} testID={`weight-photo-${p.id}`} accessibilityRole="button" accessibilityLabel={formatDateLong(p.date)} onPress={() => setView(p)}>
            <Image source={{ uri: p.url }} style={tile} contentFit="cover" recyclingKey={String(p.id)} />
          </Pressable>
        ))}
        <Pressable testID="weight-photo-camera" accessibilityRole="button" accessibilityLabel="Foto sekarang" disabled={busy} onPress={() => add('camera')} style={tile}>
          {busy ? <ActivityIndicator color={theme.primary} /> : <Icon name="camera-plus-outline" size={28} color={theme.primary} />}
        </Pressable>
        <Pressable testID="weight-photo-library" accessibilityRole="button" accessibilityLabel="Pilih dari galeri" disabled={busy} onPress={() => add('library')} style={tile}>
          <Icon name="image-plus" size={28} color={theme.primary} />
        </Pressable>
      </ScrollView>
      {photos && photos.length === 0 ? (
        <ThemedText type="caption" themeColor="textSecondary">
          Belum ada foto untuk tanggal ini. Foto membantumu melihat perubahan tubuh di samping angka timbangan.
        </ThemedText>
      ) : null}
      <Pressable testID="weight-photos-all" accessibilityRole="link" onPress={() => pushOnce('/progress-photos')} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.one, minHeight: 36 }}>
        <ThemedText type="label" themeColor="primary" style={{ fontFamily: Font.bold }}>
          Semua foto & bandingkan
        </ThemedText>
        <Icon name="chevron-right" size={18} color={theme.primary} />
      </Pressable>
      <PhotoViewer photo={view} onClose={() => setView(null)} onDelete={remove} />
    </Card>
  );
}
