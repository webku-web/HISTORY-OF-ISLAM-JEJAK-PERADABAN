import type { jsPDF } from "jspdf";
import {
  ALL_ARCHIVES,
  ALL_LEVELS,
  CURRICULUM_ALIGNMENT,
  GAME_EPILOGUE,
  UNIFIED_REFERENCES,
  getArchivesByLevel,
  type ArchiveDocument,
  type LevelCurriculumData,
} from "@/data/curriculum";

type Rgb = [number, number, number];

const COLORS = {
  emerald: [18, 59, 50] as Rgb,
  deepEmerald: [11, 35, 30] as Rgb,
  gold: [213, 166, 74] as Rgb,
  goldDark: [168, 124, 38] as Rgb,
  brown: [112, 75, 53] as Rgb,
  cream: [246, 239, 224] as Rgb,
  parchment: [232, 217, 183] as Rgb,
  ink: [43, 29, 18] as Rgb,
  muted: [98, 76, 58] as Rgb,
  white: [255, 255, 255] as Rgb,
  border: [195, 173, 136] as Rgb,
};

const PAGE_W = 210;
const PAGE_H = 297;
const MARGIN_X = 18;
const TOP_Y = 22;
const BOTTOM_Y = 275;
const CONTENT_W = PAGE_W - MARGIN_X * 2; // 174mm

interface LoadedImage {
  dataUrl: string;
  format: "JPEG" | "PNG";
  width: number;
  height: number;
}

/**
 * Clean Unicode characters so standard WinAnsi jsPDF fonts render cleanly without garbled glyphs.
 */
export function sanitizePdfText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/[\u2018\u2019\u201A\u201B\u02BB\u02BC\u00B4`]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2013\u2014\u2015\u2212]/g, "-")
    .replace(/\u00B1/g, "+/-")
    .replace(/[\u2022\u00B7\u25AA\u25B8\u25BA]/g, "-")
    .replace(/\u2192/g, "->")
    .replace(/\u2190/g, "<-")
    .replace(/\u2194/g, "<->")
    .replace(/\u2026/g, "...")
    .replace(/\u00D7/g, "x")
    .replace(/\u2713|\u2714/g, "[v]")
    .replace(/\u00A0/g, " ")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    // Strip characters outside printable ASCII + Latin-1 supplement supported by WinAnsi
    .replace(/[^\x0A\x20-\x7E\xC0-\xFF]/g, "")
    .replace(/[ \t]+/g, " ")
    .trim();
}

function formatIndonesianDate(date: Date): string {
  const months = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];
  return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
}

async function loadArchiveImage(url: string): Promise<LoadedImage | null> {
  if (typeof window === "undefined") return null;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const blob = await response.blob();
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Invalid image data URL"));
        }
      };
      reader.onerror = () => reject(new Error("FileReader failed"));
      reader.readAsDataURL(blob);
    });

    const dims = await new Promise<{ width: number; height: number }>(
      (resolve, reject) => {
        const img = new Image();
        img.onload = () =>
          resolve({
            width: img.naturalWidth || img.width || 1,
            height: img.naturalHeight || img.height || 1,
          });
        img.onerror = () => reject(new Error("Image decode failed"));
        img.src = dataUrl;
      }
    );

    const format: "JPEG" | "PNG" = dataUrl.startsWith("data:image/png")
      ? "PNG"
      : "JPEG";

    return {
      dataUrl,
      format,
      width: dims.width,
      height: dims.height,
    };
  } catch {
    return null;
  }
}

class StudyBookPdfBuilder {
  private doc: jsPDF;
  private y = TOP_Y;
  private pageNumber = 1;
  private currentSectionHeader = "DAFTAR ISI";

  constructor(doc: jsPDF) {
    this.doc = doc;
  }

  private setFill(rgb: Rgb) {
    this.doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  }

  private setDraw(rgb: Rgb) {
    this.doc.setDrawColor(rgb[0], rgb[1], rgb[2]);
  }

  private setText(rgb: Rgb) {
    this.doc.setTextColor(rgb[0], rgb[1], rgb[2]);
  }

  private drawPageChrome() {
    // Running Header
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(7.5);
    this.setText(COLORS.emerald);
    this.doc.text(
      "JEJAK PERADABAN: DAULAH ABBASIYAH - KITAB MATERI LENGKAP",
      MARGIN_X,
      13.5
    );

    this.doc.setFont("helvetica", "normal");
    this.setText(COLORS.brown);
    this.doc.text(
      sanitizePdfText(this.currentSectionHeader),
      PAGE_W - MARGIN_X,
      13.5,
      { align: "right" }
    );

    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(0.45);
    this.doc.line(MARGIN_X, 15.8, PAGE_W - MARGIN_X, 15.8);

    // Running Footer
    this.setDraw(COLORS.border);
    this.doc.setLineWidth(0.3);
    this.doc.line(MARGIN_X, 283, PAGE_W - MARGIN_X, 283);

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(8);
    this.setText(COLORS.muted);
    this.doc.text(
      "Sejarah Kebudayaan Islam (SKI) MA Kelas XI - Fase F",
      MARGIN_X,
      287.5
    );
    this.doc.setFont("helvetica", "bold");
    this.setText(COLORS.emerald);
    this.doc.text(
      `Halaman ${this.pageNumber}`,
      PAGE_W - MARGIN_X,
      287.5,
      { align: "right" }
    );
  }

  addContentPage(sectionHeader?: string) {
    if (sectionHeader) {
      this.currentSectionHeader = sectionHeader;
    }
    this.doc.addPage("a4", "portrait");
    this.pageNumber += 1;
    this.drawPageChrome();
    this.y = TOP_Y;
  }

  ensureSpace(neededHeight: number) {
    if (this.y + neededHeight > BOTTOM_Y) {
      this.addContentPage();
    }
  }

  drawWrappedText(
    text: string,
    options: {
      x?: number;
      maxWidth?: number;
      fontSize?: number;
      fontStyle?: "normal" | "bold" | "italic" | "bolditalic";
      color?: Rgb;
      lineHeight?: number;
      gapAfter?: number;
      align?: "left" | "center" | "right";
    } = {}
  ) {
    const {
      x = MARGIN_X,
      maxWidth = CONTENT_W,
      fontSize = 10,
      fontStyle = "normal",
      color = COLORS.ink,
      lineHeight = fontSize * 0.48,
      gapAfter = 2.5,
      align = "left",
    } = options;

    const clean = sanitizePdfText(text);
    if (!clean) return;

    this.doc.setFont("helvetica", fontStyle);
    this.doc.setFontSize(fontSize);
    this.setText(color);

    const lines = this.doc.splitTextToSize(clean, maxWidth) as string[];
    for (const line of lines) {
      if (this.y + lineHeight > BOTTOM_Y) {
        this.addContentPage();
        this.doc.setFont("helvetica", fontStyle);
        this.doc.setFontSize(fontSize);
        this.setText(color);
      }
      this.doc.text(line, x, this.y, { align });
      this.y += lineHeight;
    }

    this.y += gapAfter;
  }

  drawSectionTitle(title: string, subtitle?: string) {
    this.ensureSpace(16);
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(12);
    this.setText(COLORS.emerald);
    this.doc.text(sanitizePdfText(title), MARGIN_X, this.y);
    this.y += 2;
    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(0.7);
    this.doc.line(MARGIN_X, this.y, MARGIN_X + 52, this.y);
    this.y += 5;

    if (subtitle) {
      this.drawWrappedText(subtitle, {
        fontSize: 9.5,
        fontStyle: "italic",
        color: COLORS.brown,
        lineHeight: 4.5,
        gapAfter: 3,
      });
    }
  }

  drawCoverPage() {
    // Full warm cream page backdrop
    this.setFill(COLORS.cream);
    this.doc.rect(0, 0, PAGE_W, PAGE_H, "F");

    // Outer emerald frame
    this.setDraw(COLORS.emerald);
    this.doc.setLineWidth(2.4);
    this.doc.rect(10, 10, PAGE_W - 20, PAGE_H - 20, "S");

    // Inner gold frame
    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(0.8);
    this.doc.rect(14, 14, PAGE_W - 28, PAGE_H - 28, "S");

    // Ornamental pixel-style corner squares
    const corners: [number, number][] = [
      [14, 14],
      [PAGE_W - 20, 14],
      [14, PAGE_H - 20],
      [PAGE_W - 20, PAGE_H - 20],
    ];
    for (const [cx, cy] of corners) {
      this.setFill(COLORS.emerald);
      this.doc.rect(cx, cy, 6, 6, "F");
      this.setFill(COLORS.gold);
      this.doc.rect(cx + 1.5, cy + 1.5, 3, 3, "F");
    }

    // Top Reward Badge
    const badgeW = 118;
    const badgeX = (PAGE_W - badgeW) / 2;
    this.setFill(COLORS.emerald);
    this.doc.rect(badgeX, 34, badgeW, 10.5, "F");
    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(0.6);
    this.doc.rect(badgeX, 34, badgeW, 10.5, "S");

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9);
    this.setText(COLORS.gold);
    this.doc.text(
      "HADIAH PENYELESAIAN EKSPEDISI SEJARAH",
      PAGE_W / 2,
      40.7,
      { align: "center" }
    );

    // Main Title Block
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(11);
    this.setText(COLORS.brown);
    this.doc.text("HISTORY OF ISLAM - JEJAK PERADABAN", PAGE_W / 2, 60, {
      align: "center",
    });

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(25);
    this.setText(COLORS.emerald);
    this.doc.text("KITAB MATERI LENGKAP", PAGE_W / 2, 74, { align: "center" });

    // Gold decorative divider
    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(1.2);
    this.doc.line(54, 80, PAGE_W - 54, 80);

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(15.5);
    this.setText(COLORS.brown);
    this.doc.text("JEJAK PERADABAN DAULAH ABBASIYAH", PAGE_W / 2, 91, {
      align: "center",
    });

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(10.5);
    this.setText(COLORS.ink);
    const subtitleLines = this.doc.splitTextToSize(
      "Materi Sejarah Kebudayaan Islam (SKI) Tingkat Madrasah Aliyah - Bab 1 s.d. Bab 5 (750-1258 M)",
      146
    ) as string[];
    let cy = 102;
    for (const line of subtitleLines) {
      this.doc.text(line, PAGE_W / 2, cy, { align: "center" });
      cy += 5.5;
    }

    // Content Highlights Banner
    this.setFill(COLORS.parchment);
    this.setDraw(COLORS.brown);
    this.doc.setLineWidth(0.6);
    this.doc.rect(24, 120, PAGE_W - 48, 22, "FD");
    this.setFill(COLORS.gold);
    this.doc.rect(24, 120, 3.5, 22, "F");

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9.5);
    this.setText(COLORS.emerald);
    this.doc.text("CAKUPAN MODUL BELAJAR LENGKAP", PAGE_W / 2, 128, {
      align: "center",
    });
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(9.2);
    this.setText(COLORS.ink);
    this.doc.text(
      "5 Bab Utama  -  15 Sub-Bab Materi  -  15 Arsip Sejarah Asli  -  Refleksi Nilai Wasathiyah",
      PAGE_W / 2,
      136,
      { align: "center" }
    );

    // Curriculum Alignment Card
    const cardX = 24;
    const cardW = PAGE_W - 48;
    const cardY = 152;
    this.setFill(COLORS.white);
    this.setDraw(COLORS.border);
    this.doc.setLineWidth(0.5);
    this.doc.rect(cardX, cardY, cardW, 48, "FD");

    this.setFill(COLORS.emerald);
    this.doc.rect(cardX, cardY, cardW, 8.5, "F");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.8);
    this.setText(COLORS.gold);
    this.doc.text("KESELARASAN KURIKULUM MADRASAH", cardX + 5, cardY + 5.8);

    const metaRows: [string, string][] = [
      ["Mata Pelajaran", CURRICULUM_ALIGNMENT.mataPelajaran],
      ["Jenjang / Fase", CURRICULUM_ALIGNMENT.jenjang],
      ["Acuan Regulasi", CURRICULUM_ALIGNMENT.acuanRegulasi],
      ["Muatan Karakter", CURRICULUM_ALIGNMENT.nilaiPenguatan],
    ];

    let metaY = cardY + 15;
    for (const [label, value] of metaRows) {
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(8.8);
      this.setText(COLORS.brown);
      this.doc.text(`${label}:`, cardX + 5, metaY);

      this.doc.setFont("helvetica", "normal");
      this.setText(COLORS.ink);
      const valLines = this.doc.splitTextToSize(
        sanitizePdfText(value),
        cardW - 44
      ) as string[];
      this.doc.text(valLines, cardX + 38, metaY);
      metaY += Math.max(7.2, valLines.length * 4.5 + 2.5);
    }

    // Closing Quote Box on Cover
    const quoteY = 212;
    this.setFill(COLORS.emerald);
    this.doc.rect(24, quoteY, cardW, 28, "F");
    this.setFill(COLORS.gold);
    this.doc.rect(24, quoteY, 4, 28, "F");

    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(10);
    this.setText(COLORS.cream);
    const quoteLines = this.doc.splitTextToSize(
      `"${sanitizePdfText(GAME_EPILOGUE.closingQuote)}"`,
      cardW - 14
    ) as string[];
    let qy = quoteY + 10.5;
    for (const line of quoteLines) {
      this.doc.text(line, PAGE_W / 2 + 2, qy, { align: "center" });
      qy += 5.5;
    }

    // Download Date & Footer Attribution
    const downloadDate = formatIndonesianDate(new Date());
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.5);
    this.setText(COLORS.brown);
    this.doc.text(
      `Disusun & Diunduh pada: ${downloadDate}`,
      PAGE_W / 2,
      258,
      { align: "center" }
    );
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(8);
    this.setText(COLORS.muted);
    this.doc.text(
      "Media Pembelajaran Interaktif LIMPID - History of Islam: Jejak Peradaban",
      PAGE_W / 2,
      265,
      { align: "center" }
    );
  }

  drawTableOfContents() {
    this.addContentPage("DAFTAR ISI");

    // Banner
    this.setFill(COLORS.emerald);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, 14, "F");
    this.setFill(COLORS.gold);
    this.doc.rect(MARGIN_X, this.y + 13, CONTENT_W, 1.2, "F");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(13);
    this.setText(COLORS.gold);
    this.doc.text("DAFTAR ISI KITAB MATERI", MARGIN_X + 6, this.y + 9);
    this.y += 20;

    this.drawWrappedText(
      "Kitab ini merangkum seluruh materi sejarah, peta kronologi, sub-bab inti, refleksi nilai Islam Moderat (Wasathiyah), serta 15 dokumentasi arsip sejarah primer dari Bab 1 hingga Bab 5.",
      { fontSize: 9.5, fontStyle: "italic", color: COLORS.muted, gapAfter: 6 }
    );

    for (const level of ALL_LEVELS) {
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(10.2);
      const titleLines = this.doc.splitTextToSize(
        sanitizePdfText(`BAB ${level.id}: ${level.title}`),
        CONTENT_W - 10
      ) as string[];
      const cardHeight =
        10 + titleLines.length * 4.8 + level.subChapters.length * 4.6 + 6;

      this.ensureSpace(cardHeight + 3);
      const startY = this.y;

      // Chapter card header
      this.setFill(COLORS.cream);
      this.setDraw(COLORS.border);
      this.doc.setLineWidth(0.35);
      this.doc.rect(MARGIN_X, startY, CONTENT_W, cardHeight, "FD");
      this.setFill(COLORS.gold);
      this.doc.rect(MARGIN_X, startY, 3, cardHeight, "F");

      let cy = startY + 5.5;
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(8.2);
      this.setText(COLORS.brown);
      this.doc.text(
        sanitizePdfText(`${level.shortLabel.toUpperCase()}  |  ${level.era}`),
        MARGIN_X + 6,
        cy
      );
      cy += 5;

      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(10.2);
      this.setText(COLORS.emerald);
      for (const line of titleLines) {
        this.doc.text(line, MARGIN_X + 6, cy);
        cy += 4.8;
      }

      this.doc.setFont("helvetica", "normal");
      this.doc.setFontSize(8.8);
      this.setText(COLORS.ink);
      level.subChapters.forEach((sub, idx) => {
        const subText = sanitizePdfText(
          `${level.id}.${idx + 1}  ${sub.title}`
        );
        const clipped = this.doc.splitTextToSize(subText, CONTENT_W - 14)[0];
        this.doc.text(clipped, MARGIN_X + 9, cy);
        cy += 4.5;
      });

      this.doc.setFont("helvetica", "italic");
      this.doc.setFontSize(8.2);
      this.setText(COLORS.muted);
      this.doc.text(
        "- Refleksi Nilai Wasathiyah & 3 Dokumentasi Arsip Sejarah Primer",
        MARGIN_X + 9,
        cy
      );

      this.y = startY + cardHeight + 4;
    }

    // Closing bibliography entry in TOC
    this.ensureSpace(14);
    this.setFill(COLORS.parchment);
    this.setDraw(COLORS.brown);
    this.doc.setLineWidth(0.4);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, 11, "FD");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9.5);
    this.setText(COLORS.emerald);
    this.doc.text(
      "LAMPIRAN PENUTUP: Daftar Pustaka Terpadu & Kredit 15 Arsip Sejarah",
      MARGIN_X + 5,
      this.y + 7
    );
    this.y += 14;
  }

  private drawChapterBanner(level: LevelCurriculumData) {
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(13.5);
    const titleLines = this.doc.splitTextToSize(
      sanitizePdfText(level.title),
      CONTENT_W - 12
    ) as string[];

    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(9.2);
    const subLines = this.doc.splitTextToSize(
      sanitizePdfText(level.subtitle),
      CONTENT_W - 12
    ) as string[];

    const bannerH = 12 + titleLines.length * 5.8 + subLines.length * 4.5 + 5;

    this.setFill(COLORS.emerald);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, bannerH, "F");
    this.setFill(COLORS.gold);
    this.doc.rect(MARGIN_X, this.y + bannerH - 1.6, CONTENT_W, 1.6, "F");

    let cy = this.y + 6.8;
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9);
    this.setText(COLORS.gold);
    this.doc.text(
      sanitizePdfText(`BAB ${level.id}  -  ${level.era.toUpperCase()}`),
      MARGIN_X + 6,
      cy
    );
    cy += 6.2;

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(13.5);
    this.setText(COLORS.white);
    for (const line of titleLines) {
      this.doc.text(line, MARGIN_X + 6, cy);
      cy += 5.8;
    }

    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(9.2);
    this.setText(COLORS.parchment);
    for (const line of subLines) {
      this.doc.text(line, MARGIN_X + 6, cy);
      cy += 4.5;
    }

    this.y += bannerH + 6;
  }

  private drawCalloutBox(
    label: string,
    bodyText: string,
    style: "parchment" | "emerald"
  ) {
    const padX = 6;
    const padY = 4.5;
    const innerW = CONTENT_W - padX * 2 - 2;

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(9.5);
    const lines = this.doc.splitTextToSize(
      sanitizePdfText(bodyText),
      innerW
    ) as string[];

    const boxH = padY * 2 + 5.5 + lines.length * 4.6;
    this.ensureSpace(boxH + 3);

    const isEmerald = style === "emerald";
    this.setFill(isEmerald ? COLORS.emerald : COLORS.cream);
    this.setDraw(isEmerald ? COLORS.deepEmerald : COLORS.border);
    this.doc.setLineWidth(0.4);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, boxH, "FD");

    this.setFill(COLORS.gold);
    this.doc.rect(MARGIN_X, this.y, 3.2, boxH, "F");

    let cy = this.y + padY + 3.2;
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.5);
    this.setText(isEmerald ? COLORS.gold : COLORS.brown);
    this.doc.text(sanitizePdfText(label), MARGIN_X + padX + 1.5, cy);
    cy += 5.2;

    this.doc.setFont("helvetica", isEmerald ? "italic" : "normal");
    this.doc.setFontSize(9.5);
    this.setText(isEmerald ? COLORS.cream : COLORS.ink);
    for (const line of lines) {
      this.doc.text(line, MARGIN_X + padX + 1.5, cy);
      cy += 4.6;
    }

    this.y += boxH + 4.5;
  }

  private drawTable(headers: string[], rows: string[][]) {
    const colCount = headers.length;
    if (colCount === 0) return;

    // Distribute column widths intelligently (first column slightly narrower if 3+ columns)
    const colWidths: number[] =
      colCount === 2
        ? [CONTENT_W * 0.34, CONTENT_W * 0.66]
        : colCount === 3
          ? [CONTENT_W * 0.24, CONTENT_W * 0.36, CONTENT_W * 0.4]
          : Array.from({ length: colCount }, () => CONTENT_W / colCount);

    const drawHeaderRow = () => {
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(8.5);

      const headerCellLines = headers.map((h, i) =>
        this.doc.splitTextToSize(sanitizePdfText(h), colWidths[i] - 4) as string[]
      );
      const maxHeaderLines = Math.max(
        1,
        ...headerCellLines.map((l) => l.length)
      );
      const rowH = maxHeaderLines * 4.2 + 4.5;

      this.ensureSpace(rowH + 12);
      this.setFill(COLORS.emerald);
      this.setDraw(COLORS.deepEmerald);
      this.doc.setLineWidth(0.3);
      this.doc.rect(MARGIN_X, this.y, CONTENT_W, rowH, "FD");

      this.setText(COLORS.gold);
      let cx = MARGIN_X;
      for (let i = 0; i < colCount; i++) {
        let ty = this.y + 4.8;
        for (const line of headerCellLines[i]) {
          this.doc.text(line, cx + 2, ty);
          ty += 4.2;
        }
        cx += colWidths[i];
      }
      this.y += rowH;
    };

    drawHeaderRow();

    rows.forEach((row, rowIdx) => {
      this.doc.setFontSize(8.6);
      const cellLines = headers.map((_, colIdx) => {
        const text = sanitizePdfText(row[colIdx] ?? "");
        this.doc.setFont("helvetica", colIdx === 0 ? "bold" : "normal");
        return this.doc.splitTextToSize(text, colWidths[colIdx] - 4) as string[];
      });

      const maxLines = Math.max(1, ...cellLines.map((l) => l.length));
      const rowH = maxLines * 4.2 + 4.2;

      if (this.y + rowH > BOTTOM_Y) {
        this.addContentPage();
        drawHeaderRow();
      }

      this.setFill(rowIdx % 2 === 0 ? COLORS.cream : COLORS.white);
      this.setDraw(COLORS.border);
      this.doc.setLineWidth(0.25);
      this.doc.rect(MARGIN_X, this.y, CONTENT_W, rowH, "FD");

      let cx = MARGIN_X;
      for (let colIdx = 0; colIdx < colCount; colIdx++) {
        if (colIdx > 0) {
          this.setDraw(COLORS.border);
          this.doc.line(cx, this.y, cx, this.y + rowH);
        }
        this.doc.setFont("helvetica", colIdx === 0 ? "bold" : "normal");
        this.doc.setFontSize(8.6);
        this.setText(colIdx === 0 ? COLORS.emerald : COLORS.ink);
        let ty = this.y + 4.5;
        for (const line of cellLines[colIdx]) {
          this.doc.text(line, cx + 2, ty);
          ty += 4.2;
        }
        cx += colWidths[colIdx];
      }

      this.y += rowH;
    });

    this.y += 4.5;
  }

  private drawArchiveCard(
    archive: ArchiveDocument,
    image: LoadedImage | null,
    indexInChapter: number
  ) {
    const MAX_IMG_W = 55;
    const MAX_IMG_H = 42;
    const PAD = 4;
    const TEXT_X = MARGIN_X + PAD + MAX_IMG_W + 5;
    const TEXT_W = CONTENT_W - PAD * 2 - MAX_IMG_W - 5;

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9.8);
    const titleLines = this.doc.splitTextToSize(
      sanitizePdfText(`${indexInChapter}. ${archive.title}`),
      TEXT_W
    ) as string[];

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.2);
    const periodLines = this.doc.splitTextToSize(
      sanitizePdfText(archive.periodLabel),
      TEXT_W
    ) as string[];

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(8.8);
    const captionLines = this.doc.splitTextToSize(
      sanitizePdfText(archive.caption),
      TEXT_W
    ) as string[];

    this.doc.setFont("helvetica", "italic");
    this.doc.setFontSize(8);
    const accLines = archive.accuracyNote
      ? (this.doc.splitTextToSize(
          sanitizePdfText(`Catatan Akurasi: ${archive.accuracyNote}`),
          TEXT_W
        ) as string[])
      : [];

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(7.8);
    const creditLines = this.doc.splitTextToSize(
      sanitizePdfText(`Sumber: ${archive.sourceCredit} (${archive.license})`),
      TEXT_W
    ) as string[];

    const textBlockH =
      titleLines.length * 4.5 +
      1.5 +
      periodLines.length * 3.8 +
      2 +
      captionLines.length * 4.1 +
      (accLines.length > 0 ? 1.5 + accLines.length * 3.7 : 0) +
      2 +
      creditLines.length * 3.6;

    const cardH = Math.max(MAX_IMG_H, textBlockH) + PAD * 2;
    this.ensureSpace(cardH + 4);

    // Outer Archive Card
    this.setFill(COLORS.cream);
    this.setDraw(COLORS.brown);
    this.doc.setLineWidth(0.45);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, cardH, "FD");

    // Image Frame (fixed max 55x42mm, preserving natural aspect ratio)
    const imgFrameX = MARGIN_X + PAD;
    const imgFrameY = this.y + (cardH - MAX_IMG_H) / 2;
    this.setFill(COLORS.white);
    this.setDraw(COLORS.gold);
    this.doc.setLineWidth(0.35);
    this.doc.rect(imgFrameX, imgFrameY, MAX_IMG_W, MAX_IMG_H, "FD");

    if (image) {
      const innerMaxW = MAX_IMG_W - 2;
      const innerMaxH = MAX_IMG_H - 2;
      const ratio = Math.min(
        innerMaxW / Math.max(1, image.width),
        innerMaxH / Math.max(1, image.height)
      );
      const drawW = image.width * ratio;
      const drawH = image.height * ratio;
      const drawX = imgFrameX + (MAX_IMG_W - drawW) / 2;
      const drawY = imgFrameY + (MAX_IMG_H - drawH) / 2;

      try {
        this.doc.addImage(
          image.dataUrl,
          image.format,
          drawX,
          drawY,
          drawW,
          drawH
        );
      } catch {
        this.doc.setFont("helvetica", "italic");
        this.doc.setFontSize(7.5);
        this.setText(COLORS.muted);
        this.doc.text(
          "Pratinjau arsip tidak tersedia",
          imgFrameX + MAX_IMG_W / 2,
          imgFrameY + MAX_IMG_H / 2,
          { align: "center" }
        );
      }
    } else {
      this.doc.setFont("helvetica", "italic");
      this.doc.setFontSize(7.5);
      this.setText(COLORS.muted);
      this.doc.text(
        "Dokumentasi Arsip Sejarah",
        imgFrameX + MAX_IMG_W / 2,
        imgFrameY + MAX_IMG_H / 2,
        { align: "center" }
      );
    }

    // Text Column
    let ty = this.y + PAD + 3.5;

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9.8);
    this.setText(COLORS.emerald);
    for (const line of titleLines) {
      this.doc.text(line, TEXT_X, ty);
      ty += 4.5;
    }
    ty += 1;

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(8.2);
    this.setText(COLORS.brown);
    for (const line of periodLines) {
      this.doc.text(line, TEXT_X, ty);
      ty += 3.8;
    }
    ty += 1.8;

    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(8.8);
    this.setText(COLORS.ink);
    for (const line of captionLines) {
      this.doc.text(line, TEXT_X, ty);
      ty += 4.1;
    }

    if (accLines.length > 0) {
      ty += 1.4;
      this.doc.setFont("helvetica", "italic");
      this.doc.setFontSize(8);
      this.setText(COLORS.brown);
      for (const line of accLines) {
        this.doc.text(line, TEXT_X, ty);
        ty += 3.7;
      }
    }

    ty += 1.8;
    this.doc.setFont("helvetica", "normal");
    this.doc.setFontSize(7.8);
    this.setText(COLORS.muted);
    for (const line of creditLines) {
      this.doc.text(line, TEXT_X, ty);
      ty += 3.6;
    }

    this.y += cardH + 4;
  }

  drawChapter(
    level: LevelCurriculumData,
    archiveImages: Map<string, LoadedImage | null>
  ) {
    this.addContentPage(`BAB ${level.id}: ${level.shortLabel.toUpperCase()}`);
    this.drawChapterBanner(level);

    // 1. Pengantar Bab
    this.drawCalloutBox(`PENGANTAR BAB ${level.id}`, level.introText, "parchment");

    // 2. Arah Capaian & Tujuan Pembelajaran
    this.drawSectionTitle("Arah Capaian & Tujuan Pembelajaran");
    this.drawWrappedText(level.learningDirection, {
      fontSize: 9.6,
      color: COLORS.ink,
      gapAfter: 3,
    });

    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(9);
    this.setText(COLORS.brown);
    this.ensureSpace(7);
    this.doc.text("Tujuan Pembelajaran:", MARGIN_X, this.y);
    this.y += 4.8;

    for (const obj of level.learningObjectives) {
      this.drawWrappedText(`-  ${obj}`, {
        x: MARGIN_X + 3,
        maxWidth: CONTENT_W - 3,
        fontSize: 9.3,
        lineHeight: 4.5,
        gapAfter: 1.5,
      });
    }
    this.y += 2;

    // 3. Peta Kronologi Penting
    this.drawSectionTitle("Peta Kronologi Sejarah");
    for (const item of level.timeline) {
      this.ensureSpace(14);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(9.2);
      this.setText(COLORS.brown);
      this.doc.text(sanitizePdfText(`[${item.period}]`), MARGIN_X + 2, this.y);
      this.y += 4.5;

      this.drawWrappedText(item.event, {
        x: MARGIN_X + 4,
        maxWidth: CONTENT_W - 4,
        fontSize: 9.4,
        fontStyle: "bold",
        color: COLORS.emerald,
        lineHeight: 4.4,
        gapAfter: item.meaning ? 1 : 2.5,
      });

      if (item.meaning) {
        this.drawWrappedText(item.meaning, {
          x: MARGIN_X + 4,
          maxWidth: CONTENT_W - 4,
          fontSize: 9,
          color: COLORS.muted,
          lineHeight: 4.3,
          gapAfter: 2.5,
        });
      }
    }

    if (level.timelineNote) {
      this.drawWrappedText(`Catatan Sejarah: ${level.timelineNote}`, {
        fontSize: 8.8,
        fontStyle: "italic",
        color: COLORS.brown,
        gapAfter: 4,
      });
    }

    // 4. Sub-Bab 1, 2, 3
    level.subChapters.forEach((sub, idx) => {
      this.y += 2;
      this.drawSectionTitle(
        `Sub-Bab ${level.id}.${idx + 1}: ${sub.title}`,
        sub.tabLabel
      );

      for (const para of sub.paragraphs) {
        this.drawWrappedText(para, {
          fontSize: 9.8,
          lineHeight: 4.8,
          gapAfter: 2.8,
        });
      }

      if (sub.highlights) {
        this.ensureSpace(18);
        this.doc.setFont("helvetica", "bold");
        this.doc.setFontSize(9.2);
        this.setText(COLORS.emerald);
        this.doc.text(
          sanitizePdfText(sub.highlights.title.toUpperCase()),
          MARGIN_X + 2,
          this.y
        );
        this.y += 4.8;

        for (const item of sub.highlights.items) {
          this.drawWrappedText(`-  ${item}`, {
            x: MARGIN_X + 4,
            maxWidth: CONTENT_W - 4,
            fontSize: 9.3,
            lineHeight: 4.5,
            gapAfter: 1.5,
          });
        }
        this.y += 2.5;
      }

      if (sub.table) {
        this.drawTable(sub.table.headers, sub.table.rows);
      }

      if (sub.keyTakeaway) {
        this.drawCalloutBox("INTISARI SUB-BAB", sub.keyTakeaway, "parchment");
      }
    });

    // 5. Refleksi Nilai Islam Moderat (Wasathiyah)
    this.y += 2;
    this.drawSectionTitle(
      "Refleksi Nilai Islam Moderat (Wasathiyah)",
      "Ibrah & Penerapan bagi Pelajar Madrasah Aliyah"
    );

    for (const val of level.wasathiyahValues) {
      this.ensureSpace(24);
      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(10);
      this.setText(COLORS.emerald);
      this.doc.text(
        sanitizePdfText(`${val.term.toUpperCase()} - ${val.title}`),
        MARGIN_X,
        this.y
      );
      this.y += 4.8;

      this.drawWrappedText(val.description, {
        fontSize: 9.5,
        lineHeight: 4.6,
        gapAfter: 2,
      });

      this.doc.setFont("helvetica", "bold");
      this.doc.setFontSize(8.6);
      this.setText(COLORS.brown);
      this.ensureSpace(6);
      this.doc.text("Contoh Penerapan Pelajar:", MARGIN_X + 3, this.y);
      this.y += 4.2;

      for (const app of val.studentApplication) {
        this.drawWrappedText(`-  ${app}`, {
          x: MARGIN_X + 5,
          maxWidth: CONTENT_W - 5,
          fontSize: 9.1,
          lineHeight: 4.4,
          gapAfter: 1.2,
        });
      }
      this.y += 2.5;
    }

    this.drawCalloutBox(
      `KUTIPAN REFLEKSI BAB ${level.id}`,
      `"${level.wasathiyahClosingQuote}"`,
      "emerald"
    );

    // 6. Lampiran 3 Arsip & Artefak Sejarah Bab X
    const archives = getArchivesByLevel(level.id);
    if (archives.length > 0) {
      this.y += 2;
      this.drawSectionTitle(
        `Lampiran Arsip & Artefak Sejarah Bab ${level.id}`,
        "Dokumentasi sumber primer, manuskrip klasik, dan peta rekonstruksi ilmiah"
      );

      archives.forEach((doc, idx) => {
        this.drawArchiveCard(
          doc,
          archiveImages.get(doc.artifactId) ?? null,
          idx + 1
        );
      });
    }
  }

  drawClosingReferences() {
    this.addContentPage("DAFTAR PUSTAKA & KREDIT ARSIP");

    this.setFill(COLORS.emerald);
    this.doc.rect(MARGIN_X, this.y, CONTENT_W, 14, "F");
    this.setFill(COLORS.gold);
    this.doc.rect(MARGIN_X, this.y + 13, CONTENT_W, 1.2, "F");
    this.doc.setFont("helvetica", "bold");
    this.doc.setFontSize(12.5);
    this.setText(COLORS.gold);
    this.doc.text(
      "DAFTAR PUSTAKA TERPADU & KREDIT ARSIP SEJARAH",
      MARGIN_X + 6,
      this.y + 9
    );
    this.y += 20;

    for (const category of UNIFIED_REFERENCES) {
      this.drawSectionTitle(category.title);
      category.items.forEach((item, idx) => {
        this.drawWrappedText(`${idx + 1}.  ${item}`, {
          x: MARGIN_X + 2,
          maxWidth: CONTENT_W - 2,
          fontSize: 8.8,
          lineHeight: 4.3,
          gapAfter: 1.8,
        });
      });
      this.y += 2;
    }

    this.drawSectionTitle(
      "Kredit 15 Dokumentasi Arsip Sejarah Primer",
      "Seluruh foto arsip bersumber dari koleksi museum, perpustakaan manuskrip, dan repositori domain publik/lisensi terbuka."
    );

    ALL_ARCHIVES.forEach((doc, idx) => {
      this.drawWrappedText(
        `${idx + 1}. [Bab ${doc.levelId}] ${doc.title} (${doc.periodLabel}) - ${doc.sourceCredit} [${doc.license}]`,
        {
          x: MARGIN_X + 2,
          maxWidth: CONTENT_W - 2,
          fontSize: 8.5,
          lineHeight: 4.1,
          gapAfter: 1.5,
        }
      );
    });

    this.y += 4;
    this.drawCalloutBox(
      "PESAN PENUTUP EKSPEDISI SEJARAH",
      `"${GAME_EPILOGUE.closingQuote}"`,
      "emerald"
    );
  }
}

export async function downloadCompleteStudyBookPdf(
  onProgress?: (label: string) => void
): Promise<void> {
  if (typeof window === "undefined") return;

  onProgress?.("Memuat generator PDF...");
  const { jsPDF: JsPDFCtor } = await import("jspdf");

  onProgress?.("Memuat 15 dokumentasi arsip sejarah...");
  const archiveImages = new Map<string, LoadedImage | null>();
  await Promise.all(
    ALL_ARCHIVES.map(async (archive) => {
      const loaded = await loadArchiveImage(archive.imagePath);
      archiveImages.set(archive.artifactId, loaded);
    })
  );

  onProgress?.("Menyusun sampul & daftar isi...");
  const doc = new JsPDFCtor({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  doc.setProperties({
    title: "Kitab Materi Lengkap - Jejak Peradaban Daulah Abbasiyah",
    subject: "Sejarah Kebudayaan Islam (SKI) MA Kelas XI - Bab 1 s.d. Bab 5",
    author: "History of Islam: Jejak Peradaban",
    keywords: "SKI, Daulah Abbasiyah, Wasathiyah, Baghdad, Bayt al-Hikmah",
  });

  const builder = new StudyBookPdfBuilder(doc);
  builder.drawCoverPage();
  builder.drawTableOfContents();

  for (const level of ALL_LEVELS) {
    onProgress?.(`Menyusun Bab ${level.id}: ${level.shortLabel}...`);
    builder.drawChapter(level, archiveImages);
  }

  onProgress?.("Menyusun Daftar Pustaka & Kredit Arsip...");
  builder.drawClosingReferences();

  onProgress?.("Menyimpan file PDF...");
  doc.save("Kitab-Materi-Lengkap-Jejak-Peradaban-Abbasiyah.pdf");
}
