import { router, useLocalSearchParams } from 'expo-router';
import * as Location from 'expo-location';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { IconButton } from '@/components/icon-button';
import { PressableScale } from '@/components/motion';
import { ProgressRing } from '@/components/progress-ring';
import { ExercisePicker } from '@/components/exercise-picker';
import { RouteMap } from '@/components/route-map';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import type { IconName } from '@/components/icon';
import { createWorkout } from '@/db/workout';
import { localIso } from '@/lib/date';
import { addPoint, EMPTY_TRACK, formatDistance, formatPace, simplifyRoute, type Track } from '@/lib/geo';
import { formatClock, formatDurationLong } from '@/lib/format';
import { useTheme } from '@/hooks/use-theme';
import { appAlert } from '@/lib/dialog';

type Phase = 'ready' | 'running' | 'paused' | 'save';
const STATUS = { ready: 'Siap', running: 'Berjalan', paused: 'Dijeda', save: '' } as const;

function RoundButton({ icon, label, onPress, testID, big }: { icon: IconName; label: string; onPress: () => void; testID: string; big?: boolean }) {
  const theme = useTheme();
  const size = big ? 88 : 64;
  return (
    <PressableScale testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} scaleTo={0.92} style={{ width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', backgroundColor: big ? theme.primary : theme.backgroundElement, borderWidth: big ? 0 : 1, borderColor: theme.border }}>
      <Icon name={icon} size={big ? 40 : 28} color={big ? theme.onPrimary : theme.text} />
    </PressableScale>
  );
}

/** Stopwatch: durasi dihitung dari selisih timestamp (bukan jumlah tick), jeda tidak ikut dihitung. */
export default function Stopwatch() {
  const theme = useTheme();
  const [phase, setPhase] = useState<Phase>('ready');
  const params = useLocalSearchParams<{ exercise?: string }>();
  const [name, setName] = useState(params.exercise ?? ''); // dari artikel/rencana: jenis latihan terisi
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [acc, setAcc] = useState(0); // ms terkumpul sebelum segmen berjalan saat ini
  const [runStart, setRunStart] = useState(0); // Date.now() awal segmen berjalan
  const [now, setNow] = useState(0); // diperbarui interval agar tampilan bergerak
  const [startedAt, setStartedAt] = useState<string | null>(null);
  const [gps, setGps] = useState(false);
  const [track, setTrack] = useState<Track>(EMPTY_TRACK);
  const sub = useRef<Location.LocationSubscription | null>(null);
  const gap = useRef(false); // titik pertama setelah jeda: jarak selama jeda tidak dihitung

  function stopGps() {
    sub.current?.remove();
    sub.current = null;
  }
  async function startGps(): Promise<boolean> {
    const perm = await Location.requestForegroundPermissionsAsync();
    if (!perm.granted) {
      appAlert('Izin lokasi diperlukan', 'Aktifkan izin lokasi untuk mencatat jarak dan rute, atau matikan mode GPS.');
      return false;
    }
    try {
      sub.current = await Location.watchPositionAsync({ accuracy: Location.Accuracy.BestForNavigation, timeInterval: 2000, distanceInterval: 3 }, (loc) => {
        const first = gap.current;
        gap.current = false;
        setTrack((t) => addPoint(t, { lat: loc.coords.latitude, lng: loc.coords.longitude, t: loc.timestamp, acc: loc.coords.accuracy }, first));
      });
      return true;
    } catch {
      appAlert('GPS tidak tersedia', 'Pastikan layanan lokasi di perangkat menyala.');
      return false;
    }
  }

  // Layar tetap menyala selama GPS merekam (Expo Go tidak bisa merekam di latar belakang).
  useEffect(() => {
    if (!(gps && phase === 'running')) return;
    activateKeepAwakeAsync('stopwatch-gps').catch(() => {});
    return () => {
      deactivateKeepAwake('stopwatch-gps').catch(() => {});
    };
  }, [gps, phase]);
  useEffect(() => () => stopGps(), []);

  useEffect(() => {
    if (phase !== 'running') return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [phase]);

  const elapsedMs = acc + (phase === 'running' ? Math.max(0, now - runStart) : 0);
  const seconds = Math.floor(elapsedMs / 1000);

  async function start() {
    if (!name.trim()) return setError('Jenis latihan wajib diisi');
    if (name.trim().length > 60) return setError('Jenis latihan maksimal 60 karakter');
    setError(undefined);
    if (gps) {
      gap.current = phase === 'paused';
      if (!(await startGps())) {
        setGps(false);
        return;
      }
    }
    const t = Date.now();
    setStartedAt((s) => s ?? localIso());
    setRunStart(t);
    setNow(t);
    setPhase('running');
  }
  function pause() {
    stopGps();
    setAcc((a) => a + Date.now() - runStart);
    setPhase('paused');
  }
  function finish() {
    stopGps();
    const total = acc + (phase === 'running' ? Date.now() - runStart : 0);
    if (total < 1000) {
      setAcc(0);
      setStartedAt(null);
      setPhase('ready');
      return appAlert('Durasi terlalu singkat', 'Durasi minimal 1 detik.');
    }
    setAcc(total);
    setPhase('save');
  }
  function back() {
    if (phase === 'ready') return router.back();
    appAlert('Buang sesi ini?', 'Durasi yang sudah berjalan tidak akan disimpan.', [
      { text: 'Lanjutkan', style: 'cancel' },
      { text: 'Buang', style: 'destructive', onPress: () => router.back() },
    ]);
  }

  async function save() {
    if (notes.trim().length > 200) return setError('Catatan maksimal 200 karakter');
    setSaving(true);
    try {
      await createWorkout({
        date: startedAt!,
        startedAt,
        name: name.trim(),
        seconds: Math.max(1, Math.round(acc / 1000)),
        notes: notes.trim() || null,
        distanceM: gps && track.distance > 0 ? Math.round(track.distance) : null,
        route: gps && track.pts.length >= 2 ? simplifyRoute(track.pts) : null,
      });
      appAlert('Latihan tersimpan', 'Sesi tercatat di ringkasan mingguan.', [{ text: 'Selesai', onPress: () => router.back() }], { cancelable: false });
    } catch {
      appAlert('Gagal menyimpan data. Coba lagi.');
    } finally {
      setSaving(false);
    }
  }

  const hasRoute = gps && track.pts.length >= 2;
  const pace = formatPace(track.distance, seconds);

  const header = (title: string, sub: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
      <IconButton testID="stopwatch-back" icon="close" label="Tutup" onPress={back} />
      <View style={{ flex: 1, gap: 2 }}>
        <ThemedText type="title" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32 }}>
          {title}
        </ThemedText>
        <ThemedText type="label" themeColor="textSecondary">
          {sub}
        </ThemedText>
      </View>
    </View>
  );

  const stat = (label: string, value: string, testID: string) => (
    <Card testID={testID} style={{ flex: 1, alignItems: 'center', gap: 2, paddingVertical: Spacing.three }}>
      <ThemedText type="caption" themeColor="textSecondary" style={{ fontFamily: Font.bold, letterSpacing: 0.5 }}>
        {label}
      </ThemedText>
      <ThemedText type="heading" style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </ThemedText>
    </Card>
  );

  if (phase === 'save') {
    const total = Math.max(1, Math.round(acc / 1000));
    return (
      <Screen scroll>
        {header('Simpan sesi', 'Ringkasan latihanmu')}
        <View style={{ flexDirection: 'row', gap: Spacing.three }}>
          {stat('DURASI', formatClock(total), 'stopwatch-save-duration')}
          {hasRoute ? stat('JARAK', formatDistance(track.distance), 'stopwatch-save-distance') : null}
          {hasRoute ? stat('PACE /KM', formatPace(track.distance, total) ?? '--', 'stopwatch-save-pace') : null}
        </View>
        {hasRoute ? <RouteMap testID="stopwatch-save-route" route={simplifyRoute(track.pts)} height={200} seconds={total} /> : null}
        <TextField testID="stopwatch-save-name" label="Jenis latihan" value={name} onChangeText={setName} maxLength={60} />
        <TextField testID="stopwatch-save-notes" label="Catatan opsional" placeholder="Tulis catatan latihan" maxLength={200} value={notes} onChangeText={setNotes} error={error} />
        <View style={{ gap: Spacing.two, marginTop: 'auto', paddingTop: Spacing.three }}>
          <Button testID="stopwatch-save" label="Simpan latihan" onPress={save} loading={saving} />
          <Button variant="secondary" label="Kembali" onPress={() => setPhase('paused')} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      {header('Stopwatch', phase === 'ready' ? 'Catat durasi, jarak, dan rute' : name)}

      <View style={{ alignItems: 'center', paddingVertical: Spacing.two }}>
        <ProgressRing value={phase === 'ready' ? 0 : (seconds % 60) + 1} max={60} size={250} stroke={12}>
          <ThemedText testID="stopwatch-time" accessibilityLabel={formatDurationLong(seconds)} style={{ fontFamily: Font.bold, fontSize: 52, lineHeight: 60, letterSpacing: -1, fontVariant: ['tabular-nums'] }}>
            {formatClock(seconds)}
          </ThemedText>
          <View style={{ marginTop: 6, backgroundColor: theme.backgroundSelected, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 5 }}>
            <ThemedText type="label" themeColor={phase === 'running' ? 'primary' : 'textSecondary'} style={{ fontFamily: Font.bold }}>
              {STATUS[phase]}
            </ThemedText>
          </View>
        </ProgressRing>
      </View>

      {phase === 'ready' ? (
        <View style={{ flex: 1, gap: Spacing.three }}>
          <ExercisePicker testID="stopwatch-name" value={name} onChange={setName} error={error} />
          <Pressable testID="stopwatch-gps" accessibilityRole="switch" accessibilityState={{ checked: gps }} onPress={() => setGps((g) => !g)} style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three, padding: Spacing.three, borderRadius: 20, borderWidth: 1, borderColor: gps ? theme.primary : theme.border, backgroundColor: theme.backgroundElement }}>
            <Icon name="map-marker-path" size={24} color={gps ? theme.primary : theme.textSecondary} />
            <View style={{ flex: 1 }}>
              <ThemedText type="body" style={{ fontFamily: Font.bold }}>
                Lacak jarak & rute (GPS)
              </ThemedText>
              <ThemedText type="caption" themeColor="textSecondary">
                Layar tetap menyala selama merekam. Gunakan di luar ruangan.
              </ThemedText>
            </View>
            <View style={{ width: 44, height: 26, borderRadius: 13, padding: 3, backgroundColor: gps ? theme.primary : theme.track, alignItems: gps ? 'flex-end' : 'flex-start' }}>
              <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: gps ? theme.onPrimary : theme.textSecondary }} />
            </View>
          </Pressable>
          <View style={{ marginTop: 'auto', paddingTop: Spacing.three }}>
            <Button testID="stopwatch-start" label="Mulai" onPress={start} />
          </View>
        </View>
      ) : (
        <View style={{ flex: 1, gap: Spacing.three }}>
          {gps ? (
            <View style={{ gap: Spacing.three }}>
              <View style={{ flexDirection: 'row', gap: Spacing.three }}>
                {stat('JARAK', formatDistance(track.distance), 'stopwatch-distance')}
                {stat('PACE /KM', pace ?? '--', 'stopwatch-pace')}
              </View>
              {hasRoute ? (
                <RouteMap testID="stopwatch-route" route={simplifyRoute(track.pts)} height={180} live />
              ) : (
                <ThemedText type="caption" themeColor="textSecondary" style={{ textAlign: 'center' }}>
                  {phase === 'running' ? 'Mencari sinyal GPS… mulailah bergerak.' : 'Dijeda.'}
                </ThemedText>
              )}
            </View>
          ) : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.five, marginTop: 'auto', paddingTop: Spacing.three }}>
            <RoundButton icon="stop" label="Selesai" onPress={finish} testID="stopwatch-finish" />
            {phase === 'running' ? <RoundButton big icon="pause" label="Jeda" onPress={pause} testID="stopwatch-pause" /> : <RoundButton big icon="play" label="Lanjutkan" onPress={start} testID="stopwatch-resume" />}
          </View>
        </View>
      )}
    </Screen>
  );
}
