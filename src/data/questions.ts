import { QuizQuestion } from "@/types/game";

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // ================= LEVEL 1: BAGHDAD (5 SOAL) =================
  {
    id: "q1-1",
    levelId: "level-1",
    type: "multiple_choice",
    question:
      "Lembaga keilmuan di Baghdad yang berawal dari perpustakaan istana Harun al-Rasyid lalu dikembangkan Khalifah al-Ma'mun menjadi pusat penerjemahan dan riset adalah...",
    options: [
      "Bayt al-Hikmah",
      "Universitas Al-Qarawiyyin",
      "Madrasah Nizamiyah",
      "Darul Arqam",
    ],
    correctAnswer: 0,
    explanation:
      "Bayt al-Hikmah di Baghdad menjadi jantung intelektual Daulah Abbasiyah yang menggabungkan perpustakaan, akademi penerjemahan, dan forum riset ilmuwan lintas disiplin.",
  },
  {
    id: "q1-2",
    levelId: "level-1",
    type: "multiple_choice",
    question:
      "Pada era Harakatut Tarjamah, para cendekiawan seperti Hunayn ibn Ishaq dan Thabit ibn Qurra menerjemahkan karya filsafat dan sains ke dalam bahasa Arab terutama dari bahasa...",
    options: [
      "Yunani, Persia, dan Sanskerta",
      "Spanyol, Portugis, dan Inggris",
      "Jepang, Mandarin, dan Korea",
      "Jerman, Prancis, dan Rusia",
    ],
    correctAnswer: 0,
    explanation:
      "Gerakan penerjemahan menyerap khazanah ilmu dari Yunani (filsafat & medis), Persia (sastra & astronomi), serta India/Sanskerta (matematika & sistem angka), lalu mengembangkannya secara kritis.",
  },
  {
    id: "q1-3",
    levelId: "level-1",
    type: "multiple_choice",
    question:
      "Berdirinya pabrik kertas di Baghdad sekitar tahun 794 M berdampak besar terhadap tradisi literasi Islam, salah satunya ditandai dengan munculnya...",
    options: [
      "Larangan menyalin buku di luar istana",
      "Kawasan Suq al-Warraqin (pasar buku dan penyalin manuskrip) yang memudahkan masyarakat mengakses ilmu",
      "Penggantian seluruh buku menjadi prasasti batu",
      "Penutupan perpustakaan umum bagi pelajar",
    ],
    correctAnswer: 1,
    explanation:
      "Kertas yang lebih terjangkau dibandingkan perkamen dan papirus memicu ledakan produksi buku serta tumbuhnya Suq al-Warraqin dengan lebih dari 100 toko buku di Baghdad.",
  },
  {
    id: "q1-4",
    levelId: "level-1",
    type: "true_false",
    question:
      "Benar atau Salah: Di Bayt al-Hikmah, hanya cendekiawan yang berasal dari satu etnis dan agama tertentu saja yang diizinkan terlibat dalam penerjemahan dan penelitian.",
    options: ["Benar", "Salah"],
    correctAnswer: 1,
    explanation:
      "Salah. Bayt al-Hikmah mencerminkan nilai Islam moderat (tasamuh): ilmuwan Muslim, Kristen (seperti Hunayn ibn Ishaq), dan berbagai latar belakang bekerja sama secara terbuka demi kemajuan ilmu.",
  },
  {
    id: "q1-5",
    levelId: "level-1",
    type: "comprehension",
    question:
      "Sikap moderat apa yang paling tepat diteladani pelajar masa kini dari semangat Gerakan Penerjemahan di Baghdad?",
    options: [
      "Menolak seluruh ilmu pengetahuan yang berasal dari luar dunia Islam",
      "Meniru budaya asing sepenuhnya tanpa menyaring nilai-nilainya",
      "Terbuka mempelajari ilmu yang bermanfaat dari berbagai peradaban secara kritis tanpa kehilangan jati diri",
      "Membatasi akses buku dan literasi hanya untuk kalangan pejabat",
    ],
    correctAnswer: 2,
    explanation:
      "Cendekiawan Abbasiyah menunjukkan sikap inklusif sekaligus kritis: mengambil ilmu bermanfaat dari mana saja, mengkajinya dengan nalar sehat, lalu mengembangkannya sesuai nilai keislaman.",
  },

  // ================= LEVEL 2: THE GREAT SCHOLARS (5 SOAL) =================
  {
    id: "q2-1",
    levelId: "level-2",
    type: "multiple_choice",
    question:
      "Ilmuwan Bayt al-Hikmah yang menulis 'Al-Kitab al-Mukhtasar fi Hisab al-Jabr wal-Muqabalah', mempopulerkan angka nol (sifr), dan namanya menjadi asal istilah 'algoritma' adalah...",
    options: [
      "Ibnu Khaldun",
      "Muhammad ibn Musa al-Khwarizmi",
      "Imam Al-Ghazali",
      "Al-Farabi",
    ],
    correctAnswer: 1,
    explanation:
      "Muhammad ibn Musa al-Khwarizmi (~780–850 M) adalah Bapak Aljabar. Pelafalan Latin namanya (Algoritmi) menjadi asal istilah 'algoritma' yang mendasari ilmu komputer modern.",
  },
  {
    id: "q2-2",
    levelId: "level-2",
    type: "multiple_choice",
    question:
      "Instrumen astronomi yang dikembangkan oleh al-Fazari dan dimanfaatkan dalam riset al-Battani untuk mengukur posisi benda langit, navigasi, waktu salat, dan arah kiblat adalah...",
    options: ["Mikroskop", "Astrolab", "Termometer", "Barometer"],
    correctAnswer: 1,
    explanation:
      "Astrolab merupakan instrumen ukur astronomi presisi masa Abbasiyah yang memadukan sains matematika dengan kebutuhan praktis ibadah dan pelayaran.",
  },
  {
    id: "q2-3",
    levelId: "level-2",
    type: "multiple_choice",
    question:
      "Pasangan ilmuwan Muslim era Abbasiyah beserta kontribusi utamanya yang paling tepat berikut ini adalah...",
    options: [
      "Ibnu Sina menulis Al-Qanun fi al-Tibb (kedokteran) dan Ibnu al-Haytsam menulis Kitab al-Manazir (optika & metode ilmiah)",
      "Al-Khwarizmi menulis kitab kedokteran dan Ibnu Sina menemukan mesin uap",
      "Al-Razi menyusun peta bintang dan al-Battani menulis kamus sastra",
      "Ibnu al-Haytsam mendirikan pabrik kertas dan al-Fazari menulis buku sejarah Eropa",
    ],
    correctAnswer: 0,
    explanation:
      "Ibnu Sina dikenal melalui ensiklopedia kedokteran 'Al-Qanun fi al-Tibb', sedangkan Ibnu al-Haytsam melalui 'Kitab al-Manazir' memelopori ilmu optika dan metode eksperimen ilmiah.",
  },
  {
    id: "q2-4",
    levelId: "level-2",
    type: "true_false",
    question:
      "Benar atau Salah: Rumah sakit (Bimaristan) pada masa Abbasiyah seperti yang dikembangkan di era al-Razi hanya boleh merawat pasien kaya dari kalangan tertentu saja.",
    options: ["Benar", "Salah"],
    correctAnswer: 1,
    explanation:
      "Salah. Bimaristan melayani pasien dari berbagai lapisan masyarakat secara adil dan gratis tanpa membedakan status sosial maupun agama—mencerminkan nilai kemanusiaan (i'tidal).",
  },
  {
    id: "q2-5",
    levelId: "level-2",
    type: "comprehension",
    question:
      "Bagaimana karya al-Khwarizmi dalam menyusun aljabar untuk perhitungan waris (faraid) dan penyempurnaan astrolab untuk waktu salat mencerminkan nilai tawazun?",
    options: [
      "Mereka memisahkan secara mutlak antara ajaran agama dan akal sehat",
      "Mereka meninggalkan kewajiban ibadah demi fokus pada penelitian",
      "Mereka menyeimbangkan nilai keimanan dan sains rasional agar saling menguatkan demi kemaslahatan umat",
      "Mereka melarang penggunaan alat ukur ilmiah dalam urusan ibadah",
    ],
    correctAnswer: 2,
    explanation:
      "Nilai tawazun (keseimbangan) tampak dari harmoni antara syariat dan sains: matematika serta astronomi dikembangkan untuk membantu keadilan sosial dan ketepatan ibadah.",
  },

  // ================= LEVEL 3: LEGACY OF KNOWLEDGE (5 SOAL) =================
  {
    id: "q3-1",
    levelId: "level-3",
    type: "multiple_choice",
    question:
      "Matematikawan Baghdad yang menyusun panduan geometri praktis bagi para arsitek dan perajin serta mengembangkan tabel trigonometri dengan ketelitian tinggi adalah...",
    options: [
      "Abu al-Wafa al-Buzjani",
      "Ibnu Battutah",
      "Thariq ibn Ziyad",
      "Salahuddin al-Ayyubi",
    ],
    correctAnswer: 0,
    explanation:
      "Abu al-Wafa al-Buzjani (940–998 M) menghubungkan teori geometri dengan praktik arsitektur, jembatan, irigasi, dan seni pola bintang simetris di Baghdad.",
  },
  {
    id: "q3-2",
    levelId: "level-3",
    type: "multiple_choice",
    question:
      "Salah satu prestasi penting dari Observatorium Syammasiyah (masa al-Ma'mun) dan karya Abdurrahman al-Sufi (Kitab Suwar al-Kawakib) adalah...",
    options: [
      "Menyusun data empiris tabel bintang (Zij al-Mumtahan), mengukur keliling bumi, dan memetakan 48 rasi bintang termasuk Galaksi Andromeda",
      "Membangun benteng pertahanan di sepanjang Sungai Nil",
      "Menciptakan kompas digital berbasis satelit",
      "Menghapus seluruh catatan astronomi dari peradaban kuno",
    ],
    correctAnswer: 0,
    explanation:
      "Observatorium Syammasiyah melakukan pengukuran langsung derajat garis bujur bumi di Dataran Sinjar, sementara al-Sufi memetakan rasi bintang secara teliti hingga mencatat pengamatan awal Galaksi Andromeda.",
  },
  {
    id: "q3-3",
    levelId: "level-3",
    type: "multiple_choice",
    question:
      "Jalur utama yang membuat karya-karya ilmiah era Abbasiyah tersebar luas dan turut memicu kebangkitan ilmu pengetahuan (Renaisans) di Eropa adalah...",
    options: [
      "Penerjemahan karya ilmuwan Muslim ke bahasa Latin melalui pusat keilmuan seperti Andalusia (Kordoba/Toledo) dan Sisilia",
      "Penutupan seluruh jalur perdagangan dan pendidikan antarbenua",
      "Penghancuran seluruh perpustakaan di wilayah Mediterania",
      "Pengiriman eksklusif buku hanya melalui jalur udara",
    ],
    correctAnswer: 0,
    explanation:
      "Karya-karya dari Baghdad menyebar ke Andalusia dan Sisilia, lalu diterjemahkan ke bahasa Latin di Toledo pada abad ke-12 M dan menjadi rujukan universitas-universitas awal di Eropa.",
  },
  {
    id: "q3-4",
    levelId: "level-3",
    type: "true_false",
    question:
      "Benar atau Salah: Pada masa keemasan Daulah Abbasiyah, pesatnya perkembangan sains (ilmu aqli) menyebabkan ilmu-ilmu agama (ilmu naqli) seperti hadis dan fikih terhenti.",
    options: ["Benar", "Salah"],
    correctAnswer: 1,
    explanation:
      "Salah. Justru pada masa Abbasiyah keduanya berkembang pesat secara berdampingan—lahir para imam mazhab fikih serta kodifikasi kitab hadis utama seperti karya Imam Bukhari dan Imam Muslim.",
  },
  {
    id: "q3-5",
    levelId: "level-3",
    type: "comprehension",
    question:
      "Pesan utama nilai 'Rahmatan lil Alamin' yang dapat dipetik pelajar dari warisan ilmu pengetahuan peradaban Islam masa Abbasiyah adalah...",
    options: [
      "Ilmu pengetahuan sebaiknya dirahasiakan agar tidak dimanfaatkan bangsa lain",
      "Ilmu pengetahuan adalah amanah universal yang dikembangkan dengan jujur dan dibagikan terbuka demi kemajuan seluruh umat manusia",
      "Kemajuan sains hanya penting pada masa lalu dan tidak relevan di era modern",
      "Perbedaan pendapat ilmiah harus dilarang agar tidak muncul penelitian baru",
    ],
    correctAnswer: 1,
    explanation:
      "Warisan Daulah Abbasiyah membuktikan bahwa ketika ilmu pengetahuan dikembangkan secara kritis, jujur, dan dibagikan terbuka, manfaatnya menjadi rahmat bagi seluruh peradaban dunia.",
  },
];