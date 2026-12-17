import type { LevelCurriculumData } from "./types";

export const level4Data: LevelCurriculumData = {
  id: 4,
  slug: "islamic-scholarship",
  title: "Perkembangan Ilmu Agama, Ulama Mazhab & Harmoni Ilmu Naqli–Aqli",
  subtitle:
    "Merawat Khazanah Ilmu, Menghargai Perbedaan, dan Menjaga Kemurnian Pengetahuan",
  shortLabel: "Ilmu Agama",
  era: "±750–1111 M (Abad ke-8 – Abad ke-11 M)",
  backgroundKey: "bg-level-4",
  backgroundPath: "/assets/backgrounds/bg-level-4.PNG",
  ambientTint: 0xc7bfa5,
  learningDirection:
    "Memahami perkembangan ilmu fikih, kodifikasi hadis, tafsir, ilmu kalam, dan tasawuf pada masa peradaban Islam, serta mengambil ibrah mengenai adab berbeda pendapat, verifikasi riwayat, dan keseimbangan ilmu naqli–aqli.",
  learningObjectives: [
    "Menjelaskan perkembangan empat mazhab fikih utama (Hanafi, Maliki, Syafi'i, dan Hanbali) serta prinsip adab al-ikhtilaf.",
    "Menguraikan proses kodifikasi hadis, konsep sanad, matan, ilmu jarh wa ta'dil, dan kedudukan Kutub al-Sittah.",
    "Mengidentifikasi perkembangan ilmu tafsir (al-Tabari), ilmu kalam (al-Asy'ari dan al-Maturidi), serta tasawuf akhlaki (al-Junaid dan al-Ghazali).",
    "Menganalisis harmoni antara ilmu naqli (berbasis wahyu) dan ilmu aqli (berbasis penalaran akal) dalam tradisi keilmuan Islam.",
    "Menerapkan nilai tasamuh, tabayyun, dan tawazun dalam menyikapi perbedaan pendapat serta arus informasi keagamaan di era digital.",
  ],
  introText:
    "Perjalananmu kini membawamu ke sebuah kawasan pusat pendidikan pada masa kejayaan peradaban Islam. Di serambi masjid, para pelajar berkumpul dalam halaqah untuk mempelajari hukum, sementara di ruangan lain para ahli hadis memeriksa catatan riwayat dengan penuh ketelitian. Tidak jauh dari sana, para mufasir dan pemikir berdiskusi mengenai makna ayat, akal, dan tanggung jawab manusia. Di tengah beragam pendapat itu, kamu akan menemukan bahwa kekuatan sebuah peradaban tidak hanya terletak pada banyaknya ilmu, tetapi juga pada adab dalam mencari, menyampaikan, dan menghargai pengetahuan.",
  timeline: [
    {
      period: "Abad ke-8 M",
      event:
        "Imam Abu Hanifah (699–767 M) mengembangkan kajian fikih di Kufah dan Imam Malik bin Anas (711–795 M) menyusun Al-Muwatta' di Madinah.",
      meaning:
        "Menandai awal penguatan metodologi hukum Islam yang responsif terhadap realitas masyarakat di berbagai wilayah.",
    },
    {
      period: "Awal abad ke-9 M",
      event:
        "Imam al-Syafi'i (767–820 M) merumuskan metodologi usul fikih dalam Al-Risalah, dan Imam Ahmad bin Hanbal (780–855 M) mengembangkan kajian hadis dan fikih di Baghdad.",
      meaning:
        "Sistematisasi usul fikih dan penguatan peran hadis memperkokoh kerangka ilmiah hukum Islam.",
    },
    {
      period: "Abad ke-9 M",
      event:
        "Imam al-Bukhari (810–870 M) menyusun Sahih al-Bukhari dan Imam Muslim (817–875 M) menyusun Sahih Muslim melalui seleksi ketat terhadap sanad dan matan hadis.",
      meaning:
        "Menjadi puncak ketelitian verifikasi riwayat (ilmu sanad dan jarh wa ta'dil) dalam menjaga kemurnian hadis Nabi.",
    },
    {
      period: "Awal abad ke-10 M",
      event:
        "Muhammad bin Jarir al-Tabari (839–923 M) merampungkan tafsir monumental Jami' al-Bayan 'an Ta'wil Ay al-Qur'an (Tafsir al-Tabari).",
      meaning:
        "Menjadi rujukan utama tradisi tafsir yang menghimpun riwayat ulama terdahulu sekaligus analisis bahasa yang mendalam.",
    },
    {
      period: "Abad ke-10 hingga ke-11 M",
      event:
        "Abu al-Hasan al-Asy'ari dan Abu Mansur al-Maturidi merumuskan teologi Islam moderat (ilmu kalam), al-Junaid al-Baghdadi membina tasawuf akhlaki, dan Abu Hamid al-Ghazali (1058–1111 M) mengajar di Madrasah Nizamiyah Baghdad serta menulis Ihya' 'Ulum al-Din.",
      meaning:
        "Memperkuat harmoni antara akidah, hukum, akal sehat, dan penyucian akhlak dalam lembaga pendidikan Islam.",
    },
  ],
  timelineNote:
    "Perkembangan mazhab fikih, kitab hadis, tafsir, ilmu kalam, dan tasawuf berlangsung bertahap lintas generasi serta lintas kota dari Hijaz, Irak, Khurasan, hingga Mesir.",
  subChapters: [
    {
      id: "l4-sub1",
      tabLabel: "Sub-Bab 1",
      title: "Empat Imam Mazhab Fikih & Etika Perbedaan Pendapat",
      paragraphs: [
        "Meluasnya wilayah Islam sejak abad ke-7 dan ke-8 M memunculkan beragam persoalan sosial, perdagangan, dan ibadah baru di berbagai daerah. Untuk menjawab persoalan tersebut berdasarkan Al-Qur'an dan Sunnah, para ulama melakukan ijtihad—yakni upaya ilmiah yang sungguh-sungguh untuk menggali hukum. Perbedaan latar belakang wilayah, ketersediaan riwayat hadis, serta pendekatan metodologi melahirkan empat mazhab fikih besar dalam tradisi Ahlussunnah yang saling menghormati satu sama lain.",
        "Imam Abu Hanifah (699–767 M) berkarya di Kufah, Irak—kota kosmopolitan yang kaya persoalan sosial baru—sehingga dikenal kuat menggunakan penalaran analogis (qiyas) dan istihsan di atas dasar Al-Qur'an serta Sunnah; pemikirannya dibukukan dan disebarkan oleh murid-murid utamanya seperti Abu Yusuf dan Muhammad bin al-Hasan al-Syaibani. Sementara itu, Imam Malik bin Anas (711–795 M) hidup di Madinah, sangat menghargai tradisi amalan penduduk Madinah ('amal ahl al-Madinah), dan menyusun kitab hadis-fikih monumental Al-Muwatta'.",
        "Generasi berikutnya melahirkan Imam Muhammad bin Idris al-Syafi'i (767–820 M) yang lahir di Gaza dan menuntut ilmu dari Hijaz, Irak, hingga Mesir. Beliau berguru langsung kepada Imam Malik di Madinah dan mempelajari mazhab Irak melalui murid Imam Abu Hanifah, yakni Muhammad bin al-Hasan al-Syaibani (catatan sejarah: Imam al-Syafi'i tidak berguru langsung kepada Imam Abu Hanifah karena Abu Hanifah wafat pada tahun kelahiran al-Syafi'i). Melalui karya Al-Risalah (peletak sistematisasi usul fikih) dan Al-Umm, ia memadukan kekuatan tradisi hadis dan penalaran hukum secara seimbang. Kemudian, muridnya di Baghdad, Imam Ahmad bin Hanbal (780–855 M), dikenal sangat teguh berpegang pada teks hadis dan menyusun ensiklopedia hadis besar Al-Musnad.",
        "Keteladanan terbesar keempat imam ini terletak pada Adab al-Ikhtilaf (etika berbeda pendapat). Mereka tetap saling memuji keilmuan satu sama lain, tidak memaksakan pendapatnya secara kasar, dan menyadari bahwa ijtihad manusia memiliki ruang perbedaan yang sah selama berpijak pada metodologi ilmiah yang dapat dipertanggungjawabkan.",
      ],
      table: {
        headers: ["Imam Mazhab", "Wilayah & Masa", "Ciri Pendekatan & Karya Utama"],
        rows: [
          [
            "Imam Abu Hanifah",
            "Kufah (699–767 M)",
            "Kuat dalam penalaran qiyas & istihsan; dilanjutkan oleh Abu Yusuf & al-Syaibani.",
          ],
          [
            "Imam Malik bin Anas",
            "Madinah (711–795 M)",
            "Memperhatikan tradisi amalan penduduk Madinah; menyusun kitab Al-Muwatta'.",
          ],
          [
            "Imam al-Syafi'i",
            "Gaza, Hijaz, Irak, Mesir (767–820 M)",
            "Menyistematisasi usul fikih dalam Al-Risalah serta menyusun Al-Umm.",
          ],
          [
            "Imam Ahmad bin Hanbal",
            "Baghdad (780–855 M)",
            "Sangat menekankan pegangan pada teks hadis; menyusun Al-Musnad.",
          ],
        ],
      },
      keyTakeaway:
        "Perbedaan mazhab fikih adalah kekayaan intelektual Islam yang harus disikapi dengan ilmu, saling menghormati, dan adab al-ikhtilaf.",
    },
    {
      id: "l4-sub2",
      tabLabel: "Sub-Bab 2",
      title: "Kodifikasi Hadis & Ketelitian Ilmu Sanad (Kutub al-Sittah)",
      paragraphs: [
        "Seiring meluasnya wilayah Islam dan meningkatnya dinamika politik, muncul tantangan serius berupa beredarnya riwayat-riwayat lemah bahkan hadis palsu yang disandarkan kepada Nabi Muhammad SAW. Untuk menjaga kemurnian ajaran Islam, para ulama ahli hadis (muhadditsin) melakukan pengembaraan intelektual lintas negeri yang disebut rihlah 'ilmiyah guna menemui langsung para perawi dan mengecek keaslian setiap riwayat.",
        "Para ahli hadis memeriksa dua unsur utama secara sangat teliti: Sanad (rangkaian para perawi yang menyampaikan hadis dari generasi ke generasi hingga kepada Nabi) dan Matan (redaksi atau isi teks hadis itu sendiri). Mereka mengembangkan cabang ilmu khusus bernama al-Jarh wa al-Ta'dil untuk menilai kejujuran, integritas moral, ketepatan hafalan, serta kesinambungan pertemuan guru-murid dari setiap perawi dalam rantai sanad.",
        "Puncak ketelitian ini tampak pada karya Imam Muhammad bin Isma'il al-Bukhari (810–870 M) melalui Sahih al-Bukhari dan muridnya Imam Muslim bin al-Hajjaj (817–875 M) melalui Sahih Muslim. Bersama empat kitab sunan besar lainnya—Sunan Abu Dawud, Jami' al-Tirmidzi, Sunan al-Nasa'i, dan Sunan Ibnu Majah—keenamnya dikenal luas sebagai Kutub al-Sittah. Penting dicatat secara historis bahwa Kutub al-Sittah bukanlah satu proyek serentak dengan tingkat kesahihan yang sama persis di tiap kitabnya, melainkan enam karya besar yang berkembang bertahap dengan metodologi dan kriteria seleksi masing-masing.",
        "Tradisi ilmu sanad yang dibangun para ulama abad ke-9 M ini memiliki relevansi sangat kuat di era digital hari ini: kita diajarkan prinsip tabayyun—memeriksa siapa sumber berita, memeriksa keabsahan kutipan agama di media sosial, dan tidak mudah menyebarkan informasi yang belum jelas asal-usulnya.",
      ],
      highlights: {
        title: "4 Pilar Metodologi Ulama Hadis dalam Menjaga Kemurnian Riwayat",
        items: [
          "Rihlah 'Ilmiyah: melakukan perjalanan jauh untuk memverifikasi hadis langsung dari sumber perawi yang tepercaya.",
          "Kritik Sanad: memastikan rantai perawi bersambung tanpa terputus dari satu generasi ke generasi berikutnya.",
          "Ilmu Jarh wa Ta'dil: menilai integritas pribadi ('adalah) dan kekuatan hafalan/catatan (dabt) setiap perawi.",
          "Kritik Matan: memeriksa kesesuaian isi teks dengan Al-Qur'an, riwayat sahih lain, kaidah bahasa, dan akal sehat.",
        ],
      },
      keyTakeaway:
        "Ilmu sanad adalah teladan tertinggi budaya verifikasi informasi (tabayyun) agar umat terhindar dari berita palsu dan kekeliruan riwayat.",
    },
    {
      id: "l4-sub3",
      tabLabel: "Sub-Bab 3",
      title: "Ilmu Tafsir, Akidah, Akhlak & Harmoni Naqli–Aqli",
      paragraphs: [
        "Selain fikih dan hadis, abad ke-9 hingga ke-11 M menyaksikan kematangan ilmu tafsir Al-Qur'an, ilmu kalam (teologi), dan tasawuf akhlaki. Dalam ilmu tafsir berkembang dua pendekatan utama yang saling melengkapi: tafsir bi al-ma'tsur (menafsirkan ayat dengan ayat lain, hadis, serta penjelasan sahabat dan tabi'in) dan tafsir bi al-ra'yi (menggunakan analisis kebahasaan dan penalaran ilmiah yang terikat kaidah syariat). Salah satu karya tafsir paling berpengaruh adalah Jami' al-Bayan 'an Ta'wil Ay al-Qur'an (Tafsir al-Tabari) karya Muhammad bin Jarir al-Tabari (839–923 M) yang menghimpun riwayat penafsiran secara luas disertai analisis kritis bahasa Arab.",
        "Dalam bidang akidah dan ilmu kalam, para pemikir seperti Abu al-Hasan al-Asy'ari (874–936 M) dan Abu Mansur al-Maturidi (853–944 M) merumuskan jalan tengah (wasathiyah) yang memadukan kepatuhan pada nash wahyu dengan kekuatan argumen akal sehat, sehingga menghindarkan umat dari sikap ekstrem tekstual kaku maupun rasionalisme yang mengabaikan wahyu. Di bidang penyucian jiwa dan akhlak, al-Junaid al-Baghdadi menekankan tasawuf yang selaras dengan syariat, lalu Abu Hamid al-Ghazali (1058–1111 M) yang pernah mengajar di Madrasah Nizamiyah Baghdad menulis karya besar Ihya' 'Ulum al-Din untuk menghidupkan kembali ruh keikhlasan dan akhlak dalam ilmu-ilmu keislaman.",
        "Seluruh perkembangan ini menegaskan ciri khas peradaban Islam klasik: harmoni antara Ilmu Naqli (ilmu yang bersumber dari wahyu seperti tafsir, hadis, dan fikih) dan Ilmu Aqli (ilmu yang berkembang melalui observasi dan penalaran akal seperti matematika, kedokteran, dan astronomi). Keduanya tidak saling meniadakan, melainkan saling menopang untuk membentuk manusia yang cerdas nalarnya sekaligus mulia akhlaknya.",
      ],
      highlights: {
        title: "Harmoni Ilmu Naqli dan Ilmu Aqli",
        items: [
          "Ilmu Naqli (tafsir, hadis, fikih, akhlak) memberi arah nilai, tujuan hidup, dan batas etika kemanusiaan.",
          "Ilmu Aqli (sains, matematika, kedokteran, teknologi) membantu manusia memahami hukum alam dan memecahkan persoalan kehidupan.",
          "Lembaga pendidikan seperti halaqah masjid dan Madrasah Nizamiyah Baghdad mempertemukan tradisi keilmuan secara tertib dan beradab.",
        ],
      },
      keyTakeaway:
        "Ilmu naqli dan ilmu aqli berjalan berdampingan: akal memandu kemajuan peradaban, sedangkan wahyu dan akhlak menjaga agar ilmu tetap membawa rahmat.",
    },
  ],
  wasathiyahValues: [
    {
      term: "Tasamuh & Adab al-Ikhtilaf",
      title: "Menghargai Perbedaan Pendapat Secara Beradab",
      description:
        "Meneladani empat imam mazhab yang tetap menjaga persaudaraan dan saling menghormati meski memiliki perbedaan metode ijtihad dalam masalah cabang fikih.",
      studentApplication: [
        "Tidak mengejek teman yang memiliki tata cara ibadah fikih sedikit berbeda selama berdasar pada mazhab yang mu'tabar.",
        "Menyampaikan perbedaan pandangan dalam diskusi kelas dengan bahasa santun dan argumen ilmiah.",
      ],
    },
    {
      term: "Tabayyun & Verifikasi Riwayat",
      title: "Menjaga Kemurnian Informasi Keagamaan & Umum",
      description:
        "Menerapkan ketelitian ulama hadis dalam memeriksa sanad dan matan ketika menerima kutipan dalil atau pesan berantai di era digital.",
      studentApplication: [
        "Memeriksa sumber kitab atau bertanya kepada guru agama sebelum meneruskan pesan berantai berisi kutipan hadis di grup percakapan.",
        "Membiasakan mengutip referensi secara jelas saat membuat makalah atau presentasi.",
      ],
    },
    {
      term: "Tawazun",
      title: "Harmoni Ilmu Naqli, Ilmu Aqli, dan Akhlak",
      description:
        "Menyeimbangkan pendalaman ilmu agama dengan penguasaan sains serta membungkus keduanya dengan akhlak mulia dalam kehidupan sehari-hari.",
      studentApplication: [
        "Belajar mata pelajaran agama dan mata pelajaran umum/sains dengan kesungguhan yang seimbang.",
        "Menunjukkan bahwa kecerdasan akademik selalu diiringi kesantunan kepada guru, orang tua, dan sesama teman.",
      ],
    },
  ],
  wasathiyahClosingQuote:
    "Belajarlah dengan sungguh-sungguh, periksalah setiap informasi, dan hormatilah perbedaan. Sebab, ilmu yang disertai adab akan menjadi jalan menuju kebaikan.",
  npcs: [
    {
      id: "l4-npc-umar",
      name: "Umar al-Faqih",
      role: "Pelajar Fikih di Halaqah Masjid",
      location: "Serambi Masjid",
      spriteKey: "npc-scholar",
      spritePath: "/assets/npcs/npc-scholar.png",
      worldXRatio: 0.28,
      dialogues: [
        {
          speaker: "npc",
          text: "Assalamu'alaikum, pengelana! Kami baru saja selesai mendiskusikan perbandingan pendapat hukum dalam halaqah fikih di serambi masjid ini.",
        },
        {
          speaker: "player",
          text: "Mengapa para ulama besar seperti empat imam mazhab bisa memiliki beberapa pendapat fikih yang berbeda?",
        },
        {
          speaker: "npc",
          text: "Perbedaan itu lahir dari metode ijtihad dan kondisi sosial tiap wilayah. Imam Abu Hanifah kuat dengan qiyas di Kufah, Imam Malik menjaga amalan penduduk Madinah, Imam al-Syafi'i merumuskan usul fikih setelah berguru kepada Imam Malik dan murid Abu Hanifah yakni al-Syaibani, sedangkan Imam Ahmad sangat teguh mengumpulkan hadis.",
        },
        {
          speaker: "player",
          text: "Kalau begitu, apakah perbedaan pendapat itu membuat mereka saling bermusuhan?",
        },
        {
          speaker: "npc",
          text: "Justru sebaliknya! Mereka saling memuji dan menghormati. Itulah adab al-ikhtilaf: kita mantap menjalankan pendapat yang kita pelajari, tetapi tetap menghargai teman yang menjalankan praktik fikih berbeda yang juga punya dasar ilmu.",
        },
      ],
      closingMessage:
        "Ilmu seharusnya mendekatkan manusia pada kebaikan, bukan menjadi alasan untuk saling menghina.",
    },
    {
      id: "l4-npc-zayd",
      name: "Zayd al-Muhaddits",
      role: "Pencatat Riwayat Hadis",
      location: "Ruang Pencatatan Riwayat",
      spriteKey: "npc-traveler",
      spritePath: "/assets/npcs/npc-traveler.png",
      worldXRatio: 0.68,
      dialogues: [
        {
          speaker: "npc",
          text: "Sebentar, aku sedang memeriksa rantai nama para perawi pada lembaran catatan ini sebelum memasukkannya ke dalam kumpulan riwayat.",
        },
        {
          speaker: "player",
          text: "Mengapa nama-nama perawi harus diperiksa sepanjang itu? Bukankah yang penting isi pesannya baik?",
        },
        {
          speaker: "npc",
          text: "Isi yang terdengar baik tidak boleh sembarangan disandarkan kepada Nabi jika asal-usulnya tidak jelas! Para ulama seperti Imam al-Bukhari dan Imam Muslim menempuh rihlah 'ilmiyah jauh demi memeriksa sanad, matan, dan kejujuran perawi lewat ilmu jarh wa ta'dil.",
        },
        {
          speaker: "npc",
          text: "Ketelitian ini juga sangat penting di zamanmu nanti. Sebelum kamu menuju Knowledge Gate, izinkan aku bertanya satu hal.",
        },
      ],
      reflection: {
        question:
          "Suatu hari kamu menerima pesan berantai di grup percakapan berisi kutipan yang diklaim sebagai hadis Nabi, tetapi tidak mencantumkan sumber kitab maupun perawinya. Apa yang sebaiknya kamu lakukan?",
        choices: [
          {
            id: "A",
            label:
              "Memeriksa terlebih dahulu ke sumber kitab tepercaya atau menanyakannya kepada guru/ahli sebelum membagikannya.",
            npcResponse:
              "Tepat sekali! Itulah penerapan tabayyun dan semangat ilmu sanad di era modern: memastikan kebenaran sumber sebelum menyampaikan sebuah riwayat kepada orang lain.",
            isRecommended: true,
          },
          {
            id: "B",
            label:
              "Langsung membagikannya ke grup lain karena isi pesannya terdengar baik dan memotivasi.",
            npcResponse:
              "Hati-hati! Niat baik harus disertai cara yang benar. Menyebarkan kutipan yang belum jelas sumbernya berisiko menyebarkan riwayat yang keliru atas nama Nabi.",
            isRecommended: false,
          },
        ],
      },
      closingMessage:
        "Menjaga kebenaran sebuah riwayat merupakan bentuk tanggung jawab terhadap ilmu dan orang lain.",
    },
  ],
  artifacts: [
    {
      id: "l4-fiqh-treatise",
      levelId: 4,
      name: "Kitab Metodologi Fikih — Al-Risalah",
      assetKey: "fiqh-treatise",
      imagePath: "/assets/items/fiqh-treatise.png",
      category: "Ilmu Fikih & Usul Fikih",
      period: "Awal Abad ke-9 M",
      summary:
        "Karya Imam al-Syafi'i yang menyistematisasi kaidah dan metodologi penggalian hukum Islam (usul fikih).",
      history:
        "Al-Risalah disusun oleh Imam Muhammad bin Idris al-Syafi'i (767–820 M) sebagai karya pelopor yang menata prinsip-prinsip usul fikih secara tertulis dan sistematis. Kitab ini menjelaskan hubungan antara Al-Qur'an, Sunnah Nabi, ijma' (kesepakatan ulama), dan qiyas (analogi hukum), sehingga menjembatani tradisi ulama Hijaz dan Irak dengan kerangka metodologi yang jernih serta terbuka untuk didiskusikan secara ilmiah.",
      keyFigures: [
        "Imam al-Syafi'i",
        "Imam Abu Hanifah",
        "Imam Malik bin Anas",
        "Imam Ahmad bin Hanbal",
      ],
      keyFacts: [
        "Menjadi tonggak awal sistematisasi ilmu usul fikih dalam tradisi keilmuan Islam.",
        "Imam al-Syafi'i memadukan pengalaman belajarnya dari Imam Malik di Madinah dan al-Syaibani di Irak.",
        "Memperkuat kesadaran bahwa perbedaan pendapat fikih memiliki dasar metodologi yang harus dihormati (adab al-ikhtilaf).",
      ],
      wasathiyahNote:
        "Mencerminkan nilai Tasamuh dan Adab al-Ikhtilaf: metodologi ilmiah melahirkan kedewasaan beragama dan saling menghargai dalam keberagaman pendapat.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "Wael B. Hallaq, The Origins and Evolution of Islamic Law (2004)",
      ],
    },
    {
      id: "l4-hadith-sanad",
      levelId: 4,
      name: "Gulungan Rantai Sanad — Kutub al-Sittah",
      assetKey: "hadith-sanad",
      imagePath: "/assets/items/hadith-sanad.png",
      category: "Kodifikasi & Verifikasi Hadis",
      period: "Abad ke-9 M",
      summary:
        "Catatan rantai perawi (sanad) yang melambangkan ketelitian ulama hadis dalam menyeleksi dan menjaga kemurnian riwayat.",
      history:
        "Pada abad ke-9 M, para ulama hadis seperti Imam al-Bukhari dan Imam Muslim menerapkan metode verifikasi yang sangat ketat terhadap sanad (rantai perawi) dan matan (isi hadis) melalui ilmu al-Jarh wa al-Ta'dil. Karya-karya utama hadis kemudian dikenal luas sebagai Kutub al-Sittah (Sahih al-Bukhari, Sahih Muslim, Sunan Abu Dawud, Jami' al-Tirmidzi, Sunan al-Nasa'i, dan Sunan Ibnu Majah), yang masing-masing disusun secara mandiri oleh pengarangnya dengan kriteria seleksi dan karakter yang berbeda.",
      keyFigures: [
        "Imam al-Bukhari",
        "Imam Muslim",
        "Imam Abu Dawud",
        "Imam al-Tirmidzi",
      ],
      keyFacts: [
        "Sanad meneliti identitas, integritas moral, kekuatan hafalan, dan pertemuan guru-murid tiap perawi.",
        "Para muhadditsin menempuh rihlah 'ilmiyah lintas kota dan negeri demi mengecek keabsahan satu riwayat.",
        "Kutub al-Sittah berkembang bertahap melalui karya masing-masing ulama, bukan satu proyek serentak.",
      ],
      wasathiyahNote:
        "Mencerminkan nilai Tabayyun (verifikasi sumber): menjaga kemurnian ilmu menuntut kejujuran dan kehati-hatian sebelum menerima atau menyebarkan informasi.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "Jonathan A. C. Brown, Hadith: Muhammad's Legacy in the Medieval and Modern World (2009)",
      ],
    },
    {
      id: "l4-tafsir-manuscript",
      levelId: 4,
      name: "Naskah Tafsir & Majelis Halaqah",
      assetKey: "tafsir-manuscript",
      imagePath: "/assets/items/tafsir-manuscript.png",
      category: "Tafsir, Akidah & Pendidikan",
      period: "Abad ke-10 – ke-11 M",
      summary:
        "Tradisi penulisan tafsir al-Tabari, kajian ilmu kalam moderat, tasawuf akhlaki, dan majelis pendidikan di halaqah serta madrasah.",
      history:
        "Tradisi keilmuan agama mencapai kematangan luas pada abad ke-10 dan ke-11 M. Muhammad bin Jarir al-Tabari menyusun Tafsir al-Tabari (Jami' al-Bayan) yang menggabungkan kekayaan riwayat dan analisis kebahasaan; al-Asy'ari dan al-Maturidi merumuskan teologi moderat yang menyeimbangkan wahyu dan akal; sementara al-Junaid al-Baghdadi serta al-Ghazali di Madrasah Nizamiyah Baghdad menghidupkan pendidikan akhlak melalui karya seperti Ihya' 'Ulum al-Din.",
      keyFigures: [
        "Muhammad bin Jarir al-Tabari",
        "Abu al-Hasan al-Asy'ari",
        "Abu Mansur al-Maturidi",
        "Abu Hamid al-Ghazali",
      ],
      keyFacts: [
        "Jami' al-Bayan karya al-Tabari menjadi rujukan klasik utama dalam tradisi tafsir Al-Qur'an.",
        "Al-Asy'ari dan al-Maturidi merumuskan akidah jalan tengah antara teks wahyu dan penalaran akal.",
        "Madrasah Nizamiyah Baghdad memperlihatkan kematangan lembaga pendidikan tinggi Islam klasik.",
      ],
      wasathiyahNote:
        "Mencerminkan nilai Tawazun (harmoni ilmu naqli, ilmu aqli, dan akhlak): ilmu agama dan ilmu rasional saling melengkapi demi membentuk pribadi yang beradab.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "Christopher Melchert, The Formation of the Sunni Schools of Law (1997)",
      ],
    },
  ],
  preQuizScroll: {
    points: [
      {
        title: "Empat Imam Mazhab & Adab al-Ikhtilaf",
        summary:
          "Abu Hanifah, Malik, al-Syafi'i (Al-Risalah), dan Ahmad bin Hanbal membangun metodologi fikih yang kaya sambil memberi teladan saling menghormati dalam perbedaan.",
      },
      {
        title: "Sanad, Matan & Kutub al-Sittah",
        summary:
          "Ulama hadis seperti al-Bukhari dan Muslim meneliti rantai perawi (sanad), isi teks (matan), dan jarh wa ta'dil untuk menjaga kemurnian hadis.",
      },
      {
        title: "Tafsir, Kalam & Tasawuf Akhlaki",
        summary:
          "Al-Tabari (Tafsir al-Tabari), al-Asy'ari & al-Maturidi (ilmu kalam moderat), serta al-Junaid & al-Ghazali (akhlak dan Madrasah Nizamiyah) memperkaya tradisi ilmu agama.",
      },
      {
        title: "Harmoni Naqli–Aqli & Tabayyun",
        summary:
          "Ilmu wahyu dan akal saling menguatkan; pelajar Muslim menjaga adab berbeda pendapat serta membiasakan cek sumber informasi.",
      },
    ],
    closingQuote:
      "Ilmu tanpa adab kehilangan arah; mari buktikan pemahaman dan kedewasaan berpikirmu di Knowledge Gate!",
  },
  quiz: [
    {
      id: "l4-q1",
      type: "multiple-choice",
      topicTag: "Metodologi Fikih",
      indicator:
        "Menjelaskan kedudukan kitab Al-Risalah karya Imam al-Syafi'i dalam sejarah hukum Islam.",
      question:
        "Apa kedudukan penting kitab Al-Risalah karya Imam al-Syafi'i dalam perkembangan ilmu fikih pada masa peradaban Islam?",
      options: [
        "Menghapus seluruh pendapat hukum dari ulama Kufah dan Madinah sebelumnya.",
        "Menyusun prinsip dan metodologi dalam memahami sumber hukum Islam.",
        "Menjadi kumpulan catatan astronomi dan pengukuran arah kiblat untuk para pelaut.",
        "Melarang penggunaan qiyas dalam menjawab persoalan hukum baru di masyarakat.",
      ],
      correctIndex: 1,
      explanation:
        "Tepat! Al-Risalah karya Imam al-Syafi'i dikenal sebagai karya pelopor yang menyistematisasi prinsip dan metodologi usul fikih dalam memahami sumber-sumber hukum Islam.",
      reviewSubChapterId: "l4-sub1",
      reviewLabel: "Pelajari kembali Sub-Bab 1: Empat Imam Mazhab Fikih",
    },
    {
      id: "l4-q2",
      type: "multiple-choice",
      topicTag: "Ilmu Hadis",
      indicator:
        "Mengidentifikasi konsep sanad dalam penelitian kualitas riwayat hadis.",
      question:
        "Dalam ilmu hadis, bagian manakah yang meneliti identitas, hubungan guru-murid, dan kualitas para perawi yang menyampaikan sebuah hadis?",
      options: [
        "Matan, yaitu redaksi kalimat atau isi pesan yang terdapat di dalam hadis.",
        "Qiyas, yaitu analogi hukum untuk persoalan baru yang belum disebutkan secara langsung.",
        "Sanad, yaitu rangkaian para perawi yang menyampaikan riwayat.",
        "Halaqah, yaitu lingkaran tempat duduk para pelajar di serambi masjid.",
      ],
      correctIndex: 2,
      explanation:
        "Benar! Sanad adalah rangkaian para perawi yang menyampaikan riwayat hadis dari generasi ke generasi; penelitian sanad melalui jarh wa ta'dil memastikan keaslian sumber riwayat.",
      reviewSubChapterId: "l4-sub2",
      reviewLabel: "Pelajari kembali Sub-Bab 2: Kodifikasi Hadis & Ilmu Sanad",
    },
    {
      id: "l4-q3",
      type: "multiple-choice",
      topicTag: "Ilmu Tafsir",
      indicator:
        "Mengidentifikasi penyusun karya tafsir klasik Jami' al-Bayan 'an Ta'wil Ay al-Qur'an.",
      question:
        "Siapakah ulama mufasir dan sejarawan abad ke-9–10 M yang menyusun kitab tafsir monumental Jami' al-Bayan 'an Ta'wil Ay al-Qur'an?",
      options: [
        "Muhammad bin Jarir al-Tabari",
        "Abu Bakr Muhammad bin Zakariya al-Razi",
        "Muhammad bin Musa al-Khwarizmi",
        "Hunayn bin Ishaq",
      ],
      correctIndex: 0,
      explanation:
        "Benar! Muhammad bin Jarir al-Tabari (839–923 M) menyusun Jami' al-Bayan 'an Ta'wil Ay al-Qur'an (dikenal sebagai Tafsir al-Tabari), salah satu rujukan utama ilmu tafsir.",
      reviewSubChapterId: "l4-sub3",
      reviewLabel: "Pelajari kembali Sub-Bab 3: Ilmu Tafsir, Akidah & Akhlak",
    },
    {
      id: "l4-q4",
      type: "true-false",
      topicTag: "Kutub al-Sittah",
      indicator:
        "Mengevaluasi sejarah penyusunan Kutub al-Sittah secara akurat.",
      question:
        "Keenam kitab hadis dalam Kutub al-Sittah disusun secara serentak dalam satu proyek resmi bersama oleh para ulama dan seluruh hadis di dalamnya memiliki tingkat kesahihan yang identik.",
      options: ["Benar", "Salah"],
      correctIndex: 1,
      explanation:
        "Pernyataan tersebut SALAH. Keenam kitab dalam Kutub al-Sittah disusun secara mandiri dan bertahap oleh masing-masing ulama dengan metode, ruang lingkup, serta tingkat kriteria kesahihan yang berbeda-beda.",
      reviewSubChapterId: "l4-sub2",
      reviewLabel: "Pelajari kembali Sub-Bab 2: Kodifikasi Hadis & Ilmu Sanad",
    },
    {
      id: "l4-q5",
      type: "case-study",
      topicTag: "Tasamuh dan Adab al-Ikhtilaf",
      indicator:
        "Peserta didik mampu menerapkan etika berbeda pendapat (adab al-ikhtilaf) dalam menyikapi keragaman praktik fikih di lingkungan madrasah.",
      question:
        "Saat kegiatan praktik ibadah di madrasah, kamu melihat seorang teman menjalankan tata cara ibadah fikih yang sedikit berbeda dengan kebiasaanmu, padahal keduanya memiliki dasar dalam tradisi mazhab yang mu'tabar. Beberapa teman lain mulai mengejeknya karena dianggap tidak sama. Sikap yang paling mencerminkan adab al-ikhtilaf seperti teladan empat imam mazhab adalah ....",
      options: [
        "Memaksa teman tersebut mengubah tata cara ibadahnya agar seragam dengan mayoritas kelas.",
        "Membiarkan ejekan berlangsung karena perbedaan pendapat dalam fikih memang sulit disatukan.",
        "Menghormati praktik ibadahnya, memahami adanya keragaman metode ijtihad, dan mengingatkan teman lain agar tetap menjaga persaudaraan.",
        "Menghindari belajar agama bersama teman yang berbeda pandangan fikih agar tidak timbul diskusi.",
      ],
      correctIndex: 2,
      explanation:
        "Empat imam mazhab menunjukkan bahwa perbedaan metode ijtihad melahirkan kekayaan khazanah hukum Islam selama memiliki dasar keilmuan. Prinsip tasamuh dan adab al-ikhtilaf mengajarkan kita untuk berkeyakinan pada pendapat yang dipelajari sambil tetap menghormati orang lain dan menjaga persaudaraan.",
      reviewSubChapterId: "wasathiyah",
      reviewLabel: "Pelajari kembali Bagian Nilai Islam Moderat (Wasathiyah)",
    },
  ],
  scoreFeedback: {
    low: "Jangan berkecil hati! Baca kembali Sub-Bab tentang empat imam mazhab, ilmu sanad, dan tafsir, lalu ulangi kuis untuk membuka babak terakhir di Level 5.",
    medium:
      "Bagus sekali! Kamu telah lulus dan memahami khazanah ilmu agama serta pentingnya adab berbeda pendapat. Siap menuju Level 5!",
    perfect:
      "Sempurna! Penguasaanmu tentang empat imam mazhab, ilmu sanad, tafsir, harmoni naqli–aqli, dan adab al-ikhtilaf sangat mengagumkan!",
  },
  levelClosing: {
    summary:
      "Kamu telah menelusuri perkembangan fikih, kodifikasi hadis, tafsir, ilmu kalam, dan tasawuf akhlaki yang memadukan kedalaman ilmu dengan keluhuran adab.",
    keyMessage:
      "Ilmu yang disertai adab al-ikhtilaf, tabayyun, dan keseimbangan naqli–aqli akan selalu menumbuhkan kedamaian dan persaudaraan.",
  },
};
