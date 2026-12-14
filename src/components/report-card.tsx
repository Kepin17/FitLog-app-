import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { ThemedText } from '@/components/themed-text';
import { Font } from '@/constants/theme';
import { formatNumber } from '@/lib/format';
import type { WeeklyReport } from '@/lib/report';

const W = ['S', 'S', 'R', 'K', 'J', 'S', 'M']; // Senin → Minggu
// Warna tetap (tidak ikut tema) agar hasil share seragam.
const C = { paper: '#FBF8F3', line: '#E7E1D6', ink: '#1F2933', mute: '#7B8794', accent: '#0F766E', accentSoft: '#CBE5E0' };

/** Orang berlari gaya sketsa garis (doodle). */
function Runner({ size = 96 }: { size?: number }) {
  const p = { stroke: C.ink, strokeWidth: 3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Circle cx="68" cy="26" r="11" {...p} />
      <Path d="M60 19c3-5 11-6 15-1" {...p} strokeWidth={2.5} />
      <Path d="M62 40 54 70" {...p} />
      <Path d="M61 46 78 54 90 46" {...p} />
      <Path d="M61 46 46 54 36 66" {...p} />
      <Path d="M54 70 72 82 70 104" {...p} />
      <Path d="M54 70 38 86 22 84" {...p} />
      <Path d="M66 106h10" {...p} />
      <Path d="M16 90h12M10 76h14M20 62h12" stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
      <Path d="M92 22l3 6 6 3-6 3-3 6-3-6-6-3 6-3z" stroke={C.accent} strokeWidth={2} strokeLinejoin="round" fill="none" />
      <Path d="M8 108c20 4 60 4 104 0" stroke={C.line} strokeWidth={3} strokeLinecap="round" />
    </Svg>
  );
}

function Stat({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <View style={{ flex: 1, gap: 2 }}>
      <ThemedText style={{ color: C.ink, fontFamily: Font.bold, fontSize: 24, lineHeight: 30 }}>
        {value}
        {unit ? <ThemedText style={{ color: C.mute, fontSize: 13 }}>{` ${unit}`}</ThemedText> : null}
      </ThemedText>
      <ThemedText style={{ color: C.mute, fontSize: 12 }}>{label}</ThemedText>
    </View>
  );
}

const Rule = () => <View style={{ height: 1, backgroundColor: C.line }} />;

/** Kartu putih-krem minimalis yang ditangkap jadi gambar untuk dibagikan. */
export function ReportCard({ r, range, name, insight }: { r: WeeklyReport; range: string; name: string; insight?: string }) {
  const max = Math.max(r.calorieTarget, ...r.days.map((d) => d.kcal));
  const wd = r.weightDelta;
  const weightLabel = wd == null ? 'Berat badan' : wd === 0 ? 'Berat · stabil' : `Berat · ${wd > 0 ? '+' : '−'}${String(Math.abs(wd)).replace('.', ',')} kg`;
  return (
    <View style={{ width: 340, padding: 24, gap: 18, borderRadius: 28, backgroundColor: C.paper, borderWidth: 1, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ flex: 1, gap: 6 }}>
          <ThemedText style={{ color: C.accent, fontSize: 12, letterSpacing: 1.5, fontFamily: Font.bold }}>LAPORAN MINGGUAN</ThemedText>
          <ThemedText style={{ color: C.mute, fontSize: 14 }}>{`${range} · ${name}`}</ThemedText>
          <ThemedText style={{ color: C.ink, fontFamily: Font.bold, fontSize: 24, lineHeight: 30, marginTop: 4 }}>{r.headline}</ThemedText>
        </View>
        <Runner />
      </View>

      {insight ? (
        <View style={{ borderLeftWidth: 3, borderLeftColor: C.accent, paddingLeft: 12 }}>
          <ThemedText style={{ color: C.ink, fontSize: 14, lineHeight: 20 }}>{insight}</ThemedText>
        </View>
      ) : null}

      <Rule />

      <View style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <ThemedText style={{ color: C.ink, fontFamily: Font.bold, fontSize: 30, lineHeight: 36 }}>
            {formatNumber(r.avgKcal)}
            <ThemedText style={{ color: C.mute, fontSize: 13 }}> kkal/hari</ThemedText>
          </ThemedText>
          <ThemedText style={{ color: C.mute, fontSize: 12 }}>{`${r.goalDays} hari sesuai target`}</ThemedText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height: 64 }}>
          {r.days.map((d, i) => (
            <View key={d.date} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
              <View style={{ flex: 1, width: '100%', justifyContent: 'flex-end' }}>
                <View style={{ height: Math.max(4, (d.kcal / max) * 44), borderRadius: 6, backgroundColor: d.hit ? C.accent : C.accentSoft }} />
              </View>
              <ThemedText style={{ color: C.mute, fontSize: 11 }}>{W[i]}</ThemedText>
            </View>
          ))}
        </View>
      </View>

      <Rule />

      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Stat value={String(r.sessions)} unit="sesi" label={`Latihan · ${r.minutes} mnt${r.km ? ` · ${r.km} km` : ''}`} />
        <Stat value={r.weightNow != null ? String(r.weightNow).replace('.', ',') : '–'} unit="kg" label={weightLabel} />
      </View>
      <View style={{ flexDirection: 'row', gap: 16 }}>
        <Stat value={`${r.waterDays}/7`} label="Hari target air" />
        <Stat value={`${r.activeDays}/7`} label="Hari aktif" />
      </View>

      <ThemedText style={{ color: C.mute, fontSize: 11, textAlign: 'center', letterSpacing: 1 }}>FITLOG · Hidup sehat dimulai dari langkah kecil</ThemedText>
    </View>
  );
}
