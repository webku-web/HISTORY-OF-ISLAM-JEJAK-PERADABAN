import type { LevelId, QuizQuestion } from "@/types/game";

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  // Level 1: Baghdad: The City of Knowledge (5 soal placeholder)
  {
    id: "q-1-1",
    levelId: 1,
    type: "multiple-choice",
    question:
      "Lembaga riset, perpustakaan, dan pusat penerjemahan terkenal di Baghdad pada masa Daulah Abbasiyah disebut...",
    options: [
      "Bayt al-Hikmah",
      "Darul Arqam",
      "Universitas Al-Azhar",
      "Observatorium Maragheh",
    ],
    correctIndex: 0,
    explanation:
      "Bayt al-Hikmah didirikan di Baghdad dan mencapai puncak kejayaannya pada masa Khalifah al-Ma'mun.",
  },
  {
    id: "q-1-2",
    levelId: 1,
    type: "multiple-choice",
    question:
      "Tokoh penerjemah terkemuka di Bayt al-Hikmah yang menerjemahkan banyak karya medis dan filsafat Yunani adalah...",
    options: [
      "Hunayn ibn Ishaq",
      "Ibnu Khaldun",
      "Imam Syafi'i",
      "Salahuddin al-Ayyubi",
    ],
    correctIndex: 0,
    explanation:
      "Hunayn ibn Ishaq dikenal sebagai penerjemah ulung di Bayt al-Hikmah yang menguasai bahasa Arab, Yunani, dan Suryani.",
  },
  {
    id: "q-1-3",
    levelId: 1,
    type: "multiple-choice",
    question:
      "Faktor teknologi yang sangat mempercepat penyebaran buku dan literasi di Baghdad pada abad ke-8 M adalah...",
    options: [
      "Penggunaan kertas dan pendirian pabrik kertas",
      "Penemuan mesin cetak uap",
      "Penggunaan daun lontar",
      "Ukiran prasasti batu",
    ],
    correctIndex: 0,
    explanation:
      "Kertas membuat produksi kitab dan manuskrip jauh lebih murah, cepat, dan mudah diakses oleh masyarakat luas.",
  },
  {
    id: "q-1-4",
    levelId: 1,
    type: "true-false",
    question:
      "Benar atau Salah: Gerakan penerjemahan pada masa Daulah Abbasiyah hanya menerima karya dari penulis Muslim saja.",
    options: ["Benar", "Salah"],
    correctIndex: 1,
    explanation:
      "Salah. Para ulama dan ilmuwan Abbasiyah bersikap terbuka dengan menerjemahkan karya ilmiah dari Yunani, Persia, dan India untuk dikaji secara kritis.",
  },
  {
    id: "q-1-5",
    levelId: 1,
    type: "moderate-value",
    question:
      "Nilai Islam Moderat (Wasathiyah) apa yang tercermin dari kolaborasi ilmuwan lintas agama dan budaya di Bayt al-Hikmah?",
    options: [
      "Tasamuh (toleransi dan keterbukaan terhadap kebaikan ilmu)",
      "Ta'ashub (fanatisme kelompok yang sempit)",
      "Eksklusivisme dalam menuntut ilmu",
      "Penolakan terhadap seluruh peradaban luar",
    ],
    correctIndex: 0,
    explanation:
      "Tasamuh mendorong umat Islam untuk terbuka, menghargai keragaman, dan bekerja sama dalam mengembangkan ilmu yang bermanfaat.",
    moderateValueTag: "tasamuh",
  },

  // Level 2: The Great Scholars (5 soal placeholder)
  {
    id: "q-2-1",
    levelId: 2,
    type: "multiple-choice",
    question:
      "Ilmuwan Muslim masa Abbasiyah yang dikenal sebagai Bapak Aljabar melalui karyanya Al-Kitab al-Mukhtashar fi Hisab al-Jabr wal-Muqabalah adalah...",
    options: [
      "Al-Khawarizmi",
      "Al-Kindi",
      "Al-Farabi",
      "Al-Mas'udi",
    ],
    correctIndex: 0,
    explanation:
      "Muhammad ibn Musa al-Khawarizmi menyusun dasar-dasar aljabar dan algoritma modern.",
  },
  {
    id: "q-2-2",
    levelId: 2,
    type: "multiple-choice",
    question:
      "Instrumen astronomi yang disempurnakan ilmuwan Muslim untuk menentukan posisi bintang, arah kiblat, dan waktu salat adalah...",
    options: ["Astrolabe", "Barometer", "Mikroskop", "Seismograf"],
    correctIndex: 0,
    explanation:
      "Astrolabe menjadi alat navigasi dan astronomi utama di dunia Islam pada abad pertengahan.",
  },
  {
    id: "q-2-3",
    levelId: 2,
    type: "multiple-choice",
    question:
      "Kitab kedokteran monumental Al-Qanun fi al-Thibb (The Canon of Medicine) ditulis oleh...",
    options: ["Ibnu Sina", "Al-Jahiz", "Al-Tabari", "Al-Biruni"],
    correctIndex: 0,
    explanation:
      "Ibnu Sina menulis Al-Qanun fi al-Thibb yang menjadi rujukan utama fakultas kedokteran di Timur dan Barat selama berabad-abad.",
  },
  {
    id: "q-2-4",
    levelId: 2,
    type: "true-false",
    question:
      "Benar atau Salah: Ibnu al-Haytsam menekankan pentingnya eksperimen dan pembuktian empiris dalam penelitian optik.",
    options: ["Benar", "Salah"],
    correctIndex: 0,
    explanation:
      "Benar. Ibnu al-Haytsam merupakan pelopor metode ilmiah modern yang menguji hipotesis melalui eksperimen.",
  },
  {
    id: "q-2-5",
    levelId: 2,
    type: "moderate-value",
    question:
      "Penggunaan astrolabe dan matematika untuk menentukan waktu ibadah sekaligus navigasi pelayaran mencerminkan nilai...",
    options: [
      "Tawazun (keseimbangan antara ibadah spiritual dan sains)",
      "Sikap apatis terhadap perkembangan zaman",
      "Pemisahan total antara akal dan wahyu",
      "Mengabaikan pembuktian ilmiah",
    ],
    correctIndex: 0,
    explanation:
      "Tawazun mengajarkan keseimbangan harmonis antara dimensi spiritual keagamaan dan kemajuan ilmu pengetahuan.",
    moderateValueTag: "tawazun",
  },

  // Level 3: Legacy of Knowledge (5 soal placeholder)
  {
    id: "q-3-1",
    levelId: 3,
    type: "multiple-choice",
    question:
      "Karya katalog bintang terkenal Kitab Suwar al-Kawakib disusun oleh astronom Muslim...",
    options: [
      "Abd al-Rahman al-Sufi",
      "Al-Mawardi",
      "Imam Ghazali",
      "Ibnu Jubair",
    ],
    correctIndex: 0,
    explanation:
      "Abd al-Rahman al-Sufi menyusun deskripsi dan peta rasi bintang yang sangat akurat pada abad ke-10 M.",
  },
  {
    id: "q-3-2",
    levelId: 3,
    type: "multiple-choice",
    question:
      "Penerapan pola geometri dalam arsitektur masjid, madrasah, dan bimaristan menunjukkan kemajuan ilmu...",
    options: [
      "Matematika terapan dan teknik sipil",
      "Kimia organik modern",
      "Geologi kelautan",
      "Botani hutan hujan",
    ],
    correctIndex: 0,
    explanation:
      "Geometri dan matematika terapan berpadu dengan estetika dalam pembangunan fasilitas publik peradaban Islam.",
  },
  {
    id: "q-3-3",
    levelId: 3,
    type: "multiple-choice",
    question:
      "Dampak utama penerjemahan karya ilmuwan Muslim Abbasiyah ke dalam bahasa Latin di Eropa adalah...",
    options: [
      "Mendorong kebangkitan ilmu pengetahuan dan Renaisans di Eropa",
      "Menghapus seluruh karya sastra Eropa",
      "Menghentikan perdagangan laut Mediterania",
      "Menutup universitas-universitas awal",
    ],
    correctIndex: 0,
    explanation:
      "Warisan keilmuan Islam menjadi jembatan penting bagi lahirnya era Renaisans di Eropa.",
  },
  {
    id: "q-3-4",
    levelId: 3,
    type: "true-false",
    question:
      "Benar atau Salah: Semangat Wasathiyah dalam sejarah Daulah Abbasiyah mendorong kemajuan ilmu yang memberi manfaat bagi seluruh umat manusia tanpa memandang batas geografis.",
    options: ["Benar", "Salah"],
    correctIndex: 0,
    explanation:
      "Benar. Ilmu pengetahuan dalam Islam diarahkan sebagai rahmatan lil 'alamin.",
  },
  {
    id: "q-3-5",
    levelId: 3,
    type: "moderate-value",
    question:
      "Bagaimana sikap terbaik pelajar Madrasah Aliyah dalam meneladani warisan keilmuan Daulah Abbasiyah di era digital?",
    options: [
      "Berpikir kritis, terbuka pada inovasi, berakhlak mulia, dan menebar manfaat (rahmatan lil 'alamin)",
      "Menolak teknologi modern karena berasal dari luar",
      "Menyebarkan informasi tanpa tabayyun dan verifikasi",
      "Mengutamakan persaingan tidak sehat demi nilai semata",
    ],
    correctIndex: 0,
    explanation:
      "Meneladani peradaban Abbasiyah berarti memadukan semangat belajar, berpikir kritis, etika moderat, dan kontribusi positif bagi masyarakat.",
    moderateValueTag: "rahmatan-lil-alamin",
  },
];

export function getQuestionsByLevel(levelId: LevelId): QuizQuestion[] {
  return QUIZ_QUESTIONS.filter((question) => question.levelId === levelId);
}
