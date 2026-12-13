import type { HistoricalItem, LevelId } from "@/types/game";

export const HISTORICAL_ITEMS: HistoricalItem[] = [
  {
    id: "bayt-al-hikmah",
    levelId: 1,
    category: "Lembaga Riset & Perpustakaan",
    title: "Bayt al-Hikmah",
    subtitle: "Rumah Kebijaksanaan di Jantung Kota Baghdad",
    era: "Abad ke-8 – ke-9 M (Era Harun al-Rasyid & al-Ma'mun)",
    imagePath: "/assets/items/bayt-al-hikmah.png",
    description:
      "Bayt al-Hikmah merupakan pusat intelektual paling berpengaruh pada masa Daulah Abbasiyah. Bermula dari perpustakaan istana pada masa Khalifah Harun al-Rasyid, lembaga ini berkembang pesat di bawah Khalifah al-Ma'mun menjadi akademi riset, observatorium, serta pusat penerjemahan karya-karya ilmiah dari peradaban Yunani, Persia, dan India ke dalam bahasa Arab.",
    keyFigures: [
      "Khalifah Harun al-Rasyid",
      "Khalifah al-Ma'mun",
      "Hunayn ibn Ishaq",
    ],
    keyFacts: [
      "Menjadi tempat berkumpulnya ilmuwan Muslim, Kristen Nestorian, Sabian, dan Yahudi dalam riset bersama.",
      "Memiliki bagian penerjemahan, penyalinan naskah, pengamatan astronomi, dan diskusi ilmiah terbuka.",
    ],
    moderateValue: {
      key: "tasamuh",
      label: "Tasamuh (Toleransi & Keterbukaan)",
      explanation:
        "Para ilmuwan dari berbagai latar belakang agama, bahasa, dan budaya bekerja bersama secara harmonis demi kemajuan ilmu pengetahuan.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Jim Al-Khalili, The House of Wisdom (2011)",
    ],
  },
  {
    id: "manuscript",
    levelId: 1,
    category: "Literasi & Penerjemahan",
    title: "Manuskrip Penerjemahan",
    subtitle: "Naskah Keilmuan Lintas Peradaban",
    era: "Abad ke-8 – ke-10 M",
    imagePath: "/assets/items/manuscript.png",
    description:
      "Gerakan penerjemahan di Baghdad tidak sekadar mengalihbahasakan teks kuno, tetapi disertai penelitian ulang, koreksi, dan komentar kritis. Para penerjemah profesional seperti Hunayn ibn Ishaq membandingkan berbagai salinan manuskrip agar memperoleh akurasi istilah medis, filsafat, dan matematika yang tinggi.",
    keyFigures: ["Hunayn ibn Ishaq", "Tsabit ibn Qurrah", "Yuhanna ibn Masawayh"],
    keyFacts: [
      "Menyelamatkan banyak karya klasik Yunani yang naskah aslinya hampir punah.",
      "Melahirkan standar istilah ilmiah berbahasa Arab yang dipakai berabad-abad.",
    ],
    moderateValue: {
      key: "berpikir-kritis",
      label: "Berpikir Kritis & Ilmiah",
      explanation:
        "Umat Islam bersikap selektif, objektif, dan analitis—mengambil hikmah dari peradaban lain tanpa kehilangan jati diri.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Dimitri Gutas, Greek Thought, Arabic Culture (1998)",
    ],
  },
  {
    id: "writing-tools",
    levelId: 1,
    category: "Teknologi Literasi",
    title: "Peralatan Tulis & Kertas",
    subtitle: "Revolusi Buku & Pasar Ilmu di Baghdad",
    era: "Abad ke-8 M",
    imagePath: "/assets/items/writing-tools.png",
    description:
      "Masuknya teknologi pembuatan kertas ke dunia Islam dan berdirinya pabrik kertas di Baghdad pada akhir abad ke-8 M mengubah wajah pendidikan. Dibandingkan kulit perkamen yang mahal atau papirus yang rapuh, kertas lebih kuat, murah, dan mudah dijilid menjadi kitab sehingga budaya membaca dan menulis tumbuh pesat di kalangan masyarakat.",
    keyFigures: ["Al-Fadl ibn Yahya", "Para Warraq (Penyalin & Penjual Buku)"],
    keyFacts: [
      "Pasar Suq al-Warraqin di Baghdad menampung ratusan toko buku dan tempat diskusi ulama.",
      "Memungkinkan berdirinya perpustakaan publik dan madrasah yang terjangkau.",
    ],
    moderateValue: {
      key: "tawazun",
      label: "Tawazun (Keseimbangan)",
      explanation:
        "Menyeimbangkan kemajuan teknologi media tulis dengan tradisi sanad keilmuan, hafalan, dan adab menuntut ilmu.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Jonathan Bloom, Paper Before Print (2001)",
    ],
  },
  {
    id: "algebra",
    levelId: 2,
    category: "Matematika",
    title: "Kitab Al-Jabr",
    subtitle: "Fondasi Aljabar & Algoritma Modern",
    era: "Abad ke-9 M",
    imagePath: "/assets/items/algebra.png",
    description:
      "Muhammad ibn Musa al-Khawarizmi menulis kitab monumental 'Al-Kitab al-Mukhtashar fi Hisab al-Jabr wal-Muqabalah' di Baghdad. Karya ini memperkenalkan metode sistematis menyelesaikan persamaan linear dan kuadrat, serta menjadi asal-usul istilah 'Algebra' (Aljabar) dan 'Algoritma' dari pelatinan namanya.",
    keyFigures: ["Muhammad ibn Musa al-Khawarizmi"],
    keyFacts: [
      "Al-Khawarizmi juga memopulerkan sistem angka desimal Hindu-Arab dan konsep nol.",
      "Rumusan aljabarnya langsung digunakan untuk menghitung pembagian waris, perdagangan, dan pengukuran tanah.",
    ],
    moderateValue: {
      key: "rahmatan-lil-alamin",
      label: "Rahmatan lil 'Alamin",
      explanation:
        "Ilmu matematika dikembangkan bukan untuk menara gading, melainkan untuk memecahkan persoalan nyata dan keadilan di tengah masyarakat.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Roshdi Rashed, The Development of Arabic Mathematics (1994)",
    ],
  },
  {
    id: "astrolabe",
    levelId: 2,
    category: "Astronomi & Navigasi",
    title: "Astrolabe",
    subtitle: "Instrumen Pengukur Langit & Arah Kiblat",
    era: "Abad ke-9 – ke-11 M",
    imagePath: "/assets/items/astrolabe.png",
    description:
      "Astrolabe adalah komputer analog kuno yang disempurnakan secara luar biasa oleh astronom Muslim masa Abbasiyah. Dengan piringan kuningan berukir presisi, alat ini mampu menentukan tinggi benda langit, waktu terbit-terbenam matahari, waktu salat, arah kiblat, hingga navigasi pelayaran samudra.",
    keyFigures: ["Muhammad al-Fazari", "Al-Battani", "Mariam al-Asturlabi"],
    keyFacts: [
      "Mariam al-Asturlabi di abad ke-10 M dikenal sebagai perajin astrolabe yang sangat teliti.",
      "Data pengamatan Al-Battani tentang panjang tahun matahari jauh lebih akurat dari catatan sebelumnya.",
    ],
    moderateValue: {
      key: "tawazun",
      label: "Tawazun (Keseimbangan)",
      explanation:
        "Memadukan kebutuhan ibadah spiritual umat Islam dengan ketelitian observasi sains empiris.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "George Saliba, Islamic Science and the Making of the European Renaissance (2007)",
    ],
  },
  {
    id: "scientific-work",
    levelId: 2,
    category: "Kedokteran & Metode Ilmiah",
    title: "Karya Ilmiah & Kedokteran",
    subtitle: "Al-Qanun fi al-Thibb & Metode Eksperimen",
    era: "Abad ke-10 – ke-11 M",
    imagePath: "/assets/items/scientific-work.png",
    description:
      "Dunia kedokteran dan sains eksperimental mengalami lompatan besar. Al-Razi memelopori diagnosis klinis dan membedakan cacar dengan campak; Ibnu Sina menyusun ensiklopedia medis Al-Qanun fi al-Thibb; sementara Ibnu al-Haytsam merumuskan metode ilmiah berbasis hipotesis dan eksperimen berulang dalam Kitab al-Manazir.",
    keyFigures: ["Ibnu Sina", "Abu Bakr al-Razi", "Ibnu al-Haytsam"],
    keyFacts: [
      "Al-Qanun fi al-Thibb menjadi buku ajar utama kedokteran di Asia dan Eropa hingga abad ke-17.",
      "Ibnu al-Haytsam membuktikan bahwa cahaya memantul dari objek ke mata melalui eksperimen kamera obscura.",
    ],
    moderateValue: {
      key: "berpikir-kritis",
      label: "Berpikir Kritis & Pembuktian",
      explanation:
        "Kebenaran ilmiah diuji melalui observasi, eksperimen jujur, dan kerendahan hati untuk mengoreksi teori lama.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Howard R. Turner, Science in Medieval Islam (1997)",
    ],
  },
  {
    id: "geometry",
    levelId: 3,
    category: "Geometri & Arsitektur",
    title: "Geometri & Arsitektur Islam",
    subtitle: "Harmoni Keteraturan, Proporsi & Keindahan",
    era: "Abad ke-9 – ke-12 M",
    imagePath: "/assets/items/geometry.png",
    description:
      "Matematikawan Muslim seperti Abu al-Wafa al-Buzjani menjembatani geometri teoretis dengan kebutuhan praktis arsitek dan perajin. Pola bintang simetris, kubah, dan tata ruang rumah sakit (bimaristan) maupun madrasah dirancang mengikuti prinsip proporsi geometris yang harmonis.",
    keyFigures: ["Abu al-Wafa al-Buzjani", "Umar Khayyam"],
    keyFacts: [
      "Buku 'Kitab fi ma Yahtaj ilayh al-Sani min A'mal al-Handasah' menjadi panduan geometri bagi arsitek dan seniman.",
      "Rumah sakit (Bimaristan) di Baghdad memiliki ruang perawatan terpisah, apotek, dan taman pemulihan.",
    ],
    moderateValue: {
      key: "itidal",
      label: "I'tidal (Keadilan & Proporsionalitas)",
      explanation:
        "Menempatkan segala sesuatu secara proporsional, tertib, seimbang, dan bermanfaat tanpa sikap berlebihan.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "Gülru Necipoğlu, The Topkapı Scroll: Geometry and Ornament in Islamic Architecture (1995)",
    ],
  },
  {
    id: "star-map",
    levelId: 3,
    category: "Astronomi Observasional",
    title: "Peta Bintang & Observatorium",
    subtitle: "Katalog Langit Kitab Suwar al-Kawakib",
    era: "Abad ke-10 M",
    imagePath: "/assets/items/star-map.png",
    description:
      "Abd al-Rahman al-Sufi menyusun 'Kitab Suwar al-Kawakib al-Tsabitah' (Book of Fixed Stars) yang memetakan 48 rasi bintang beserta magnitudo dan posisi akuratnya. Sementara itu, Al-Biruni mengukur keliling bumi menggunakan trigonometri dan puncak gunung dengan tingkat akurasi yang mengagumkan.",
    keyFigures: ["Abd al-Rahman al-Sufi", "Abu Rayhan al-Biruni"],
    keyFacts: [
      "Al-Sufi mencatat pengamatan awal galaksi Andromeda ('awan kecil') berabad-abad sebelum teleskop ditemukan.",
      "Banyak nama bintang modern seperti Aldebaran, Altair, Betelgeuse, dan Vega berasal dari bahasa Arab.",
    ],
    moderateValue: {
      key: "rahmatan-lil-alamin",
      label: "Rahmatan lil 'Alamin",
      explanation:
        "Pengetahuan astronomi dan geografi dibagikan secara terbuka untuk manfaat pelayaran, penanggalan, dan peradaban manusia.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "David A. King, Astronomy in the Service of Islam (1993)",
    ],
  },
  {
    id: "legacy-of-knowledge",
    levelId: 3,
    category: "Warisan Peradaban Global",
    title: "Warisan Ilmu Lintas Peradaban",
    subtitle: "Jembatan Menuju Kebangkitan Ilmu Dunia",
    era: "Abad ke-11 – ke-13 M",
    imagePath: "/assets/items/legacy-of-knowledge.png",
    description:
      "Karya-karya besar ilmuwan era Abbasiyah diterjemahkan ke dalam bahasa Latin melalui pusat-pusat keilmuan seperti Toledo dan Sisilia. Perpaduan filsafat, kedokteran, optik, dan matematika dari dunia Islam menjadi fondasi penting bagi lahirnya universitas-universitas awal dan era Renaisans di Eropa.",
    keyFigures: ["Ibnu Rusyd", "Al-Idrisi", "Al-Kindi"],
    keyFacts: [
      "Peta dunia karya Al-Idrisi (Tabula Rogeriana) memadukan tradisi geografi Islam dan Eropa.",
      "Menunjukkan bahwa kemajuan ilmu lahir dari dialog damai dan saling belajar antarperadaban.",
    ],
    moderateValue: {
      key: "tasamuh",
      label: "Tasamuh & Kolaborasi Global",
      explanation:
        "Ilmu pengetahuan menjadi jembatan dialog damai, saling menghormati, dan kerja sama antarbangsa menuju kebaikan bersama.",
    },
    sources: [
      "Buku Teks SKI MA Kelas XI (Kemenag RI)",
      "George Saliba, Islamic Science and the Making of the European Renaissance (2007)",
    ],
  },
];

export function getItemsByLevel(levelId: LevelId): HistoricalItem[] {
  return HISTORICAL_ITEMS.filter((item) => item.levelId === levelId);
}

export function getItemById(itemId: string): HistoricalItem | undefined {
  return HISTORICAL_ITEMS.find((item) => item.id === itemId);
}
