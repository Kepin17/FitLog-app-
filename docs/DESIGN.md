# FitLog — Rancangan Desain & Mockup

Dokumen rancangan UI untuk FitLog. Belum diimplementasikan. Sumber requirement: [PRD.md](PRD.md). Aturan kode: [AGENTS.md](../AGENTS.md).

## Daftar Isi

1. [Prinsip Desain](#1-prinsip-desain)
2. [Design Token](#2-design-token)
3. [Komponen Bersama](#3-komponen-bersama)
4. [Peta Navigasi](#4-peta-navigasi)
5. [Mockup Layar](#5-mockup-layar)
6. [State: Kosong, Error, Loading](#6-state-kosong-error-loading)
7. [Copy UI](#7-copy-ui)
8. [Aksesibilitas](#8-aksesibilitas)
9. [Checklist Review Desain](#9-checklist-review-desain)

---

## 1. Prinsip Desain

- **Catat dalam ≤ 3 ketukan.** Dari dashboard, setiap jenis catatan bisa dibuka dengan satu tombol aksi cepat.
- **Angka besar, label kecil.** Pengguna melihat kalori, durasi, dan berat sekilas.
- **Satu warna per domain.** Makanan = persik, Latihan = mint, Berat = ungu muda. Mint juga warna aksi utama.
- **Netral, bukan menghakimi.** Tidak ada kata "gagal", "berlebihan", atau saran diet. Melewati target cukup ditandai dengan warna peringatan dan teks faktual.
- **Native untuk dialog dan navigasi stack** (`Alert`, modal stack). Tab bar dibuat sendiri (`expo-router/ui`) agar sesuai Figma: pil kaca melayang di bawah layar, tab aktif berlatar mint transparan.
- **Welcome hanya sekali.** Tampil hanya bila `daily_target` belum ada; setelah onboarding stack dibersihkan sehingga tombol kembali tidak membukanya lagi.
- **Satu tema: mint gelap dengan permukaan kaca** (sumber: file Figma "FitLog — Desain & Prototipe Mobile"). Tidak ada mode terang; status bar selalu terang.

## 2. Design Token

Token ada di `src/constants/theme.ts`. Sumber nilai: file Figma (frame Dashboard). Aplikasi hanya punya satu tema gelap; `Colors.light` dan `Colors.dark` berisi palet yang sama.

### 2.1 Warna

| Token | Nilai | Pemakaian |
|---|---|---|
| `background` | `#0B1A1A` | Latar layar (dasar gradien) |
| `BackgroundGradient` | `#183937 → #0D201F → #0A1819` | Gradien latar diagonal di `Screen` |
| `backgroundElement` | `rgba(189,255,227,0.09)` | Card, input, tombol sekunder (kaca) |
| `surfaceStrong` | `rgba(123,202,177,0.16)` | Card menonjol (ringkasan kalori) |
| `backgroundSelected` | `rgba(183,246,139,0.13)` | Tab aktif, segmen terpilih, pressed |
| `nav` | `rgba(32,59,54,0.91)` | Latar tab bar |
| `border` | `rgba(212,255,240,0.18)` | Garis tepi card/input, pemisah |
| `text` | `#F0FFF8` | Teks utama |
| `textSecondary` | `#AFC6C0` | Label, keterangan, tab tidak aktif |
| `primary` | `#B7F68B` | Tombol utama, progress normal, tab aktif |
| `onPrimary` | `#0B1A1A` | Teks di atas `primary` dan `danger` |
| `track` | `#527269` | Rel progress bar |
| `food` | `#FFC99D` | Aksen makanan (lemak) |
| `workout` | `#B7F68B` | Aksen latihan (sama dengan `primary`) |
| `weight` | `#C7B7FF` | Aksen berat, garis grafik (karbo di dashboard) |
| `warning` | `#FFC25C` | Kalori melewati target |
| `danger` | `#FF8A8A` | Tombol hapus, error form |

`warning` dan `danger` tidak ada di Figma; nilainya usulan, perlu dicek kontrasnya di atas latar gelap. Warna teks/latar lain ditargetkan kontras ≥ 4.5:1.

### 2.2 Tipografi

Memakai **DM Sans** (`@expo-google-fonts/dm-sans`: Regular 400, Medium 500, Bold 700), dimuat di `app/_layout.tsx`. Bobot dipilih lewat `fontFamily` (`Font.regular/medium/bold`), bukan `fontWeight`.

| Token | Ukuran / Line height | Berat | Pemakaian |
|---|---|---|---|
| `display` | 51 / 56, spasi huruf -2 | 700 | Angka utama (kalori, stopwatch) |
| `title` | 32 / 38, spasi huruf -0.8 | 700 | Judul layar |
| `heading` | 21 / 28 | 700 | Judul section & card |
| `body` | 16 / 24 | 400 | Teks umum, input |
| `label` | 13 / 18 | 500 | Label field, keterangan |
| `caption` | 11 / 14 | 500 | Satuan, label tab |

Angka memakai `fontVariant: ['tabular-nums']` agar stopwatch dan total tidak bergeser.

### 2.3 Spasi, Radius, Ukuran

- Spasi memakai `Spacing`: 2, 4, 8, **16** (padding layar & card), **24** (jarak antar section), 32, 64.
- Radius: `sm 14` (input, tombol ikon), `md 16` (tombol, tab), `lg 22` (card), `nav 24` (tab bar).
- Card = latar `backgroundElement` + border 1 dp `border` (tanpa garis aksen kiri).
- Tinggi minimum area sentuh: **48 dp**. Tombol utama tinggi 52 dp.
- Lebar konten maksimum `MaxContentWidth = 800` (tablet/web).

### 2.4 Ikon

Pakai `expo-symbols` (SF Symbols di iOS, Material Symbols di Android) yang sudah terpasang.

| Konteks | Ikon |
|---|---|
| Hari ini (Beranda) | house |
| Makanan | fork.knife / restaurant |
| Latihan | figure.run / directions_run |
| Berat | scalemass / monitor_weight |
| Tambah | plus |
| Edit | pencil |
| Hapus | trash |
| Pengaturan | gearshape / settings |
| Scan | barcode.viewfinder / barcode_scanner |

## 3. Komponen Bersama

Dimiliki Anggota 1, dipakai semua anggota. Letak: `src/components/`.

| Komponen | Props utama | Keterangan |
|---|---|---|
| `Screen` | `children`, `scroll?` | Safe area + padding 16 + gradien latar + status bar terang |
| `Card` | `title?`, `strong?`, `onPress?` | Kaca `backgroundElement` (atau `surfaceStrong`), radius 22, border 1 dp |
| `Button` | `variant: primary \| secondary \| danger`, `label`, `loading?` | Tinggi 52, disabled saat loading |
| `TextField` | `label`, `value`, `error?`, `unit?`, `keyboardType` | Label di atas, satuan di kanan, error merah di bawah |
| `SegmentedControl` | `options`, `value`, `onChange` | Untuk waktu makan & rentang 7/30 hari |
| `ProgressBar` | `value`, `max`, `color` | Berubah ke `warning` bila `value > max` |
| `StatTile` | `label`, `value`, `unit`, `accent` | Angka besar + label kecil |
| `ScreenHeader` | `title`, `subtitle?`, `right?` | Judul layar + slot aksi kanan |
| `ListRow` | `title`, `subtitle?`, `trailing?`, `onPress` | Baris daftar entri |
| `EmptyState` | `icon`, `title`, `message`, `actionLabel?`, `onAction?` | Lihat §6 |
| `confirmDelete(name)` | fungsi | Membungkus `Alert.alert` dengan tombol Batal / Hapus (destructive) |

### Anatomi `TextField`

```
Kalori per porsi
┌──────────────────────────────┐
│ 450                     kkal │
└──────────────────────────────┘
⚠ Kalori tidak boleh negatif
```

### Anatomi `Card` dengan `ProgressBar`

```
┌──────────────────────────────────┐
  Kalori hari ini                  │
  1.250 / 2.000 kkal               │
  ███████████████░░░░░░░░░  62%    │
  Sisa 750 kkal                    │
└──────────────────────────────────┘
```

## 4. Peta Navigasi

```
             ┌──────────────┐
  pertama ──▶│  Onboarding  │── Simpan ──┐
  kali       └──────────────┘            ▼
                    ┌────────── Tab Bar ──────────────────────────┐
                    │ Hari ini │ Makanan │ Latihan │ Berat          │
                    └────┬────────┬─────────┬─────────┬───────────┘
                         │        │         │         │
         ⚙ Pengaturan ◀──┤        ├─▶ Detail Makanan  ├─▶ Form Berat (modal)
                         │        ├─▶ Form Makanan    │
   aksi cepat ───────────┤        │    (modal) ─▶ Scan│(bonus)
                         │        │                   │
                         │        └ Latihan ─▶ Form Latihan (modal)
                         │                  └─▶ Stopwatch
```

| Route | Layar | Presentasi |
|---|---|---|
| `/onboarding` | Onboarding | Stack, tanpa tombol kembali |
| `/(tabs)` | Hari ini (Beranda) | Tab |
| `/(tabs)/food` | Daftar Makanan | Tab |
| `/(tabs)/workout` | Daftar Latihan | Tab |
| `/(tabs)/weight` | Berat & Tren | Tab |
| `/food/form` · `/food/form?id=` | Tambah / Edit Makanan | Modal |
| `/food/[id]` | Detail Makanan | Push |
| `/workout/form` · `?id=` | Tambah / Edit Latihan | Modal |
| `/workout/stopwatch` | Stopwatch | Push, fullscreen |
| `/weight/form` · `?id=` | Tambah / Edit Berat | Modal |
| `/settings` | Pengaturan Target | Push |
| `/scan` | Scan Barcode (bonus) | Modal |

## 5. Mockup Layar

Lebar acuan 360 dp. Simbol: `[ Tombol ]`, `( ○ ● )` segmen, `▾` dropdown, `›` navigasi ke detail.

### 5.1 Mulai & Onboarding — `welcome.tsx`, `onboarding.tsx` (Anggota 1)

Dua layar (sumber: Figma "Mulai · FitLog" dan "Onboarding · Target harian"). Belum ada `daily_target` → dashboard mengarahkan ke `/welcome`.

```
Mulai (/welcome)                 Onboarding (/onboarding)
┌──────────────────────────┐    ┌──────────────────────────┐
│ [▮] FitLog               │    │ Atur target              │
│ ┌──────────────────────┐ │    │ Isi target harian dan    │
│ │   ilustrasi denyut   │ │    │ berat badan awal.        │
│ └──────────────────────┘ │    │ ┌──────────────────────┐ │
│ Kebugaran harianmu       │    │ │Target kalori harian  │ │
│ dalam satu catatan.      │    │ │2.100            kkal │ │
│ Catat makanan, latihan,  │    │ └──────────────────────┘ │
│ dan berat badan. ...     │    │ │Berat badan awal   kg │ │
│                          │    │ Makronutrien opsional    │
│ [ Mulai atur target ]    │    │ │Protein / Karbohidrat / │
└──────────────────────────┘    │ │Lemak (g)               │
                                │ [ Simpan dan lanjut ]    │
                                │ [      Kembali      ]    │
                                └──────────────────────────┘
```

- Field memakai gaya kaca dengan label di dalam kotak; error tampil di bawah kotak.
- Simpan → membuat `daily_target` (id = 1) dan `weight_entry` hari ini dengan berat awal → `router.replace('/(tabs)')`.
- Tombol aktif walau field kosong; validasi muncul saat ditekan. Kembali → layar Mulai.
- testID: `welcome-start`, `target-form-calorie|weight|protein|carbs|fat`, `target-form-save`, `target-form-secondary`.

### 5.2 Hari Ini (Dashboard) — `(tabs)/index.tsx` (Anggota 1)

```
┌────────────────────────────────┐
│ [▮] FitLog                  ⚙  │
│ Selasa, 24 November            │
│ Ringkasan hari ini             │
│ ┌────────────────────────────┐ │
│ │ KALORI HARI INI    ◜ 70% ◝ │ │
│ │ 1.480                target│ │
│ │ dari 2.100 kkal            │ │
│ │ 620 kkal tersisa           │ │
│ │ ────────────────────────── │ │
│ │ Protein   Karbo    Lemak   │ │
│ │ 82/120 g  176/240g 46/70 g │ │
│ │ ▰▰▰▱      ▰▰▰▱     ▰▰▱     │ │
│ └────────────────────────────┘ │
│ Aksi cepat                     │
│ [+ Catat ][+ Catat ][+ Catat ] │
│ [Makanan ][Latihan ][Berat bdn]│
│ Progres                        │
│ [Latihan hari ini][Berat akhir]│
│ [35 menit        ][71,2 kg    ]│
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat │
└────────────────────────────────┘
```

- Angka besar = kalori yang sudah dikonsumsi hari ini (Σ kalori × porsi); cincin = persen dari target.
- Makro tanpa target diisi: tampil total gram saja, tanpa progress bar.
- Kalori melewati target → baris bawah jadi "Lebih 150 kkal" dengan warna `warning`, cincin ikut `warning`.
- Kartu Latihan/Berat dan aksi cepat membuka tab terkait (aksi cepat akan membuka form saat route form ada). ⚙ membuka `/settings`.
- testID: `dashboard-calorie-summary`, `dashboard-calorie-left`, `dashboard-quick-food|workout|weight`, `dashboard-settings`.

### 5.3 Catatan Makanan — `(tabs)/food.tsx` (Anggota 2)

Sumber: Figma "Makanan · Catatan harian".

```
┌────────────────────────────────┐
│ Catatan makanan            [+] │
│ Selasa, 24 November            │
│ ┌────────────────────────────┐ │
│ │ ASUPAN HARI INI            │ │
│ │ 1.480  / 2.100 kkal        │ │
│ │ Protein 82 g · Karbo 176 g │ │
│ │ · Lemak 46 g               │ │
│ └────────────────────────────┘ │
│ Sarapan                        │
│ ┌────────────────────────────┐ │
│ │ Oat pisang      380 kkal › │ │
│ │ 07.30 · 1 porsi            │ │
│ └────────────────────────────┘ │
│ Makan siang                    │
│ ┆ Belum ada catatan  + Tambah┆ │
│ ...                            │
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat │
└────────────────────────────────┘
```

- Menampilkan hari ini saja (sesuai Figma); belum ada navigasi antar tanggal.
- Grup kosong menampilkan baris putus-putus "Belum ada catatan · + Tambah" yang membuka form dengan `meal_type` terisi.
- Tidak ada entri sama sekali → empty state (§6).
- Kalori di baris = total (per porsi × porsi). Ketuk baris → detail.
- testID: `food-add`, `food-summary`, `food-add-<meal>`, `food-row-<id>`.

### 5.4 Form Makanan — `food/form.tsx` (Anggota 2)

Sumber: Figma "Makanan · Tambah" dan "Makanan · Edit". Dibuka dengan animasi dari bawah.

```
┌────────────────────────────────┐
│ Tambah makanan                 │
│ Isi detail makanan dan jumlah  │
│ porsi.                         │
│ [Nama makanan • wajib        ] │
│ [Waktu makan ▾][Jam makan    ] │
│ [Kalori (kkal)][Jumlah porsi ] │
│ [Protein (g)  ][Karbohidrat  ] │
│ [Lemak (g)                   ] │
│                                │
│ [      Simpan makanan      ]   │
│ [         Kembali          ]   │
└────────────────────────────────┘
```

- Mode edit (`?id=`): judul "Edit makanan", subjudul "Ubah detail entri makanan.", tombol "Simpan perubahan".
- Waktu makan = `SelectField` (bottom sheet 4 opsi); default menurut jam sekarang atau `?meal=`.
- Jam makan diketik `JJ.MM` (titik atau titik dua); tanggal entri = hari ini (tambah) atau tanggal asli (edit).
- Kalori & makro yang diisi adalah **per porsi**.
- testID: `food-form-name`, `food-form-meal`, `food-form-time`, `food-form-calories`, `food-form-servings`, `food-form-protein`, `food-form-carbs`, `food-form-fat`, `food-form-save`, `food-form-back`.

### 5.5 Detail Makanan — `food/[id].tsx` (Anggota 2)

Sumber: Figma "Makanan · Detail sarapan".

```
┌────────────────────────────────┐
│ Detail makanan                 │
│ Selasa, 24 November · 07.30    │
│ ┌────────────────────────────┐ │
│ │ OAT PISANG                 │ │
│ │ 380 kkal                   │ │
│ │ ────────────────────────── │ │
│ │ Waktu makan       Sarapan  │ │
│ │ Porsi        1 × 380 kkal  │ │
│ │ Protein              18 g  │ │
│ │ Karbohidrat          52 g  │ │
│ │ Lemak                11 g  │ │
│ └────────────────────────────┘ │
│ [      Kelola catatan      ]   │
│ [         Kembali          ]   │
└────────────────────────────────┘
```

- Nilai yang tampil adalah total (× porsi).
- "Kelola catatan" membuka `ManageSheet`: Edit makanan / Hapus makanan / Tutup. Hapus → dialog §5.6 → kembali ke daftar.
- testID: `food-detail-card`, `food-detail-manage`, `food-detail-back`, `manage-edit`, `manage-delete`.

### 5.6 Dialog Konfirmasi Hapus (semua entitas)

```
┌──────────────────────────────┐
│ Hapus "Nasi goreng telur"?   │
│                              │
│ Data yang dihapus tidak bisa │
│ dikembalikan.                │
│                              │
│        Batal      Hapus      │
└──────────────────────────────┘
```

Pakai `Alert.alert` native; tombol Hapus `style: 'destructive'`. Setelah hapus → kembali ke daftar.

### 5.7 Daftar Latihan — `(tabs)/workout.tsx` (Anggota 3)

```
┌────────────────────────────────┐
│ Latihan                     +  │
│                                │
│ ┌────────────────────────────┐ │
│ ▌ Minggu ini (24–30 Nov)     │ │
│ ▌ 2 j 10 mnt  ·  3 sesi      │ │
│ ▌ S  S  R  K  J  S  M        │ │
│ ▌ █  ▁  █  ▁  ▁  ▁  ▁        │ │
│ └────────────────────────────┘ │
│                                │
│ [ ▶ Mulai Stopwatch ]          │
│                                │
│ Hari ini                       │
│ ┌────────────────────────────┐ │
│ │ Lari pagi              ›   │ │
│ │ 06:10 · 45 mnt             │ │
│ └────────────────────────────┘ │
│ Sabtu, 22 Nov                  │
│ ┌────────────────────────────┐ │
│ │ Angkat beban           ›   │ │
│ │ 17:00 · 1 j 05 mnt         │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat│
└────────────────────────────────┘
```

- Bar mini Senin–Minggu menunjukkan hari dengan latihan (tinggi relatif durasi).
- Ketuk baris → form edit (tidak perlu layar detail terpisah; tombol hapus ada di form edit).
- `+` → form manual.

### 5.8 Form Latihan — `workout/form.tsx` (Anggota 3)

```
┌────────────────────────────────┐
│ Batal    Tambah Latihan        │
│                                │
│ Jenis latihan *                │
│ ┌──────────────────────────┐   │
│ │ Lari pagi                │   │
│ └──────────────────────────┘   │
│ [Lari][Jalan][Sepeda][Beban]   │  ← chip isi cepat
│                                │
│ Durasi *                       │
│ ┌──────────┐ ┌──────────┐      │
│ │ 0     jam│ │ 45   mnt │      │
│ └──────────┘ └──────────┘      │
│ Tanggal & jam   24 Nov, 06:10 ▾│
│                                │
│ Catatan                        │
│ ┌──────────────────────────┐   │
│ │ 5 km, santai             │   │
│ └──────────────────────────┘   │
│                                │
│ [        Simpan Latihan      ] │
│ [         Hapus Latihan      ] │  ← hanya mode edit
└────────────────────────────────┘
```

Jika dibuka dari stopwatch: durasi terisi otomatis (jam/menit/detik) dan `started_at` disimpan.

### 5.9 Stopwatch — `workout/stopwatch.tsx` (Anggota 3)

```
 Siap                Berjalan              Dijeda
┌──────────────┐   ┌──────────────┐   ┌──────────────┐
│ ‹ Latihan    │   │ ‹ Latihan    │   │ ‹ Latihan    │
│              │   │              │   │              │
│  00:00:00    │   │  00:12:37    │   │  00:12:37    │
│              │   │   ● berjalan │   │   ‖ dijeda   │
│              │   │              │   │              │
│              │   │              │   │              │
│ [  ▶ Mulai ] │   │ [  ‖ Jeda  ] │   │ [▶ Lanjut]   │
│              │   │              │   │ [■ Selesai]  │
└──────────────┘   └──────────────┘   └──────────────┘
```

- Alur: Mulai → Jeda ⇄ Lanjut → Selesai → buka form latihan dengan durasi terisi.
- Kembali saat berjalan/dijeda → konfirmasi "Buang sesi ini?".
- Angka pakai token `display` + tabular-nums; layar tidak mati selama berjalan (opsional, `expo-keep-awake`).

### 5.10 Berat & Tren — `(tabs)/weight.tsx` (Anggota 3)

```
┌────────────────────────────────┐
│ Berat Badan                 +  │
│                                │
│ ┌────────────────────────────┐ │
│ ▌ 72,1 kg                    │ │
│ ▌ −0,4 kg dalam 7 hari       │ │
│ └────────────────────────────┘ │
│                                │
│ (  ● 7 Hari  |  30 Hari  )     │
│ ┌────────────────────────────┐ │
│ │73 ┤●                       │ │
│ │   │  ●──●                  │ │
│ │72 ┤       ●──●   ●──●      │ │
│ │   │            ●           │ │
│ │71 ┼──┬──┬──┬──┬──┬──┬──    │ │
│ │   18 19 20 21 22 23 24     │ │
│ └────────────────────────────┘ │
│                                │
│ Riwayat                        │
│ │ Sen, 24 Nov   72,1 kg  −0,2 ›│
│ │ Min, 23 Nov   72,3 kg  +0,1 ›│
│ │ Sab, 22 Nov   72,2 kg  −0,3 ›│
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat│
└────────────────────────────────┘
```

- Selisih = entri terakhir − entri pertama dalam rentang. Tidak ada warna "baik/buruk"; selisih ditampilkan netral.
- Grafik: titik untuk tiap entri, garis menghubungkan; hari tanpa data tidak diisi (tidak diinterpolasi sebagai titik).
- Data < 2 titik → tampilkan titik tunggal + teks "Tambah minimal 2 catatan untuk melihat tren."
- Ketuk riwayat → form edit berat.

### 5.11 Form Berat — `weight/form.tsx` (Anggota 3)

```
┌────────────────────────────────┐
│ Batal    Catat Berat           │
│                                │
│ Tanggal          24 Nov 2026 ▾ │
│ Berat badan *                  │
│ ┌──────────────────────────┐   │
│ │ 72,1                  kg │   │
│ └──────────────────────────┘   │
│                                │
│ [          Simpan            ] │
│ [         Hapus Berat        ] │  ← hanya mode edit
└────────────────────────────────┘
```

Dialog timpa (tanggal sudah punya entri):

```
┌──────────────────────────────┐
│ Berat 24 Nov sudah tercatat  │
│                              │
│ Data lama 72,3 kg akan       │
│ diganti menjadi 72,1 kg.     │
│                              │
│        Batal      Ganti      │
└──────────────────────────────┘
```

### 5.12 Pengaturan Target — `settings.tsx` (Anggota 1)

Komponen `TargetForm` yang sama dengan onboarding, tanpa tombol Kembali; judul header "Target Harian", tombol "Simpan Perubahan". Bagian bawah (bonus) berisi pengaturan pengingat:

```
│ Pengingat (bonus)              │
│ Catat makan        12:00  [●○] │
│ Catat latihan      18:00  [○●] │
│ Catat berat        07:00  [●○] │
```

### 5.13 Scan Barcode — `scan.tsx` (bonus)

```
┌────────────────────────────────┐
│ Batal     Scan Barcode         │
│ ┌────────────────────────────┐ │
│ │                            │ │
│ │     ┌──────────────┐       │ │
│ │     │   kamera     │       │ │
│ │     └──────────────┘       │ │
│ │                            │ │
│ └────────────────────────────┘ │
│ Arahkan kamera ke barcode      │
│ [      Isi Manual Saja       ] │
└────────────────────────────────┘
```

Produk tidak ditemukan / tanpa internet / izin kamera ditolak → kembali ke form makanan dengan pesan dan field barcode terisi.

## 6. State: Kosong, Error, Loading

| Layar | Empty state |
|---|---|
| Beranda (belum ada data hari ini) | Card tetap tampil dengan 0; teks "Belum ada catatan hari ini. Mulai dari tombol di bawah." |
| Makanan | Ikon garpu · "Belum ada makanan" · "Catat makanan pertamamu hari ini." · [+ Tambah Makanan] |
| Latihan | Ikon lari · "Belum ada latihan" · "Catat manual atau pakai stopwatch." · [+ Tambah Latihan] |
| Berat | Ikon timbangan · "Belum ada data berat" · "Catat beratmu untuk melihat tren." · [+ Catat Berat] |
| Grafik < 2 data | "Tambah minimal 2 catatan untuk melihat tren." |

**Error validasi:** teks `danger` 14 px di bawah field, border field berubah `danger`, fokus pindah ke field error pertama. Tidak memakai toast untuk error form.

**Error database:** `Alert` "Gagal menyimpan data. Coba lagi." — form tidak ditutup sehingga input tidak hilang.

**Loading:** query lokal cepat; tidak perlu skeleton. Tombol simpan menampilkan spinner dan dinonaktifkan selama proses untuk mencegah data ganda.

**Sukses:** modal ditutup dan daftar langsung terbarui; tidak perlu toast.

## 7. Copy UI

Label ini dipakai juga oleh flow Maestro, jadi jangan diubah tanpa memperbarui test.

| Kunci | Teks |
|---|---|
| Tab | Hari ini · Makanan · Latihan · Berat |
| Waktu makan | Sarapan · Makan siang · Makan malam · Camilan |
| Tombol onboarding | Mulai atur target · Simpan dan lanjut · Kembali |
| Simpan makanan | Simpan makanan |
| Simpan latihan | Simpan Latihan |
| Simpan berat | Simpan |
| Simpan edit | Simpan perubahan (makanan) · Simpan Perubahan (pengaturan) |
| Hapus | Hapus makanan · Hapus Latihan · Hapus Berat (dialog: tombol "Hapus") |
| Stopwatch | Mulai · Jeda · Lanjut · Selesai |
| Rentang | 7 Hari · 30 Hari |
| Format kalori dashboard | `1.250 / 2.000 kkal` |

### Pesan Validasi

| Kondisi | Pesan |
|---|---|
| Wajib kosong | `<Label> wajib diisi` |
| Negatif | `<Label> tidak boleh negatif` |
| Di luar batas | `<Label> harus antara <min> dan <max> <satuan>` |
| Bukan angka | `<Label> harus berupa angka` |
| Porsi nol | `Jumlah porsi harus lebih dari 0` |
| Durasi nol | `Durasi minimal 1 menit` |

### Format

- Angka: `Intl.NumberFormat('id-ID')` → `2.000`, `72,5`.
- Tanggal panjang: `Senin, 24 November 2026`; pendek: `24 Nov`; jam 24-jam `12:30`.
- Durasi: `< 1 jam` → `45 mnt`; `≥ 1 jam` → `1 j 05 mnt`; stopwatch `HH:MM:SS`.

## 8. Aksesibilitas

- Area sentuh ≥ 48 dp; ikon tanpa teks wajib `accessibilityLabel` (mis. "Tambah makanan", "Pengaturan").
- Progress bar memakai `accessibilityRole="progressbar"` dan `accessibilityValue`.
- Jangan menyampaikan status hanya lewat warna — kelebihan kalori juga ditulis "Lebih 150 kkal".
- Teks mendukung Dynamic Type/font scale; layout card boleh membungkus ke baris baru.
- Grafik punya ringkasan teks (`accessibilityLabel` berisi berat terakhir dan selisih).

## 9. Checklist Review Desain

- [ ] Semua layar P0 di §5 disetujui tim.
- [ ] Token warna lolos cek kontras di mode terang & gelap.
- [ ] Setiap daftar punya empty state.
- [ ] Setiap hapus memakai dialog §5.6.
- [ ] Copy §7 sama dengan yang dipakai di flow Maestro.
- [ ] Ikon aplikasi & splash diganti dari template Expo (warna `primary`).
- [ ] Mockup high-fidelity (Figma, opsional) mengikuti wireframe ini.
