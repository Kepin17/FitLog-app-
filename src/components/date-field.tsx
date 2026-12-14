import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Icon, type IconName } from '@/components/icon';
import { PickerSheet } from '@/components/picker-sheet';
import { ThemedText } from '@/components/themed-text';
import { Font, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { monthGrid, shiftMonth } from '@/lib/calendar';
import { addDays, dateKey, formatDateLong, MONTHS, parseDateKey } from '@/lib/date';

const WEEK = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

/** Kotak field bergaya TextField yang menampilkan nilai dan membuka sheet saat diketuk. */
export function PickerTrigger({ label, value, icon, onPress, error, testID }: { label: string; value: string; icon: IconName; onPress: () => void; error?: string; testID?: string }) {
  const theme = useTheme();
  return (
    <View style={{ gap: Spacing.one }}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${value}`}
        onPress={onPress}
        style={({ pressed }) => ({
          flexDirection: 'row',
          alignItems: 'center',
          gap: Spacing.two + Spacing.one,
          paddingHorizontal: Spacing.three,
          paddingVertical: Spacing.two,
          minHeight: 62,
          borderRadius: Radius.lg,
          borderWidth: 1,
          borderColor: error ? theme.danger : theme.border,
          backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement,
        })}>
        <Icon name={icon} size={20} color={theme.primary} />
        <View style={{ flex: 1 }}>
          <ThemedText type="caption" themeColor="textSecondary">
            {label}
          </ThemedText>
          <ThemedText type="body" numberOfLines={1}>
            {value}
          </ThemedText>
        </View>
        <Icon name="chevron-down" size={18} color={theme.textSecondary} />
      </Pressable>
      {error ? (
        <ThemedText type="label" themeColor="danger">
          {error}
        </ThemedText>
      ) : null}
    </View>
  );
}

type Props = { label: string; value: string; onChange: (key: string) => void; max?: string; min?: string; testID?: string };

/** Pilih tanggal: kalender bulanan (Senin pertama, Minggu merah, hari ini hijau, tanggal di luar batas abu-abu) + tombol Terapkan. */
export function DateField({ label, value, onChange, max = dateKey(), min, testID }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(value);
  const [view, setView] = useState(() => {
    const d = parseDateKey(value);
    return { year: d.getFullYear(), month: d.getMonth() };
  });
  const today = dateKey();

  function show() {
    const d = parseDateKey(value);
    setDraft(value);
    setView({ year: d.getFullYear(), month: d.getMonth() });
    setOpen(true);
  }
  const disabled = (k: string) => k > max || (min != null && k < min);
  const canPrev = !min || dateKey(new Date(view.year, view.month, 1)) > min;
  const canNext = dateKey(new Date(view.year, view.month + 1, 1)) <= max;
  const jump = (k: string) => {
    const d = parseDateKey(k);
    setDraft(k);
    setView({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <>
      <PickerTrigger testID={testID} label={label} value={formatDateLong(value)} icon="calendar-month-outline" onPress={show} />
      <PickerSheet visible={open} title="Pilih tanggal" testID={testID && `${testID}-sheet`} onClose={() => setOpen(false)} onApply={() => (onChange(draft), setOpen(false))}>
        <View style={{ flexDirection: 'row', gap: Spacing.two }}>
          {[
            { k: today, l: 'Hari ini' },
            { k: addDays(today, -1), l: 'Kemarin' },
          ]
            .filter((p) => !disabled(p.k))
            .map((p) => {
              const on = draft === p.k;
              return (
                <Pressable key={p.l} accessibilityRole="button" onPress={() => jump(p.k)} style={{ paddingHorizontal: 14, height: 36, borderRadius: 18, justifyContent: 'center', borderWidth: 1, borderColor: on ? theme.primaryBorder : theme.border, backgroundColor: on ? theme.backgroundSelected : theme.backgroundElement }}>
                  <ThemedText type="label" style={{ fontFamily: Font.bold, color: on ? theme.primary : theme.textSecondary }}>
                    {p.l}
                  </ThemedText>
                </Pressable>
              );
            })}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <Pressable testID="date-prev" accessibilityLabel="Bulan sebelumnya" disabled={!canPrev} hitSlop={10} onPress={() => setView((v) => shiftMonth(v.year, v.month, -1))} style={{ opacity: canPrev ? 1 : 0.25 }}>
            <Icon name="chevron-left" size={28} color={theme.text} />
          </Pressable>
          <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 15 }}>
            {MONTHS[view.month]} {view.year}
          </ThemedText>
          <Pressable testID="date-next" accessibilityLabel="Bulan berikutnya" disabled={!canNext} hitSlop={10} onPress={() => setView((v) => shiftMonth(v.year, v.month, 1))} style={{ opacity: canNext ? 1 : 0.25 }}>
            <Icon name="chevron-right" size={28} color={theme.text} />
          </Pressable>
        </View>

        <View style={{ flexDirection: 'row' }}>
          {WEEK.map((w, i) => (
            <ThemedText key={w} type="caption" style={{ flex: 1, textAlign: 'center', fontFamily: Font.bold, color: i === 6 ? theme.danger : theme.textSecondary }}>
              {w}
            </ThemedText>
          ))}
        </View>

        <Animated.View key={`${view.year}-${view.month}`} entering={FadeIn.duration(180)} style={{ gap: 4 }}>
          {monthGrid(view.year, view.month).map((row, r) => (
            <View key={r} style={{ flexDirection: 'row' }}>
              {row.map((c, i) => {
                if (!c) return <View key={i} style={{ flex: 1, height: 44 }} />;
                const off = disabled(c.key);
                const sel = c.key === draft;
                const isToday = c.key === today;
                return (
                  <Pressable key={i} testID={`date-${c.key}`} accessibilityRole="button" accessibilityState={{ selected: sel, disabled: off }} disabled={off} onPress={() => setDraft(c.key)} style={{ flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' }}>
                    <View style={{ width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: sel ? theme.primary : 'transparent', borderWidth: isToday && !sel ? 1.5 : 0, borderColor: theme.primary }}>
                      <ThemedText type="label" style={{ fontFamily: Font.bold, fontSize: 14, color: sel ? theme.onPrimary : off ? theme.track : isToday ? theme.primary : i === 6 ? theme.danger : theme.text }}>
                        {c.day}
                      </ThemedText>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </Animated.View>
      </PickerSheet>
    </>
  );
}
