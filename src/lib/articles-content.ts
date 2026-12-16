import type { Article } from "@/lib/articles";

type More = Partial<
  Pick<Article, "equipment" | "schedule" | "progression" | "mistakes" | "avoid">
>;

const WARM = {
  title: "Pemanasan 5 menit",
  detail:
    "Putar bahu, pinggul, dan pergelangan; jalan di tempat atau jumping jack ringan sampai badan terasa hangat, lalu 1–2 set ringan gerakan pertama.",
};
const COOL = {
  title: "Pendinginan 5 menit",
  detail:
    "Turunkan tempo sampai napas tenang, lalu regangkan otot yang dipakai, tahan 20–30 detik tanpa memantul.",
};

/** Detail tambahan untuk artikel yang sudah ada (digabung berdasarkan id). */
export const EXTRA: Record<string, More> = {
  "jalan-cepat": {
    equipment: ["Sepatu nyaman", "Air minum"],
    schedule: "4–5 hari per minggu, 20–30 menit.",
    progression: [
      "Minggu 1–2: 20 menit tempo nyaman.",
      "Minggu 3–4: 25–30 menit atau selipkan 1 menit lebih cepat tiap 5 menit.",
      "Setelah itu: tambah jarak atau jalan di tanjakan ringan.",
    ],
    mistakes: [
      "Melangkah terlalu lebar sehingga tumit menghantam keras.",
      "Menunduk menatap ponsel; punggung membulat.",
      "Terlalu santai sehingga detak jantung tidak naik.",
    ],
    avoid: [
      "Nyeri dada, sesak berat, atau pusing saat berjalan: berhenti dan periksa ke dokter.",
    ],
  },
  "naik-tangga": {
    equipment: ["Sepatu dengan sol tidak licin"],
    schedule: "3 kali seminggu, 10–15 menit.",
    progression: [
      "Mulai 4 putaran, tambah 1 putaran per minggu.",
      "Naik dua anak tangga sekaligus hanya bila lutut dan keseimbangan baik.",
    ],
    mistakes: [
      "Hanya menapak ujung kaki sehingga betis cepat tegang.",
      "Turun terburu-buru; risiko terpeleset.",
    ],
    avoid: [
      "Nyeri lutut menetap atau riwayat cedera lutut: ganti dengan jalan datar dulu.",
    ],
  },
  "bersepeda-santai": {
    equipment: [
      "Sepeda yang ukurannya pas",
      "Helm",
      "Lampu dan reflektor bila sore",
    ],
    schedule: "3–4 kali seminggu, 30–45 menit.",
    progression: [
      "Tambah 5 menit tiap minggu.",
      "Selipkan 1 menit kayuh lebih berat tiap 5 menit setelah minggu ke-3.",
    ],
    mistakes: [
      "Sadel terlalu rendah sehingga lutut menekuk berlebihan.",
      "Menunduk tegang; bahu naik ke telinga.",
      "Lupa minum di cuaca panas.",
    ],
    avoid: [
      "Mati rasa di tangan atau selangkangan berulang: periksa posisi sadel dan stang.",
    ],
  },
  "renang-dasar": {
    equipment: ["Pakaian renang", "Kacamata renang", "Papan apung (opsional)"],
    schedule: "2–3 kali seminggu, 30 menit.",
    progression: [
      "Minggu 1–2: 8–10 × 25 m.",
      "Minggu 3–4: 6 × 50 m dengan istirahat 30 detik.",
      "Lalu tambah jarak total 10% per minggu.",
    ],
    mistakes: [
      "Menahan napas di atas air, bukan menghembuskan di dalam air.",
      "Kepala terangkat tinggi sehingga kaki tenggelam.",
    ],
    avoid: [
      "Telinga atau mata iritasi berat: istirahat dan periksa. Jangan berenang sendiri bila belum mahir.",
    ],
  },
  "lari-interval": {
    equipment: ["Sepatu lari yang pas", "Jam atau timer"],
    schedule: "3 kali seminggu dengan jeda sehari.",
    progression: [
      "Minggu 1–2: lari 1 menit, jalan 2 menit × 6.",
      "Minggu 3–4: lari 2 menit, jalan 2 menit × 6.",
      "Minggu 5–6: lari 4 menit, jalan 1 menit × 5.",
      "Minggu 7–8: lari 10 menit, jalan 1 menit × 2.",
    ],
    mistakes: [
      "Berlari terlalu cepat di menit pertama.",
      "Menaikkan jarak dan kecepatan sekaligus.",
      "Melewatkan hari istirahat.",
    ],
    avoid: [
      "Nyeri tajam di tulang kering atau lutut: istirahat 3–5 hari; bila berlanjut, periksa.",
    ],
  },
  "lari-stabil": {
    equipment: ["Sepatu lari", "Jam GPS atau mode GPS di aplikasi"],
    schedule: "2–3 kali seminggu; satu sesi boleh lebih panjang.",
    progression: [
      "Naikkan durasi 2–3 menit per minggu.",
      "Jarak mingguan naik maksimal sekitar 10%.",
      "Setiap minggu ke-4, kurangi volume 20–30% untuk pemulihan.",
    ],
    mistakes: [
      "Setiap sesi dijalani dengan usaha maksimal.",
      "Langkah terlalu panjang dengan pendaratan di tumit.",
    ],
    avoid: ["Nyeri yang makin berat selama berlari atau pincang: berhenti."],
  },
  "hiit-15": {
    equipment: ["Matras", "Timer interval"],
    schedule: "2 kali seminggu, jeda minimal 48 jam.",
    progression: [
      "Mulai 30 detik kerja / 30 detik istirahat × 6.",
      "Naik ke 40/20 × 8 setelah 2–3 minggu.",
    ],
    mistakes: [
      "Teknik berantakan saat lelah.",
      "HIIT setiap hari tanpa pemulihan.",
    ],
    avoid: [
      "Penyakit jantung, tekanan darah tinggi tak terkontrol, kehamilan, atau nyeri sendi: konsultasikan dulu.",
    ],
  },
  "lompat-tali": {
    equipment: [
      "Tali lompat sesuai tinggi badan",
      "Sepatu berbantalan",
      "Permukaan agak empuk",
    ],
    schedule: "2–3 kali seminggu, 10–15 menit.",
    progression: [
      "Minggu 1–2: 30 detik lompat / 30 detik istirahat × 8.",
      "Minggu 3–4: 1 menit / 30 detik × 8.",
      "Lalu coba variasi: satu kaki, double under.",
    ],
    mistakes: [
      "Lompat terlalu tinggi.",
      "Memutar tali dari bahu, bukan pergelangan.",
    ],
    avoid: [
      "Nyeri betis, tendon Achilles, atau tulang kering: istirahat. Berat badan berlebih: mulai dengan kardio rendah dampak.",
    ],
  },
  "tubuh-penuh": {
    equipment: ["Matras", "Kursi kokoh (untuk dips atau step-up)"],
    schedule: "2–3 kali seminggu, jeda sehari.",
    progression: [
      "Minggu 1–2: 2 putaran.",
      "Minggu 3–4: 3 putaran.",
      "Lalu naikkan repetisi 2 per gerakan atau push up dari lutut → lantai.",
    ],
    mistakes: [
      "Pinggul turun saat push up.",
      "Lutut masuk ke dalam saat squat.",
      "Terburu-buru tanpa kendali.",
    ],
    avoid: ["Nyeri tajam di sendi: hentikan gerakan itu dan ganti variasi."],
  },
  "angkat-beban": {
    equipment: ["Sepasang dumbel atau mesin gym", "Bangku datar (opsional)"],
    schedule: "3 kali seminggu (mis. Senin–Rabu–Jumat), jeda sehari.",
    progression: [
      "Pakai double progression: capai 3 × 12, baru naikkan beban 2,5–5% dan kembali ke 3 × 8.",
      "Catat beban dan repetisi di aplikasi agar kemajuan terlihat.",
    ],
    mistakes: [
      "Beban terlalu berat sehingga teknik rusak.",
      "Mengayun badan untuk mengangkat.",
      "Melewatkan pemanasan.",
    ],
    avoid: [
      "Nyeri tajam sendi atau punggung bawah: hentikan dan minta arahan pelatih.",
    ],
  },
  "plank-core": {
    equipment: ["Matras"],
    schedule: "3–4 kali seminggu, 10 menit.",
    progression: [
      "Tambah 5 detik per minggu sampai 45–60 detik.",
      "Lalu variasi: plank angkat satu kaki atau plank dengan sentuh bahu.",
    ],
    mistakes: [
      "Pinggul terlalu tinggi atau menggantung.",
      "Leher menengadah.",
      "Menahan napas.",
    ],
    avoid: [
      "Nyeri punggung bawah saat plank: coba plank dari lutut atau ganti dengan dead bug.",
    ],
  },
  "yoga-pagi": {
    equipment: ["Matras tidak licin", "Pakaian longgar"],
    schedule: "3–5 kali seminggu, 15–20 menit.",
    progression: [
      "Tambah 1–2 pose atau tahan 10 detik lebih lama per minggu.",
      "Pelan-pelan dalami pose, bukan memaksa lebih dalam.",
    ],
    mistakes: ["Memaksa mengejar bentuk pose di Instagram.", "Menahan napas."],
    avoid: [
      "Kehamilan, glaukoma, atau tekanan darah tidak terkontrol: pilih kelas yang sesuai dan konsultasi dulu.",
    ],
  },
  peregangan: {
    equipment: ["Matras (opsional)"],
    schedule: "Setelah setiap sesi latihan, atau tiap malam 5–10 menit.",
    progression: ["Tahan 20 detik → 30 detik → 45 detik per regangan."],
    mistakes: ["Memantul saat meregang.", "Meregang otot dingin dengan keras."],
    avoid: ["Nyeri tajam atau kesemutan: kurangi regangan."],
  },
};

const strength = (
  a: Omit<Article, "kind" | "impact" | "summary"> & {
    summary: string;
    impact?: Article["impact"];
  },
): Article => ({ kind: "kekuatan", impact: "sedang", ...a });

/** Tutorial latihan tambahan. */
export const MORE_WORKOUT: Article[] = [
  strength({
    id: "latihan-kaki",
    title: "Latihan kaki dan bokong",
    summary:
      "Squat, lunge, dan jembatan pinggul untuk paha dan bokong yang kuat.",
    level: "pemula",
    minutes: 30,
    exercise: "Squat",
    icon: "human-male",
    impact: "rendah",
    benefits: [
      "Menguatkan otot terbesar tubuh sehingga kalori terbakar lebih banyak",
      "Membantu stabilitas lutut dan pinggul",
      "Memudahkan aktivitas harian seperti naik tangga",
    ],
    steps: [
      WARM,
      {
        title: "Squat 3 × 12",
        detail:
          "Kaki selebar bahu, pinggul mundur seperti duduk di kursi, turun sampai paha hampir sejajar lantai. Lutut searah jari kaki, tumit tetap menapak. Istirahat 60–90 detik.",
      },
      {
        title: "Lunge bergantian 3 × 8 per kaki",
        detail:
          "Langkah ke depan, turunkan lutut belakang hampir menyentuh lantai, badan tegak. Dorong lewat tumit depan.",
      },
      {
        title: "Glute bridge 3 × 15",
        detail:
          "Berbaring, lutut ditekuk, angkat pinggul sampai bahu–pinggul–lutut satu garis, remas bokong 1 detik di atas.",
      },
      {
        title: "Calf raise 2 × 15",
        detail: "Berdiri, naik ke ujung kaki pelan, turun 2 hitungan.",
      },
      COOL,
    ],
    tips: [
      "Tambah dumbel di dada (goblet) saat 3 × 12 terasa ringan.",
      "Latih kaki maksimal 2 kali seminggu dengan jeda 48 jam.",
      "Makan protein dalam 2–3 jam setelahnya membantu pemulihan.",
    ],
    equipment: ["Matras", "Dumbel (opsional)"],
    schedule: "2 kali seminggu, jeda minimal 48 jam.",
    progression: [
      "Minggu 1–2: tanpa beban, fokus teknik.",
      "Minggu 3–4: tambah dumbel 4–8 kg.",
      "Lalu naikkan beban kecil saat semua set tercapai.",
    ],
    mistakes: [
      "Lutut menekuk ke dalam saat squat.",
      "Tumit terangkat.",
      "Punggung membulat di dasar gerakan.",
    ],
    avoid: [
      "Nyeri lutut tajam: kurangi kedalaman atau konsultasikan ke fisioterapis.",
    ],
  }),
  strength({
    id: "dorong-tarik",
    title: "Tubuh atas: dorong dan tarik",
    summary:
      "Seimbangkan dada, bahu, dan punggung agar postur tegak dan bahu sehat.",
    level: "menengah",
    minutes: 35,
    exercise: "Angkat beban",
    icon: "arm-flex-outline",
    benefits: [
      "Postur lebih tegak",
      "Menyeimbangkan otot depan dan belakang bahu",
      "Kekuatan mendorong dan menarik dalam kegiatan sehari-hari",
    ],
    steps: [
      WARM,
      {
        title: "Dumbbell bench press 3 × 8–10",
        detail:
          "Berbaring, dumbel sejajar dada, dorong ke atas sampai lengan hampir lurus, turun 2 hitungan. Siku sekitar 45–60° dari badan.",
      },
      {
        title: "Dumbbell row 3 × 10 per sisi",
        detail:
          "Satu tangan dan lutut di bangku, punggung rata, tarik dumbel ke pinggul sambil merapatkan tulang belikat.",
      },
      {
        title: "Overhead press 3 × 8–10",
        detail:
          "Berdiri atau duduk, dorong dumbel ke atas kepala tanpa melengkungkan punggung bawah.",
      },
      {
        title: "Face pull atau band pull-apart 3 × 15",
        detail:
          "Tarik karet ke arah wajah/dada dengan siku tinggi untuk bahu belakang.",
      },
      COOL,
    ],
    tips: [
      "Tarik sebanyak atau lebih banyak daripada dorong.",
      "Istirahat 90–120 detik antar set berat.",
      "Catat beban agar bisa menaikkannya bertahap.",
    ],
    equipment: ["Dumbel", "Bangku datar", "Karet resistance"],
    schedule:
      "2 kali seminggu, bisa digabung dengan latihan kaki di hari lain.",
    progression: [
      "Double progression: 3 × 8 → 3 × 10, lalu naikkan beban 2,5 kg.",
      "Setiap 4–6 minggu, variasikan gerakan (incline press, lat pulldown).",
    ],
    mistakes: [
      "Pantat terangkat saat bench press.",
      "Mengayun badan saat row.",
      "Bahu naik ke telinga saat overhead press.",
    ],
    avoid: [
      "Riwayat cedera bahu: minta arahan pelatih atau fisioterapis dulu.",
    ],
  }),
  strength({
    id: "fullbody-3x",
    title: "Program full body 3 hari",
    summary:
      "Program gym sederhana dengan gerakan majemuk, cocok untuk membangun dasar kekuatan.",
    level: "menengah",
    minutes: 50,
    exercise: "Angkat beban",
    icon: "weight-lifter",
    impact: "sedang",
    benefits: [
      "Melatih seluruh tubuh tiga kali seminggu",
      "Progres kekuatan jelas dan mudah dicatat",
      "Struktur sederhana, tidak perlu banyak alat",
    ],
    steps: [
      {
        title: "Pemanasan 8 menit",
        detail:
          "Kardio ringan 3–5 menit, lalu 2 set ringan gerakan pertama dengan beban makin berat.",
      },
      {
        title: "Hari A: Squat, Bench Press, Barbell Row",
        detail: "Masing-masing 3 × 5–8 repetisi. Istirahat 2–3 menit.",
      },
      {
        title:
          "Hari B: Deadlift (atau Romanian deadlift), Overhead Press, Lat Pulldown/Pull up",
        detail: "Deadlift 3 × 5, lainnya 3 × 8. Jaga punggung netral.",
      },
      {
        title:
          "Hari C: ulangi Hari A dengan beban atau repetisi sedikit lebih tinggi",
        detail: "Tambah satu aksesori: lunge atau plank 3 × 30 detik.",
      },
      {
        title: "Jadwal",
        detail:
          "Senin A, Rabu B, Jumat C; minggu berikutnya mulai dari B agar bergantian.",
      },
      COOL,
    ],
    tips: [
      "Naikkan beban 2,5 kg (atas) atau 5 kg (bawah) saat semua repetisi target tercapai.",
      "Tidur 7–9 jam dan makan protein 1,6–2 g per kg berat badan.",
      "Setiap 6–8 minggu, ambil minggu ringan (deload).",
    ],
    equipment: [
      "Barbel, rak squat, bangku",
      "Mesin lat pulldown atau palang pull up",
    ],
    schedule: "3 hari per minggu dengan jeda sehari.",
    progression: [
      "Tambah beban kecil tiap sesi atau tiap minggu.",
      "Tidak naik 2–3 sesi berturut: turunkan beban 10% dan bangun lagi.",
    ],
    mistakes: [
      "Terlalu berat terlalu cepat.",
      "Ego lifting: teknik dikorbankan demi beban.",
      "Tidak mencatat latihan.",
    ],
    avoid: [
      "Pemula tanpa arahan: minta pelatih menilai teknik squat dan deadlift dulu. Nyeri punggung bawah: hentikan dan periksa.",
    ],
  }),
  strength({
    id: "tarik-pull-up",
    title: "Belajar pull up dari nol",
    summary: "Tangga progresi dari dead hang sampai pull up pertama.",
    level: "menengah",
    minutes: 20,
    exercise: "Pull up",
    icon: "arm-flex",
    impact: "sedang",
    benefits: [
      "Menguatkan punggung, lengan, dan genggaman",
      "Tolok ukur kekuatan tubuh atas yang nyata",
      "Bisa dilatih di palang sederhana",
    ],
    steps: [
      WARM,
      {
        title: "Dead hang 3 × 20–30 detik",
        detail:
          "Bergantung dengan bahu aktif (tidak mengendur), tarik napas tenang.",
      },
      {
        title: "Negative pull up 3 × 3–5",
        detail: "Naik dengan lompat atau kursi, turun sangat pelan 4–5 detik.",
      },
      {
        title: "Pull up dengan karet atau kaki ditopang 3 × 5–8",
        detail: "Tarik dada ke palang, siku ke bawah dan ke belakang.",
      },
      {
        title: "Inverted row 3 × 8–10",
        detail: "Palang setinggi pinggang, tubuh lurus, tarik dada ke palang.",
      },
      COOL,
    ],
    tips: [
      "Istirahat 2 menit antar set.",
      "Latih 2–3 kali seminggu, jangan sampai gagal total tiap set.",
      "Turunkan berat badan perlahan bila perlu: itu juga membantu.",
    ],
    equipment: ["Palang pull up", "Karet resistance (opsional)"],
    schedule: "2–3 kali seminggu, jeda sehari.",
    progression: [
      "Dead hang → negatif → dengan bantuan → pull up penuh.",
      "Setelah 5 pull up bersih, tambah 1 repetisi per minggu.",
    ],
    mistakes: [
      "Mengayun (kipping) saat masih belajar.",
      "Dagu menjulur tanpa dada naik.",
      "Bahu terangkat ke telinga di posisi bawah.",
    ],
    avoid: ["Nyeri siku atau bahu tajam: hentikan dan kurangi volume."],
  }),
  {
    id: "jembatan-pinggul",
    title: "Kekuatan pinggul dan bokong 20 menit",
    summary:
      "Hip bridge dan gerakan samping untuk pinggul stabil dan punggung bawah lebih nyaman.",
    kind: "kekuatan",
    level: "pemula",
    minutes: 20,
    exercise: "Squat",
    impact: "rendah",
    icon: "human-handsup",
    benefits: [
      "Mengurangi beban punggung bawah",
      "Memperbaiki stabilitas panggul",
      "Membantu pelari dan pekerja yang duduk lama",
    ],
    steps: [
      WARM,
      {
        title: "Glute bridge 3 × 15",
        detail: "Remas bokong di atas, jangan melengkungkan punggung bawah.",
      },
      {
        title: "Clamshell 2 × 15 per sisi",
        detail:
          "Berbaring miring, lutut ditekuk, buka lutut atas tanpa memutar panggul.",
      },
      {
        title: "Side-lying leg raise 2 × 12 per sisi",
        detail: "Angkat kaki lurus ke atas, turun pelan.",
      },
      {
        title: "Bird dog 2 × 8 per sisi",
        detail:
          "Merangkak, luruskan tangan dan kaki berlawanan, tahan 2 detik.",
      },
      COOL,
    ],
    tips: [
      "Tambah karet di atas lutut agar lebih menantang.",
      "Lakukan 3 kali seminggu, ringan dan teratur.",
      "Pelan dan terkendali lebih baik daripada banyak.",
    ],
    equipment: ["Matras", "Karet loop (opsional)"],
    schedule: "3 kali seminggu, 15–20 menit.",
    progression: [
      "Tambah 1 set atau tahan 2 detik di puncak gerakan.",
      "Lanjut ke bridge satu kaki saat 3 × 15 mudah.",
    ],
    mistakes: [
      "Punggung bawah melengkung berlebihan.",
      "Pinggul berputar saat mengangkat kaki.",
    ],
    avoid: ["Nyeri menjalar ke kaki atau kesemutan: periksa ke dokter."],
  },
  {
    id: "tabata",
    title: "Tabata 12 menit",
    summary:
      "Tiga blok 4 menit (20 detik kerja, 10 detik istirahat) dengan gerakan tubuh penuh.",
    kind: "hiit",
    level: "menengah",
    minutes: 12,
    exercise: "HIIT",
    impact: "tinggi",
    icon: "timer-outline",
    benefits: [
      "Sangat efisien untuk waktu sempit",
      "Meningkatkan stamina anaerob",
      "Tanpa alat",
    ],
    steps: [
      WARM,
      {
        title: "Blok 1: squat jump atau squat biasa",
        detail:
          "20 detik maksimal terkendali, 10 detik istirahat × 8. Istirahat 1 menit.",
      },
      {
        title: "Blok 2: mountain climber",
        detail:
          "20/10 × 8. Pinggul stabil, tangan di bawah bahu. Istirahat 1 menit.",
      },
      {
        title: "Blok 3: high knees atau jumping jack",
        detail: "20/10 × 8. Sesuaikan dampak dengan kondisi lutut.",
      },
      COOL,
    ],
    tips: [
      "Gunakan timer interval agar tidak menghitung manual.",
      "Turunkan intensitas ke 80% bila teknik mulai buyar.",
      "Maksimal 2 sesi seminggu.",
    ],
    equipment: ["Matras", "Timer interval"],
    schedule: "2 kali seminggu, jeda minimal 48 jam.",
    progression: ["Mulai 1–2 blok, tambah ke 3 blok setelah 2–3 minggu."],
    mistakes: ["Terlalu cepat sampai teknik hilang.", "Melewatkan pemanasan."],
    avoid: [
      "Penyakit jantung, hipertensi tak terkontrol, kehamilan, atau nyeri sendi: konsultasikan dulu.",
    ],
  },
  {
    id: "lari-5k",
    title: "Program lari 5K 8 minggu",
    summary: "Dari 0 sampai 5 km dengan jadwal bertahap dan jeda pemulihan.",
    kind: "kardio",
    level: "pemula",
    minutes: 30,
    exercise: "Lari",
    impact: "sedang",
    icon: "run",
    benefits: [
      "Target jelas dan terukur",
      "Daya tahan jantung meningkat bertahap",
      "Mudah dipantau dengan GPS di stopwatch",
    ],
    steps: [
      {
        title: "Minggu 1–2",
        detail:
          "3 hari: lari 1 menit / jalan 2 menit × 8. Lalu 2 menit / 2 menit × 6.",
      },
      {
        title: "Minggu 3–4",
        detail:
          "3 hari: lari 3 menit / jalan 1,5 menit × 5, lalu 5 menit / 2 menit × 3.",
      },
      {
        title: "Minggu 5–6",
        detail:
          "3 hari: lari 8 menit / jalan 2 menit × 2, lalu lari 15 menit non-stop.",
      },
      { title: "Minggu 7", detail: "3 hari: lari 20 menit non-stop." },
      {
        title: "Minggu 8",
        detail:
          "2 sesi lari 25 menit, lalu 5 km di sesi ketiga dengan tempo nyaman.",
      },
      COOL,
    ],
    tips: [
      "Tempo harus nyaman untuk bicara (tes bicara).",
      "Satu hari istirahat penuh antar sesi.",
      "Ulangi minggu bila terasa terlalu berat; jangan buru-buru.",
    ],
    equipment: ["Sepatu lari", "Jam atau mode GPS"],
    schedule: "3 hari per minggu, mis. Senin–Rabu–Sabtu.",
    progression: [
      "Ikuti tabel minggu demi minggu.",
      "Setelah 5K, tambah 1 km tiap 2 minggu.",
    ],
    mistakes: [
      "Lari terlalu cepat sejak awal.",
      "Melompati hari istirahat.",
      "Sepatu aus.",
    ],
    avoid: [
      "Nyeri tajam sendi atau tulang kering: istirahat. Berat badan jauh berlebih: awali dengan jalan cepat 4 minggu.",
    ],
  },
  {
    id: "langkah-harian",
    title: "Target langkah harian",
    summary: "Naikkan aktivitas harian tanpa jadwal latihan khusus.",
    kind: "kardio",
    level: "pemula",
    minutes: 30,
    exercise: "Jalan kaki",
    impact: "rendah",
    icon: "walk",
    benefits: [
      "Mengurangi duduk berkepanjangan",
      "Menambah pembakaran kalori harian",
      "Membantu gula darah dan suasana hati",
    ],
    steps: [
      {
        title: "Ukur dulu",
        detail:
          "Selama 3 hari catat langkah biasa (aplikasi kesehatan ponsel).",
      },
      {
        title: "Naikkan 1.000 langkah",
        detail:
          "Setiap minggu tambah sekitar 1.000 langkah per hari dari rata-rata awal.",
      },
      {
        title: "Selipkan jalan pendek",
        detail:
          "Jalan 5–10 menit setelah makan, parkir lebih jauh, pakai tangga.",
      },
      {
        title: "Targetkan 7.000–10.000 langkah",
        detail: "Manfaat sudah terlihat mulai sekitar 7.000 langkah per hari.",
      },
    ],
    tips: [
      "Jangan menganggap 10.000 angka ajaib; konsistensi lebih penting.",
      "Jalan bersama teman atau sambil menelepon.",
      "Pakai pengingat di Profil → Pengingat.",
    ],
    equipment: ["Sepatu nyaman", "Pedometer atau ponsel"],
    schedule: "Setiap hari.",
    progression: ["+1.000 langkah per minggu sampai target."],
    mistakes: ["Memaksa banyak di satu hari lalu libur."],
    avoid: [
      "Nyeri tumit atau lutut menetap: periksa sepatu dan konsultasikan.",
    ],
  },
  {
    id: "pilates-dasar",
    title: "Pilates dasar 20 menit",
    summary: "Latihan inti tubuh dengan pernapasan terkendali.",
    kind: "fleksibilitas",
    level: "pemula",
    minutes: 20,
    exercise: "Pilates",
    impact: "rendah",
    icon: "yoga",
    benefits: [
      "Menguatkan otot inti tanpa beban",
      "Memperbaiki kontrol tubuh dan postur",
      "Ramah sendi",
    ],
    steps: [
      {
        title: "Pernapasan lateral 2 menit",
        detail:
          "Tarik napas ke samping rusuk, buang napas sambil mengencangkan perut bawah.",
      },
      {
        title: "Pelvic curl 8 kali",
        detail:
          "Berbaring, angkat tulang belakang satu ruas satu ruas, turun perlahan.",
      },
      {
        title: "Hundred (versi lutut ditekuk) 5 siklus",
        detail:
          "Kepala dan bahu terangkat, ayun lengan kecil, tarik napas 5 hitungan, buang 5 hitungan.",
      },
      {
        title: "Single leg stretch 10 kali",
        detail:
          "Bergantian menarik lutut ke dada, punggung bawah tetap menempel.",
      },
      { title: "Spine stretch dan child pose 2 menit", detail: "Pendinginan." },
    ],
    tips: [
      "Kualitas gerak dan napas lebih penting daripada jumlah.",
      "Lakukan di permukaan yang empuk.",
      "Mulai 2–3 kali seminggu.",
    ],
    equipment: ["Matras"],
    schedule: "2–3 kali seminggu.",
    progression: [
      "Perpanjang tiap gerakan 2 repetisi per minggu.",
      "Lanjut ke versi kaki lurus saat inti terasa kuat.",
    ],
    mistakes: ["Menahan napas.", "Leher tegang saat mengangkat kepala."],
    avoid: [
      "Nyeri punggung bawah akut atau hamil trimester akhir: konsultasi dulu.",
    ],
  },
  {
    id: "mobilitas-kantor",
    title: "Mobilitas untuk pekerja kantoran",
    summary:
      "Rutinitas 10 menit untuk leher, bahu, punggung, dan pinggul yang kaku karena duduk.",
    kind: "fleksibilitas",
    level: "pemula",
    minutes: 10,
    exercise: "Peregangan",
    impact: "rendah",
    icon: "chair-rolling",
    benefits: [
      "Mengurangi kaku leher dan punggung",
      "Memperbaiki postur",
      "Bisa dilakukan di meja kerja",
    ],
    steps: [
      {
        title: "Chin tuck 10 kali",
        detail:
          "Tarik dagu lurus ke belakang (membuat dagu ganda), tahan 3 detik.",
      },
      {
        title: "Putar bahu 10 kali ke belakang",
        detail: "Lingkaran besar, lambat.",
      },
      {
        title: "Thoracic extension di kursi 8 kali",
        detail:
          "Tangan di belakang kepala, sandarkan punggung atas di sandaran, lengkungkan sedikit ke belakang.",
      },
      {
        title: "Hip flexor stretch 30 detik per sisi",
        detail: "Posisi lunge, tekan pinggul ke depan, bokong dikencangkan.",
      },
      {
        title: "Cat-cow 8 kali",
        detail: "Merangkak, lengkungkan dan bulatkan punggung bergantian.",
      },
    ],
    tips: [
      "Lakukan setiap 60 menit duduk (cukup 1–2 menit).",
      "Atur layar sejajar mata.",
      "Bangun dan berjalan tiap 30–60 menit.",
    ],
    equipment: ["Kursi", "Matras (opsional)"],
    schedule: "Setiap hari kerja, 5–10 menit.",
    progression: ["Tambah 5 detik per regangan tiap minggu."],
    mistakes: [
      "Menahan sampai nyeri.",
      "Hanya meregang tanpa memperbaiki cara duduk.",
    ],
    avoid: ["Kesemutan atau nyeri menjalar ke lengan: periksa ke dokter."],
  },
  {
    id: "senam-aerobik",
    title: "Senam aerobik rendah dampak 25 menit",
    summary:
      "Gerak mengikuti irama, tanpa lompatan, untuk menggerakkan seluruh tubuh dengan menyenangkan.",
    kind: "kardio",
    level: "pemula",
    minutes: 25,
    exercise: "Senam",
    impact: "rendah",
    icon: "music",
    benefits: [
      "Seru sehingga mudah konsisten",
      "Melatih koordinasi",
      "Aman untuk lutut",
    ],
    steps: [
      {
        title: "Pemanasan 5 menit",
        detail: "Step touch, putar bahu, ayun lengan dengan irama 100–110 bpm.",
      },
      {
        title: "Blok aerobik 15 menit",
        detail:
          "Grapevine, knee lift, step curl, tepuk, 8 hitungan per gerak, ulangi tiap blok.",
      },
      {
        title: "Pendinginan 5 menit",
        detail: "Tempo turun, regangan betis, paha, bahu.",
      },
    ],
    tips: [
      "Pilih lagu 110–130 bpm.",
      "Ikuti video pemula agar tidak bingung.",
      "Pakai sepatu olahraga di lantai licin.",
    ],
    equipment: ["Sepatu olahraga", "Musik atau video panduan"],
    schedule: "3 kali seminggu.",
    progression: [
      "Tambah 5 menit blok aerobik per 2 minggu.",
      "Tambah lompatan kecil hanya bila lutut nyaman.",
    ],
    mistakes: ["Memaksa kecepatan sebelum hafal gerak.", "Tanpa pemanasan."],
    avoid: ["Pusing atau nyeri dada: berhenti."],
  },
  {
    id: "mendaki-dasar",
    title: "Mendaki bukit dasar",
    summary: "Persiapan dan teknik mendaki pendek (2–3 jam) yang aman.",
    kind: "kardio",
    level: "menengah",
    minutes: 120,
    exercise: "Mendaki",
    impact: "sedang",
    icon: "hiking",
    benefits: [
      "Menguatkan kaki dan daya tahan",
      "Menenangkan pikiran di alam",
      "Membakar kalori besar",
    ],
    steps: [
      {
        title: "Persiapan 1–2 minggu sebelumnya",
        detail: "Jalan cepat 3 kali seminggu dan latihan squat/lunge.",
      },
      {
        title: "Bekal",
        detail:
          "Air 1,5–2 L, camilan karbohidrat, jaket tipis, P3K, ponsel terisi.",
      },
      {
        title: "Tempo",
        detail:
          "Langkah pendek, napas teratur, istirahat 5 menit tiap 45–60 menit.",
      },
      {
        title: "Turun",
        detail:
          "Lutut sedikit menekuk, langkah pendek; tongkat trekking membantu.",
      },
      {
        title: "Pulihkan",
        detail: "Makan dan minum, regangan betis dan paha.",
      },
    ],
    tips: [
      "Beri tahu orang lain rutemu.",
      "Pulang sebelum gelap.",
      "Gunakan sepatu dengan sol bergerigi.",
    ],
    equipment: [
      "Sepatu gunung",
      "Ransel kecil",
      "Air dan camilan",
      "Tongkat trekking (opsional)",
    ],
    schedule: "Sekali dua minggu untuk pemula; jangan sendirian.",
    progression: ["Tambah ketinggian dan durasi bertahap."],
    mistakes: [
      "Membawa air terlalu sedikit.",
      "Mulai terlalu cepat.",
      "Sepatu tidak cocok.",
    ],
    avoid: [
      "Penyakit jantung, asma berat, atau cuaca buruk: tunda dan konsultasikan.",
    ],
  },
];

const health = (
  a: Omit<Article, "kind" | "level" | "exercise" | "impact">,
): Article => ({
  kind: "kesehatan",
  level: "pemula",
  exercise: "",
  impact: "rendah",
  ...a,
});
const NOTE = "Informasi umum, bukan pengganti saran tenaga kesehatan.";

/** Artikel kesehatan (bacaan; `minutes` = menit baca). */
export const HEALTH: Article[] = [
  health({
    id: "tidur-berkualitas",
    title: "Tidur berkualitas untuk tubuh yang bugar",
    summary:
      "Berapa lama tidur ideal, dan cara membangun kebiasaan tidur yang baik.",
    minutes: 5,
    icon: "sleep",
    benefits: [
      "Dewasa umumnya butuh 7–9 jam tidur per malam.",
      "Kurang tidur menaikkan nafsu makan dan keinginan makanan manis.",
      "Tidur cukup membantu pemulihan otot dan performa latihan.",
      "Berpengaruh pada suasana hati dan konsentrasi.",
    ],
    steps: [
      {
        title: "Jam tidur tetap",
        detail:
          "Tidur dan bangun di jam yang sama, termasuk akhir pekan (selisih maks 1 jam).",
      },
      {
        title: "Redupkan layar 1 jam sebelum tidur",
        detail: "Cahaya biru menunda kantuk. Matikan notifikasi.",
      },
      {
        title: "Kamar gelap, sejuk, tenang",
        detail: "Suhu sekitar 24–26 °C, lampu mati, hindari TV.",
      },
      {
        title: "Batasi kafein",
        detail:
          "Hindari kopi, teh pekat, minuman energi setelah sore (6–8 jam sebelum tidur).",
      },
      {
        title: "Ritual santai",
        detail: "Mandi hangat, membaca, peregangan ringan atau pernapasan 4–6.",
      },
    ],
    tips: [
      "Olahraga membantu tidur, tapi hindari latihan berat 2 jam sebelum tidur.",
      "Jangan makan besar 2–3 jam sebelum tidur.",
      "Bila tidak bisa tidur dalam 20 menit, bangun dan lakukan hal tenang.",
    ],
    mistakes: [
      "“Membayar” kurang tidur dengan tidur siang berlebihan.",
      "Mengandalkan alkohol agar mudah tidur (kualitas tidur justru turun).",
      "Memeriksa ponsel di tempat tidur.",
    ],
    avoid: [
      "Mendengkur keras dengan henti napas, sulit tidur lebih dari 3 minggu, atau sangat mengantuk di siang hari: periksa ke dokter. " +
        NOTE,
    ],
  }),
  health({
    id: "hidrasi-cukup",
    title: "Hidrasi: berapa air yang cukup?",
    summary:
      "Kebutuhan air harian, tanda dehidrasi, dan cara mudah menjaga asupan.",
    minutes: 4,
    icon: "cup-water",
    benefits: [
      "Patokan umum: sekitar 30–35 ml per kg berat badan per hari (±2 liter).",
      "Air membantu suhu tubuh, pencernaan, dan konsentrasi.",
      "Dehidrasi ringan dapat menurunkan performa latihan.",
    ],
    steps: [
      {
        title: "Mulai hari dengan segelas air",
        detail: "Sekitar 250 ml setelah bangun.",
      },
      {
        title: "Minum tersebar",
        detail: "Satu gelas tiap 1–2 jam; botol tampak di meja membantu.",
      },
      {
        title: "Sebelum, saat, sesudah latihan",
        detail:
          "400–600 ml 2 jam sebelum, seteguk tiap 15–20 menit, ganti kehilangan setelahnya.",
      },
      {
        title: "Tanda cukup",
        detail:
          "Urin kuning pucat, jarang haus. Kuning pekat atau berbau tajam berarti perlu minum lebih.",
      },
    ],
    tips: [
      "Makanan seperti sup, buah, dan sayur juga menyumbang cairan.",
      "Teh dan kopi ringan tetap menghitung, tapi kurangi yang manis.",
      "Atur pengingat minum di Profil → Pengingat.",
    ],
    mistakes: [
      "Menunggu haus; haus muncul saat sudah kurang cairan.",
      "Minum sangat banyak sekaligus.",
      "Mengganti air dengan minuman manis.",
    ],
    avoid: [
      "Penyakit ginjal, jantung, atau pembatasan cairan dari dokter: ikuti anjuran dokter. Muntah/diare berat dengan pusing: cari pertolongan medis. " +
        NOTE,
    ],
  }),
  health({
    id: "piring-seimbang",
    title: "Piring seimbang sehari-hari",
    summary:
      "Cara mudah menyusun porsi makan: sayur, protein, karbohidrat, dan buah.",
    minutes: 5,
    icon: "food-variant",
    benefits: [
      "Mencukupi vitamin, mineral, dan serat tanpa menghitung rumit.",
      "Membuat kenyang lebih lama.",
      "Mudah dipraktikkan di rumah maupun warung.",
    ],
    steps: [
      {
        title: "Separuh piring: sayur dan buah",
        detail: "Pilih beragam warna. Bagi sayur lebih banyak daripada buah.",
      },
      {
        title: "Seperempat piring: protein",
        detail:
          "Ikan, ayam, telur, tempe, tahu, kacang. Variasikan sumber nabati dan hewani.",
      },
      {
        title: "Seperempat piring: karbohidrat",
        detail:
          "Nasi (lebih baik sebagian nasi merah), ubi, jagung, roti gandum.",
      },
      {
        title: "Lemak sehat secukupnya",
        detail:
          "Minyak untuk menumis seperlunya, alpukat, kacang. Kurangi gorengan.",
      },
      {
        title: "Minum air putih",
        detail: "Ganti minuman manis dengan air, teh tawar.",
      },
    ],
    tips: [
      "Piring lebih kecil membantu mengendalikan porsi.",
      "Makan perlahan, sekitar 20 menit.",
      "Catat di aplikasi agar tahu pola makanmu.",
    ],
    mistakes: [
      "Melewatkan protein sehingga cepat lapar.",
      "Hanya buah/sayur tanpa protein.",
      "Mengira “sehat” berarti boleh tanpa batas.",
    ],
    avoid: [
      "Diabetes, ginjal, alergi makanan, atau kebutuhan khusus: minta rencana makan dari ahli gizi. " +
        NOTE,
    ],
  }),
  health({
    id: "sarapan-jadwal-makan",
    title: "Sarapan dan jadwal makan",
    summary:
      "Apakah harus sarapan, dan bagaimana mengatur waktu makan yang realistis.",
    minutes: 4,
    icon: "coffee",
    benefits: [
      "Sarapan bergizi membantu energi pagi bagi yang lapar saat bangun.",
      "Jadwal makan teratur mengurangi ngemil impulsif.",
      "Pola makan yang bisa dipertahankan lebih penting daripada jam tertentu.",
    ],
    steps: [
      {
        title: "Sarapan 300–500 kkal",
        detail:
          "Kombinasikan protein + karbohidrat utuh: telur dengan roti gandum, oat dengan susu, nasi dengan tempe dan sayur.",
      },
      {
        title: "Jeda 3–5 jam antar makan",
        detail: "Cegah lapar berlebihan yang membuat makan terlalu banyak.",
      },
      {
        title: "Camilan terencana",
        detail: "Buah, yoghurt, atau segenggam kacang; 100–200 kkal.",
      },
      {
        title: "Makan malam tidak terlalu larut",
        detail: "2–3 jam sebelum tidur supaya nyenyak.",
      },
    ],
    tips: [
      "Bila tidak lapar pagi hari, tidak apa-apa; pastikan total gizi harian cukup.",
      "Siapkan bekal supaya tidak mengandalkan jajan.",
      "Catat di aplikasi untuk melihat kapan biasanya terlalu lapar.",
    ],
    mistakes: [
      "Melewatkan makan lalu balas dendam di malam hari.",
      "Sarapan dengan minuman manis saja.",
    ],
    avoid: [
      "Diabetes yang memakai obat atau insulin: jangan ubah pola makan tanpa dokter. " +
        NOTE,
    ],
  }),
  health({
    id: "gula-garam-lemak",
    title: "Gula, garam, dan lemak: batas aman",
    summary: "Batas harian yang dianjurkan dan cara mengurangi tanpa tersiksa.",
    minutes: 5,
    icon: "shaker-outline",
    benefits: [
      "Anjuran Kemenkes: gula maks 4 sendok makan (50 g), garam maks 1 sendok teh (5 g), lemak maks 5 sendok makan (67 g) per hari.",
      "Mengurangi risiko diabetes, hipertensi, dan penyakit jantung.",
      "WHO menyarankan gula tambahan di bawah 10% energi, idealnya 5%.",
    ],
    steps: [
      {
        title: "Kenali sumber tersembunyi",
        detail:
          "Minuman manis, kecap, saus, mi instan, camilan kemasan, dan gorengan.",
      },
      {
        title: "Kurangi bertahap",
        detail: "Gula teh/kopi turun separuh tiap minggu.",
      },
      {
        title: "Bumbui dengan rempah",
        detail: "Bawang, jahe, jeruk nipis, daun jeruk untuk mengganti garam.",
      },
      {
        title: "Pilih cara masak",
        detail: "Rebus, kukus, panggang, tumis dengan sedikit minyak.",
      },
      {
        title: "Baca label",
        detail:
          "Perhatikan gula dan natrium per sajian (lihat artikel label gizi).",
      },
    ],
    tips: [
      "Minuman manis = kalori cair yang tidak mengenyangkan.",
      "Coba buah utuh ketika ingin manis.",
      "Satu jajanan gorengan bisa 150–250 kkal.",
    ],
    mistakes: [
      "Mengganti gula dengan madu atau gula aren berlebihan; tetap gula.",
      "Memakai garam ekstra tanpa mencicipi dulu.",
    ],
    avoid: [
      "Hipertensi atau penyakit ginjal: batas garam bisa lebih rendah, ikuti dokter. " +
        NOTE,
    ],
  }),
  health({
    id: "baca-label-gizi",
    title: "Cara membaca label gizi",
    summary: "Sajian, kalori, gula, dan natrium: apa yang dilihat lebih dulu.",
    minutes: 4,
    icon: "barcode",
    benefits: [
      "Membandingkan produk dengan adil.",
      "Menghindari kejutan kalori dari kemasan “kecil”.",
      "Memudahkan pencatatan di FitLog.",
    ],
    steps: [
      {
        title: "Lihat takaran saji dan sajian per kemasan",
        detail:
          "Semua angka biasanya per sajian. Satu kemasan bisa 2–3 sajian.",
      },
      {
        title: "Kalikan sesuai yang dimakan",
        detail: "Makan separuh kemasan = separuh angka kemasan.",
      },
      {
        title: "Periksa gula, lemak jenuh, natrium",
        detail: "Cari yang rendah. Bandingkan per 100 g agar adil.",
      },
      {
        title: "Baca daftar bahan",
        detail:
          "Bahan terbanyak ditulis pertama. Waspada gula dengan banyak nama (sirup, dekstrosa).",
      },
      {
        title: "Catat di FitLog",
        detail:
          "Isi per porsi, lalu atur jumlah porsi kelipatan 0,25 sesuai yang dimakan.",
      },
    ],
    tips: [
      "Pindai barcode di FitLog untuk mengisi otomatis.",
      "Klaim “rendah lemak” bisa tinggi gula.",
      "Kalori per gram: karbohidrat dan protein ±4, lemak ±9.",
    ],
    mistakes: [
      "Mengira satu kemasan = satu sajian.",
      "Hanya melihat kalori tanpa gula dan natrium.",
    ],
    avoid: ["Alergi: baca bagian “mengandung” dan peringatan alergen. " + NOTE],
  }),
  health({
    id: "turun-berat-sehat",
    title: "Menurunkan berat badan dengan sehat",
    summary:
      "Defisit kalori yang wajar, protein, latihan, dan cara memantau tren.",
    minutes: 6,
    icon: "scale-bathroom",
    benefits: [
      "Laju sehat sekitar 0,25–1% berat badan per minggu (±0,3–0,5 kg).",
      "Defisit 300–500 kkal per hari umumnya cukup dan bisa dipertahankan.",
      "Menjaga otot dengan protein dan latihan beban.",
    ],
    steps: [
      {
        title: "Tentukan target realistis",
        detail:
          "Atur target kalori di Profil → Target harian; pilih berat tujuan dengan bantuan BMI.",
      },
      {
        title: "Defisit sedang",
        detail:
          "Kurangi 300–500 kkal dari kebutuhan, bukan makan sangat sedikit.",
      },
      {
        title: "Protein cukup",
        detail: "1,2–2 g per kg per hari untuk menjaga otot dan rasa kenyang.",
      },
      {
        title: "Latihan teratur",
        detail: "150 menit aktivitas sedang per minggu + 2 sesi latihan beban.",
      },
      {
        title: "Pantau tren mingguan",
        detail:
          "Timbang di kondisi sama; lihat rata-rata 7 hari, bukan satu angka.",
      },
    ],
    tips: [
      "Tidur 7–9 jam membantu mengendalikan nafsu makan.",
      "Tidak harus sempurna; konsisten 80% sudah baik.",
      "Plateau 2–3 minggu: tinjau catatan makan, tambah langkah harian.",
    ],
    mistakes: [
      "Diet ekstrem atau melewatkan makan.",
      "Hanya kardio tanpa latihan beban.",
      "Menimbang tiap jam dan panik pada fluktuasi.",
    ],
    avoid: [
      "Di bawah sekitar 1.200 kkal (wanita) atau 1.500 kkal (pria) hanya dengan pengawasan tenaga kesehatan. Riwayat gangguan makan, hamil, atau penyakit kronis: konsultasi dulu. " +
        NOTE,
    ],
  }),
  health({
    id: "naik-berat-sehat",
    title: "Menaikkan berat badan dan otot secara sehat",
    summary:
      "Surplus kalori kecil, protein, dan latihan beban untuk menambah massa otot.",
    minutes: 5,
    icon: "arm-flex-outline",
    benefits: [
      "Surplus 250–500 kkal per hari cenderung menambah otot lebih daripada lemak.",
      "Pemula umumnya bisa naik sekitar 0,25–0,5 kg per minggu.",
      "Latihan beban memberi sinyal agar kalori jadi otot.",
    ],
    steps: [
      {
        title: "Naikkan asupan sedikit",
        detail:
          "Tambah satu camilan padat gizi: susu + pisang, roti kacang, nasi + telur ekstra.",
      },
      {
        title: "Protein tiap makan",
        detail: "1,6–2 g per kg per hari, bagi ke 3–5 waktu makan.",
      },
      {
        title: "Latihan beban 3 kali seminggu",
        detail: "Lihat tutorial angkat beban dan full body.",
      },
      {
        title: "Tidur dan pemulihan",
        detail: "7–9 jam. Otot tumbuh saat istirahat.",
      },
      {
        title: "Pantau",
        detail:
          "Berat naik 0,25–0,5 kg per minggu; terlalu cepat? Kurangi sedikit kalori.",
      },
    ],
    tips: [
      "Minuman kalori (susu, smoothie) membantu bila cepat kenyang.",
      "Foto progres dan lingkar badan melengkapi timbangan.",
      "Sabar: hasil nyata butuh 8–12 minggu.",
    ],
    mistakes: [
      "Makan semaunya sehingga naik lemak.",
      "Tidak latihan beban.",
      "Berharap hasil dalam 2 minggu.",
    ],
    avoid: [
      "Berat sangat kurang tanpa sebab, nafsu makan hilang berkepanjangan, atau riwayat penyakit: periksa ke dokter. " +
        NOTE,
    ],
  }),
  health({
    id: "kelola-stres",
    title: "Mengelola stres dan menjaga mental",
    summary: "Teknik sederhana dan peran olahraga untuk suasana hati.",
    minutes: 5,
    icon: "meditation",
    benefits: [
      "Aktivitas fisik teratur membantu mengurangi cemas dan depresi ringan.",
      "Stres kronis dapat mengganggu tidur dan memicu makan emosional.",
      "Teknik pernapasan menenangkan sistem saraf dalam menit.",
    ],
    steps: [
      {
        title: "Napas 4–6",
        detail: "Tarik napas 4 hitungan, buang 6 hitungan, 2–5 menit.",
      },
      {
        title: "Bergerak 10 menit",
        detail: "Jalan di luar ruangan menurunkan ketegangan.",
      },
      {
        title: "Tulis beban pikiran",
        detail:
          "Tuangkan di kertas dan pilih satu hal yang bisa dilakukan hari ini.",
      },
      {
        title: "Batasi pemicu",
        detail: "Kurangi berita atau media sosial menjelang tidur.",
      },
      {
        title: "Hubungi orang terdekat",
        detail: "Bercerita membantu; kamu tidak sendirian.",
      },
    ],
    tips: [
      "Jadwalkan waktu istirahat tanpa layar.",
      "Hindari mengatasi stres dengan makan atau alkohol berlebihan.",
      "Matahari pagi membantu ritme tubuh.",
    ],
    mistakes: [
      "Menganggap istirahat itu malas.",
      "Memendam sendiri berkepanjangan.",
    ],
    avoid: [
      "Perasaan sedih atau cemas berat lebih dari 2 minggu, atau ada pikiran menyakiti diri: hubungi tenaga kesehatan jiwa atau layanan darurat setempat segera. " +
        NOTE,
    ],
  }),
  health({
    id: "duduk-lama",
    title: "Duduk lama dan postur",
    summary: "Dampak duduk berjam-jam dan cara memecahnya.",
    minutes: 4,
    icon: "seat-recline-normal",
    benefits: [
      "Duduk lama berkaitan dengan risiko metabolik dan nyeri punggung.",
      "Bangun 1–5 menit tiap 30–60 menit membantu.",
      "Latihan teratur tidak sepenuhnya menghapus efek duduk seharian.",
    ],
    steps: [
      {
        title: "Atur meja",
        detail: "Layar setinggi mata, siku 90°, kaki menapak lantai.",
      },
      {
        title: "Pecah dudukmu",
        detail: "Alarm tiap 45 menit: berdiri, jalan, minum.",
      },
      {
        title: "Peregangan mikro",
        detail:
          "Chin tuck, putar bahu, hip flexor stretch (lihat tutorial mobilitas kantor).",
      },
      {
        title: "Rapat sambil berdiri atau jalan",
        detail: "Bila memungkinkan.",
      },
    ],
    tips: [
      "Telepon sambil berjalan.",
      "Taruh botol minum agak jauh agar rajin berdiri.",
      "Target langkah harian membantu.",
    ],
    mistakes: [
      "Menunduk ke laptop berjam-jam.",
      "Duduk bersilang menahan lama.",
    ],
    avoid: [
      "Nyeri punggung disertai kelemahan kaki atau mati rasa: periksa ke dokter. " +
        NOTE,
    ],
  }),
  health({
    id: "pemulihan-cedera",
    title: "Pemulihan dan mencegah cedera",
    summary: "Istirahat, nyeri otot wajar, dan kapan harus berhenti.",
    minutes: 5,
    icon: "bandage",
    benefits: [
      "Otot tumbuh saat pemulihan, bukan saat latihan.",
      "Pemanasan dan progres bertahap mengurangi risiko cedera.",
      "Mengenali tanda bahaya mencegah cedera ringan menjadi panjang.",
    ],
    steps: [
      {
        title: "Istirahat terjadwal",
        detail:
          "1–2 hari istirahat per minggu; selang-seling otot yang dilatih.",
      },
      {
        title: "Nyeri otot wajar (DOMS)",
        detail:
          "Pegal tumpul 1–3 hari setelah latihan baru; jalan ringan dan regangan membantu.",
      },
      {
        title: "Nyeri tidak wajar",
        detail:
          "Nyeri tajam, bengkak, memar, atau terus memburuk: berhenti dan istirahatkan area itu.",
      },
      {
        title: "Naik pelan",
        detail: "Tambah beban/jarak maksimal 10% per minggu.",
      },
      {
        title: "Kembali bertahap",
        detail: "Setelah cedera, mulai dari 50% beban dan naik bertahap.",
      },
    ],
    tips: [
      "Tidur dan protein cukup mempercepat pemulihan.",
      "Minggu ringan (deload) tiap 4–8 minggu.",
      "Dengarkan tubuh; capek berlebihan itu sinyal.",
    ],
    mistakes: [
      "Melanjutkan latihan dengan nyeri tajam.",
      "Menaikkan volume terlalu cepat.",
      "Tidak pernah istirahat.",
    ],
    avoid: [
      "Nyeri hebat, tidak bisa menumpu berat, deformitas, atau sendi terkunci: segera ke fasilitas kesehatan. " +
        NOTE,
    ],
  }),
  health({
    id: "tanda-bahaya-olahraga",
    title: "Tanda bahaya saat olahraga",
    summary: "Gejala yang berarti berhenti, dan kapan harus ke dokter.",
    minutes: 3,
    icon: "alert-circle-outline",
    benefits: [
      "Olahraga aman bagi kebanyakan orang, tapi gejala tertentu tidak boleh diabaikan.",
      "Mengenali tanda bahaya bisa menyelamatkan nyawa.",
    ],
    steps: [
      {
        title: "Berhenti segera bila",
        detail:
          "Nyeri atau sesak di dada, nyeri menjalar ke lengan/rahang, pusing hebat, pingsan, jantung berdebar tidak wajar, atau sesak yang tidak membaik saat istirahat.",
      },
      {
        title: "Cari pertolongan medis bila",
        detail:
          "Gejala di atas menetap lebih dari beberapa menit atau terulang.",
      },
      {
        title: "Periksa sebelum mulai bila",
        detail:
          "Penyakit jantung, hipertensi tak terkontrol, diabetes, kehamilan, usia di atas 40 dan lama tidak aktif, atau riwayat keluarga penyakit jantung dini.",
      },
      {
        title: "Cuaca panas",
        detail:
          "Pusing, mual, kulit dingin berkeringat berlebih tanda kelelahan panas: berteduh, minum, dinginkan tubuh.",
      },
    ],
    tips: [
      "Mulai pelan dan naik bertahap.",
      "Bawa air dan ponsel saat latihan di luar.",
      "Jangan berolahraga saat demam atau sakit berat.",
    ],
    mistakes: [
      "“Kuatkan saja” saat nyeri dada.",
      "Latihan berat setelah lama tidak aktif tanpa persiapan.",
    ],
    avoid: ["Gejala darurat: hubungi layanan gawat darurat (119/112). " + NOTE],
  }),
  health({
    id: "cek-kesehatan-rutin",
    title: "Cek kesehatan rutin yang perlu diketahui",
    summary:
      "Tekanan darah, gula darah, dan kolesterol: apa yang dipantau dan seberapa sering.",
    minutes: 4,
    icon: "heart-pulse",
    benefits: [
      "Banyak kondisi (hipertensi, diabetes) tidak bergejala di awal.",
      "Deteksi dini membuat penanganan lebih mudah.",
      "Angka bisa membantu menyusun target latihan dan makan.",
    ],
    steps: [
      {
        title: "Tekanan darah",
        detail:
          "Kisaran ideal sekitar 120/80 mmHg. Bila berulang ≥140/90, periksa ke dokter.",
      },
      {
        title: "Gula darah",
        detail:
          "Cek berkala terutama bila berat berlebih, ada riwayat keluarga, atau usia di atas 40.",
      },
      {
        title: "Kolesterol",
        detail:
          "Periksa profil lipid sesuai saran dokter, biasanya tiap 1–5 tahun.",
      },
      {
        title: "Lingkar pinggang dan BMI",
        detail:
          "BMI 18,5–24,9 umumnya normal; untuk populasi Asia batas berat berlebih lebih rendah (23). Lingkar pinggang membantu melihat lemak perut.",
      },
      {
        title: "Catat dan bawa",
        detail: "Bawa catatan berat, tidur, dan aktivitas ke dokter.",
      },
    ],
    tips: [
      "Cek lewat puskesmas atau program skrining setempat.",
      "Puasa sesuai petunjuk sebelum tes gula atau kolesterol.",
      "Angka berubah; fokus pada tren.",
    ],
    mistakes: ["Menunda cek karena merasa sehat.", "Mengubah obat sendiri."],
    avoid: [
      "Hasil tidak normal atau ada gejala: diskusikan dengan dokter. " + NOTE,
    ],
  }),
];
