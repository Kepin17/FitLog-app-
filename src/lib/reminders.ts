export type ReminderId = 'breakfast' | 'lunch' | 'dinner' | 'water' | 'weight';
export type ReminderPref = { enabled: boolean; hour: number; minute: number };
export type ReminderPrefs = Record<ReminderId, ReminderPref>;

export const REMINDER_INFO: Record<ReminderId, { label: string; icon: string; title: string; body: string }> = {
  breakfast: { label: 'Sarapan', icon: 'food-croissant', title: 'Waktunya sarapan', body: 'Catat sarapanmu supaya hari ini tercatat dari pagi.' },
  lunch: { label: 'Makan siang', icon: 'food', title: 'Waktunya makan siang', body: 'Jangan lupa catat makan siangmu.' },
  dinner: { label: 'Makan malam', icon: 'food-variant', title: 'Waktunya makan malam', body: 'Catat makan malammu sebelum hari berakhir.' },
  water: { label: 'Minum air', icon: 'cup-water', title: 'Ayo minum air', body: 'Segelas air sekarang menjaga targetmu tetap on track.' },
  weight: { label: 'Timbang berat', icon: 'scale-bathroom', title: 'Saatnya menimbang', body: 'Catat berat badanmu hari ini.' },
};

export const REMINDER_ORDER: ReminderId[] = ['breakfast', 'lunch', 'dinner', 'water', 'weight'];

/** Pengingat air diulang tiap 2 jam dari jam yang dipilih sampai 21.00. */
export const WATER_STEP_HOURS = 2;
export const WATER_LAST_HOUR = 21;

export const DEFAULT_PREFS: ReminderPrefs = {
  breakfast: { enabled: false, hour: 7, minute: 30 },
  lunch: { enabled: false, hour: 12, minute: 30 },
  dinner: { enabled: false, hour: 19, minute: 0 },
  water: { enabled: false, hour: 9, minute: 0 },
  weight: { enabled: false, hour: 6, minute: 30 },
};

export type Slot = { key: string; id: ReminderId; hour: number; minute: number; title: string; body: string };

/** Daftar notifikasi harian yang harus dijadwalkan dari preferensi (murni; mudah dites). */
export function buildSchedule(prefs: ReminderPrefs): Slot[] {
  const out: Slot[] = [];
  for (const id of REMINDER_ORDER) {
    const p = prefs[id];
    if (!p.enabled) continue;
    const { title, body } = REMINDER_INFO[id];
    if (id === 'water') {
      for (let h = p.hour; h <= WATER_LAST_HOUR; h += WATER_STEP_HOURS) out.push({ key: `water-${h}`, id, hour: h, minute: p.minute, title, body });
    } else {
      out.push({ key: id, id, hour: p.hour, minute: p.minute, title, body });
    }
  }
  return out;
}

/** "07.30" untuk ditampilkan. */
export const timeLabel = (p: { hour: number; minute: number }) => `${String(p.hour).padStart(2, '0')}.${String(p.minute).padStart(2, '0')}`;
