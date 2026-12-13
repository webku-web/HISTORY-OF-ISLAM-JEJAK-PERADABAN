import type { LevelConfig, LevelId } from "@/types/game";

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    slug: "baghdad-the-city-of-knowledge",
    title: "Baghdad: The City of Knowledge",
    subtitle: "Pusat Peradaban & Gerakan Penerjemahan",
    era: "750 – 850 M",
    description:
      "Jelajahi kota Baghdad sebagai pusat ilmu pengetahuan dunia pada masa awal keemasan Daulah Abbasiyah.",
    summaryText:
      "Baghdad membuktikan bahwa keterbukaan (tasamuh) dan sikap kritis terhadap warisan ilmu lintas budaya mampu melahirkan peradaban literasi yang mencerahkan dunia.",
    backgroundPath: "/assets/backgrounds/bg-level-1.jpeg",
    itemIds: ["bayt-al-hikmah", "manuscript", "writing-tools"],
    passingScore: 60,
    maxScore: 100,
  },
  {
    id: 2,
    slug: "the-great-scholars",
    title: "The Great Scholars",
    subtitle: "Para Ilmuwan Besar Daulah Abbasiyah",
    era: "800 – 1050 M",
    description:
      "Temukan kontribusi para cendekiawan Muslim dalam matematika, astronomi, kedokteran, dan ilmu terapan.",
    summaryText:
      "Para ilmuwan Abbasiyah memadukan ketekunan eksperimen empiris dengan keseimbangan spiritual (tawazun), menjadikan sains sebagai jalan pengabdian dan rahmatan lil 'alamin.",
    backgroundPath: "/assets/backgrounds/bg-level-2.jpeg",
    itemIds: ["algebra", "astrolabe", "scientific-work"],
    passingScore: 60,
    maxScore: 100,
  },
  {
    id: 3,
    slug: "legacy-of-knowledge",
    title: "Legacy of Knowledge",
    subtitle: "Warisan Ilmu & Nilai Islam Moderat",
    era: "950 – 1258 M",
    description:
      "Pelajari bagaimana warisan keilmuan Islam Abbasiyah menginspirasi peradaban global dengan semangat Wasathiyah.",
    summaryText:
      "Warisan geometri, astronomi, dan karya ilmiah Abbasiyah menjadi jembatan dialog antarperadaban dengan semangat keadilan (i'tidal), keterbukaan, dan kemaslahatan universal.",
    backgroundPath: "/assets/backgrounds/bg-level-3.jpeg",
    itemIds: ["geometry", "star-map", "legacy-of-knowledge"],
    passingScore: 60,
    maxScore: 100,
  },
];

export function getLevelById(levelId: LevelId): LevelConfig | undefined {
  return LEVELS.find((level) => level.id === levelId);
}
