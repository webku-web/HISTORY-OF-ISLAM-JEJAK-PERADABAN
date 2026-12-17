import type { LevelCurriculumData } from "./types";

export const level3Data: LevelCurriculumData = {
  id: 3,
  slug: "golden-age-science",
  title: "Kejayaan Sains, Astronomi, Kedokteran & Metode Ilmiah",
  subtitle:
    "Mengamati Alam, Menguji Pengetahuan, dan Mengembangkan Ilmu untuk Kehidupan",
  shortLabel: "Sains & Medis",
  era: "±800–1040 M (Abad ke-9 – Paruh Pertama Abad ke-11 M)",
  backgroundKey: "bg-level-2",
  backgroundPath: "/assets/backgrounds/bg-level-2.jpeg",
  ambientTint: 0x9eb0c7,
  learningDirection:
    "Memahami perkembangan sains, astronomi, kedokteran, dan pendekatan eksperimental pada masa peradaban Islam, serta mengambil ibrah berupa sikap berpikir kritis berbasis bukti, kepedulian kemanusiaan, dan keseimbangan iman serta akal.",
  learningObjectives: [
    "Menjelaskan perkembangan matematika dan astronomi melalui karya al-Khwarizmi, al-Battani, dan al-Sufi.",
    "Mengidentifikasi kontribusi al-Razi dan Ibnu Sina dalam ilmu kedokteran serta menjelaskan fungsi bimaristan sebagai lembaga pelayanan kesehatan.",
    "Menjelaskan gagasan Ibnu al-Haytsam mengenai cahaya dan penglihatan serta pentingnya eksperimen dalam menguji teori.",
    "Menganalisis hubungan antara perkembangan ilmu pengetahuan, kebutuhan masyarakat, dan nilai Islam moderat.",
    "Menunjukkan sikap objektif dalam menilai informasi sains dan kesehatan dengan mengutamakan bukti yang dapat diperiksa.",
  ],
  introText:
    "Malam menyelimuti kota, tetapi aktivitas para pencari ilmu belum berhenti. Di sebuah tempat pengamatan, para astronom mengarahkan instrumen mereka ke langit untuk mencatat posisi bintang, sementara para matematikawan sibuk menyelesaikan perhitungan yang membantu kehidupan masyarakat. Tidak jauh dari sana, seorang tabib mengamati kondisi pasien di bimaristan, dan seorang peneliti menguji bagaimana cahaya bergerak melalui sebuah lubang kecil di ruang gelap. Perjalananmu kali ini akan memperlihatkan bahwa ilmu pengetahuan berkembang bukan hanya karena manusia mewarisi pengetahuan, tetapi juga karena keberanian untuk mengamati, mempertanyakan, dan membuktikan.",
  timeline: [
    {
      period: "Awal abad ke-9 M (sekitar 820 M)",
      event:
        "Muhammad bin Musa al-Khwarizmi menyusun Al-Kitab al-Mukhtasar fi Hisab al-Jabr wa al-Muqabalah di Baghdad yang merumuskan metode sistematis penyelesaian persamaan matematika.",
      meaning:
        "Meletakkan dasar ilmu aljabar sebagai cabang matematika tersendiri yang sangat berguna bagi kehidupan sosial dan sains.",
    },
    {
      period: "Abad ke-9 hingga ke-10 M",
      event:
        "Muhammad bin Jabir al-Battani melakukan pengamatan astronomi jangka panjang di Raqqa dan menyusun tabel astronomi (zij), diikuti Abd al-Rahman al-Sufi yang menulis Kitab Suwar al-Kawakib al-Thabitah (964 M).",
      meaning:
        "Memperlihatkan ketelitian pengamatan langit berulang dan koreksi data terhadap katalog astronomi klasik.",
    },
    {
      period: "Akhir abad ke-9 hingga awal abad ke-10 M",
      event:
        "Abu Bakr Muhammad bin Zakariya al-Razi memimpin praktik klinis di rumah sakit (bimaristan) di Rayy dan Baghdad, menyusun deskripsi klinis yang membedakan cacar dan campak, serta menghimpun catatan medis Al-Hawi.",
      meaning:
        "Menandai penguatan kedokteran berbasis observasi pasien secara langsung dan pencatatan kasus klinis.",
    },
    {
      period: "Awal abad ke-11 M (sekitar 1020-an M)",
      event:
        "Ibnu Sina (Avicenna) merampungkan ensiklopedia medis monumental Al-Qanun fi al-Tibb (The Canon of Medicine) yang menyistematisasi teori dan praktik kedokteran dalam lima bagian utama.",
      meaning:
        "Menjadi salah satu rujukan kedokteran paling berpengaruh di dunia Islam maupun Eropa selama berabad-abad.",
    },
    {
      period: "Paruh pertama abad ke-11 M",
      event:
        "Ibnu al-Haytsam (Alhazen) menulis Kitab al-Manazir di Kairo yang membuktikan melalui percobaan ruang gelap (camera obscura) bahwa penglihatan terjadi ketika cahaya memantul dari benda masuk ke mata.",
      meaning:
        "Menjadi tonggak penting lahirnya pendekatan eksperimental dan sikap kritis berbasis bukti dalam sains.",
    },
  ],
  timelineNote:
    "Para tokoh dalam level ini tidak hidup sezaman dan tidak semuanya bekerja di Baghdad. Al-Khwarizmi berkarya di Baghdad, al-Razi di Rayy dan Baghdad, Ibnu Sina di Bukhara hingga Isfahan, al-Battani di Raqqa, dan Ibnu al-Haytsam lahir di Basra lalu meneliti di Kairo.",
  subChapters: [
    {
      id: "l3-sub1",
      tabLabel: "Sub-Bab 1",
      title: "Matematika & Astronomi: Mengukur Semesta dengan Nalar",
      paragraphs: [
        "Pada awal abad ke-9 M di Baghdad, Muhammad bin Musa al-Khwarizmi menulis karya bersejarah Al-Kitab al-Mukhtasar fi Hisab al-Jabr wa al-Muqabalah (sekitar 820 M). Dari kata al-Jabr inilah lahir istilah 'aljabar' yang kita kenal hingga hari ini. Menariknya, al-Khwarizmi tidak menyusun matematika semata-mata sebagai teori abstrak, melainkan secara eksplisit menujukan metodenya untuk membantu kebutuhan nyata masyarakat, seperti perhitungan waris, pembagian harta, perdagangan, pengukuran tanah, dan pembangunan saluran air. Melalui karyanya pula sistem angka Hindu-Arab beserta penggunaan angka nol tersebar luas ke dunia Islam dan Eropa—dengan catatan historis penting bahwa ia berperan menyebarkan dan menjelaskan sistem tersebut secara sistematis, bukan menciptakan angka nol dari awal.",
        "Kemajuan matematika berjalan seiring dengan pesatnya ilmu astronomi. Masyarakat Muslim membutuhkan perhitungan langit yang teliti untuk navigasi darat dan laut, penentuan kalender, perkiraan waktu salat, serta penentuan arah kiblat dari berbagai penjuru wilayah. Salah satu instrumen andalan para astronom adalah astrolab—perangkat yang berakar dari tradisi Yunani-Hellenistik lalu disempurnakan rancangan, ketelitian skala, dan ragam fungsinya oleh para astronom serta perajin Muslim.",
        "Di kawasan Raqqa (Suriah sekarang), Muhammad bin Jabir al-Battani (858–929 M) melakukan pengamatan langit selama puluhan tahun dan menyusun tabel astronomi (zij) yang memperbaiki perhitungan panjang tahun matahari serta kemiringan sumbu bumi. Pada abad ke-10 M, Abd al-Rahman al-Sufi menyusun Kitab Suwar al-Kawakib al-Thabitah (964 M), sebuah katalog 48 rasi bintang lengkap dengan koreksi kecerahan bintang berdasarkan pengamatan langsung—bahkan mencatat kenampakan awal galaksi Andromeda sebagai 'awan kecil'.",
      ],
      highlights: {
        title: "Pilar Utama Matematika & Astronomi Klasik",
        items: [
          "Al-Khwarizmi: merumuskan aljabar sistematis dan memperluas penggunaan sistem bilangan posisi Hindu-Arab.",
          "Astrolab: instrumen serbaguna untuk memperkirakan ketinggian benda langit, waktu, dan navigasi.",
          "Al-Battani: menghasilkan tabel zij berpresisi tinggi melalui pengamatan berulang di Raqqa.",
          "Al-Sufi: memetakan rasi bintang secara teliti dan memverifikasi ulang katalog klasik melalui observasi nyata.",
        ],
      },
      keyTakeaway:
        "Matematika dan astronomi berkembang pesat ketika nalar matematis berpadu dengan kebutuhan nyata masyarakat dan kesabaran mengamati alam.",
    },
    {
      id: "l3-sub2",
      tabLabel: "Sub-Bab 2",
      title: "Kedokteran & Bimaristan: Kemanusiaan dalam Pengobatan",
      paragraphs: [
        "Bidang kedokteran pada masa peradaban Islam berkembang dari tradisi penyalinan naskah menuju pengamatan klinis yang mandiri. Abu Bakr Muhammad bin Zakariya al-Razi (865–925 M), yang bertugas sebagai dokter sekaligus kepala rumah sakit di Rayy dan Baghdad, dikenal karena ketelitiannya mencatat perkembangan gejala pasien dari hari ke hari. Ia menulis risalah medis terkenal yang untuk pertama kalinya membedakan secara klinis antara penyakit cacar (smallpox) dan campak (measles), serta menghimpun catatan pengobatan luas yang kelak diterbitkan sebagai Al-Hawi fi al-Tibb.",
        "Satu abad kemudian, Ibnu Sina (980–1037 M, dikenal di Eropa sebagai Avicenna) yang berkarya di Bukhara, Rayy, Hamadan, hingga Isfahan menyusun ensiklopedia medis monumental berjudul Al-Qanun fi al-Tibb (The Canon of Medicine). Karya ini menata ilmu kedokteran secara sistematis ke dalam lima kitab utama: prinsip-prinsip umum kedokteran, obat-obatan tunggal, penyakit khusus organ tubuh, penyakit yang menyeluruh pada tubuh, serta peracikan obat majemuk. Sistematisasinya yang jernih membuat Al-Qanun dipelajari lintas benua selama berabad-abad.",
        "Pelayanan kesehatan pada masa ini juga ditopang oleh lembaga rumah sakit bernama Bimaristan (berasal dari kata Persia yang berarti tempat orang sakit). Bimaristan yang dikelola secara terorganisasi menyediakan dokter, ruang perawatan terpisah sesuai jenis keluhan, apotek peracikan obat, serta ruang pendidikan bagi calon tabib. Meski sejarawan mencatat bahwa kelengkapan fasilitas bimaristan antar kota dan antar zaman tidak selalu identik, prinsip dasarnya sangat luhur: merawat pasien atas dasar kemanusiaan tanpa membeda-bedakan status sosial maupun kekayaan.",
      ],
      table: {
        headers: ["Tokoh / Lembaga", "Fokus Kontribusi", "Makna bagi Perkembangan Medis"],
        rows: [
          [
            "Al-Razi (865–925 M)",
            "Observasi klinis, pembedaan cacar & campak, Al-Hawi fi al-Tibb",
            "Menekankan bukti pengamatan langsung terhadap pasien dan catatan kasus medis.",
          ],
          [
            "Ibnu Sina (980–1037 M)",
            "Al-Qanun fi al-Tibb (5 kitab utama kedokteran)",
            "Menyusun kurikulum dan sistematisasi kedokteran yang terstruktur dan logis.",
          ],
          [
            "Bimaristan",
            "Layanan kesehatan terorganisasi, apotek, dan pendidikan klinis",
            "Mewujudkan kepedulian sosial dan nilai rahmatan lil 'alamin dalam pelayanan kesehatan.",
          ],
        ],
      },
      keyTakeaway:
        "Ilmu kedokteran Islam klasik memadukan ketelitian observasi empiris dengan etika kemanusiaan yang melayani semua lapisan masyarakat.",
    },
    {
      id: "l3-sub3",
      tabLabel: "Sub-Bab 3",
      title: "Optika & Lahirnya Pendekatan Eksperimental",
      paragraphs: [
        "Salah satu lompatan metodologis terbesar dalam sejarah sains dilakukan oleh Abu Ali al-Hasan bin al-Hasan bin al-Haytsam (965–1040 M, dikenal di Barat sebagai Alhazen). Lahir di Basra dan banyak melakukan penelitian di Kairo pada masa Dinasti Fatimiyah, Ibnu al-Haytsam menulis karya monumental Kitab al-Manazir (Book of Optics) yang mengubah cara manusia memahami cahaya dan penglihatan.",
        "Sebelumnya, banyak pemikir Yunani klasik meyakini teori emisi, yakni anggapan bahwa mata memancarkan sinar ke arah benda agar benda terlihat. Ibnu al-Haytsam menguji teori tersebut secara kritis dan membuktikan melalui percobaan ruang gelap (camera obscura), susunan lampu, penghalang berlubang kecil, serta penalaran matematis bahwa cahaya merambat lurus dari sumber cahaya, memantul pada permukaan benda, lalu masuk ke dalam mata untuk membentuk penglihatan.",
        "Lebih dari sekadar temuan optika, warisan terpenting Ibnu al-Haytsam adalah prinsip skeptisisme ilmiah yang sehat. Ia menegaskan bahwa seorang pencari kebenaran wajib menghormati para ilmuwan terdahulu, tetapi tidak boleh menerima seluruh pendapat mereka begitu saja tanpa mengujinya melalui pengamatan, eksperimen yang dapat diulang, dan pembuktian rasional yang jujur.",
      ],
      highlights: {
        title: "Prinsip Pendekatan Eksperimental Ibnu al-Haytsam",
        items: [
          "Memulai penelitian dari pengamatan nyata dan pertanyaan kritis terhadap teori yang sudah mapan.",
          "Merancang percobaan terkontrol (seperti ruang gelap camera obscura) untuk menguji dugaan secara objektif.",
          "Menggabungkan bukti eksperimen dengan analisis matematika agar kesimpulan dapat diuji ulang pihak lain.",
          "Bersikap rendah hati dan jujur terhadap fakta, bukan memaksakan teori demi membela prasangka pribadi.",
        ],
      },
      keyTakeaway:
        "Menghormati ilmuwan terdahulu bukan berarti menerima seluruh pendapat tanpa diuji; sains tumbuh melalui keberanian bertanya dan membuktikan.",
    },
  ],
  wasathiyahValues: [
    {
      term: "'Ilmiyah / Verifikasi Empiris",
      title: "Berpikir Kritis & Objektif Berbasis Bukti",
      description:
        "Menguji setiap klaim pengetahuan—terutama terkait sains dan kesehatan—melalui bukti, sumber tepercaya, dan penalaran logis sebagaimana dicontohkan Ibnu al-Haytsam dan al-Razi.",
      studentApplication: [
        "Tidak langsung memercayai atau menyebarkan klaim obat viral di media sosial tanpa rujukan medis yang jelas.",
        "Membiasakan menguji argumen dengan data saat berdiskusi atau mengerjakan laporan praktikum.",
      ],
    },
    {
      term: "Kemanusiaan & Rahmatan lil 'Alamin",
      title: "Ilmu untuk Menjaga Kehidupan",
      description:
        "Mengarahkan kecerdasan sains, teknologi, dan kedokteran untuk membantu masyarakat luas serta meringankan penderitaan sesama tanpa membeda-bedakan status sosial.",
      studentApplication: [
        "Memanfaatkan pelajaran sains dan teknologi untuk proyek yang berguna bagi lingkungan sekolah dan masyarakat.",
        "Menunjukkan empati dan kepedulian nyata kepada teman yang sedang sakit atau membutuhkan bantuan.",
      ],
    },
    {
      term: "Tawazun",
      title: "Keseimbangan Iman & Akal",
      description:
        "Memandang pengamatan terhadap keteraturan alam semesta sebagai sarana memperkuat rasa syukur dan keimanan, bukan mempertentangkan agama dengan sains.",
      studentApplication: [
        "Menekuni pelajaran ilmu pengetahuan alam dengan semangat ibadah dan tanggung jawab moral.",
        "Menggunakan akal sehat secara seimbang bersama nilai akhlak mulia dalam setiap keputusan.",
      ],
    },
  ],
  wasathiyahClosingQuote:
    "Jadilah pencari ilmu yang tidak mudah puas dengan jawaban, tidak mudah percaya tanpa bukti, dan tidak lupa menggunakan pengetahuan untuk kebaikan.",
  npcs: [
    {
      id: "l3-npc-salim",
      name: "Salim al-Falaki",
      role: "Asisten Astronom & Matematikawan",
      location: "Dekat Observatorium",
      spriteKey: "npc-scientist",
      spritePath: "/assets/npcs/npc-scientist.png",
      worldXRatio: 0.28,
      dialogues: [
        {
          speaker: "npc",
          text: "Langit malam ini cerah sekali! Kami sedang mencocokkan catatan ketinggian bintang menggunakan astrolab dan tabel perhitungan zij.",
        },
        {
          speaker: "player",
          text: "Bagaimana hubungan antara matematika aljabar dengan pengamatan bintang di langit, Tuan Salim?",
        },
        {
          speaker: "npc",
          text: "Keduanya tidak dapat dipisahkan. Metode sistematis dari kitab al-Jabr karya al-Khwarizmi melatih kami menyusun perhitungan secara tertib, lalu para astronom seperti al-Battani menggabungkannya dengan pengamatan berulang agar tabel langit semakin teliti.",
        },
        {
          speaker: "player",
          text: "Untuk apa saja hasil pengamatan astronomi ini digunakan dalam kehidupan sehari-hari?",
        },
        {
          speaker: "npc",
          text: "Sangat banyak! Mulai dari membantu kafilah dan pelaut menentukan arah perjalanan, menyusun kalender yang akurat, memperkirakan waktu salat, hingga menentukan arah kiblat dari negeri yang jauh.",
        },
      ],
      closingMessage:
        "Pengamatan yang baik membutuhkan kesabaran, perhitungan, dan pencatatan yang teratur.",
    },
    {
      id: "l3-npc-tariq",
      name: "Tariq al-Tabib",
      role: "Tabib Muda di Bimaristan",
      location: "Ruang Perawatan Bimaristan",
      spriteKey: "npc-scholar",
      spritePath: "/assets/npcs/npc-scholar.png",
      worldXRatio: 0.68,
      dialogues: [
        {
          speaker: "npc",
          text: "Selamat datang di bimaristan. Di sini setiap keluhan pasien dicatat dengan cermat agar kami bisa memantau perubahan kondisinya dari hari ke hari.",
        },
        {
          speaker: "player",
          text: "Mengapa pencatatan gejala pasien dilakukan sedetail itu?",
        },
        {
          speaker: "npc",
          text: "Kami belajar dari ketelitian al-Razi yang berhasil membedakan cacar dan campak lewat pengamatan klinis langsung, serta dari sistematisasi Ibnu Sina dalam Al-Qanun fi al-Tibb.",
        },
        {
          speaker: "npc",
          text: "Kami juga meneladani sikap kritis Ibnu al-Haytsam: jangan mudah memercayai sebuah klaim sebelum diuji bukti yang jujur. Sebelum kamu menuju Knowledge Gate, aku punya satu pertanyaan untukmu.",
        },
      ],
      reflection: {
        question:
          "Bayangkan kamu menemukan pesan viral yang menyatakan bahwa suatu bahan tertentu dapat menyembuhkan semua penyakit, tetapi tidak disertai bukti medis. Apa yang akan kamu lakukan?",
        choices: [
          {
            id: "A",
            label:
              "Memeriksa sumber tepercaya dan mencari bukti medis sebelum mempercayainya.",
            npcResponse:
              "Pilihan yang bijak! Kamu sudah menunjukkan sikap kritis dan bertanggung jawab. Informasi kesehatan harus diperiksa agar tidak membahayakan orang lain.",
            isRecommended: true,
          },
          {
            id: "B",
            label:
              "Langsung membagikannya karena banyak orang sudah mempercayai pesan tersebut.",
            npcResponse:
              "Hati-hati, pengelana! Banyaknya orang yang percaya bukan jaminan sebuah informasi itu benar. Seperti diajarkan Ibnu al-Haytsam dan para tabib bimaristan, klaim kesehatan harus diuji bukti medisnya agar tidak membahayakan orang lain.",
            isRecommended: false,
          },
        ],
      },
      closingMessage:
        "Ilmu kedokteran tumbuh dari ketelitian mengamati, kejujuran menguji bukti, dan kepedulian terhadap sesama.",
    },
  ],
  artifacts: [
    {
      id: "l3-algebra",
      levelId: 3,
      name: "Kitab Al-Jabr",
      assetKey: "algebra",
      imagePath: "/assets/items/algebra.png",
      category: "Matematika & Pemecahan Masalah",
      period: "Awal Abad ke-9 M (sekitar 820 M)",
      summary:
        "Karya al-Khwarizmi yang merumuskan metode aljabar secara sistematis untuk kebutuhan ilmiah dan sosial masyarakat.",
      history:
        "Al-Kitab al-Mukhtasar fi Hisab al-Jabr wa al-Muqabalah karya Muhammad bin Musa al-Khwarizmi menjadi tonggak penting sejarah matematika dunia. Di dalamnya ia memaparkan langkah-langkah terstruktur menyelesaikan persamaan linear dan kuadrat sekaligus menerapkannya pada persoalan praktis seperti pembagian warisan, perdagangan, dan pengukuran lahan. Melalui risalah matematikanya yang lain, sistem angka posisi Hindu-Arab dan angka nol turut menyebar luas hingga ke Eropa.",
      keyFigures: ["Muhammad bin Musa al-Khwarizmi"],
      keyFacts: [
        "Istilah 'aljabar' (algebra) berasal dari kata al-Jabr dalam judul kitab karya al-Khwarizmi.",
        "Nama al-Khwarizmi yang dilatinkan menjadi 'Algoritmi' menjadi asal istilah 'algoritma'.",
        "Ia berperan besar menyebarkan sistem angka Hindu-Arab beserta angka nol, meski bukan pencipta awal angka nol.",
      ],
      wasathiyahNote:
        "Mencerminkan nilai Rahmatan lil 'Alamin: ilmu eksakta dikembangkan untuk memberi solusi adil dan praktis bagi persoalan sehari-hari masyarakat.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "Roshdi Rashed, The Development of Arabic Mathematics: Between Arithmetic and Algebra (1994)",
      ],
    },
    {
      id: "l3-astrolabe",
      levelId: 3,
      name: "Astrolabe",
      assetKey: "astrolabe",
      imagePath: "/assets/items/astrolabe.png",
      category: "Instrumen Astronomi & Navigasi",
      period: "Abad ke-9 – ke-11 M",
      summary:
        "Instrumen pengukur ketinggian benda langit yang disempurnakan para astronom Muslim untuk navigasi, waktu, dan pengamatan langit.",
      history:
        "Berakar dari tradisi astronomi Yunani-Hellenistik, astrolab dikembangkan dan disempurnakan secara luar biasa oleh para astronom serta perajin di dunia Islam. Dengan piringan berukir presisi yang disesuaikan lintang geografis, astrolab membantu menghitung ketinggian matahari dan bintang, menentukan perkiraan waktu ibadah, membantu penentuan arah kiblat, serta mendukung navigasi perjalanan.",
      keyFigures: [
        "Muhammad bin Jabir al-Battani",
        "Abd al-Rahman al-Sufi",
        "Al-Fazari",
      ],
      keyFacts: [
        "Berfungsi sebagai kalkulator astronomi portabel sebelum ditemukannya instrumen optik modern.",
        "Pengembangan astrolab berjalan seiring penyusunan tabel zij al-Battani dan katalog bintang al-Sufi (964 M).",
        "Menjadi bukti perpaduan ketelitian sains empiris dengan kebutuhan ibadah dan pelayaran.",
      ],
      wasathiyahNote:
        "Mencerminkan nilai Tawazun (keseimbangan iman dan akal): kebutuhan ibadah mendorong lahirnya pengamatan alam yang semakin teliti dan bermanfaat luas.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "George Saliba, Islamic Science and the Making of the European Renaissance (2007)",
      ],
    },
    {
      id: "l3-scientific-work",
      levelId: 3,
      name: "Karya Ilmiah & Kedokteran",
      assetKey: "scientific-work",
      imagePath: "/assets/items/scientific-work.png",
      category: "Kedokteran & Metode Eksperimental",
      period: "Abad ke-9 – ke-11 M",
      summary:
        "Karya medis al-Razi dan Ibnu Sina serta risalah optika eksperimental Ibnu al-Haytsam yang menegaskan pentingnya bukti ilmiah.",
      history:
        "Kejayaan sains Islam tampak jelas dalam karya-karya kedokteran dan fisika eksperimental. Al-Razi melalui catatan klinis di bimaristan membedakan cacar dan campak; Ibnu Sina menyusun Al-Qanun fi al-Tibb dalam lima kitab yang sistematis; sementara Ibnu al-Haytsam menulis Kitab al-Manazir dengan percobaan ruang gelap (camera obscura) yang membuktikan bahwa penglihatan terjadi ketika cahaya memantul dari benda masuk ke mata.",
      keyFigures: [
        "Abu Bakr Muhammad bin Zakariya al-Razi",
        "Ibnu Sina (Avicenna)",
        "Ibnu al-Haytsam (Alhazen)",
      ],
      keyFacts: [
        "Al-Razi memelopori deskripsi klinis yang membedakan cacar (smallpox) dan campak (measles).",
        "Al-Qanun fi al-Tibb karya Ibnu Sina menjadi buku rujukan medis lintas peradaban selama berabad-abad.",
        "Ibnu al-Haytsam menekankan bahwa teori lama harus diuji melalui eksperimen terkontrol dan penalaran matematis.",
      ],
      wasathiyahNote:
        "Mencerminkan sikap 'Ilmiyah (berpikir kritis berbasis bukti) dan kemanusiaan: menjaga kehidupan manusia membutuhkan ilmu yang jujur, teruji, dan penuh kepedulian.",
      references: [
        "Kementerian Agama RI, Sejarah Kebudayaan Islam MA Kelas XI",
        "Peter E. Pormann & Emilie Savage-Smith, Medieval Islamic Medicine (2007)",
        "A. I. Sabra, The Optics of Ibn al-Haytham (1989)",
      ],
    },
  ],
  preQuizScroll: {
    points: [
      {
        title: "Matematika & Astronomi",
        summary:
          "Al-Khwarizmi merumuskan aljabar (al-Jabr), astrolab disempurnakan untuk pengukuran benda langit, al-Battani menyusun tabel zij di Raqqa, dan al-Sufi memetakan bintang (964 M).",
      },
      {
        title: "Kedokteran & Bimaristan",
        summary:
          "Al-Razi membedakan cacar dan campak lewat observasi klinis, Ibnu Sina menulis Al-Qanun fi al-Tibb, dan bimaristan melayani kesehatan pasien atas dasar kemanusiaan.",
      },
      {
        title: "Optika & Eksperimen Ilmiah",
        summary:
          "Ibnu al-Haytsam dalam Kitab al-Manazir membuktikan melalui percobaan ruang gelap (camera obscura) bahwa cahaya memantul dari benda masuk ke mata.",
      },
      {
        title: "Sikap Kritis & Kemanusiaan",
        summary:
          "Klaim sains maupun kesehatan wajib diuji dengan bukti dan sumber tepercaya agar ilmu benar-benar membawa manfaat bagi kehidupan.",
      },
    ],
    closingQuote:
      "Ilmu bukan hanya tentang seberapa banyak yang kita ketahui, tetapi juga tentang bagaimana kita membuktikan kebenarannya dan menggunakannya untuk kebaikan.",
  },
  quiz: [
    {
      id: "l3-q1",
      type: "multiple-choice",
      topicTag: "Matematika Al-Khwarizmi",
      indicator:
        "Menjelaskan peran Al-Kitab al-Mukhtasar fi Hisab al-Jabr wa al-Muqabalah dalam perkembangan matematika.",
      question:
        "Apa peran utama karya al-Khwarizmi berjudul Al-Kitab al-Mukhtasar fi Hisab al-Jabr wa al-Muqabalah dalam sejarah ilmu pengetahuan?",
      options: [
        "Menghapus seluruh sistem perhitungan tradisional agar hanya digunakan oleh kalangan istana.",
        "Merumuskan metode sistematis penyelesaian persamaan aljabar yang juga diterapkan untuk kebutuhan masyarakat seperti pembagian harta, perdagangan, dan pengukuran.",
        "Membuktikan bahwa matematika tidak memiliki hubungan dengan perhitungan astronomi maupun perdagangan.",
        "Menjadi kitab pertama yang melarang penggunaan angka nol dalam perhitungan sehari-hari.",
      ],
      correctIndex: 1,
      explanation:
        "Tepat! Kitab al-Jabr karya al-Khwarizmi merumuskan metode aljabar secara sistematis dan menerapkannya pada persoalan nyata seperti waris, perdagangan, dan pengukuran tanah.",
      reviewSubChapterId: "l3-sub1",
      reviewLabel: "Pelajari kembali Sub-Bab 1: Matematika & Astronomi",
    },
    {
      id: "l3-q2",
      type: "multiple-choice",
      topicTag: "Instrumen Astronomi",
      indicator:
        "Mengidentifikasi instrumen sejarah untuk memperkirakan ketinggian benda langit.",
      question:
        "Instrumen sejarah manakah yang digunakan para astronom Muslim untuk membantu memperkirakan ketinggian benda langit berdasarkan posisi pengamat?",
      options: [
        "Astrolab, yang digunakan untuk membantu perhitungan posisi dan ketinggian benda langit.",
        "Tabel Zij, yang digunakan sebagai alat optik untuk memantulkan cahaya di ruang gelap.",
        "Camera Obscura, yang digunakan untuk mengukur berat racikan obat di bimaristan.",
        "Kalam, yang digunakan sebagai alat pengukur jarak antarplanet secara langsung.",
      ],
      correctIndex: 0,
      explanation:
        "Benar! Astrolab adalah instrumen astronomi portabel yang disempurnakan para astronom Muslim untuk mengukur ketinggian benda langit, memperkirakan waktu, dan membantu navigasi.",
      reviewSubChapterId: "l3-sub1",
      reviewLabel: "Pelajari kembali Sub-Bab 1: Matematika & Astronomi",
    },
    {
      id: "l3-q3",
      type: "multiple-choice",
      topicTag: "Kedokteran Klasik",
      indicator:
        "Membedakan kontribusi al-Razi dan Ibnu Sina dalam ilmu kedokteran.",
      question:
        "Pasangan tokoh dan kontribusi di bidang kedokteran berikut ini yang paling tepat adalah...",
      options: [
        "Al-Razi menyusun Al-Qanun fi al-Tibb, sedangkan Ibnu Sina merancang tabel astronomi zij di Raqqa.",
        "Al-Razi menulis Kitab al-Manazir tentang optika, sedangkan Ibnu Sina menyusun katalog rasi bintang.",
        "Al-Razi membedakan cacar dan campak secara klinis, sedangkan Ibnu Sina menyusun Al-Qanun fi al-Tibb.",
        "Al-Razi dan Ibnu Sina sama-sama menolak pengamatan klinis di rumah sakit bimaristan.",
      ],
      correctIndex: 2,
      explanation:
        "Benar! Al-Razi dikenal melalui catatan klinisnya yang membedakan cacar (smallpox) dan campak (measles) serta Al-Hawi, sedangkan Ibnu Sina menyusun ensiklopedia medis sistematis Al-Qanun fi al-Tibb.",
      reviewSubChapterId: "l3-sub2",
      reviewLabel: "Pelajari kembali Sub-Bab 2: Kedokteran & Bimaristan",
    },
    {
      id: "l3-q4",
      type: "true-false",
      topicTag: "Optika & Eksperimen",
      indicator:
        "Mengevaluasi gagasan Ibnu al-Haytsam mengenai cahaya, penglihatan, dan eksperimen.",
      question:
        "Ibnu al-Haytsam dalam Kitab al-Manazir menunjukkan melalui percobaan terkontrol bahwa penglihatan terjadi ketika cahaya memantul dari benda masuk ke mata, bukan karena mata memancarkan sinar ke benda.",
      options: ["Benar", "Salah"],
      correctIndex: 0,
      explanation:
        "Pernyataan tersebut BENAR. Melalui percobaan ruang gelap (camera obscura) dan penalaran matematis, Ibnu al-Haytsam mengoreksi teori emisi lama dan meletakkan prinsip penting metode eksperimental.",
      reviewSubChapterId: "l3-sub3",
      reviewLabel: "Pelajari kembali Sub-Bab 3: Optika & Pendekatan Eksperimental",
    },
    {
      id: "l3-q5",
      type: "case-study",
      topicTag: "Nilai Islam Moderat",
      indicator:
        "Menunjukkan sikap objektif dan kritis dalam menyikapi klaim kesehatan viral di media sosial.",
      question:
        "Di grup percakapan sekolah beredar unggahan viral tentang satu bahan alami yang diklaim dapat menyembuhkan semua penyakit berat dalam semalam, tetapi tidak menyertakan bukti medis maupun rujukan ahli kesehatan. Jika meneladani sikap ilmiah al-Razi dan Ibnu al-Haytsam, tindakan terbaikmu adalah...",
      options: [
        "Langsung meneruskan unggahan tersebut ke grup keluarga karena siapa tahu bermanfaat.",
        "Mempercayainya begitu saja selama unggahan itu mendapat banyak tanda suka dari warganet.",
        "Memeriksa sumber dan bukti medis, kemudian mengingatkan teman agar tidak menyebarkan klaim yang belum terverifikasi.",
        "Menyuruh teman yang sedang sakit berhenti berkonsultasi ke dokter dan hanya mencoba bahan viral tersebut.",
      ],
      correctIndex: 2,
      explanation:
        "Tepat sekali! Sikap ilmiah dan tanggung jawab kemanusiaan menuntut kita memeriksa bukti medis dari sumber tepercaya sebelum memercayai atau membagikan informasi kesehatan agar tidak membahayakan orang lain.",
      reviewSubChapterId: "wasathiyah",
      reviewLabel: "Pelajari kembali Bagian Nilai Islam Moderat (Wasathiyah)",
    },
  ],
  scoreFeedback: {
    low: "Jangan menyerah! Tinjau kembali Sub-Bab tentang matematika, kedokteran, dan optika Ibnu al-Haytsam, lalu ulangi kuis untuk membuka Level 4.",
    medium:
      "Bagus! Kamu telah lulus dan memahami semangat pengamatan, eksperimen, dan kemanusiaan para ilmuwan besar peradaban Islam.",
    perfect:
      "Luar biasa! Kamu menguasai seluruh materi al-Khwarizmi, astronomi, kedokteran, eksperimen Ibnu al-Haytsam, dan sikap kritis berbasis bukti!",
  },
  levelClosing: {
    summary:
      "Kamu telah melihat bagaimana nalar matematis, pengamatan astronomi, kepedulian klinis di bimaristan, dan eksperimen optika membentuk tradisi sains yang cemerlang.",
    keyMessage:
      "Berpikir kritis berbasis bukti, kepedulian kemanusiaan, dan keseimbangan iman serta akal menjadikan ilmu pengetahuan sebagai rahmatan lil 'alamin.",
  },
};
