export type Level = "pemula" | "menengah";
import { EXTRA, HEALTH, MORE_WORKOUT } from "@/lib/articles-content";

export type Kind =
  "kardio" | "kekuatan" | "fleksibilitas" | "hiit" | "kesehatan";
export type Step = { title: string; detail: string };
export type Article = {
  id: string;
  title: string;
  summary: string;
  kind: Kind;
  level: Level;
  minutes: number;
  /** Nama latihan (sesuai EXERCISES) yang diisi otomatis saat "Mulai sesi". */
  exercise: string;
  impact: "rendah" | "sedang" | "tinggi";
  icon: string;
  benefits: string[];
  steps: Step[];
  tips: string[];
  /** Opsional: detail tambahan. Untuk artikel kesehatan `minutes` = menit baca dan `exercise` kosong. */
  equipment?: string[];
  schedule?: string;
  progression?: string[];
  mistakes?: string[];
  /** Kapan harus dihindari / ke dokter. */
  avoid?: string[];
};

export const KIND_LABEL: Record<Kind, string> = {
  kardio: "Kardio",
  kekuatan: "Kekuatan",
  fleksibilitas: "Fleksibilitas",
  hiit: "HIIT",
  kesehatan: "Kesehatan",
};

const WARM = {
  title: "Pemanasan 3–5 menit",
  detail:
    "Putar bahu dan pinggul, jalan di tempat, lalu naikkan tempo perlahan.",
};
const COOL = {
  title: "Pendinginan 3–5 menit",
  detail:
    "Turunkan tempo sampai napas tenang, lalu regangkan otot yang dipakai.",
};

/** Panduan umum untuk dewasa sehat; bukan pengganti saran tenaga kesehatan. */
const BASE: Article[] = [
  {
    id: "jalan-cepat",
    title: "Jalan cepat 20 menit",
    summary: "Awal paling ringan untuk membangun kebiasaan, aman untuk sendi.",
    kind: "kardio",
    level: "pemula",
    minutes: 20,
    exercise: "Jalan cepat",
    impact: "rendah",
    icon: "walk",
    benefits: [
      "Membakar kalori tanpa membebani lutut",
      "Menurunkan stres dan membantu tidur",
      "Mudah dilakukan di mana saja tanpa alat",
    ],
    steps: [
      WARM,
      {
        title: "Jalan cepat 15 menit",
        detail:
          "Tempo di mana kamu masih bisa bicara tapi sulit bernyanyi. Ayun lengan, dada terbuka, pandangan ke depan.",
      },
      COOL,
    ],
    tips: [
      "Pakai sepatu yang nyaman dan bantalan baik.",
      "Targetkan 4–5 hari seminggu, tambah 5 menit tiap minggu.",
      "Minum air sebelum dan sesudah berjalan.",
    ],
  },
  {
    id: "naik-tangga",
    title: "Naik tangga 15 menit",
    summary: "Kardio singkat yang menguatkan tungkai tanpa perlu keluar rumah.",
    kind: "kardio",
    level: "pemula",
    minutes: 15,
    exercise: "Naik tangga",
    impact: "rendah",
    icon: "stairs",
    benefits: [
      "Menguatkan paha dan bokong",
      "Meningkatkan detak jantung dengan cepat",
      "Hemat waktu",
    ],
    steps: [
      WARM,
      {
        title: "Naik perlahan, turun dengan lift atau pelan",
        detail:
          "Naik 1–2 lantai, istirahat 30 detik, ulangi 6–8 kali. Tapak kaki penuh di anak tangga.",
      },
      COOL,
    ],
    tips: [
      "Berpegangan pada pegangan tangga bila perlu.",
      "Turun pelan agar lutut tidak terbentur.",
      "Hentikan bila pusing atau nyeri dada.",
    ],
  },
  {
    id: "bersepeda-santai",
    title: "Bersepeda santai 30 menit",
    summary: "Kardio berdampak rendah, cocok untuk berat badan berlebih.",
    kind: "kardio",
    level: "pemula",
    minutes: 30,
    exercise: "Bersepeda",
    impact: "rendah",
    icon: "bike",
    benefits: [
      "Tidak membebani sendi lutut dan pergelangan",
      "Melatih daya tahan jantung",
      "Bisa jadi transportasi harian",
    ],
    steps: [
      {
        title: "Atur sadel",
        detail: "Lutut sedikit menekuk saat pedal di posisi terendah.",
      },
      {
        title: "Kayuh santai 5 menit",
        detail: "Tempo ringan untuk pemanasan.",
      },
      {
        title: "Kayuh stabil 20 menit",
        detail: "Tempo sedang; cadence sekitar 60–80 putaran per menit.",
      },
      { title: "Kayuh pelan 5 menit", detail: "Pendinginan sebelum berhenti." },
    ],
    tips: [
      "Pakai helm dan lampu bila bersepeda sore.",
      "Rekam jarak dengan mode GPS di stopwatch.",
      "Bawa air minum.",
    ],
  },
  {
    id: "renang-dasar",
    title: "Renang dasar 30 menit",
    summary: "Latihan seluruh tubuh yang sangat ramah sendi.",
    kind: "kardio",
    level: "pemula",
    minutes: 30,
    exercise: "Renang",
    impact: "rendah",
    icon: "swim",
    benefits: [
      "Melibatkan hampir semua otot",
      "Air menopang berat badan sehingga sendi aman",
      "Baik untuk pernapasan",
    ],
    steps: [
      WARM,
      {
        title: "Renang 25 m, istirahat 30 detik",
        detail:
          "Ulangi 8–10 kali dengan gaya yang kamu kuasai. Fokus pada napas teratur.",
      },
      {
        title: "Berenang santai 5 menit",
        detail: "Pendinginan sambil meregangkan bahu.",
      },
    ],
    tips: [
      "Jangan berenang sendirian bila belum mahir.",
      "Bilas badan sebelum dan sesudah.",
      "Tunggu 1–2 jam setelah makan besar.",
    ],
  },
  {
    id: "lari-interval",
    title: "Lari-jalan interval untuk pemula",
    summary:
      "Bergantian lari dan jalan agar tubuh beradaptasi tanpa kelelahan.",
    kind: "kardio",
    level: "pemula",
    minutes: 25,
    exercise: "Lari santai",
    impact: "sedang",
    icon: "run",
    benefits: [
      "Cara aman memulai lari",
      "Meningkatkan daya tahan bertahap",
      "Membakar kalori lebih banyak daripada jalan",
    ],
    steps: [
      { title: "Jalan cepat 5 menit", detail: "Pemanasan." },
      {
        title: "Lari 1 menit, jalan 2 menit × 6",
        detail:
          "Lari dengan tempo di mana kamu masih bisa bicara. Pendaratan di tengah telapak, langkah pendek.",
      },
      COOL,
    ],
    tips: [
      "Naikkan lari 30 detik tiap minggu bila terasa ringan.",
      "Beri jeda sehari antar sesi di minggu pertama.",
      "Sepatu lari yang pas mencegah cedera.",
    ],
  },
  {
    id: "lari-stabil",
    title: "Lari stabil 30 menit",
    summary: "Membangun daya tahan dengan tempo konstan.",
    kind: "kardio",
    level: "menengah",
    minutes: 30,
    exercise: "Lari",
    impact: "tinggi",
    icon: "run-fast",
    benefits: [
      "Meningkatkan VO₂ max",
      "Pembakaran kalori tinggi",
      "Mudah dilacak dengan GPS",
    ],
    steps: [
      WARM,
      {
        title: "Lari 25 menit tempo nyaman",
        detail:
          "Napas teratur (tarik 3 langkah, buang 2 langkah). Jaga tempo, jangan mulai terlalu cepat.",
      },
      COOL,
    ],
    tips: [
      "Cukup 2–3 kali seminggu; selingi hari istirahat.",
      "Naikkan jarak tidak lebih dari 10% per minggu.",
      "Nyeri tajam di lutut atau tulang kering → istirahat.",
    ],
  },
  {
    id: "hiit-15",
    title: "HIIT 15 menit",
    summary:
      "Ledakan singkat berintensitas tinggi dengan jeda, efisien untuk waktu sempit.",
    kind: "hiit",
    level: "menengah",
    minutes: 15,
    exercise: "HIIT",
    impact: "tinggi",
    icon: "lightning-bolt",
    benefits: [
      "Efisien: 15 menit sudah efektif",
      "Meningkatkan stamina dan metabolisme",
      "Tanpa alat",
    ],
    steps: [
      WARM,
      {
        title: "40 detik kerja, 20 detik istirahat × 8",
        detail:
          "Bergantian: jumping jack, squat, mountain climber, high knees.",
      },
      COOL,
    ],
    tips: [
      "Cukup 2 kali seminggu dengan jeda minimal sehari.",
      "Utamakan teknik daripada kecepatan.",
      "Tidak disarankan bagi yang baru mulai atau punya masalah jantung/sendi tanpa izin dokter.",
    ],
  },
  {
    id: "lompat-tali",
    title: "Lompat tali 15 menit",
    summary: "Kardio padat yang melatih koordinasi dan betis.",
    kind: "hiit",
    level: "menengah",
    minutes: 15,
    exercise: "Lompat tali",
    impact: "tinggi",
    icon: "jump-rope",
    benefits: [
      "Pembakaran kalori tinggi dalam waktu singkat",
      "Melatih koordinasi dan ritme",
      "Alat murah dan portabel",
    ],
    steps: [
      WARM,
      {
        title: "1 menit lompat, 30 detik istirahat × 8",
        detail:
          "Lompat rendah dengan ujung kaki, siku dekat badan, putaran dari pergelangan.",
      },
      COOL,
    ],
    tips: [
      "Lompat di permukaan yang agak empuk.",
      "Mulai 30 detik bila masih kaku.",
      "Pilih panjang tali: injak tengah, gagang setinggi ketiak.",
    ],
  },
  {
    id: "tubuh-penuh",
    title: "Latihan tubuh penuh di rumah",
    summary: "Circuit berat badan tanpa alat untuk kekuatan dasar.",
    kind: "kekuatan",
    level: "pemula",
    minutes: 25,
    exercise: "Push up",
    impact: "rendah",
    icon: "arm-flex",
    benefits: [
      "Menguatkan otot besar",
      "Membantu menjaga massa otot saat diet",
      "Bisa dilakukan di ruang kecil",
    ],
    steps: [
      WARM,
      {
        title: "Squat 12 kali",
        detail: "Kaki selebar bahu, pinggul mundur, lutut searah jari kaki.",
      },
      {
        title: "Push up dari lutut 8 kali",
        detail: "Tubuh lurus, siku sekitar 45° dari badan.",
      },
      {
        title: "Glute bridge 12 kali",
        detail: "Berbaring, angkat pinggul, tahan 1 detik di atas.",
      },
      {
        title: "Plank 20 detik",
        detail: "Perut kencang, punggung tidak melengkung.",
      },
      {
        title: "Ulangi 3 putaran, istirahat 1 menit",
        detail: "Naikkan repetisi bertahap.",
      },
    ],
    tips: [
      "Lakukan 2–3 kali seminggu dengan jeda sehari.",
      "Hembuskan napas saat mengangkat, tarik saat turun.",
      "Berhenti bila nyeri sendi.",
    ],
  },
  {
    id: "angkat-beban",
    title: "Angkat beban untuk pemula",
    summary: "Dasar latihan beban untuk menambah otot dan berat badan sehat.",
    kind: "kekuatan",
    level: "pemula",
    minutes: 40,
    exercise: "Angkat beban",
    impact: "sedang",
    icon: "dumbbell",
    benefits: [
      "Menambah massa otot dan kekuatan",
      "Meningkatkan kepadatan tulang",
      "Membantu menaikkan berat badan secara sehat",
    ],
    steps: [
      WARM,
      {
        title: "Goblet squat 3 × 10",
        detail:
          "Pegang dumbel di dada, turun sampai paha hampir sejajar lantai.",
      },
      {
        title: "Dumbbell press 3 × 10",
        detail: "Berbaring, dorong dumbel ke atas dada tanpa mengunci siku.",
      },
      {
        title: "Dumbbell row 3 × 10",
        detail: "Condong ke depan, tarik dumbel ke pinggang.",
      },
      {
        title: "Overhead press 3 × 8",
        detail: "Dorong dumbel ke atas kepala dengan perut kencang.",
      },
      COOL,
    ],
    tips: [
      "Pilih beban yang membuat 2 repetisi terakhir terasa berat tapi teknik tetap rapi.",
      "Naikkan beban 2,5% saat semua set terasa mudah.",
      "Cukup protein dan tidur agar otot pulih.",
    ],
  },
  {
    id: "plank-core",
    title: "Plank dan inti tubuh 10 menit",
    summary: "Menguatkan perut dan punggung bawah untuk postur dan stabilitas.",
    kind: "kekuatan",
    level: "pemula",
    minutes: 10,
    exercise: "Plank",
    impact: "rendah",
    icon: "human-handsup",
    benefits: [
      "Memperbaiki postur",
      "Mengurangi risiko nyeri punggung bawah",
      "Dasar untuk latihan lain",
    ],
    steps: [
      {
        title: "Plank 20–30 detik × 3",
        detail: "Siku di bawah bahu, tubuh satu garis. Jangan menahan napas.",
      },
      {
        title: "Side plank 15 detik per sisi × 2",
        detail: "Pinggul terangkat, tubuh lurus.",
      },
      {
        title: "Dead bug 8 kali per sisi",
        detail:
          "Punggung bawah menempel lantai saat tangan dan kaki berlawanan turun.",
      },
      {
        title: "Bird dog 8 kali per sisi",
        detail: "Posisi merangkak; luruskan tangan dan kaki berlawanan.",
      },
    ],
    tips: [
      "Kualitas lebih penting daripada lama menahan.",
      "Tambah 5 detik tiap minggu.",
      "Berhenti bila punggung terasa sakit.",
    ],
  },
  {
    id: "yoga-pagi",
    title: "Yoga pagi 20 menit",
    summary:
      "Gerakan mengalir untuk melenturkan tubuh dan menenangkan pikiran.",
    kind: "fleksibilitas",
    level: "pemula",
    minutes: 20,
    exercise: "Yoga",
    impact: "rendah",
    icon: "meditation",
    benefits: [
      "Meningkatkan kelenturan dan keseimbangan",
      "Menurunkan stres",
      "Aman untuk hampir semua kondisi",
    ],
    steps: [
      {
        title: "Pernapasan 2 menit",
        detail: "Duduk tegak, tarik napas 4 hitungan, buang 6.",
      },
      {
        title: "Cat-cow 10 kali",
        detail: "Merangkak, lengkungkan dan bulatkan punggung bergantian.",
      },
      {
        title: "Downward dog 5 napas",
        detail: "Pinggul ke atas, tumit boleh menekuk.",
      },
      {
        title: "Low lunge 5 napas per sisi",
        detail: "Buka pinggul, dada terangkat.",
      },
      {
        title: "Child pose 1 menit",
        detail: "Duduk di tumit, lengan ke depan, rileks.",
      },
    ],
    tips: [
      "Jangan memaksa sampai nyeri; regangan terasa tarikan, bukan sakit.",
      "Lakukan di pagi hari atau sebelum tidur.",
      "Pakai alas yang tidak licin.",
    ],
  },
  {
    id: "peregangan",
    title: "Peregangan dan pendinginan 10 menit",
    summary:
      "Rutinitas setelah latihan untuk mengurangi kaku dan membantu pemulihan.",
    kind: "fleksibilitas",
    level: "pemula",
    minutes: 10,
    exercise: "Peregangan",
    impact: "rendah",
    icon: "human-handsdown",
    benefits: [
      "Mengurangi kaku otot",
      "Menjaga rentang gerak sendi",
      "Membantu tubuh rileks setelah latihan",
    ],
    steps: [
      {
        title: "Leher dan bahu 30 detik",
        detail: "Miringkan kepala ke tiap sisi, putar bahu ke belakang.",
      },
      {
        title: "Dada dan lengan 30 detik per sisi",
        detail: "Rentangkan lengan ke belakang atau di sudut dinding.",
      },
      {
        title: "Paha depan 30 detik per sisi",
        detail: "Tarik tumit ke bokong sambil berdiri tegak.",
      },
      {
        title: "Paha belakang 30 detik per sisi",
        detail: "Luruskan satu kaki, condong ke depan dengan punggung lurus.",
      },
      {
        title: "Betis 30 detik per sisi",
        detail: "Dorong dinding dengan tumit menempel lantai.",
      },
    ],
    tips: [
      "Tahan, jangan memantul.",
      "Atur napas dalam dan pelan.",
      "Lakukan saat otot masih hangat.",
    ],
  },
];

/** Semua artikel: tutorial latihan (dengan detail tambahan) + artikel kesehatan. */
export const ARTICLES: Article[] = [
  ...BASE.map((a) => ({ ...a, ...EXTRA[a.id] })),
  ...MORE_WORKOUT,
  ...HEALTH,
];
export const isHealth = (a: Article) => a.kind === "kesehatan";

export const articleById = (id: string) => ARTICLES.find((a) => a.id === id);
