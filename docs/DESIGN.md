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

### 2.5 Gerak & Transisi

Memakai `react-native-reanimated`; semua animasi dimatikan bila pengguna menyalakan "kurangi gerakan" (`useReducedMotion`). Komponen ada di `components/motion.tsx`.

| Elemen | Gerak |
|---|---|
| Isi layar (`Screen`) | Tiap blok masuk bertahap: fade + naik, jeda 60 ms per blok (maks. 8), pegas halus. Blok yang mengatur layoutnya sendiri (`flex` / `marginTop: auto`) tidak dibungkus |
| Tombol, kartu yang bisa diketuk, baris daftar, tombol ikon | Mengecil berpegas (0,96) saat ditekan |
| Tab bar | Latar aktif memudar masuk; ikon aktif membesar berpegas (1,15) |
| Cincin kalori, progress bar, bar mingguan latihan | Tumbuh dari 0 saat tampil dan beranimasi saat nilai berubah |
| Navigasi stack | Layar biasa: geser dari kanan 320 ms (swipe-back di iOS). Form tambah/edit: naik dari bawah 360 ms. Tab, welcome, stopwatch: fade |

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

### 5.7 Catatan Latihan — `(tabs)/workout.tsx` (Anggota 3)

Sumber: Figma "Latihan · Ringkasan mingguan".

```
┌────────────────────────────────┐
│ Catatan latihan            [+] │
│ Minggu ini · 23–29 November    │
│ ┌────────────────────────────┐ │
│ │ DURASI MINGGU INI          │ │
│ │ 65 menit   (2 sesi)        │ │
│ │ ▂ █ ▁ ▁ ▁ ▁ ▁              │ │
│ │ S S R K J S M              │ │
│ └────────────────────────────┘ │
│ Riwayat                        │
│ ┌────────────────────────────┐ │
│ │ Lari santai   35 menit   › │ │
│ │ 24 Nov · 17.30             │ │
│ └────────────────────────────┘ │
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat │
└────────────────────────────────┘
```

- Minggu = Senin–Minggu; sumbu bar S S R K J S M. Tinggi bar relatif terhadap hari terpanjang; hari ini paling terang.
- Riwayat = semua sesi terbaru dulu (maks. 50). Ketuk baris → detail. `+` → form manual.
- Tanpa sesi → empty state (§6).
- testID: `workout-add`, `workout-summary`, `workout-row-<id>`.

### 5.8 Form Latihan — `workout/form.tsx` (Anggota 3)

Sumber: Figma "Latihan · Tambah" dan "Latihan · Edit". Dibuka dengan animasi dari bawah.

```
┌────────────────────────────────┐
│ Tambah latihan                 │
│ Pilih cara mencatat durasi.    │
│ (Input manual) ( Stopwatch )   │  ← hanya mode tambah
│ [Jenis latihan • wajib       ] │
│ [Tanggal ▾     ][Jam mulai   ] │
│ [Durasi                 menit] │
│ [Catatan opsional            ] │
│                                │
│ [      Simpan latihan      ]   │
│ [         Kembali          ]   │
└────────────────────────────────┘
```

- Chip "Stopwatch" membuka layar stopwatch. Mode edit: judul "Edit latihan", tombol "Simpan perubahan", tanpa chip.
- Tanggal = pilihan 30 hari terakhir. Durasi dalam menit (1–720). Sesi stopwatch yang menitnya tidak diubah tetap menyimpan detik aslinya.
- Setelah tambah: alert "Latihan tersimpan — Sesi tercatat di ringkasan mingguan." [Selesai].
- Hapus lewat layar detail (Kelola catatan), bukan di form.
- testID: `workout-form-name`, `-day`, `-time`, `-minutes`, `-notes`, `-save`, `-back`, `workout-mode-manual`, `workout-mode-stopwatch`.

### 5.8a Detail Latihan — `workout/[id].tsx` (Anggota 3)

Kartu: nama latihan (kapital), durasi besar, baris "Jenis pencatatan" (Durasi manual / Stopwatch), "Durasi bersih" (stopwatch), "Catatan". Tombol "Kelola catatan" → `ManageSheet` (Edit latihan / Hapus latihan / Tutup), lalu "Kembali". testID: `workout-detail-card`, `workout-detail-manage`, `workout-detail-back`.

### 5.9 Stopwatch — `workout/stopwatch.tsx` (Anggota 3)

Sumber: Figma "Stopwatch · Siap / Berjalan / Dijeda / Simpan sesi".

```
 Siap                 Berjalan             Dijeda
┌───────────────┐   ┌───────────────┐   ┌───────────────┐
│ Stopwatch     │   │ Stopwatch     │   │ Stopwatch     │
│  ◷ 00:00:00   │   │  ◷ 00:12:48   │   │  ◷ 00:12:48   │
│   (Siap)      │   │   (Berjalan)  │   │   (Dijeda)    │
│ [Jenis latihan]│  │ [Jenis latihan]│  │ [Jenis latihan]│
│ [   Mulai   ] │   │ [    Jeda   ] │   │ [ Lanjutkan ] │
│ [  Kembali  ] │   │ [  Selesai  ] │   │ [  Selesai  ] │
│               │   │ [  Kembali  ] │   │ [  Kembali  ] │
└───────────────┘   └───────────────┘   └───────────────┘
```

- Jenis latihan wajib diisi sebelum Mulai. Durasi dihitung dari selisih timestamp; waktu jeda tidak dihitung.
- Selesai → layar "Simpan sesi" (jenis latihan, durasi bersih "12 menit 48 detik", catatan opsional) → "Simpan latihan" menyimpan dengan `started_at` terisi.
- Kembali saat berjalan/dijeda → konfirmasi "Buang sesi ini?" [Lanjutkan | Buang]. Durasi < 1 detik tidak bisa disimpan.
- testID: `stopwatch-time`, `stopwatch-name`, `stopwatch-start|pause|resume|finish|back`, `stopwatch-save`.

### 5.10 Berat Badan & Tren — `(tabs)/weight.tsx` (Anggota 3)

Sumber: Figma "Berat badan · 7 hari" dan "· 30 hari".

```
┌────────────────────────────────┐
│ Berat badan                [+] │
│ Lihat perubahan berat badan    │
│ dari waktu ke waktu.           │
│ ┌────────────────────────────┐ │
│ │ (7 hari) ( 30 hari )       │ │
│ │ 71,2 kg   (−0,6 kg)        │ │
│ │ 71,8 ┄┄╲┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄┄  │ │
│ │ 71,5 ┄┄┄┄╲___╱╲┄┄┄┄┄┄┄┄  │ │
│ │ 71,2 ┄┄┄┄┄┄┄┄┄┄┄┄┄┄╲●┄┄  │ │
│ │ 18 Nov  20 Nov  22 Nov  24 Nov │
│ └────────────────────────────┘ │
│ Riwayat                        │
│ │ Selasa, 24 November    71,2 kg ›│
│ │ 08.15                          │
├────────────────────────────────┤
│ Hari ini Makanan Latihan Berat │
└────────────────────────────────┘
```

- Rentang 7 atau 30 hari berakhir hari ini. Angka besar = entri terbaru; pil = terakhir − pertama dalam rentang (netral, tanpa warna baik/buruk, tanda minus "−"). Pil tidak tampil bila < 2 titik.
- Grafik: garis + area, 3 garis bantu putus-putus (maks, tengah, min), titik terakhir ditandai, 4 label tanggal sumbu X. Posisi X berdasarkan tanggal; hari tanpa data tidak diisi. < 2 titik → teks "Tambah minimal 2 catatan untuk melihat tren."
- Riwayat = semua entri terbaru dulu; jam = waktu entri dibuat. Ketuk baris → detail.
- testID: `weight-add`, `weight-summary`, `weight-range-7|30`, `weight-diff`, `weight-row-<id>`.

### 5.11 Form & Detail Berat — `weight/form.tsx`, `weight/[id].tsx` (Anggota 3)

- Form tambah: judul "Catat berat", pilihan Tanggal (60 hari terakhir) + "Berat badan • wajib" (kg), tombol "Simpan" / "Kembali". Mode edit: tanggal terkunci, tombol "Simpan perubahan".
- Tanggal sudah punya entri → dialog "Ganti catatan berat?" (Sudah ada catatan untuk <tanggal> … `71,2 kg → 71,0 kg`) dengan **Batal** / **Ganti catatan**; hasilnya alert "Catatan berat diganti". Simpan biasa → alert "Berat badan tersimpan". Keunikan per hari juga dijaga constraint `UNIQUE(user_id, date)` di Postgres (Supabase).
- Detail: kartu "BERAT BADAN" + angka besar, baris "Tanggal" dan "Perubahan" (`−0,3 kg dari entri lalu` atau "Entri pertama"). "Kelola catatan" → Edit berat / Hapus berat; hapus lewat dialog konfirmasi `"24 November · 71,2 kg"`.
- testID: `weight-form-day`, `weight-form-kg`, `weight-form-save`, `weight-form-back`, `weight-detail-card`, `weight-detail-manage`, `weight-detail-back`.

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

## Auth (Supabase)

Layar `login`, `register`, `verify` (OTP 6 digit) di root Stack di balik `Stack.Protected`; sesi disimpan di AsyncStorage. Daftar → kode OTP dikirim ke email → verifikasi → masuk otomatis. Field memakai border beranimasi (fokus/error), indikator kekuatan sandi, kotak OTP dengan animasi isi dan getar saat salah, hitung mundur kirim ulang 60 dtk. "Keluar" ada di Pengaturan (dengan konfirmasi). Data per pengguna dilindungi RLS.

## Redesign "Aurora" (terbaru, menggantikan nilai lama di §2 bila berbeda)

- **Latar:** satu `Aurora` di root (gradien gelap + tiga cahaya mint/teal/lavender yang melayang pelan); `Screen`, Stack, dan Tabs transparan sehingga layar meluncur di atas latar yang diam.
- **Token:** background `#070F10`, permukaan kaca lebih tipis, border 0,11, radius lg 26 / nav 30. Card punya sheen gradien diagonal; tombol utama dan logo memakai `PrimaryGradient` (`#D2FFA8 → #8EEAB4`).
- **Gerak:** pil tab aktif meluncur berpegas antar tab; angka kalori berhitung naik (`CountUp`); cincin progres bergradien dengan glow; ikon berwarna per kategori di aksi cepat dan tile progres; sapaan sesuai jam.
- Semua gerak mati bila "kurangi gerakan" aktif.

## Pindai makanan (barcode & foto)

Layar `food/scan` (fade, kamera penuh): bingkai bidik dengan sudut mint dan garis pindai yang menyapu (mode Barcode), tombol senter, sakelar Barcode | Foto berpil geser, tombol rana + galeri (mode Foto), overlay "Mencari produk… / AI menganalisis…". Hasil membuka `food/form` terisi otomatis dengan `ScanCard` (sumber, basis nilai, keyakinan, komentar AI) dan catatan "Nilai bisa meleset".
- Barcode → Open Food Facts (tanpa kunci); nilai per porsi bila ada ukuran porsi, selain itu per 100 g. Komentar AI lewat Edge Function `ai-food`.
- Foto → diperkecil (768 px, JPEG) lalu dianalisis `deepseek-flash` (vision) di Edge Function; kunci hanya di server.
- Titik masuk: ikon pindai di tab Makanan, tombol "Pindai / foto makanan" di form tambah.

## Kredit AI & Profil

- **Kredit AI**: batas 50 kredit/bulan per pengguna (bulan kalender, zona Asia/Jakarta). Biaya: analisis mingguan 2, foto makanan 2, komentar produk barcode 1. Dipotong atomik di server (`consume_ai_credits`) oleh Edge Function `ai-insights` / `ai-food`; otomatis dikembalikan bila AI gagal. Habis → HTTP 429 → pesan "Kredit AI bulan ini habis…". Ubah batas di fungsi SQL `ai_monthly_limit()`.
- **Profil** (`/profile`, tombol `dashboard-profile`): avatar inisial, nama tampilan (`user_metadata.full_name`), kartu kredit (sisa/batas, tanggal reset), ringkasan target, tautan ke Pengaturan, tombol Keluar.
- **Pemilih tanggal/jam** (`DateField`, `TimeField`): bottom sheet kalender bulanan (Senin pertama, Minggu merah, hari ini berbingkai) dan roda jam:menit, tombol "Terapkan".

## Kategori Makanan/Minuman & Analitik

- `food_entry.category` = `food` | `drink` (default `food`). Dipilih lewat `CategoryToggle` di form (`food-form-category`).
- Tab Catatan: filter Semua | Makanan | Minuman (`food-filter`), periode Hari ini | 7 hari (`food-period-*`), kartu analitik (`food-summary`): asupan vs target, komposisi makanan vs minuman (hanya saat "Semua"), distribusi makro % energi (protein/karbo 4, lemak 9 kkal/g), tren 7 hari dengan garis target, 3 kontributor kalori terbesar. Perhitungan murni di `lib/calc.ts` (`foodAnalytics`, `filterCategory`).

## BMI & Saran (tab Berat)

- `daily_target.height_cm` (opsional, 100–250 cm) diisi di Pengaturan (`target-form-height`). Tanpa tinggi, kartu `bmi-card` mengajak mengisinya (`bmi-set-height`).
- `bmiInfo(kg, cm)` di `lib/calc.ts`: berat terbaru ÷ tinggi². Kategori (batas Kemenkes): <18,5 kurang · 18,5–25 normal (sehat) · 25–27 berlebih · >27 obesitas. Kartu menampilkan nilai, status, bilah skala, rentang berat sehat, selisih kg, dan 3 saran. Ada catatan bukan diagnosis.

- **Jenis latihan**: `ExercisePicker` (`workout-form-name`) — sheet dropdown dengan pencarian (debounce 250 ms) atas daftar di `lib/exercises.ts`; ketik jenis sendiri lewat opsi "Gunakan \"…\"".

## Latihan GPS (Stopwatch)

- Stopwatch didesain ulang: cincin waktu (menyapu per menit), tombol bulat Jeda/Lanjut + Selesai, pilihan jenis latihan, dan saklar "Lacak jarak & rute (GPS)" (`stopwatch-gps`).
- Mode GPS memakai `expo-location` (foreground, `watchPositionAsync`) + `expo-keep-awake`: layar tetap menyala selama merekam; tidak merekam di latar belakang (butuh dev build). Titik akurasi >30 m, gerakan <3 m, dan lonjakan >15 m/dtk dibuang (`lib/geo.ts`); jarak selama jeda tidak dihitung.
- Rute digambar SVG (`RouteMap`, tanpa tile peta). Disimpan di `workout_session.distance_m` + `route` (maks 200 titik); tampil di riwayat (jarak) dan detail (jarak, pace, rute).

## Analitik interaktif

- Cincin target (CountUp), tren 7 hari dengan pilihan metrik Kalori/Protein/Karbo/Lemak (`food-metric-*`), batang tumbuh berjenjang dan bisa diketuk: hari terpilih menampilkan detail (`food-day-detail`) dan menyaring daftar di bawah; ketuk lagi untuk batal. Segmen komposisi/makro dan bilah kontributor beranimasi melebar. Haptic ringan saat memilih; reduce motion dihormati.

## Animasi simpan makan/minum

- Setelah simpan (manual maupun hasil scan AI), `SaveCelebration` menutupi form ±2 dtk: minuman = gelas terisi, makanan = cincin piring + garpu-pisau bergoyang, teks "Sedang makan…/minum…" lalu centang dan "tersimpan" (haptic sukses), kemudian form menutup. Reduce motion → versi singkat tanpa gerak.

## Saran menu AI

- Tab Catatan → kartu `food-ai-suggest`: 3 saran menu (makanan/minuman) yang muat di sisa kalori hari ini, mengikuti filter kategori dan waktu makan berikutnya; biaya 1 kredit (Edge Function `ai-food`, kind `suggest`, dikembalikan bila gagal). "Catat" membuka form terisi otomatis.

## Klarifikasi porsi foto

- Setelah foto dianalisis, `PortionSheet` bertanya "Porsinya berapa?" (AI menyebut porsi yang diasumsikan, mis. "1 piring"): Setengah / Sesuai foto / 1½ / 2 / 3 kali. Hanya mengalikan `servings` (kalori & makro per porsi tetap) — 0 kredit tambahan. Menutup sheet = Sesuai foto.

## Air minum, Berat tujuan, Streak & Pencapaian

- **Air minum**: tabel `water_entry` (ml per catatan, RLS), target `daily_target.water_target_ml` (opsional 500–10.000, bawaan 2.000). Kartu `dashboard-water` di dashboard: cincin progres, +250/+500 ml (`water-add-*`), Batalkan (`water-undo`); optimistis dan dikembalikan bila gagal.
- **Berat tujuan**: `daily_target.goal_weight_kg` (opsional). `GoalCard` di tab Berat: progres %, awal/sekarang/tujuan, perkiraan tanggal tercapai dari regresi linear 30 hari (`goalForecast`; butuh ≥3 catatan dalam ≥5 hari; status tercapai/sesuai/lambat/menjauh/data kurang).
- **Streak & lencana**: chip api `dashboard-streak` di dashboard (hari beruntun mencatat makanan; belum putus bila hari ini belum dicatat). Profil → Pencapaian: streak, rekor, 8 lencana berprogres (`lib/achievements.ts`). "Target kalori tercapai" = asupan 80–105% target. Agregasi harian lewat RPC `daily_food_totals` / `daily_water_totals` (RLS tetap berlaku).

## Tab Latihan (redesain) & analitik

- Periode **Minggu ini | 30 hari** (`workout-period-*`). Kartu analitik `workout-summary`: durasi besar (CountUp) + perubahan % vs periode sebelumnya (`workout-delta`), ubin Sesi / Hari aktif / Rata-rata per sesi / Total jarak GPS (atau sesi terlama), tren dengan metrik Durasi/Sesi/Jarak (`workout-metric-*`) — batang bisa diketuk (detail `workout-day-detail` + menyaring riwayat), dan porsi jenis latihan (4 teratas, ikon per jenis).
- Riwayat dikelompokkan per hari; baris punya ikon jenis latihan, jam, jarak GPS, penanda Stopwatch. Tombol stopwatch langsung di header.
- Logika murni: `workoutAnalytics`, `exerciseIcon` (lib/calc.ts, lib/exercises.ts).

## Input banyak item sekaligus

- Form tambah makanan/minuman punya keranjang: isi satu item → "+ Tambah item lain" (`food-form-add-another`) memindahkannya ke Daftar item (`food-form-basket`, hapus per item `food-form-remove-*`, total kkal) dan mengosongkan nama & nutrisi; waktu makan, tanggal, dan jam tetap. Tiap item punya kategori sendiri dan porsinya sendiri.
- Tombol simpan jadi "Simpan N item" dan menyimpan semuanya dalam satu insert (`createFoods`, atomik). Isian yang sedang terisi ikut disimpan; bila kosong, hanya isi keranjang. Mode edit tetap satu item.

- **Waktu makan** (`MealChips`): kisi 2×2 ubin besar (ikon, nama, rentang jam: Sarapan 05.00–10.00, Makan siang 11.00–15.00, Makan malam 18.00–21.00, Camilan kapan saja), terpilih = bingkai & ikon hijau + centang.

- **Nutrisi per porsi** (`NutritionFields`): kalori dengan ikon api; porsi dengan stepper −/+ (±0,25, 0,25–20) dan pilihan cepat ½/1/1½/2/3×; makro dengan rel warna (protein hijau, karbo kuning, lemak ungu) + bilah distribusi energi; panel total (kkal & makro untuk jumlah porsi).

- **Tata letak form makanan**: semua kelompok memakai `Section` (label + isi, gap Spacing.two) dan jarak antar-kelompok dari gap kolom `Screen` (Spacing.three); tanpa margin ad hoc. Label seragam lewat `SectionLabel`.

## Navigasi tanggal (Catatan makanan)

- Mode **Harian | 7 hari**. Pada Harian ada pengatur tanggal: panah kiri/kanan (`food-date-prev|next`, tidak bisa melewati hari ini), pemilih kalender (`food-date`), dan chip "Kembali ke hari ini". Daftar, analitik, dan pesan kosong mengikuti tanggal terpilih; tombol tambah membawa tanggal itu (`?day=`) sehingga entri baru jatuh di hari yang sedang dilihat. Edit/hapus lewat baris seperti biasa.

## Tema terang

- Pilihan **Sistem | Terang | Gelap** di Profil (`theme-picker`, tersimpan di AsyncStorage; `Appearance.setColorScheme`). Bawaan: ikuti sistem.
- Palet terang dirancang tidak menyilaukan: latar sage `#EEF3EC` (bukan putih), kartu putih tembus pandang, teks `#16241F` (kontras ≈ 14:1), teks sekunder `#4B5F58` (≈ 6:1), aksen hijau `#2B7A47` (≈ 4,6:1) dan aksen lain dituakan agar ≥ 4,5:1. Gradien tombol utama dituakan agar teks putih terbaca. Cahaya aurora latar dibuat sangat tipis.
- Semua warna lewat token (`Colors`, `Gradients`, `AuroraBlobs`); tak ada lagi warna tema yang di-hardcode di komponen. Layar kamera tetap gelap.

## Efek pindai foto

- Setelah foto diambil/dipilih, layar membekukan foto lalu: area gelap menyempit ke kotak potong persegi (efek crop), garis pindai menyapu, titik deteksi berdenyut, dan status berganti (Memotong → Mendeteksi → Menghitung). Saat selesai bingkai terkunci hijau "Makanan terdeteksi", lalu sheet porsi muncul di atasnya. Murni visual (`ScanAnalyzing`); gagal → kembali ke kamera. Gerak dimatikan bila "kurangi gerakan" aktif.

## Dialog aksi bertema

- Semua `Alert.alert` diganti `appAlert` (lib/dialog.ts) yang ditampilkan `DialogHost` di root: kartu di tengah dengan ikon bernada (hapus = merah, peringatan/gagal = kuning, tersimpan = hijau, lainnya = tanya), judul, pesan, dan 1–3 tombol memakai `Button` (danger/secondary/primary). Tombol dua berdampingan, tiga bertumpuk. Ketuk latar / tombol back = Batal bila boleh ditutup. Antrean bila beberapa dialog muncul berurutan. `testID`: `dialog`, `dialog-<gaya>-<indeks>`.

## Animasi menimbang & hasil BMI

- Setelah simpan/edit berat: orang turun ke timbangan (pegas, platform memipih), angka digital berhitung naik (`weigh-in-display`), judul "Sedang menimbang…" → "Berat badan tersimpan". Lalu kartu hasil (`weigh-in-result`): BMI, status Berat kurang / ideal / berlebih / obesitas (`weigh-in-status`), bilah skala, rentang berat sehat & selisih, satu saran — berdasarkan tinggi di pengaturan. Tanpa tinggi: ajakan mengisi (`weigh-in-no-height`). Tombol Selesai menutup form. Komponen: `WeighIn`, `BmiBar` dipakai bersama BmiCard.

## Rekomendasi latihan, artikel & rencana AI

- **Beranda**: carousel "Rekomendasi latihan" (`home-reco`) berisi 4 artikel pilihan + "Lihat semua". Pemilihan murni aturan (`lib/recommend.ts`, tanpa jaringan): BMI obesitas/berlebih menyingkirkan latihan dampak tinggi dan mengutamakan kardio rendah dampak; berat kurang / tujuan naik → kekuatan; belum ada latihan minggu ini → pemula; ≥3 sesi → boleh menengah; jenis yang sudah dilakukan minggu ini turun peringkat (variasi); fleksibilitas naik bila belum ada.
- **Pusat latihan** (`/learn`): kartu rencana mingguan AI + daftar 13 artikel/tutorial yang bisa disaring per jenis (Kardio/Kekuatan/HIIT/Fleksibilitas). Konten ditulis di `lib/articles.ts` (offline, panduan umum + catatan bukan saran medis).
- **Detail artikel** (`/learn/[id]`): manfaat, langkah bernomor, tips, dan tombol **Mulai sesi** → stopwatch dengan jenis latihan terisi (`?exercise=`).
- **Rencana mingguan AI** (`ai-plan`): Edge Function `ai-food` kind `plan` (2 kredit, refund bila gagal). Memakai BMI, tujuan, jumlah/lama sesi, dan jenis latihan terakhir; 7 hari dengan hari istirahat, tiap hari ada tombol mulai. Disimpan per minggu di perangkat (AsyncStorage) agar tidak memakai kredit lagi.

## Splash screen

- Splash native: latar `#070F10` + logo FitLog (kotak gradien mint dengan garis denyut) 96 dp; ikon aplikasi & adaptive icon diganti dengan logo yang sama (`assets/images`).
- Overlay (`SplashOverlay`, selalu gelap, tanpa efek tambahan): logo diam di pusat persis seperti splash native, nama **FitLog** dan moto **"Hidup sehat dimulai dari langkah kecil."** memudar naik di bawahnya, lalu layar memudar (~2,4 dtk). Kurangi gerakan: tanpa animasi, 1,3 dtk. Perubahan splash native/ikon butuh build ulang; di Expo Go hanya overlay yang terlihat.

## Keamanan akun: lupa sandi, ubah email, hapus akun

- **Lupa kata sandi** (`/forgot`, tautan di layar masuk): email → kode OTP 6 digit (`resetPasswordForEmail` + `verifyOtp type recovery`) → kata sandi baru (aturan sama dengan daftar). Selama alur, `lib/recovery.ts` membuat router tetap menganggap pengguna belum masuk; keluar di tengah alur membatalkan sesi sementara. Selesai → langsung masuk ke aplikasi.
- **Ubah email** (`/change-email`, tombol di Profil): sandi saat ini + email baru → kode OTP 6 digit; email baru tidak berlaku sebelum kode benar. Bila "Secure email change" Supabase aktif, kode kedua dari email lama diminta otomatis.
- **Hapus akun** (`/delete-account`, tombol merah di Profil): peringatan daftar data yang hilang, lalu pengguna wajib mengetik **HAPUS AKUN SAYA** persis (huruf besar, tanpa spasi lebih); tombol aktif hanya bila sama. Edge Function `delete-account` (JWT wajib, memeriksa frasa lagi di server) menghapus pengguna; semua tabel data ikut terhapus lewat `ON DELETE CASCADE`.
- **Template email Supabase** harus memuat kode: ganti `{{ .ConfirmationURL }}` dengan `{{ .Token }}` pada template *Reset Password* dan *Change Email Address* (Authentication → Email Templates).

- **Pemilih tema = saklar lampu 3D** (`ThemePicker`, paling bawah Profil): plat dinding bergradien + tuas jungkit yang berputar di sumbu mendatar (perspektif), sisi atas/bawah tuas berganti terang-gelap, bayangan bergeser, LED menyala saat terang. Fisika pegas (memantul): bisa diketuk atau digeser; dilepas dekat tengah → ke sisi terdekat dengan memperhitungkan kecepatan jari; getar saat berpindah. Atas = terang, bawah = gelap. Tautan "Ikuti pengaturan sistem" (`theme-system`) mengembalikan ke otomatis. `testID`: `theme-switch`.

## Profil (tata letak bersih)

- Urutan: identitas (avatar gradien, nama, email) → ringkasan 3 kolom (hari beruntun, rekor, kredit AI) → **Kredit AI** (sisa, bilah, isi ulang, biaya satu baris) → **Pencapaian** (kartu lencana bergeser horizontal) → **Akun** (nama + tombol simpan hanya muncul bila berubah; baris Ubah email dan Target harian) → **Sesi** (Keluar, Hapus akun merah) → saklar tema di paling bawah. Baris pengaturan memakai `SettingsGroup`/`SettingsRow` (ikon, judul, keterangan, panah).

- **FL Credit**: nama kuota AI di seluruh UI (sebelumnya "kredit AI"); batas bulanan 150 (fungsi SQL `ai_monthly_limit`). Biaya: foto 2, produk 1, saran menu 1, rencana latihan 2, analisis minggu 2, catat teks 1, insight laporan 1.

## Retensi: level, pembeku streak, tantangan mingguan, toast perayaan

- **Level & XP** (kartu di Profil): XP dihitung dari data, bukan disimpan (hari tercatat ×10, latihan ×20, timbang ×10, target air ×5, target kalori ×15, lencana ×50). Naik ke level L+1 butuh 50·L·(L+1) XP; gelar: Pemula → Pejuang → Disiplin → Atlet → Juara → Legenda (tiap 2 level).
- **Pembeku streak**: otomatis, 1 hari bolong per bulan dijembatani (hanya bila hari sebelumnya tercatat). Status tampil di kartu level.
- **Tantangan mingguan bertingkat** (dashboard, 5 + bonus): Mudah — *Rajin mencatat* (5 hari, +10), *Gerak 3 kali* (+10); Sedang — *Hidrasi terjaga* (target air 5 hari, +15), *Tepat sasaran* (kalori 80–105% di 4 hari, +20); Sulit — *150 menit aktif* (+30); Bonus — *Tuntaskan semua* (klaim kelimanya, +25). Maksimal 110 FL Credit per minggu. Progres dan klaim dihitung di server (`challenge_progress`, `claim_challenge`), satu klaim per tantangan per minggu (`reward_claim`). Bonus menambah batas bulanan dan ikut reset awal bulan.
- **Toast perayaan** (`ToastHost`): muncul saat lencana baru terbuka, level naik, atau hadiah diklaim. Pertama kali dibuka hanya menyimpan baseline agar pengguna lama tidak dibanjiri toast.

## Maskot "Nyala"

- Maskot api kecil (SVG di kode, `Mascot`), tampil di dashboard (`MascotCard`: Nyala + gelembung ucapan). Suasana dari `lib/mascot.ts` (pure, ada tes): mengantuk (belum mulai / sore belum catat), senang (streak 1–6), bangga (≥7, bintang), bermahkota (≥30), berselimut es (pembeku streak baru dipakai), sedih (streak putus, "mulai lagi yuk").
- Nada selalu menyemangati, tidak menyalahkan: tidak ada rasa bersalah soal makan. Melayang pelan; diam saat sedih atau bila "kurangi gerakan" aktif. `testID`: `mascot-card`, `mascot-line`.

## OTP saat masuk (verifikasi dua langkah)

- Bila `EXPO_PUBLIC_REQUIRE_OTP=true`: masuk = email + sandi → (sandi benar, sesi sementara dibuang) → kode OTP 6 digit lewat email (`signInWithOtp`, template *Magic Link*) → sesi terbentuk setelah `verifyOtp type email`. Layar `/verify?mode=login` ("Verifikasi masuk"); `lib/recovery.ts` menahan router agar tidak masuk sebelum OTP benar.
- Batas: ini penegakan di sisi aplikasi. Supabase tidak punya 2FA email bawaan, jadi API yang dipanggil langsung dengan sandi yang benar tetap bisa membuat sesi. Untuk penegakan penuh di server perlu MFA TOTP Supabase.

- **Tombol profil** (`ProfileButton`, lingkaran berinisial nama) ada di header keempat tab (Hari ini, Catatan, Latihan, Berat); `testID` `profile-button`. Menggantikan ikon profil lama di dashboard.

- **Aksi cepat di daftar makanan** (`SwipeRow`): geser baris ke kiri atau tahan lama (getar) → muncul tombol **Edit** dan **Hapus** (hapus lewat dialog konfirmasi). Satu baris terbuka sekaligus; ketuk biasa tetap membuka detail. `testID`: `food-swipe-<id>`, `food-row-edit-<id>`, `food-row-delete-<id>`. Root memakai `GestureHandlerRootView`.

- **Kartu durasi Latihan (disederhanakan)**: angka besar + chip perubahan di kanan atas label → strip ringkasan satu baris (Sesi · Hari aktif · Rata-rata · Jarak bila ada) dengan garis pemisah tipis → tren dengan pilihan Durasi/Sesi/Jarak berbentuk kontrol segmen, batang berjarak lega di atas garis dasar, detail hari terpilih satu baris → jenis latihan sebagai satu batang bertumpuk + legenda titik berwarna. `testID` lama dipertahankan.

## Perangkat terhubung

- Layar `/devices` (Profil → Akun → "Perangkat terhubung"): daftar sesi login aktif (nama model, OS + versi, versi FitLog, "aktif x menit lalu"); perangkat ini diberi tanda dan ditaruh paling atas. Tombol **Keluarkan** per perangkat dan **Keluarkan semua perangkat lain**.
- **Konfirmasi OTP**: mengeluarkan perangkat mengirim kode 6 digit ke email akun (`signInWithOtp`, template *Magic Link*). Kode diverifikasi di klien Supabase terpisah (tanpa menyimpan sesi) agar sesi utama tidak berubah.
- **Penegakan di server** (bukan hanya aplikasi): fungsi SQL `revoke_device` hanya mau berjalan bila JWT pemanggil hasil OTP (klaim `amr` method otp, ≤5 menit); login sandi saja ditolak `otp_required`. Sesi OTP sementara ikut dihapus sesudahnya, jadi satu kode = satu tindakan.
- Nama perangkat dicatat per sesi (`device_session`, via `register_device`) saat masuk; sesi lama tanpa catatan tampil "Perangkat tidak dikenal". Menghapus sesi (`auth.sessions`) membatalkan refresh token; access token perangkat itu bisa hidup sampai ±1 jam.
- Butuh template email *Magic Link* berisi `{{ .Token }}` (lihat `supabase/email-templates`).

## Skeleton loading

- Semua halaman yang memuat data menampilkan kerangka (bukan layar kosong): `Skeleton` (blok dengan kilau menyapu pelan; diam bila "kurangi gerakan") dan preset di `components/skeletons.tsx`: `DashboardSkeleton` (Hari ini), `ListSkeleton` (Catatan, Latihan, Berat, Belajar), `FormSkeleton` (formulir tambah/ubah, Pengaturan), `DetailSkeleton` (detail makanan/latihan/berat). Profil dan Perangkat memakai skeleton parsial untuk bagian yang belum termuat. Bentuk kerangka meniru tata letak aslinya agar tidak ada loncatan saat data tiba. Kegagalan tetap ke layar "Gagal memuat data".

## Mode offline & cache lokal

- **Baca offline:** `useLoad(loader, key, cacheName)` menyalin hasil ke AsyncStorage (`lib/cache.ts`, per pengguna). Bila jaringan gagal/timeout dan ada salinan, layar menampilkan data terakhir dan `OfflineBanner` ("Mode offline · menampilkan data terakhir"). Dipakai: Beranda, Makanan, Latihan, Berat.
- **Tulis offline:** penambahan (makanan, air, latihan, berat) lewat `writeOrQueue` (`lib/outbox.ts`). Gagal jaringan → disimpan di antrean perangkat + toast "Disimpan offline". Antrean dikirim otomatis saat app aktif, saat data berhasil dimuat, atau lewat tombol "Sinkronkan" di banner. Error server (RLS/constraint) tidak diantrekan.
- Edit & hapus tetap butuh koneksi. Salinan dan antrean dibersihkan/dipisah per akun; salinan dihapus saat keluar.
- testID: `offline-banner`, `offline-sync`.

## Kebijakan Privasi & Syarat

- Layar `/privacy` dan `/terms` (isi di `lib/legal.ts`), ditautkan dari Profil → Tentang dan dari teks persetujuan di layar Daftar (`register-privacy`, `register-terms`).

## Laporan mingguan

- Profil → Laporan mingguan (`/report`): kartu krem minimalis (tanpa gradasi, ilustrasi orang berlari gaya sketsa dari react-native-svg) (rata-rata kalori + grafik 7 hari, sesi latihan, berat & selisih, hari target air, hari aktif, kalimat penyemangat). Tombol "Bagikan kartu" (`report-share`) menangkap kartu jadi PNG (`react-native-view-shot`) dan membuka share sheet (`expo-sharing`) → WhatsApp/Instagram/dll.
- Agregasi di `lib/report.ts` (`weeklyReport`, ada unit test). Warna kartu tetap agar hasil share seragam di tema terang/gelap.
- Perbaikan: label hari di grafik latihan bergeser satu hari (Senin tampil "M").

## Catat dengan teks (AI) & insight laporan

- **Catat dengan teks** (`/food/quick`, tile "Ketik atau ucapkan" di form tambah makanan): satu kalimat bebas dipecah AI jadi ≤8 item (nama, porsi, kalori, makro). User memilih waktu makan, menghapus item yang salah, lalu "Simpan N item" (`createFoods`, offline-aware). Suara: memakai mikrofon keyboard (tanpa paket tambahan). Biaya 1 FL Credit; dikembalikan bila bukan makanan/gagal. testID: `food-form-quick`, `quick-text`, `quick-analyze`, `quick-meal`, `quick-save`, `quick-remove-N`.
- **Insight laporan**: tombol "Tambah insight AI" (`report-insight`) di layar laporan menambah satu kalimat personal pada kartu. Biaya 1 FL Credit.
- Edge Function `ai-food` v6: kind baru `parse` (1) dan `report` (1).

## Hadiah selamat datang & mik ke teks

- **Hadiah 30 FL Credit**: diberikan server sekali per akun lewat trigger saat `daily_target` pertama dibuat (selesai onboarding). Saldo terpisah (`welcome_bonus`), di luar kuota bulanan 150, tidak hangus tiap bulan; dipakai hanya setelah kuota bulanan habis, dan dikembalikan bila permintaan AI gagal. Pengguna lama dibuatkan hadiah yang sama lewat migrasi `welcome_bonus_backfill_existing_users`; modal muncul di Beranda saat dibuka (sekali per sesi) selama belum dibuka.
- **Modal hadiah** (`/gift`, `transparentModal` fade): kotak bergoyang → "Buka hadiah" → tutup kotak terbang, cahaya, konfeti, angka `+30` menghitung naik, tombol "Mulai". Hormati reduce-motion. testID: `welcome-gift`, `gift-open`, `gift-done`. Dibuka dari Beranda (`offerGift`) setelah onboarding atau saat app dibuka; menutup sendiri bila tak ada hadiah.
- **Mik → teks** di Catat dengan teks (`quick-mic`): `expo-speech-recognition` (id-ID, hasil sementara langsung masuk ke kolom teks). Butuh development build; di Expo Go tombol disembunyikan dan muncul petunjuk memakai mik keyboard.

## Transisi ganti tema

- Gambar beku menutup seluruh layar (pengecualian area saklar dihapus: posisinya tidak pas dan menimbulkan kotak bayangan).
- Saat saklar tema diubah, layar lama ditangkap (`react-native-view-shot`, maks 250 ms) dan ditaruh di atas; tema diganti di bawahnya, lalu gambar memudar 650 ms (crossfade) — `ThemeFadeHost`, `lib/theme-fade.ts`. Dilewati bila "kurangi gerakan" aktif atau penangkapan gagal (tema tetap berganti langsung).

## Ubah kata sandi (OTP)

- Profil → Akun → Ubah kata sandi (`/change-password`): sandi saat ini + sandi baru (aturan sama dengan daftar, ada indikator kekuatan) + ulangi → "Kirim kode" → kode OTP email → sandi diganti. Sandi lama dicek di klien sementara; OTP diverifikasi di klien sementara lalu `updateUser({password})` memakai sesi sementara itu, jadi sesi utama tidak terganggu (`lib/password.ts`). Memakai template Magic Link (sama dengan login/perangkat). testID: `change-password-current|new|confirm|send|code|verify|resend`, `profile-change-password`.
- Catatan: sesi di perangkat lain tidak otomatis keluar; pengguna bisa mengeluarkannya lewat Perangkat terhubung.
- Agar tidak patah di awal: tangkapan layar (dan decode gambarnya via `Image.prefetch`) disiapkan saat sentuhan pertama pada saklar (`prepareSnapshot`), jadi saat dilepas tema langsung berganti tanpa menunggu; fade 600 ms setelah jeda 120 ms.

## Saklar tema 2D (menggantikan saklar 3D)

- `ThemePicker` kini adegan sketsa 2D (react-native-svg): tokoh doodle menjentik saklar dinding. Ketuk adegan = ganti tema; lengan naik/turun, bantalan saklar (atas = terang, bawah = gelap), LED dan lingkaran "matahari" berganti dengan pegas ringan. Tanpa perspektif/gestur geser, jadi lebih ringan dan transisi tema lebih mulus. Tombol "Ikuti pengaturan sistem" tetap. testID: `theme-switch`, `theme-system`.

## Foto makanan banyak sekaligus

- Mode Foto di `/food/scan`: tombol rana kini menambah foto ke **baki** (maks 6; galeri mendukung pilih banyak). Thumbnail muncul di atas rana dengan tombol hapus (`tray-item-N`). Tombol "Analisis N foto · 2N FL Credit" (`scan-analyze`). Satu foto = alur lama (klarifikasi porsi → form).
- Banyak foto → `PhotoBatch` (`photo-batch`): foto dianalisis **satu per satu**; pager horizontal (geser kiri-kanan) dengan transisi skala/opasitas per slide, indikator titik, otomatis maju ke foto yang sedang diproses sampai pengguna menggeser sendiri. Tiap slide: foto, status (menunggu/AI menganalisis/hasil/gagal + "Coba lagi"), hapus foto (`batch-remove-N`, `batch-retry-N`). Kredit habis di tengah jalan → sisa foto ditandai gagal.
- Waktu makan (Sarapan/Makan siang/Makan malam/Camilan) bisa diatur **per foto** (pil di kartu hasil, `batch-item-meal-N-*`) atau **disamakan untuk semua** (pil di bawah pager, `batch-meal-*`; tersorot bila semua sama). "Simpan N item · kkal" (`batch-save`) menyimpan hasil sukses dikelompokkan per waktu makan (`groupByMeal`, offline-aware) dan menutup layar. Ringkasan/biaya: `batchSummary`, `batchCost` di `lib/food-scan.ts` (ada tes).

## Jenis & waktu makan dari AI (foto)

- Analisis foto (satu/banyak) kini mengembalikan **jenis** (makanan/minuman), **waktu makan** yang disarankan, dan alasan singkat (`meal_why`). Server memakai jam lokal perangkat; bila pengguna menentukan jenis, jenis itu dipakai (Edge Function `ai-food` v7: field `hour`, `category`).
- Sebelum analisis, pengguna bisa mengunci jenis: "Jenis: otomatis / Makanan / Minuman" (`scan-hint-*`) di atas tombol analisis.
- Satu foto: sheet "Porsi, jenis, dan waktu" (`portion-category-*`, `portion-meal-*`, keterangan "Disarankan AI: …"), lalu form terisi sesuai pilihan.
- Banyak foto: tiap slide punya pil Jenis (`batch-item-category-N-*`) dan Waktu makan (`batch-item-meal-N-*`) berisi saran AI; bisa diubah per foto atau disamakan untuk semua. Disimpan per jenis dan waktu masing-masing.
- **Animasi simpan berurutan**: bila satu proses simpan berisi makanan **dan** minuman (hasil banyak foto, Catat dengan teks, atau keranjang di form), animasi diputar dua kali berurutan: makan (piring) lalu minum (gelas), masing-masing dengan nama/jumlah dan kalori jenisnya (`celebrationSteps`, `SaveCelebrationSeq`). Hanya satu jenis → satu animasi seperti biasa.

## Catat ulang, pustaka, pengingat, ekspor

- **Catat ulang & pustaka** (`/food/library`): tab "Terakhir" (makanan unik 60 hari terakhir) dan "Pustaka" (makanan buatan sendiri, tabel `food_library`, nilai per porsi, unik per nama+jenis). Ketuk item = langsung dicatat hari ini ke waktu makan terpilih (`library-meal-*`), tanpa AI/kredit. Bintang (`library-save-N`) menyimpan ke pustaka; pustaka bisa tambah/edit/hapus (`library-form-*`). Pintasan: tile "Catat ulang & pustaka" di form makanan (`food-form-library`) dan tombol "Simpan ke pustaka" di detail makanan.
- **Pengingat** (`/reminders`, Profil → Pengingat): notifikasi lokal harian (sarapan, makan siang, makan malam, minum air tiap 2 jam sampai 21.00, timbang). Preferensi di AsyncStorage; dibatalkan saat keluar akun, dijadwalkan ulang saat masuk. Perlu development build untuk dicoba penuh.
- **Ekspor data** (`/export`, Profil → Ekspor data): CSV makanan, latihan, berat lewat share sheet (`export-food|workout|weight`). Sel yang diawali `= + - @` diberi tanda kutip agar tidak jadi rumus.

## Operator hitung di input angka

Semua `TextField` bertipe angka (`decimal-pad`/`numeric`) menampilkan baris operator saat fokus: `+ − × ÷ ( )` dan `=` (`<testID>-equals`). Ekspresi dihitung saat menekan `=` atau saat field kehilangan fokus, hasilnya (maks 2 desimal) menggantikan isi field. `parseDecimal` juga menerima ekspresi, jadi validasi memakai hasil hitungnya. Contoh: `250+100×2` → `450`.

## Kalori terbakar & peta rute interaktif

- **Kalori terbakar** (`lib/burn.ts`): perkiraan dengan rumus MET × berat (kg) × jam; lari/jalan/sepeda yang punya jarak memakai MET menurut kecepatan rata-rata. Berat memakai berat terbaru (cadangan: berat awal). Tampil sebagai "≈ N kkal" di baris riwayat latihan, ringkasan "Terbakar minggu ini/30 hari/hari itu" (`workout-burned`), detail latihan (baris "Kalori terbakar"), dan tile "Latihan hari ini" di dashboard. Hanya informasi; tidak menambah jatah kalori makan.
- **Peta rute** (`RouteMap`, tetap SVG tanpa tile sehingga jalan di Expo Go dan offline): cubit untuk zoom (maks 8×), geser untuk menjelajah, ketuk dua kali untuk reset, penanda tiap km, dan **replay** (`*-play`): pelari bergerak menyusuri rute dengan jarak/waktu berjalan, bilah bisa digeser untuk loncat. Saat stopwatch berjalan (`live`) tanpa kontrol replay.

## Riwayat berat per bulan

Riwayat di tab Berat hanya menampilkan satu bulan. Bulan awal = bulan ini; ganti lewat panah (`weight-month-prev|next`, tidak bisa melewati bulan ini) atau ketuk nama bulan (`weight-month-pick`) untuk memilih dari bulan yang punya catatan (`weight-month-YYYY-MM`). Bulan tanpa data menampilkan pesan kosong (`weight-month-empty`). Grafik dan ringkasan tetap memakai rentang 7/30 hari.

## Foto: banyak item sekali jepret + benda ukuran

- **Benda ukuran** (opsional, `scan-ref-sendok|piring|tangan|gelas|koin`): pengguna memilih benda yang diletakkan di foto sebagai skala; AI memakainya untuk menaksir ukuran porsi. Ketuk lagi untuk membatalkan.
- **Beberapa makanan/minuman dalam satu foto**: Edge Function `ai-food` v8 mengembalikan `items[]` (maks 6, tiap item membawa jenis, waktu makan, alasan) biaya 2 FL Credit per foto, 3 bila terdeteksi lebih dari satu item (+1, `MULTI_EXTRA`; bila sisa kredit tidak cukup untuk tambahan, hasil tetap diberikan; edge function v9). Satu item → sheet porsi seperti biasa; lebih dari satu → layar tinjau (`PhotoBatch` dengan `preset`): tiap baris bisa ganti jenis (`batch-item-N-kind-K`), dibuang (`batch-item-N-drop-K`), dan waktu makan diatur per foto atau untuk semua. Foto yang berisi makanan dan minuman memutar dua animasi simpan berurutan.
- **Bukan makanan** (`NotFound`, `not-food`): bila AI menyatakan foto bukan makanan/minuman, muncul layar "Yah, bukan makanan" dengan Nyala sedih, foto bergoyang, dan tebakan benda di foto (`what`, mis. "kucing"), kredit dikembalikan; tombol "Foto lagi" (`not-food-retry`) dan "Isi manual" (`not-food-manual`). Di hasil banyak foto, slide yang gagal bertampilan serupa (`batch-not-food-N`). Edge function v10.

## Induk dan komponen hidangan (foto)

- Satu foto dikelompokkan menjadi **induk** (satu piring/minuman = satu entri) dengan **komponen** sebagai anaknya, mis. induk "Sate ayam" berisi sate, lontong, bumbu kacang; kopi di sebelahnya menjadi induk terpisah. Edge Function `ai-food` v11 menghitung total induk = jumlah komponen; biaya tetap 2 FL Credit, 3 bila ada lebih dari satu induk.
- Penyimpanan: **satu baris `food_entry` per induk**; kolom `components` (jsonb, maks 12) menyimpan rincian anak, sehingga total harian tidak terhitung ganda dan riwayat tetap rapi. Agregasi (`calc.ts`) tidak berubah.
- Layar tinjau: baris induk bisa dibuka (`batch-item-N-toggle-K`) untuk melihat komponen; komponen yang keliru dibuang (`batch-item-N-child-drop-K-M`) dan total induk dihitung ulang (`dropComponent`); tersisa satu komponen → jadi hidangan biasa. Daftar makanan menampilkan "N komponen"; detail menampilkan kartu "Komponen hidangan" (`food-detail-components`); ekspor CSV punya kolom Komponen.
- Catatan: mengedit nilai kalori/makro entri bukan mengubah rincian komponen (rincian hanya informasi).

## Akun tanpa batas FL Credit

Tabel `ai_unlimited(user_id)` (RLS aktif tanpa policy; hanya dibaca fungsi SECURITY DEFINER). Akun di tabel ini tidak dipotong kredit: `consume_ai_credits` mencatat pemakaian dengan `cost = 0` dan `ai_credits()` mengembalikan `unlimited: true`; Profil menampilkan "Tanpa batas". Menambah akun: `insert into public.ai_unlimited (user_id) values ('<uuid>');`, mencabut: hapus barisnya.

## Penyetelan akurasi analisis foto (ai-food v12)

- Foto dikirim 1024 px (kualitas 0,7), sebelumnya 768 px, supaya porsi dan bahan lebih terbaca.
- Prompt memandu taksiran bertahap: hanya yang terlihat → berat siap saji per komponen (gram, dengan skala piring/gelas/sendok/tangan/koin atau benda referensi pengguna) → gizi dari tabel patokan makanan Indonesia per 100 g → tambahkan lemak/gula tersembunyi (minyak, santan, gula minuman) → cek kalori ≈ 4P+4K+9L. Confidence dan komentar wajib menyebut dasar taksiran dan satu sumber kemungkinan meleset.
- Suhu model diturunkan (0,1) agar foto yang sama memberi hasil konsisten.
- Server memeriksa konsistensi tiap komponen: bila kalori menyimpang >25% dari 4P+4K+9L (komponen ≥ 40 kkal), kalori diambil rata-ratanya. Berat (`grams`) disimpan dan ditampilkan di rincian komponen.

## Paket (mockup)

`/plans` (Profil → banner gradien "Naik ke Plus", `profile-plans`, di atas kartu FL Credit): perbandingan Gratis dan Plus dengan pilihan Bulanan/Tahunan (`plans-billing`). Murni tampilan contoh (`plans-demo-note`): tombol "Coba Plus" (`plan-plus-cta`) hanya menampilkan toast, tidak ada pembayaran, dan tidak menyentuh `ai_credits`, `ai_unlimited`, atau fitur apa pun. Harga dan isi paket adalah placeholder.
- **Tema olahraga (mockup, Plus)**: bagian di layar Paket berisi lima palet gelap bertema olahraga (Lintasan/atletik, Gelanggang/basket, Samudra/renang, Lapangan/sepak bola, Alpine/gunung) dengan pilihan (`sport-theme-<id>`) dan pratinjau mini dashboard (`sport-theme-preview`: ring kalori, chip makro, tombol). Tombol "Pakai tema" (`sport-theme-apply`) hanya menampilkan toast; tema aplikasi tidak berubah dan `theme-pref` tidak disentuh.

## Bahasa / Language (Indonesia · English)

Profil → kartu "Bahasa / Language" (`language-id`, `language-en`), tersimpan di AsyncStorage dan langsung berlaku tanpa restart.
- Teks sumber tetap Bahasa Indonesia; `lib/en.ts` adalah kamus Indonesia → Inggris (±1.100 entri: semua layar, validasi, dialog, toast, artikel, kebijakan privasi/syarat, latihan, pencapaian, pengingat). Kunci berisi `{0}`, `{1}` dicocokkan sebagai pola untuk teks dinamis (angka id-ID otomatis jadi format Inggris, mis. `2.000` → `2,000`); nama hari/bulan diterjemahkan otomatis.
- `tr()` (`lib/i18n.ts`) dipanggil di `ThemedText`, `TextField`, `appAlert`, `showToast`, judul header, notifikasi pengingat; `useLang()` membuat komponen render ulang saat bahasa berganti. Teks tanpa entri tampil apa adanya (Indonesia).
- Fitur AI (`ai-food` v13) menerima `lang` dan menulis nama, komentar, dan saran dalam Inggris; nilai enum dan nama latihan tetap.
- Menambah teks UI baru: tambahkan entri di `lib/en.ts`. Pengingat harian terjadwal memakai bahasa saat dijadwalkan (ubah jadwal untuk memperbarui).

## Redesain layar auth (Masuk / Daftar / Lupa / Verifikasi)

Lebih bersih dan profesional: `AuthHeader` rata kiri (logo kecil + "FitLog", judul 30 pt, subjudul), chip fitur dihapus; kolom isian langsung di atas latar (tanpa kartu pembungkus); "Lupa kata sandi?" rata kanan di bawah kolom sandi; checkbox persetujuan syarat di Daftar; tombol utama + tautan pindah mode di dasar layar. ID uji tidak berubah.

## Verifikasi 2 langkah (TOTP)

- **Profil → Verifikasi 2 langkah** (`profile-two-factor`, layar `/two-factor`): status Aktif/Belum aktif. Aktifkan = QR (`twofactor-qr`) + kunci manual (`twofactor-secret`, tombol Bagikan) lalu kode 6 digit (`twofactor-code`); Matikan wajib kode yang benar.
- **Masuk:** setelah sandi (dan OTP email bila aktif) benar, akun ber-2FA diarahkan ke `/mfa` (`mfa-code`) sampai sesi naik ke AAL2; gerbangnya di `useMfaGate` (`lib/mfa.ts`) dan guard Stack di `_layout.tsx`. Gagal cek jaringan = tidak menghalangi masuk.
- **Setelah daftar:** layar tawaran `/security-offer` sekali (`security-offer-enable`, `security-offer-skip`) dengan catatan "Ini penting"; lewati = opsional, bisa dilakukan kapan saja di Profil. Penanda tawaran hanya di memori (`lib/mfa-offer.ts`) dan dihapus saat keluar.
- Prasyarat: MFA TOTP aktif di Supabase (Authentication → Sign In / Providers → Multi-Factor). Batasan: penegakan 2FA di sisi klien; RLS belum mewajibkan `aal2`.

## Cari riwayat, foto progres, penegakan 2FA

- **Cari riwayat:** kotak cari (`food-search`, `workout-search`) di tab Catatan & Latihan. Mengetik ≥ 2 huruf (jeda 350 ms) mencari nama/jenis di **seluruh** riwayat lewat `ilike` (maks 200, terbaru dulu), hasil dikelompokkan per tanggal dengan ringkasan (`food-search-total`: jumlah catatan + kkal; `workout-search-total`: sesi + menit + kkal). Mengikuti filter Makanan/Minuman. Kosong → "Tidak ditemukan". Karakter khusus `% _ \ , ( ) *` dibuang (`lib/search.ts`).
- **Foto progres** (`/progress-photos`, tombol kamera di tab Berat `weight-photos`): ambil foto / pilih galeri → dikecilkan (lebar 1080) dan **diubah ke WebP** di perangkat (`expo-image-manipulator`, kualitas 0,8) → diunggah lewat Edge Function `progress-photo` ke **FiveManage** (folder `<FIVEMANAGE_FOLDER>/<user_id>`), metadata di tabel `progress_photo` (RLS: baca/ubah milik sendiri; insert/hapus hanya lewat fungsi). Server menolak selain WebP, > 2,5 MB, atau > 200 foto per akun. Galeri 3 kolom; tap = tampilan penuh + Hapus (dialog konfirmasi, file di FiveManage ikut terhapus); mode Bandingkan (`photos-compare`) memilih 2 foto → Sebelum/Sesudah + selisih hari.
  - Konfigurasi: `supabase secrets set FIVEMANAGE_API_KEY=... FIVEMANAGE_FOLDER=fitlog` (kunci tidak boleh di `EXPO_PUBLIC_*` karena ikut terbundel ke aplikasi).
- **2FA di database:** kebijakan RLS *restrictive* "require aal2 when 2fa on" di semua tabel data pengguna lewat `public.mfa_ok()` — akun ber-2FA hanya bisa membaca/menulis dengan sesi AAL2.
- **Kode cadangan 2FA:** 8 kode `XXXXX-XXXXX` (hash SHA-256, sekali pakai) dibuat otomatis saat 2FA diaktifkan dan bisa dibuat ulang di layar 2FA (`twofactor-codes-new`; hanya dari sesi AAL2). Di layar masuk, "Pakai kode cadangan" (`mfa-use-backup`) mematikan 2FA di server (maks 5 salah / 15 menit), lalu pengguna mengaktifkannya lagi dari Profil. Edge Function `mfa-backup`.

### Foto progres × berat badan

Tiap foto menampilkan berat terdekat (maks ±7 hari dari `weight_entry`; "≈" bila bukan tanggal yang sama). Kartu ringkasan `photos-summary` = perubahan sejak foto pertama (kg, hari, kg/minggu). Mode Bandingkan menampilkan berat kedua foto + selisih (`photos-compare-delta`; per minggu bila jarak ≥ 7 hari). Bila belum ada berat hari ini, tombol `photos-log-weight` membuka form berat. Logika di `lib/photo-util.ts` (`weightNear`, `photoProgress`).

## Masuk / daftar dengan Google

- Tombol **Lanjutkan dengan Google** (`login-google`, `register-google`) di bawah tombol utama layar Masuk dan Daftar, dipisah garis "atau". Alurnya OAuth Supabase lewat peramban sistem (`lib/google-auth.ts`), jadi jalan di Expo Go.
- **Akun sudah ada** → langsung masuk. **Akun belum ada** (dibuat Google saat itu juga) → layout menahan sesi dan membuka layar **Lengkapi pendaftaran** (`/register-google`): kartu akun Google, kotak setuju Syarat & Privasi (`register-google-agree`, wajib), **Buat akun** (`register-google-submit`) atau **Batal** (`register-google-cancel`, keluar). Setelah selesai, aplikasi terbuka dan menawarkan 2FA sekali.
- Penanda "sudah daftar" = `user_metadata.terms_accepted_at` (juga diisi pendaftaran email). Gerbangnya: `app_metadata.provider === 'google'` dan penanda kosong (`needsRegistration`), sehingga akun email lama dan akun email yang menautkan Google tidak terkena. Batal meninggalkan baris akun di Supabase Auth tanpa penanda; login Google berikutnya kembali ke layar ini.
- Prasyarat Supabase: aktifkan provider Google (Client ID & Secret dari Google Cloud) dan tambahkan Redirect URL `fitlog://auth-callback` serta `exp://**` (Expo Go) di Authentication → URL Configuration.

### Foto progres lewat catatan berat (alur baru)

Ikon kamera di tab Berat dihapus; titik masuk foto kini lewat catatan berat:
- **Form berat** (tambah/edit): bagian "Foto progres • opsional" (`weight-form-photo-camera`, `weight-form-photo-library`, pratinjau + `weight-form-photo-remove`). Foto diunggah (WebP) setelah berat tersimpan, bertanggal sama dengan catatan; bila unggah gagal, berat tetap tersimpan dan pengguna diberi tahu.
- **Detail berat:** kartu `weight-photos-card` menampilkan foto pada tanggal itu, tombol tambah (kamera/galeri), tap foto = tampilan penuh + hapus, dan tautan `weight-photos-all` ke galeri semua foto + bandingkan (`/progress-photos`, tanpa ikon di tab).

## Profil: struktur menu & Google untuk akun lama

Urutan layar Profil: identitas → ringkasan (streak/rekor/FL Credit) → level → banner paket → FL CREDIT → PENCAPAIAN, lalu pengaturan dikelompokkan:
1. **PROFIL** — nama tampilan, Target harian (`profile-settings`), Pengingat.
2. **KEAMANAN & MASUK** — Ubah email, Ubah kata sandi (hanya akun yang punya identitas email), **Masuk dengan Google** (`profile-google`: Tertaut / Tautkan), Verifikasi 2 langkah, Perangkat terhubung.
3. **DATA** — Laporan mingguan, Ekspor data.
4. Bahasa & Tema, **TENTANG** (Privasi, Syarat), **SESI** (Keluar, Hapus akun di paling bawah).

Google untuk akun yang sudah ada: (a) email Google yang sama dengan akun email/sandi otomatis tertaut saat masuk dengan Google (Supabase *automatic linking*, bawaan aktif), sehingga langsung masuk ke akun lama tanpa layar pendaftaran; (b) dari Profil, **Tautkan** memakai `linkIdentity` (butuh *Manual linking* aktif di Supabase → Authentication → Sign In / Providers). Akun yang hanya punya Google tidak melihat Ubah email/kata sandi.

## Latihan: set & repetisi, rekor pribadi, perapian layout

- **Set & repetisi** (form latihan, bagian opsional `set-logger`): tambah gerakan (nama + saran gerakan umum), tiap gerakan punya baris set `beban (kg) × repetisi` (beban kosong = badan sendiri). Validasi: nama 1–40 karakter, beban 0–500 (1 desimal, koma/titik), repetisi bulat 1–999, maks 100 set per sesi (`lib/sets.ts`). Disimpan di kolom `workout_session.sets` (jsonb). Menambah set baru otomatis memulai **timer istirahat** (`rest-timer`; 60/90/120/180 dtk, +15 dtk, Lewati; dihitung dari selisih waktu, getar saat selesai; hanya berjalan saat aplikasi terbuka).
- **Detail latihan:** kartu "SET & REPETISI" per gerakan (volume = Σ kg × reps) dan total volume.
- **Rekor pribadi** (`lib/records.ts`): beban terberat, estimasi 1RM (Epley), volume sesi per gerakan; jarak terjauh dan pace tercepat per jenis latihan untuk jarak ≥ 1 km. Sesi pertama sebuah gerakan **bukan** rekor (belum ada pembanding). Muncul sebagai kartu "Rekor pribadi" di tab Latihan (4 terbaru), ikon piala di baris sesi pemecah rekor, dan kartu "Rekor baru!" di detail dengan nilai sebelumnya.
- **Layout tab Makanan & Latihan:** konten di bawah kolom cari dibungkus satu `View` dengan `gap: Spacing.three` (sebelumnya `Fragment` sehingga jarak antar-bagian hilang); pil periode memakai komponen bersama `PillTabs`. Aturan jarak: antar-bagian = `Spacing.three` (16), dalam satu kelompok = `Spacing.two` (8).

## Asisten chat (RAG terbatas)

- **Akses:** tab ke-5 "Asisten" di bottom nav (`/chat`). Percakapan hanya di memori layar (tidak disimpan), dikirim maksimal 8 giliran terakhir. **1 FL Credit per pesan** (galat server → kredit dikembalikan).
- **Dua kemampuan:** (1) tanya jawab gizi/latihan/data/cara pakai aplikasi; (2) **catat cepat** dari kalimat bebas ("makan nasi goreng", "lari 5 km 30 menit", "berat 72,5", "minum 2 gelas"). Catatan tampil sebagai kartu aksi (`chat-action-*`) dengan **Simpan / Lewati** (atau "Simpan semua"); tidak pernah tersimpan otomatis. Aksi dari model divalidasi dua kali (server `cleanActions`, klien `parseActions` yang menolak, bukan memperbaiki) lalu disimpan lewat lapisan data yang sama dengan form (RLS + antrean offline).
- **RAG (Edge Function `ai-chat`):** model hanya diberi (a) potongan **basis pengetahuan** `kb_chunk` (29 materi: gizi, latihan, tubuh, keselamatan, cara pakai FitLog) hasil pencarian teks penuh bahasa Indonesia (`kb_search`, ambang relevansi 0,1) dan (b) **data pengguna sendiri** (target, makanan 7 hari, latihan 7 hari, berat terbaru, air hari ini; diambil dengan JWT pengguna sehingga RLS berlaku). Aturan prompt: jawab hanya dari konteks; bila tidak ada, katakan terus terang; di luar cakupan → `in_scope:false` dan ditolak sopan; bukan saran medis; teks data/pesan diperlakukan sebagai data, bukan perintah. Sumber yang dipakai tampil sebagai label di bawah jawaban (`chat-source-*`). Perkiraan kalori untuk **pencatatan** makanan boleh dari pengetahuan umum model dan ditandai perkiraan.
- **Tabel `kb_chunk`:** RLS aktif tanpa kebijakan (hanya service role/Edge Function); menambah materi = `insert` baris baru (id, topic, title, keywords, body).
- **Interaktif:** minta saran ("menu sarapan sehat") → asisten memberi 2–4 kartu **menu** (`menus`, perkiraan kalori/makro sesuai sisa target) dengan tombol **Catat** (tidak ada Lewati; bukan catatan sampai diketuk), serta **chip balasan cepat** (`chat-quick-*`, dari `quick`, hanya di pesan terakhir) untuk melanjutkan percakapan/studi kasus. Disclaimer `chat-disclaimer`: AI bisa salah, jangan kirim data pribadi.

## Artikel, tutorial & kesehatan (Pusat latihan)

- **Konten:** `lib/articles.ts` (tutorial dasar) + `lib/articles-content.ts` (detail tambahan `EXTRA`, tutorial baru `MORE_WORKOUT`, artikel kesehatan `HEALTH`). Total 27 tutorial latihan + 13 artikel kesehatan.
- **Detail artikel** menambah bagian opsional: PERSIAPAN (alat, jadwal), PROGRESI, KESALAHAN UMUM, HINDARI / KAPAN KE DOKTER. Artikel kesehatan (`kind: 'kesehatan'`, `minutes` = menit baca, tanpa tombol "Mulai sesi") memakai judul POIN PENTING / PANDUAN / MITOS & KESALAHAN UMUM. Filter jenis ditambah "Kesehatan"; di tab Semua, artikel kesehatan muncul di bawah rekomendasi latihan (`learn-health`). `recommend()` hanya memeringkat artikel latihan.
- Teks artikel baru belum ada terjemahan Inggris (tampil Indonesia di mode English).

## Set & repetisi sebagai dropdown

- Di pencatat set (form latihan) nama gerakan, beban, dan repetisi kini **dropdown dengan kolom cari** (`OptionPicker`, sheet bawah): `set-name-*` (±95 gerakan per otot, bisa ketik sendiri s.d. 40 karakter), `set-kg-*-*` (0 = beban badan; kelipatan 0,5 s.d. 50, 1 s.d. 150, 2,5 s.d. 500; ketikan sendiri 0–500, 1 desimal), `set-reps-*-*` (1–100; ketikan sendiri bulat s.d. 999). Baris "Gunakan …" muncul untuk ketikan yang sah di luar daftar. Validasi tetap oleh `validateSetGroups`.

## Stopwatch GPS: deteksi berhenti otomatis

- Dengan GPS aktif, bila tidak ada gerakan ≥ 8 m dari titik jangkar selama 20 detik (`STOP_AFTER_MS`), stopwatch **dijeda otomatis** ("Berhenti (otomatis)", getar + toast). Durasi dihitung sampai gerakan terakhir; GPS tetap menyala dan stopwatch **lanjut sendiri** saat bergerak ≥ 8 m (tombol Lanjutkan juga bisa). Titik GPS selama berhenti diabaikan dan jarak selama berhenti tidak dihitung. Total waktu berhenti tampil di layar simpan (`stopwatch-save-break`) dan tidak masuk `duration_seconds`.
- Logika murni: `stepMotion`, `isStopped` di `lib/geo.ts` (ada unit test).

## Waktu makan mengikuti jam

- Aturan tunggal `mealFromHour` (`lib/food-scan.ts`): 05–09 Sarapan, 10–14 Makan siang, 15–16 Camilan, 17–20 Makan malam, 21–04 Camilan (larut malam). Dipakai form makanan, catat teks, foto, pustaka, dan asisten.
- Hasil AI (foto, asisten chat) tidak lagi menentukan waktu makan sendiri; jam yang menentukan. Pengecualian di chat: bila pengguna menyebut waktu makan ("catat sarapan…", "makan malam…") nilai itu dipakai (`fixMeals`).

## Transisi auth

- Pindah Masuk ↔ Daftar memakai **fade-through bergeser** (shared axis): isi lama memudar 170 ms sambil bergeser 28 dp, isi baru masuk dari sisi tujuan dengan fade 280 ms dan skala halus; menghormati "kurangi gerakan". Menggantikan efek membalik halaman 3D. Menuju Verifikasi (OTP) / Lupa sandi: form memudar & bergeser keluar 180 ms (`leaveAuth`, `lib/auth-motion.ts`), keyboard ditutup, lalu layar tujuan muncul tanpa animasi bawaan (latar tidak saling tumpuk) dengan isi masuk bertahap (Reveal); fokus keyboard OTP ditunda 450 ms (`focusDelay`). Kembali ke login: isi masuk lagi dari kiri.

## Optimasi memori

- Aurora: blob digambar setengah resolusi lalu diperbesar 2× (memori ¼), animasi berhenti saat aplikasi di latar belakang atau "kurangi gerakan".
- Foto progres: grid menampilkan 30 foto sekaligus dan memuat 30 berikutnya otomatis saat gulir mendekati dasar (`Screen onEndReached`), tanpa tombol.
- Transisi tema: tangkapan layar setengah resolusi, kualitas 0,6, file tmp dihapus setelah fade.
- Chat hanya merender 60 pesan terakhir.

## Animasi auth: Nyala interaktif

Nyala (`AuthMascot`, di atas judul login / daftar / OTP / lupa sandi) bereaksi pada form lewat store kecil `lib/auth-mood.ts` + logika murni `lib/auth-pose.ts` (`poseFor`, diuji).

| Momen | Reaksi |
|---|---|
| Layar muncul | Goyang melambai sekali, kedip acak 3–5 dtk |
| Mengetik email | Pupil bergeser kiri → kanan mengikuti panjang teks |
| Fokus sandi | Dua tangan menutup mata; sandi ditampilkan → mengintip |
| Daftar: kekuatan sandi | Lemah → cemas (keringat); kuat → senang |
| Kirim (busy) | Berpikir (pupil ke atas, mulut "o") |
| Error | Pusing (mata X, mulut bergelombang) + geleng |
| Kode OTP terkirim / OTP benar | Melompat + konfeti (`Confetti`, ~650 ms sebelum pindah layar) |
| OTP diketik | Membesar sedikit per digit |
| Ketuk Nyala | Memantul + berkedip |

Keyboard terbuka → Nyala mengecil. "Kurangi gerakan" → hanya pose statis, tanpa konfeti. testID: `auth-mascot`, `auth-confetti`.
