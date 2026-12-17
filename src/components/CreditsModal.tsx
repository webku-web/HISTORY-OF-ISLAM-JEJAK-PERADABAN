"use client";

import { useEffect, useState } from "react";
import { BookOpen, Gamepad2, GraduationCap, X } from "lucide-react";
import {
  CURRICULUM_ALIGNMENT,
  UNIFIED_REFERENCES,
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

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan dan Tentang Game"
    >
      <div className="pixel-panel-parchment flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7]">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              {activeTab === "howto"
                ? "PANDUAN BERMAIN"
                : "TENTANG MEDIA & DAFTAR PUSTAKA"}
            </p>
            <h2 className="mt-1 font-pixel text-sm text-white sm:text-base">
              HISTORY OF ISLAM: JEJAK PERADABAN
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="pixel-btn pixel-btn-brown p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Sticky Tab Switcher */}
        <div className="grid shrink-0 grid-cols-2 gap-2 border-b-2 border-[#704B35]/30 bg-[#DFCFA8] px-5 py-2.5">
          <button
            type="button"
            onClick={() => setActiveTab("howto")}
            className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] ${
              activeTab === "howto" ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            CARA BERMAIN
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("about")}
            className={`pixel-btn gap-1.5 px-3 py-2 font-pixel text-[10px] ${
              activeTab === "about" ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            TENTANG &amp; PUSTAKA
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6">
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
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-gold w-full px-4 py-2.5 font-pixel text-xs"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
