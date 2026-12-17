export interface ReferenceCategory {
  id: string;
  title: string;
  items: string[];
}

export const GAME_EPILOGUE = {
  title: "JEJAK PERADABAN SELESAI",
  subtitle: "Selamat! Kamu Telah Menyelesaikan 5 Bab Sejarah Daulah Abbasiyah",
  narrative:
    "Perjalananmu telah mencapai akhir, pengelana. Dari berdirinya Baghdad, berkembangnya gerakan penerjemahan, kejayaan ilmu pengetahuan, perkembangan ilmu agama, hingga dinamika kemunduran Abbasiyah, kamu telah menyaksikan bahwa peradaban dibangun oleh ilmu, persatuan, keterbukaan, dan akhlak. Runtuhnya sebuah kota tidak selalu berarti berakhirnya sebuah warisan, sebab pengetahuan akan terus hidup selama ada generasi yang bersedia mempelajari dan mengembangkannya. Kini, perjalanan sejarah itu beralih ke tanganmu: jadilah bagian dari generasi yang tidak hanya mengenang kejayaan masa lalu, tetapi juga menciptakan manfaat bagi masa depan.",
  closingQuote:
    "Peradaban boleh berganti, kerajaan boleh runtuh, tetapi ilmu dan kebaikan akan tetap hidup melalui generasi yang menjaganya.",
} as const;

export const CURRICULUM_ALIGNMENT = {
  mataPelajaran: "Sejarah Kebudayaan Islam (SKI)",
  jenjang: "Madrasah Aliyah (MA) Kelas XI / Fase F",
  acuanRegulasi:
    "KMA Nomor 1503 Tahun 2025 & SK Dirjen Pendis Nomor 9941 Tahun 2025",
  nilaiPenguatan: "Islam Moderat / Wasathiyah",
} as const;

export const UNIFIED_REFERENCES: ReferenceCategory[] = [
  {
    id: "kemenag-curriculum",
    title: "Dokumen Kurikulum & Sumber Pembelajaran Kemenag RI",
    items: [
      "Kementerian Agama Republik Indonesia. (2025). Keputusan Menteri Agama (KMA) Nomor 1503 Tahun 2025 tentang Pedoman Implementasi Kurikulum pada Madrasah.",
      "Direktorat Jenderal Pendidikan Islam, Kementerian Agama RI. (2025). Surat Keputusan Dirjen Pendis Nomor 9941 Tahun 2025 tentang Capaian Pembelajaran Pendidikan Agama Islam dan Bahasa Arab pada Madrasah.",
      "Sulaiman, Moh. (2025). Sejarah Kebudayaan Islam MA Kelas XI. Jakarta: Direktorat KSKK Madrasah, Direktorat Jenderal Pendidikan Islam, Kementerian Agama RI.",
    ],
  },
  {
    id: "academic-history",
    title: "Referensi Sejarah & Kajian Akademik",
    items: [
      "Blake, Stephen P. (2016). Astronomy and Astrology in the Islamic World. Edinburgh: Edinburgh University Press.",
      "Bloom, Jonathan M. (2001). Paper Before Print: The History and Impact of Paper in the Islamic World. New Haven: Yale University Press.",
      "Bosworth, C. E. (Ed.). (1990). The History of al-Tabari, Vol. 30: The 'Abbasid Caliphate in Equilibrium. Albany: State University of New York Press.",
      "Brown, Jonathan A. C. (2009). Hadith: Muhammad's Legacy in the Medieval and Modern World. Oxford: Oneworld Publications.",
      "Burnett, Charles. (2001). The Coherence of the Arabic-Latin Translation Program in Toledo in the Twelfth Century. Science in Context, 14(1–2), 249–288.",
      "El-Hibri, Tayeb. (2021). The Abbasid Caliphate: A History. Cambridge: Cambridge University Press.",
      "Gutas, Dimitri. (1998). Greek Thought, Arabic Culture: The Graeco-Arabic Translation Movement in Baghdad and Early 'Abbasid Society (2nd–4th/8th–10th Centuries). London: Routledge.",
      "Hallaq, Wael B. (2004). The Origins and Evolution of Islamic Law. Cambridge: Cambridge University Press.",
      "Hockey, Thomas, et al. (Eds.). (2007). The Biographical Encyclopedia of Astronomers. New York: Springer.",
      "Kennedy, Hugh. (2016). The Prophet and the Age of the Caliphates: The Islamic Near East from the Sixth to the Eleventh Century (3rd ed.). London: Routledge.",
      "Kunitzsch, Paul. (1982). Glossar der arabischen Fachausdrücke in der mittelalterlichen europäischen Astrolabliteratur. Göttingen: Vandenhoeck & Ruprecht.",
      "Le Strange, Guy. (1900). Baghdad during the Abbasid Caliphate from Contemporary Arabic and Persian Sources. Oxford: Clarendon Press.",
      "Mdallel, Sabeur. (2022). The Translation Movement in the Abbasid Era: A Historical and Cultural Perspective. Journal of Translation and Intercultural Studies.",
      "Melchert, Christopher. (1997). The Formation of the Sunni Schools of Law, 9th–10th Centuries C.E. Leiden: Brill.",
      "Melchert, Christopher. (2006). Ahmad ibn Hanbal. Oxford: Oneworld Publications.",
      "Morgan, David. (2007). The Mongols (2nd ed.). Malden, MA: Blackwell Publishing.",
      "Nasser, Mona, Tibi, Aida, & Savage-Smith, Emilie. (2009). Ibn Sina's Canon of Medicine: 11th Century Rules for Assessing the Effects of Drugs. Journal of the Royal Society of Medicine, 102(2), 78–80.",
      "Pormann, Peter E. (2013). Qualifying and Quantifying Medical Uncertainty in 10th-Century Baghdad: Abu Bakr al-Razi. Journal of the Royal Society of Medicine, 106(9), 370–372.",
      "Pormann, Peter E., & Savage-Smith, Emilie. (2007). Medieval Islamic Medicine. Edinburgh: Edinburgh University Press.",
      "Rashed, Roshdi. (1994). The Development of Arabic Mathematics: Between Arithmetic and Algebra. Dordrecht: Kluwer Academic Publishers.",
      "Sabra, A. I. (1989). The Optics of Ibn al-Haytham: Books I–III, On Direct Vision. London: Warburg Institute, University of London.",
      "Saliba, George. (2007). Islamic Science and the Making of the European Renaissance. Cambridge, MA: MIT Press.",
      "Treiger, Alexander. (2022). Christian Arabic Literature and the Graeco-Arabic Translation Movement. In Studies in Eastern Christian Intellectual History.",
    ],
  },
  {
    id: "classical-primary",
    title: "Karya Primer Klasik",
    items: [
      "Al-Bukhari, Muhammad bin Isma'il. Sahih al-Bukhari (Al-Jami' al-Musnad al-Sahih al-Mukhtasar min Umur Rasulillah).",
      "Al-Ghazali, Abu Hamid Muhammad. Ihya' 'Ulum al-Din.",
      "Al-Syafi'i, Muhammad bin Idris. Al-Risalah (edisi tahqiq Ahmad Muhammad Syakir).",
      "Al-Tabari, Muhammad bin Jarir. Jami' al-Bayan 'an Ta'wil Ay al-Qur'an (Tafsir al-Tabari).",
      "Muslim bin al-Hajjaj al-Naisaburi. Sahih Muslim (Al-Musnad al-Sahih al-Mukhtasar).",
    ],
  },
];
