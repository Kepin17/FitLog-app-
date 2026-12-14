import { useRef, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';

import { PickerTrigger } from '@/components/date-field';
import { PickerSheet } from '@/components/picker-sheet';
import { ThemedText } from '@/components/themed-text';
import { Font, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type ScrollRef = React.ComponentRef<typeof ScrollView>;

const ITEM = 46;
const VISIBLE = 5;
const p2 = (n: number) => String(n).padStart(2, '0');

function Wheel({ count, value, onChange, testID }: { count: number; value: number; onChange: (n: number) => void; testID: string }) {
  const theme = useTheme();
  const ref = useRef<ScrollRef>(null);
  return (
    <ScrollView
      ref={ref}
      testID={testID}
      showsVerticalScrollIndicator={false}
      snapToInterval={ITEM}
      decelerationRate="fast"
      nestedScrollEnabled
      style={{ height: ITEM * VISIBLE, width: 90 }}
      contentContainerStyle={{ paddingVertical: ITEM * Math.floor(VISIBLE / 2) }}
      onLayout={() => ref.current?.scrollTo({ y: value * ITEM, animated: false })}
      onMomentumScrollEnd={(e) => onChange(Math.min(count - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM))))}
      onScrollEndDrag={(e) => onChange(Math.min(count - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.y / ITEM))))}>
      {Array.from({ length: count }, (_, i) => (
        <Pressable
          key={i}
          accessibilityRole="button"
          onPress={() => {
            onChange(i);
            ref.current?.scrollTo({ y: i * ITEM, animated: true });
          }}
          style={{ height: ITEM, alignItems: 'center', justifyContent: 'center' }}>
          <ThemedText type="heading" style={{ fontSize: i === value ? 26 : 20, color: i === value ? theme.primary : theme.textSecondary, fontVariant: ['tabular-nums'], fontFamily: i === value ? Font.bold : Font.medium }}>
            {p2(i)}
          </ThemedText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

/** Pilih jam: dua roda (jam, menit) dengan pita penanda di tengah + tombol Terapkan. Nilai berformat "HH.mm". */
export function TimeField({ label, value, onChange, error, testID }: { label: string; value: string; onChange: (v: string) => void; error?: string; testID?: string }) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const parse = (v: string) => {
    const m = /^(\d{1,2})[.:](\d{2})$/.exec(v.trim());
    return m && +m[1] < 24 && +m[2] < 60 ? { h: +m[1], m: +m[2] } : { h: 7, m: 0 };
  };
  const [draft, setDraft] = useState(parse(value));
  // `key` memaksa roda dibuat ulang (dan di-scroll ke nilai) tiap sheet dibuka.
  const [session, setSession] = useState(0);

  function show() {
    setDraft(parse(value));
    setSession((s) => s + 1);
    setOpen(true);
  }
  function now() {
    const d = new Date();
    setDraft({ h: d.getHours(), m: d.getMinutes() });
    setSession((s) => s + 1);
  }

  return (
    <>
      <PickerTrigger testID={testID} label={label} value={value || '—'} icon="clock-outline" onPress={show} error={error} />
      <PickerSheet visible={open} title="Pilih jam" testID={testID && `${testID}-sheet`} onClose={() => setOpen(false)} onApply={() => (onChange(`${p2(draft.h)}.${p2(draft.m)}`), setOpen(false))}>
        <View style={{ flexDirection: 'row' }}>
          <Pressable accessibilityRole="button" onPress={now} style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
            <ThemedText type="label" style={{ fontFamily: Font.bold, color: theme.textSecondary }}>
              Sekarang
            </ThemedText>
          </Pressable>
        </View>
        <View style={{ alignItems: 'center', justifyContent: 'center', height: ITEM * VISIBLE }}>
          <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: ITEM * Math.floor(VISIBLE / 2), height: ITEM, borderRadius: 16, backgroundColor: theme.backgroundSelected, borderWidth: 1, borderColor: theme.primaryBorder }} />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <Wheel key={`h${session}`} testID="time-hour" count={24} value={draft.h} onChange={(h) => setDraft((d) => ({ ...d, h }))} />
            <ThemedText type="title" style={{ marginTop: -4 }}>
              :
            </ThemedText>
            <Wheel key={`m${session}`} testID="time-minute" count={60} value={draft.m} onChange={(m) => setDraft((d) => ({ ...d, m }))} />
          </View>
        </View>
      </PickerSheet>
    </>
  );
}
