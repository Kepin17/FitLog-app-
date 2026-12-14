import { tr, useLang } from '@/lib/i18n';
import { useState } from 'react';
import { FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, TextInput, View } from 'react-native';

import { PickerTrigger } from '@/components/date-field';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { Font, Radius, Spacing } from '@/constants/theme';
import { useDebounced } from '@/hooks/use-debounced';
import { useTheme } from '@/hooks/use-theme';
import { searchExercises } from '@/lib/exercises';

type Props = { value: string; onChange: (v: string) => void; error?: string; testID?: string };

/** Dropdown jenis latihan: sheet dengan kolom cari (debounce 250 ms) dan opsi "Gunakan <teks>" untuk jenis sendiri. */
export function ExercisePicker({ value, onChange, error, testID }: Props) {
  const lang = useLang();
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const query = useDebounced(q, 250);
  const results = searchExercises(query);
  const typed = q.trim().slice(0, 60);
  const custom = typed && !results.some((r) => r.toLowerCase() === typed.toLowerCase()) ? typed : '';

  const pick = (v: string) => {
    onChange(v);
    setOpen(false);
  };
  const show = () => {
    setQ('');
    setOpen(true);
  };

  return (
    <>
      <PickerTrigger testID={testID} label="Jenis latihan • wajib" value={value || 'Pilih jenis latihan'} icon="dumbbell" onPress={show} error={error} />
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)} statusBarTranslucent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' }}>
          <Pressable accessibilityLabel="Tutup" onPress={() => setOpen(false)} style={{ flex: 1 }} />
          <View style={{ height: '70%', backgroundColor: theme.background, borderTopLeftRadius: 28, borderTopRightRadius: 28, borderWidth: 1, borderBottomWidth: 0, borderColor: theme.border, padding: Spacing.four, gap: Spacing.three }}>
            <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: theme.track }} />
            <ThemedText type="heading">Jenis latihan</ThemedText>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, height: 48, borderRadius: Radius.lg, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.backgroundElement }}>
              <Icon name="magnify" size={20} color={theme.textSecondary} />
              <TextInput testID="exercise-search" autoFocus value={q} onChangeText={setQ} placeholder={tr("Cari atau ketik jenis latihan", lang)} placeholderTextColor={theme.textSecondary} maxLength={60} returnKeyType="done" style={{ flex: 1, color: theme.text, fontFamily: Font.regular, fontSize: 15 }} />
              {q ? (
                <Pressable accessibilityLabel="Hapus pencarian" hitSlop={10} onPress={() => setQ('')}>
                  <Icon name="close-circle" size={18} color={theme.textSecondary} />
                </Pressable>
              ) : null}
            </View>
            <FlatList
              keyboardShouldPersistTaps="handled"
              data={custom ? [custom, ...results] : results}
              keyExtractor={(i) => i}
              contentContainerStyle={{ gap: Spacing.one }}
              ListEmptyComponent={
                <ThemedText type="body" themeColor="textSecondary" style={{ textAlign: 'center', paddingVertical: Spacing.four }}>
                  Tidak ada hasil.
                </ThemedText>
              }
              renderItem={({ item }) => {
                const isCustom = item === custom;
                const on = item === value;
                return (
                  <Pressable testID={`exercise-${item}`} accessibilityRole="button" onPress={() => pick(item)} style={({ pressed }) => ({ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingHorizontal: Spacing.three, borderRadius: Radius.md, backgroundColor: on || pressed ? theme.backgroundSelected : 'transparent' })}>
                    <Icon name={isCustom ? 'plus-circle-outline' : 'dumbbell'} size={18} color={isCustom || on ? theme.primary : theme.textSecondary} />
                    <ThemedText type="body" themeColor={on || isCustom ? 'primary' : 'text'} style={{ flex: 1 }} numberOfLines={1}>
                      {isCustom ? `Gunakan "${item}"` : item}
                    </ThemedText>
                    {on ? <Icon name="check" size={20} color={theme.primary} /> : null}
                  </Pressable>
                );
              }}
            />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </>
  );
}
