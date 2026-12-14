export type LegalSection = { title: string; body: string[] };
export type LegalDoc = { title: string; updated: string; intro: string; sections: LegalSection[] };

export const LEGAL_UPDATED = '14 Desember 2026';

export const PRIVACY: LegalDoc = {
  title: 'Kebijakan Privasi',
  updated: LEGAL_UPDATED,
  intro: 'FitLog membantumu mencatat makanan, latihan, dan berat badan. Halaman ini menjelaskan data apa yang kami simpan, untuk apa, dan apa yang bisa kamu lakukan terhadapnya.',
  sections: [
    {
      title: 'Data yang kami simpan',
      body: [
        'Akun: alamat email, kata sandi (disimpan terenkripsi oleh Supabase Auth; kami tidak bisa membacanya), dan nama tampilan bila kamu mengisinya.',
        'Catatan kesehatan: makanan dan minuman (nama, kalori, makro, porsi, waktu), air minum, sesi latihan (jenis, durasi, jarak, rute GPS bila kamu memakai pelacakan), berat badan, tinggi badan, dan target harian.',
        'Perangkat: nama model, sistem operasi, versi FitLog, serta waktu terakhir aktif, untuk fitur "Perangkat terhubung" agar kamu bisa mengenali dan mengeluarkan perangkat.',
        'Pemakaian: jumlah FL Credit yang terpakai dan pencapaian yang sudah kamu buka.',
      ],
    },
    {
      title: 'Untuk apa data dipakai',
      body: ['Data dipakai untuk menjalankan fitur aplikasi: dashboard, grafik, rekomendasi, pencapaian, serta keamanan akun (verifikasi OTP). Kami tidak menjual datamu dan tidak memakainya untuk iklan.'],
    },
    {
      title: 'Izin perangkat',
      body: [
        'Kamera: memindai barcode dan memotret makanan. Foto tidak disimpan di server kami.',
        'Galeri: hanya foto yang kamu pilih untuk dianalisis.',
        'Lokasi: hanya saat kamu merekam latihan, untuk menghitung jarak dan rute.',
        'Kamu bisa mencabut izin kapan saja di pengaturan perangkat; fitur terkait akan berhenti, fitur lain tetap bisa dipakai.',
      ],
    },
    {
      title: 'Layanan pihak ketiga',
      body: [
        'Supabase: menyimpan akun dan datamu serta mengirim email kode verifikasi.',
        'Layanan AI: saat kamu memakai fitur AI (analisis foto makanan, saran menu, rencana latihan, analisis mingguan), data yang diperlukan untuk permintaan itu dikirim ke penyedia model AI untuk diproses. Pada analisis foto, foto yang kamu pilih dikirim untuk dianalisis dan tidak kami simpan.',
        'Open Food Facts: bila kamu memindai barcode, nomor barcode dikirim untuk mencari informasi produk.',
      ],
    },
    {
      title: 'Penyimpanan di perangkat',
      body: ['Agar bisa dibuka tanpa internet, FitLog menyimpan salinan data terakhir dan catatan yang belum terkirim di perangkatmu. Salinan ini dihapus otomatis saat kamu keluar dari akun.'],
    },
    {
      title: 'Keamanan',
      body: ['Data dikirim lewat koneksi terenkripsi dan dilindungi aturan akses per pengguna di database, sehingga akunmu tidak bisa membaca data akun lain. Tindakan sensitif seperti mengeluarkan perangkat meminta kode OTP ke emailmu. Tidak ada sistem yang sepenuhnya kebal; jaga kata sandimu dan jangan bagikan kode OTP.'],
    },
    {
      title: 'Hak dan kendalimu',
      body: [
        'Ubah atau hapus catatan kapan saja dari dalam aplikasi.',
        'Hapus akun lewat Profil → Hapus akun. Seluruh data akun dihapus permanen dan tidak bisa dipulihkan.',
        'Ubah email atau kata sandi lewat Profil dan layar masuk.',
      ],
    },
    {
      title: 'Anak-anak',
      body: ['FitLog tidak ditujukan untuk anak di bawah 13 tahun dan kami tidak dengan sengaja mengumpulkan datanya.'],
    },
    {
      title: 'Perubahan kebijakan',
      body: ['Bila kebijakan ini berubah, tanggal pembaruan di atas akan diganti. Perubahan penting diumumkan di dalam aplikasi.'],
    },
  ],
};

export const TERMS: LegalDoc = {
  title: 'Syarat & Ketentuan',
  updated: LEGAL_UPDATED,
  intro: 'Dengan membuat akun atau memakai FitLog, kamu menyetujui syarat berikut.',
  sections: [
    {
      title: 'Tentang layanan',
      body: ['FitLog adalah aplikasi pencatat makanan, latihan, dan berat badan untuk membantumu memantau kebiasaan sehat.'],
    },
    {
      title: 'Bukan nasihat medis',
      body: ['Angka kalori, rekomendasi, BMI, rencana latihan, dan keluaran AI bersifat perkiraan dan informasi umum, bukan diagnosis atau nasihat medis. Konsultasikan dengan dokter atau ahli gizi sebelum mengubah pola makan atau olahraga, terutama bila kamu memiliki kondisi kesehatan, sedang hamil, atau memakai obat.'],
    },
    {
      title: 'Akun dan keamanan',
      body: ['Kamu bertanggung jawab atas kerahasiaan kata sandi dan kode OTP, serta aktivitas di akunmu. Laporkan bila kamu menduga akunmu dipakai orang lain, dan keluarkan perangkat yang tidak kamu kenali di Profil → Perangkat terhubung.'],
    },
    {
      title: 'Penggunaan yang wajar',
      body: ['Jangan memakai FitLog untuk melanggar hukum, mengganggu layanan, mencoba mengakses data pengguna lain, atau menyalahgunakan FL Credit dan sistem hadiah. Kami dapat membatasi atau menutup akun yang melanggar.'],
    },
    {
      title: 'FL Credit dan hadiah',
      body: ['FL Credit adalah kuota fitur AI yang diisi ulang tiap bulan dan dapat bertambah dari tantangan mingguan. Kredit tidak memiliki nilai uang, tidak dapat dipindahkan atau diuangkan, dan sisa kredit tidak terbawa ke bulan berikutnya.'],
    },
    {
      title: 'Konten dan data kamu',
      body: ['Data yang kamu catat tetap milikmu. Kamu memberi FitLog izin memprosesnya hanya untuk menjalankan layanan sebagaimana dijelaskan di Kebijakan Privasi.'],
    },
    {
      title: 'Ketersediaan dan batas tanggung jawab',
      body: ['Layanan diberikan apa adanya. Kami berupaya menjaganya tetap berjalan, tetapi tidak menjamin bebas gangguan atau kesalahan, dan tidak bertanggung jawab atas keputusan kesehatan yang diambil semata-mata berdasarkan angka di aplikasi.'],
    },
    {
      title: 'Penghentian',
      body: ['Kamu bisa berhenti kapan saja dengan menghapus akun di Profil. Penghapusan bersifat permanen.'],
    },
    {
      title: 'Perubahan syarat',
      body: ['Syarat ini dapat diperbarui. Dengan terus memakai FitLog setelah pembaruan, kamu menyetujui versi terbaru.'],
    },
  ],
};
