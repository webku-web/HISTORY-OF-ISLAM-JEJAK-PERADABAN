import { HistoricalItem } from "@/types/game";

export const HISTORICAL_ITEMS: HistoricalItem[] = [
  // ================= LEVEL 1: BAGHDAD =================
  {
    id: "bayt-al-hikmah",
    levelId: "level-1",
    name: "Bayt al-Hikmah",
    category: "Institusi Keilmuan",
    period: "Abad ke-8 – 9 M (Baghdad, Masa Harun al-Rasyid & al-Ma'mun)",
    quickInfo: "Pusat Perpustakaan, Penerjemahan, dan Riset Negara",
    description:
      "Setelah Baghdad dibangun oleh Khalifah al-Mansur (762 M), tradisi keilmuan mencapai puncaknya melalui Bayt al-Hikmah. Awalnya berupa perpustakaan istana (Khizanat al-Hikmah) di masa Harun al-Rasyid, lalu dikembangkan Khalifah al-Ma'mun menjadi lembaga riset, pusat penerjemahan, dan forum diskusi ilmiah terbuka yang menghimpun ratusan ribu naskah dari berbagai disiplin ilmu.",
    keyFigures: [
      "Khalifah Harun al-Rasyid (786–809 M)",
      "Khalifah al-Ma'mun (813–833 M)",
      "Sahl ibn Harun (Kepala Perpustakaan)",
    ],
    keyFacts: [
      "Menjadi pusat kajian bersama antara ilmu agama (naqli) dan sains rasional (aqli).",
      "Didukung penuh oleh negara melalui beasiswa, gaji peneliti, dan pengiriman ekspedisi pencarian manuskrip.",
      "Terbuka bagi cendekiawan dari berbagai bangsa, bahasa, dan keyakinan.",
    ],
    moderateValue:
      "Tasamuh (Toleransi & Keterbukaan): Ilmuwan Muslim, Kristen, Yahudi, dan beragam latar belakang budaya bekerja sama secara damai di Bayt al-Hikmah demi kemajuan ilmu pengetahuan.",
    image: "/assets/items/bayt-al-hikmah.png",
    sources: [
      "Buku SKI MA Kelas XI, Direktorat KSKK Madrasah Kemenag RI",
      "Gutas, Dimitri. Greek Thought, Arabic Culture (1998)",
    ],
  },
  {
    id: "manuscript",
    levelId: "level-1",
    name: "Manuskrip Terjemahan",
    category: "Gerakan Penerjemahan (Harakatut Tarjamah)",
    period: "Abad ke-8 – 10 M (Baghdad)",
    quickInfo: "Jembatan Ilmu Lintas Peradaban Dunia",
    description:
      "Gerakan penerjemahan besar-besaran pada masa Abbasiyah mengalihbahasakan karya filsafat dan sains dari bahasa Yunani (karya Aristoteles, Galen, Ptolemeus), Persia (sastra dan astronomi), serta Sanskerta/India (matematika dan sistem angka) ke dalam bahasa Arab. Para penerjemah tidak sekadar menyalin mentah, melainkan membandingkan berbagai naskah, mengoreksi kekeliruan, dan menulis ulasan kritis.",
    keyFigures: [
      "Hunayn ibn Ishaq (809–873 M, cendekiawan Kristen Nestorian & ahli medis)",
      "Thabit ibn Qurra (826–901 M, penerjemah matematika & astronomi)",
      "Ibn al-Muqaffa' (penerjemah karya sastra & tata negara Persia)",
    ],
    keyFacts: [
      "Menggunakan metode terjemahan berbasis makna (bukan kata per kata) yang dipelopori Hunayn ibn Ishaq.",
      "Menciptakan ribuan istilah ilmiah baru dalam bahasa Arab untuk kedokteran, matematika, dan filsafat.",
      "Menyelamatkan banyak karya kuno dunia yang sempat hilang di wilayah asalnya.",
    ],
    moderateValue:
      "Inklusif & Kritis: Islam mendorong umatnya mengambil hikmah dan ilmu yang bermanfaat dari peradaban mana pun tanpa bersikap fanatik, tertutup, ataupun meniru tanpa penyaringan.",
    image: "/assets/items/manuscript.png",
    sources: [
      "Buku SKI MA Kelas XI, Direktorat KSKK Madrasah Kemenag RI",
      "Al-Khalili, Jim. The House of Wisdom (2011)",
    ],
  },
  {
    id: "writing-tools",
    levelId: "level-1",
    name: "Qalam & Industri Kertas",
    category: "Tradisi Literasi & Dokumentasi",
    period: "Abad ke-8 – 9 M (Pasca-751 M hingga Pabrik Kertas Baghdad 794 M)",
    quickInfo: "Revolusi Penulisan, Kertas, dan Pasar Buku",
    description:
      "Setelah teknik pembuatan kertas dipelajari di Samarkand pasca-751 M, pabrik kertas pertama di Baghdad didirikan sekitar tahun 794 M. Kertas jauh lebih murah dan kuat dibandingkan papirus atau perkamen kulit. Bersama qalam (pena buluh) dan tinta, produksi buku melesat tajam hingga melahirkan kawasan Suq al-Warraqin (Pasar Penyalin & Penjual Buku) yang memiliki lebih dari seratus toko buku.",
    keyFigures: [
      "Al-Fadl ibn Yahya al-Barmaki (Penggagas pabrik kertas di Baghdad)",
      "Ibn al-Nadim (Penulis katalog buku Al-Fihrist)",
    ],
    keyFacts: [
      "Membuat ilmu pengetahuan tidak lagi terbatas di lingkungan istana, tetapi mudah diakses pelajar dan masyarakat umum.",
      "Mendorong penulisan kitab-kitab besar ilmu agama (tafsir, hadis, fikih) sekaligus ensiklopedia sains.",
      "Melahirkan tradisi isnad dan pencatatan sumber rujukan sebagai bentuk kejujuran ilmiah.",
    ],
    moderateValue:
      "Amanah Ilmiah: Tradisi mencatat sumber secara jujur dan menyebarkan buku secara luas mencerminkan etika akademik yang menjunjung kebenaran dan keterbukaan akses belajar.",
    image: "/assets/items/writing-tools.png",
    sources: [
      "Bloom, Jonathan. Paper Before Print (2001)",
      "Buku SKI MA Kelas XI, Kemenag RI",
    ],
  },

  // ================= LEVEL 2: THE GREAT SCHOLARS =================
  {
    id: "algebra",
    levelId: "level-2",
    name: "Kitab Al-Jabr",
    category: "Matematika & Komputasi",
    period: "Abad ke-9 M (~780–850 M, Baghdad)",
    quickInfo: "Fondasi Ilmu Aljabar, Angka Nol, dan Algoritma",
    description:
      "Muhammad ibn Musa al-Khwarizmi adalah matematikawan besar yang berkarya di Bayt al-Hikmah. Melalui kitabnya 'Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabalah', ia menyusun aljabar sebagai cabang matematika sistematis yang mandiri. Dalam risalah lainnya, ia memperkenalkan sistem angka Hindu-Arab (0–9) dan sistem desimal ke dunia Barat. Pelafalan Latin namanya, 'Algoritmi', menjadi asal kata 'algoritma' pada komputer modern.",
    keyFigures: [
      "Muhammad ibn Musa al-Khwarizmi (~780–850 M)",
    ],
    keyFacts: [
      "Istilah 'Aljabar' berasal dari kata 'al-jabr' (pemulihan/penyeimbangan persamaan) dalam judul kitabnya.",
      "Mempopulerkan konsep angka nol (sifr) yang memudahkan perhitungan matematis kompleks.",
      "Ditulis untuk memecahkan persoalan nyata: pembagian waris (faraid), wasiat, perdagangan, dan pengukuran luas tanah.",
    ],
    moderateValue:
      "Tawazun (Keseimbangan): Al-Khwarizmi membuktikan bahwa sains rasional dan hukum syariat berjalan seiring—matematika dikembangkan untuk mewujudkan keadilan sosial dalam muamalah dan pembagian waris.",
    image: "/assets/items/algebra.png",
    sources: [
      "Buku SKI MA Kelas XI, Direktorat KSKK Madrasah Kemenag RI",
      "Rashed, Roshdi. Al-Khwarizmi: The Beginnings of Algebra (2009)",
    ],
  },
  {
    id: "astrolabe",
    levelId: "level-2",
    name: "Astrolab",
    category: "Astronomi & Navigasi",
    period: "Abad ke-8 – 10 M (Baghdad & Raqqah)",
    quickInfo: "Instrumen Presisi Pengukur Posisi Benda Langit",
    description:
      "Astrolab adalah instrumen astronomi logam yang disempurnakan secara presisi oleh ilmuwan Muslim masa Abbasiyah, seperti Muhammad ibn Ibrahim al-Fazari dan Abu Abdullah al-Battani. Alat ini berfungsi seperti 'komputer analog' kuno untuk mengukur ketinggian matahari dan bintang, menentukan posisi geografis saat berlayar, menghitung awal waktu salat, serta memperkirakan arah kiblat secara akurat.",
    keyFigures: [
      "Muhammad ibn Ibrahim al-Fazari (Perintis pembuat astrolab di dunia Islam)",
      "Abu Abdullah al-Battani (~858–929 M, astronom & ahli trigonometri)",
    ],
    keyFacts: [
      "Al-Battani menggunakan instrumen astronomi untuk menghitung panjang tahun matahari dengan sangat akurat (365 hari, 5 jam, 46 menit, 24 detik).",
      "Karya astronomi al-Battani (Kitab al-Zij) dikutip oleh astronom Eropa seperti Copernicus dan Tycho Brahe.",
      "Menghubungkan ketelitian matematika trigonometri dengan kebutuhan praktis ibadah sehari-hari.",
    ],
    moderateValue:
      "Harmoni Iman & Akal: Pengembangan instrumen teknologi empiris dimanfaatkan untuk menyempurnakan pelaksanaan ibadah tanpa pernah mempertentangkan agama dengan kemajuan sains.",
    image: "/assets/items/astrolabe.png",
    sources: [
      "King, David A. In Synchrony with the Heavens (2004)",
      "Buku SKI MA Kelas XI, Kemenag RI",
    ],
  },
  {
    id: "scientific-work",
    levelId: "level-2",
    name: "Kompendium Karya Ilmiah",
    category: "Kedokteran & Metode Ilmiah",
    period: "Abad ke-9 – 11 M (Tradisi Ilmuwan Era Abbasiyah)",
    quickInfo: "Rujukan Kedokteran Klinis dan Metode Eksperimen",
    description:
      "Tradisi keilmuan era Abbasiyah melahirkan karya-karya yang mengubah cara manusia meneliti. Di bidang kedokteran, Abu Bakar al-Razi memelopori pengamatan klinis di rumah sakit (Bimaristan) serta membedakan penyakit cacar dan campak, sementara Ibnu Sina menulis 'Al-Qanun fi al-Tibb' yang menjadi buku ajar medis di Eropa hingga abad ke-17. Di bidang fisika, Ibnu al-Haytsam melalui 'Kitab al-Manazir' merintis metode ilmiah berbasis hipotesis dan eksperimen.",
    keyFigures: [
      "Abu Bakar al-Razi (~865–925 M, penulis Al-Hawi)",
      "Ibnu Sina / Avicenna (980–1037 M, penulis Al-Qanun fi al-Tibb)",
      "Ibnu al-Haytsam / Alhazen (965–1040 M, Bapak Optika & Metode Ilmiah)",
    ],
    keyFacts: [
      "Bimaristan (rumah sakit masa Abbasiyah) melayani pasien secara gratis, memiliki ruang isolasi, dan menjadi tempat praktik mahasiswa kedokteran.",
      "Ibnu al-Haytsam membuktikan bahwa penglihatan terjadi karena cahaya memantul dari benda masuk ke mata (prinsip dasar kamera).",
      "Menekankan pembuktian empiris (tajribah), bukan sekadar dugaan atau mitos.",
    ],
    moderateValue:
      "I'tidal (Objektif & Kemanusiaan): Rumah sakit dan ilmu kedokteran Islam dibangun untuk melayani dan menyelamatkan nyawa setiap manusia secara adil tanpa membedakan suku, status, maupun agama.",
    image: "/assets/items/scientific-work.png",
    sources: [
      "Buku SKI MA Kelas XI, Direktorat KSKK Madrasah Kemenag RI",
      "Saliba, George. Islamic Science and the Making of the European Renaissance (2007)",
    ],
  },

  // ================= LEVEL 3: LEGACY OF KNOWLEDGE =================
  {
    id: "geometry",
    levelId: "level-3",
    name: "Geometri & Simetri",
    category: "Matematika Terapan & Arsitektur",
    period: "Abad ke-9 – 11 M (Baghdad & Persia)",
    quickInfo: "Sinergi Matematika, Rekayasa, dan Seni Islami",
    description:
      "Para matematikawan era Abbasiyah seperti Abu al-Wafa al-Buzjani dan Umar al-Khayyam menjembatani teori matematika dengan praktik lapangan. Al-Buzjani menulis panduan geometri praktis bagi para arsitek dan perajin di Baghdad. Pengetahuan geometri ini diterapkan dalam merancang struktur kubah masjid, jembatan lengkung, sistem kanal irigasi, hingga ornamen bintang simetris yang presisi.",
    keyFigures: [
      "Abu al-Wafa al-Buzjani (940–998 M, matematikawan & astronom Baghdad)",
      "Umar al-Khayyam (1048–1131 M, ahli geometri & persamaan kubik)",
    ],
    keyFacts: [
      "Al-Buzjani menyusun tabel trigonometri dengan ketelitian tinggi serta memperkenalkan fungsi tangen dan sekan.",
      "Pola geometris bintang (girih) dibuat menggunakan konstruksi jangka dan penggaris tanpa skala berdasarkan prinsip matematika murni.",
      "Menunjukkan eratnya kolaborasi antara ilmuwan teoretis dan pekerja seni/arsitek di masyarakat.",
    ],
    moderateValue:
      "Keseimbangan Estetika & Nalar: Pola geometris yang teratur dan simetris mencerminkan pandangan Islam yang menghargai ketertiban, keindahan, serta keselarasan antara fungsi dan seni.",
    image: "/assets/items/geometry.png",
    sources: [
      "Ozdural, Alpay. Mathematics and Arts: Connections between Theory and Practice (2000)",
      "Buku SKI MA Kelas XI, Kemenag RI",
    ],
  },
  {
    id: "star-map",
    levelId: "level-3",
    name: "Peta Bintang & Observatorium",
    category: "Riset Astronomi Empiris",
    period: "Abad ke-9 – 10 M (Baghdad, Damaskus & Shiraz)",
    quickInfo: "Pengamatan Langit Sistematis dan Koreksi Ilmiah",
    description:
      "Pada masa Khalifah al-Ma'mun, dibangun observatorium negara di Syammasiyah (Baghdad) dan Gunung Qasiyun (Damaskus). Tim astronomnya melakukan pengukuran langsung untuk menguji data astronomi lama, menghasilkan tabel 'Zij al-Mumtahan', dan mengukur panjang satu derajat garis bujur bumi di Dataran Sinjar. Tradisi ini dilanjutkan Abdurrahman al-Sufi lewat 'Kitab Suwar al-Kawakib' (964 M) yang memetakan 48 rasi bintang beserta catatan awal tentang Galaksi Andromeda.",
    keyFigures: [
      "Tim Astronom Syammasiyah (era Khalifah al-Ma'mun)",
      "Abdurrahman al-Sufi (903–986 M, penulis Kitab Suwar al-Kawakib)",
    ],
    keyFacts: [
      "Pengukuran keliling bumi oleh tim al-Ma'mun di Dataran Sinjar menghasilkan angka yang sangat mendekati perhitungan modern.",
      "Al-Sufi menjadi salah satu ilmuwan pertama yang mendokumentasikan Galaksi Andromeda sebagai 'awan kecil' dengan mata telanjang.",
      "Banyak nama bintang modern hingga kini berasal dari bahasa Arab, seperti Aldebaran, Altair, Betelgeuse, dan Rigel.",
    ],
    moderateValue:
      "Berpikir Kritis & Anti-Taklid: Para ilmuwan tidak menerima teori lama secara membabi buta, melainkan berani menguji ulang dan mengoreksi kekeliruan berdasarkan bukti pengamatan nyata.",
    image: "/assets/items/star-map.png",
    sources: [
      "Sayili, Aydin. The Observatory in Islam (1960)",
      "Buku SKI MA Kelas XI, Kemenag RI",
    ],
  },
  {
    id: "legacy-of-knowledge",
    levelId: "level-3",
    name: "Lentera Warisan Ilmu",
    category: "Kontribusi Peradaban Global",
    period: "Abad ke-8 – 13 M (Baghdad, Andalusia hingga Eropa)",
    quickInfo: "Cahaya Ilmu bagi Seluruh Peradaban Manusia",
    description:
      "Masa keemasan Daulah Abbasiyah menunjukkan kemajuan peradaban yang utuh: ilmu agama berkembang pesat (lahirnya para imam mazhab fikih dan kodifikasi hadis seperti karya Imam Bukhari dan Imam Muslim) beriringan dengan kemajuan sains. Karya-karya ilmiah tersebut kemudian menyebar hingga Kordoba (Andalusia) dan Sisilia, lalu diterjemahkan ke bahasa Latin di Toledo pada abad ke-12 M dan turut memicu kebangkitan ilmu pengetahuan modern di Eropa.",
    keyFigures: [
      "Para Imam Mazhab & Perawi Hadis era Abbasiyah (Imam Syafi'i, Imam Ahmad, Imam Bukhari, Imam Muslim)",
      "Para penerjemah dan ilmuwan lintas peradaban di Baghdad, Kordoba, dan Toledo",
    ],
    keyFacts: [
      "Ilmu agama (naqli) dan ilmu umum (aqli) tumbuh berdampingan tanpa saling meniadakan.",
      "Pusat keilmuan di Andalusia (Kordoba) dan Sisilia menjadi jembatan utama masuknya sains Islam ke Eropa.",
      "Mewariskan budaya universitas, perpustakaan umum, rumah sakit klinis, dan metode ilmiah modern.",
    ],
    moderateValue:
      "Rahmatan lil 'Alamin: Ilmu pengetahuan dalam Islam tidak dimonopoli untuk satu kelompok, melainkan dibagikan secara terbuka sebagai rahmat bagi kemajuan seluruh umat manusia.",
    image: "/assets/items/legacy-of-knowledge.png",
    sources: [
      "Buku SKI MA Kelas XI, Direktorat KSKK Madrasah Kemenag RI",
      "Nasr, Seyyed Hossein. Science and Civilization in Islam (1968)",
    ],
  },
];