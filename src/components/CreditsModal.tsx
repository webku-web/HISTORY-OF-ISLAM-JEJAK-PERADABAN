"use client";

import { useEffect, useState } from "react";
import {
  Archive,
  BookOpen,
  Gamepad2,
  GraduationCap,
  X,
  ZoomIn,
} from "lucide-react";
import { ArchiveLightboxModal } from "@/components/ArchiveLightboxModal";
import {
  ALL_ARCHIVES,
  CURRICULUM_ALIGNMENT,
  UNIFIED_REFERENCES,
  type ArchiveDocument,
} from "@/data/curriculum";

export type CreditsTab = "howto" | "about";

interface CreditsModalProps {
  isOpen: boolean;
  initialTab?: CreditsTab;
  onClose: () => void;
}

export function CreditsModal({
  isOpen,
  initialTab = "howto",
  onClose,
}: CreditsModalProps) {
  const [activeTab, setActiveTab] = useState<CreditsTab>(initialTab);
  const [selectedArchive, setSelectedArchive] =
    useState<ArchiveDocument | null>(null);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setSelectedArchive(null);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
        role="dialog"
        aria-modal="true"
        aria-label="Panduan dan Tentang Game"
      >
        <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="min-w-0 [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2">
            <p className="font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:hidden">
              {activeTab === "howto"
                ? "PANDUAN BERMAIN"
                : "TENTANG MEDIA & DAFTAR PUSTAKA"}
            </p>
            <h2 className="mt-1 truncate font-pixel text-sm text-white sm:text-base [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
              HISTORY OF ISLAM: JEJAK PERADABAN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="pixel-btn pixel-btn-brown ml-2 shrink-0 p-2 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
          >
            <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </button>
        </div>

        {/* Unified Scroll Wrapper on Short Screens (tab bar scrolls smoothly with content) */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F6EFE0] [@media(max-height:500px)]:block [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:overscroll-contain">
        {/* Sticky Tab Switcher */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b-2 border-[#704B35]/30 bg-[#DFCFA8] px-5 py-2.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1">
          <button
            type="button"
            onClick={() => setActiveTab("howto")}
            className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px] ${
              activeTab === "howto" ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            CARA BERMAIN
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("about")}
            className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px] ${
              activeTab === "about" ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            TENTANG &amp; PUSTAKA
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:overflow-visible [@media(max-height:500px)]:p-2.5">
          {activeTab === "howto" ? (
            <>
              <section className="border-2 border-[#704B35]/40 bg-white/80 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <Gamepad2 className="h-4 w-4 text-[#704B35]" />
                  ALUR BELAJAR 5 BAB SEJARAH
                </div>
                <p className="mt-2 text-xs font-bold text-[#704B35] sm:text-sm">
                  Explore &rarr; Read &rarr; Dialogue &rarr; Collect &rarr; Evaluate &rarr; Reflect
                </p>
                <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-sm leading-relaxed">
                  <li>
                    <strong>Baca Kitab Materi:</strong> Sebelum atau saat
                    menjelajah setiap level (Bab 1–5), buka{" "}
                    <em>Kitab Materi</em> untuk membaca pengantar, peta
                    kronologi, 3 sub-bab inti, serta nilai Wasathiyah.
                  </li>
                  <li>
                    <strong>Berbicara dengan NPC Sejarah:</strong> Temui 2 tokoh
                    NPC di tiap lintasan, simak dialog sejarahnya, dan jawab
                    pertanyaan refleksi interaktif untuk memperdalam pemahaman.
                  </li>
                  <li>
                    <strong>Kumpulkan 3 Artefak per Level:</strong> Total 15
                    artefak sejarah tersebar di sepanjang 5 level; setiap
                    artefak membuka penjelasan sejarah, tokoh kunci, fakta
                    kunci, dan nilai Islam Moderat.
                  </li>
                  <li>
                    <strong>Tinjau Gulungan Rangkuman:</strong> Sebelum memulai
                    evaluasi, baca <em>Gulungan Pengetahuan</em> berisi 4 poin
                    inti level tersebut.
                  </li>
                  <li>
                    <strong>Taklukkan Knowledge Gate:</strong> Jawab 5 soal kuis
                    (Pilihan Ganda, Benar/Salah, dan Studi Kasus). Raih skor
                    minimal <strong>60</strong> untuk membuka level berikutnya;
                    jika ada jawaban keliru, gunakan tombol{" "}
                    <em>Baca Ulang</em> untuk langsung membuka sub-bab terkait.
                  </li>
                </ol>
              </section>

              <section className="border-2 border-[#704B35]/40 bg-white/80 p-4">
                <p className="font-pixel text-[10px] text-[#123B32]">
                  KONTROL PERMAINAN
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-relaxed">
                  <li>
                    <strong>Desktop:</strong> <code>A / D</code> atau{" "}
                    <code>Panah Kiri / Kanan</code> untuk bergerak,{" "}
                    <code>W / Space / Panah Atas</code> untuk melompat,{" "}
                    <code>E</code> untuk berdialog dengan NPC, dan{" "}
                    <code>ESC</code> untuk jeda.
                  </li>
                  <li>
                    <strong>Mobile / Tablet:</strong> Gunakan tombol sentuh
                    Kiri, Kanan, dan Lompat di layar (dapat diaktifkan melalui
                    tombol <em>HP</em> di pojok kanan atas).
                  </li>
                </ul>
              </section>
            </>
          ) : (
            <>
              <section className="border-2 border-[#704B35]/40 bg-white/85 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <GraduationCap className="h-4 w-4 text-[#704B35]" />
                  IDENTITAS &amp; KESELARASAN KURIKULUM
                </div>
                <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                  <div className="border border-[#704B35]/25 bg-[#F6EFE0] p-2.5">
                    <dt className="font-pixel text-[9px] text-[#704B35]">
                      MATA PELAJARAN
                    </dt>
                    <dd className="mt-1 font-bold text-[#123B32]">
                      {CURRICULUM_ALIGNMENT.mataPelajaran}
                    </dd>
                  </div>
                  <div className="border border-[#704B35]/25 bg-[#F6EFE0] p-2.5">
                    <dt className="font-pixel text-[9px] text-[#704B35]">
                      JENJANG &amp; FASE
                    </dt>
                    <dd className="mt-1 font-bold text-[#123B32]">
                      {CURRICULUM_ALIGNMENT.jenjang}
                    </dd>
                  </div>
                  <div className="border border-[#704B35]/25 bg-[#F6EFE0] p-2.5">
                    <dt className="font-pixel text-[9px] text-[#704B35]">
                      ACUAN REGULASI
                    </dt>
                    <dd className="mt-1 font-semibold text-[#2B1D12]">
                      {CURRICULUM_ALIGNMENT.acuanRegulasi}
                    </dd>
                  </div>
                  <div className="border border-[#704B35]/25 bg-[#F6EFE0] p-2.5">
                    <dt className="font-pixel text-[9px] text-[#704B35]">
                      NILAI PENGUATAN
                    </dt>
                    <dd className="mt-1 font-bold text-[#123B32]">
                      {CURRICULUM_ALIGNMENT.nilaiPenguatan}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="space-y-3.5">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <BookOpen className="h-4 w-4 text-[#704B35]" />
                  DAFTAR PUSTAKA TERPADU
                </div>

                {UNIFIED_REFERENCES.map((group) => (
                  <div
                    key={group.id}
                    className="border-2 border-[#704B35]/35 bg-white/85 p-4"
                  >
                    <h3 className="font-pixel text-[10px] text-[#704B35]">
                      {group.title.toUpperCase()}
                    </h3>
                    <ul className="mt-2 list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-[#2B1D12] sm:text-sm">
                      {group.items.map((citation) => (
                        <li key={citation}>{citation}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </section>

              <section className="space-y-3">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <Archive className="h-4 w-4 text-[#704B35]" />
                  DOKUMENTASI &amp; ARSIP VISUAL SEJARAH ({ALL_ARCHIVES.length}{" "}
                  SUMBER)
                </div>

                <div className="space-y-2 border-2 border-[#704B35]/35 bg-white/85 p-3.5 sm:p-4">
                  {ALL_ARCHIVES.map((doc, idx) => (
                    <div
                      key={doc.artifactId}
                      className="flex items-start justify-between gap-3 border-b border-[#704B35]/20 pb-2.5 last:border-b-0 last:pb-0"
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedArchive(doc)}
                          className="group relative mt-0.5 h-11 w-14 shrink-0 cursor-pointer overflow-hidden border border-[#704B35] bg-[#1B140E] p-0.5"
                          title={`Perbesar ${doc.title}`}
                        >
                          <img
                            src={doc.imagePath}
                            alt={doc.title}
                            loading="lazy"
                            className="h-full w-full object-contain transition-transform group-hover:scale-110"
                          />
                        </button>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="border border-[#081915] bg-[#123B32] px-1.5 py-0.5 font-pixel text-[8px] text-[#D5A64A]">
                              BAB {doc.levelId}
                            </span>
                            <span className="text-xs font-extrabold text-[#123B32] sm:text-sm">
                              {idx + 1}. {doc.title}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[11px] text-[#704B35]">
                            {doc.periodLabel}
                          </p>
                          <p className="mt-0.5 text-xs text-[#2B1D12]/90">
                            {doc.sourceCredit}{" "}
                            <span className="font-semibold text-[#704B35]">
                              ({doc.license})
                            </span>
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedArchive(doc)}
                        aria-label={`Lihat arsip ${doc.title}`}
                        className="pixel-btn pixel-btn-emerald shrink-0 p-1.5"
                      >
                        <ZoomIn className="h-3.5 w-3.5 text-[#D5A64A]" />
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-gold w-full px-4 py-2.5 font-pixel text-xs [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>

    <ArchiveLightboxModal
      archive={selectedArchive}
      onClose={() => setSelectedArchive(null)}
    />
    </>
  );
}
