"use client";

import { useEffect, useState } from "react";
import { BookOpen, Gamepad2, GraduationCap, X } from "lucide-react";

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
      <div className="pixel-panel-parchment flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7]">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              {activeTab === "howto"
                ? "PANDUAN BERMAIN"
                : "TENTANG MEDIA & REFERENSI"}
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

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-2 border-b-2 border-[#704B35]/30 bg-[#DFCFA8] px-5 py-2.5">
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
            TENTANG GAME
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {activeTab === "howto" ? (
            <>
              <section className="border-2 border-[#704B35]/40 bg-white/60 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <Gamepad2 className="h-4 w-4 text-[#704B35]" />
                  ALUR PEMBELAJARAN
                </div>
                <p className="mt-2 text-xs font-bold text-[#704B35] sm:text-sm">
                  Discover &rarr; Learn &rarr; Answer &rarr; Reflect
                </p>
                <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs leading-relaxed sm:text-sm">
                  <li>
                    Jelajahi 3 level peradaban Daulah Abbasiyah dan temukan{" "}
                    <strong>3 artefak sejarah</strong> di setiap level.
                  </li>
                  <li>
                    Setiap artefak membuka <strong>Popup Sejarah</strong> yang
                    memuat fakta kunci dan nilai{" "}
                    <strong>Islam Moderat (Wasathiyah)</strong>.
                  </li>
                  <li>
                    Hindari rintangan batu dan celah jurang (tersedia 3 nyawa;
                    artefak yang sudah ditemukan tetap tersimpan).
                  </li>
                  <li>
                    Capai <strong>Knowledge Gate</strong> di ujung lintasan untuk
                    mengerjakan <strong>5 soal kuis</strong> (skor minimal 60
                    untuk membuka level berikutnya).
                  </li>
                </ol>
              </section>

              <section className="border-2 border-[#704B35]/40 bg-white/60 p-4">
                <p className="font-pixel text-[10px] text-[#123B32]">
                  KONTROL PERMAINAN
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-relaxed sm:text-sm">
                  <li>
                    <strong>Desktop:</strong> <code>A / D</code> atau{" "}
                    <code>Panah Kiri / Kanan</code> untuk bergerak,{" "}
                    <code>W / Space / Panah Atas</code> untuk melompat, dan{" "}
                    <code>ESC</code> untuk jeda.
                  </li>
                  <li>
                    <strong>Mobile / Tablet:</strong> Gunakan tombol sentuh
                    Kiri, Kanan, dan Lompat di layar (bisa diaktifkan/sembunyikan
                    melalui tombol <em>HP</em> di pojok kanan atas).
                  </li>
                </ul>
              </section>
            </>
          ) : (
            <>
              <section className="border-2 border-[#704B35]/40 bg-white/60 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <GraduationCap className="h-4 w-4 text-[#704B35]" />
                  IDENTITAS &amp; KURIKULUM
                </div>
                <p className="mt-2 text-xs leading-relaxed sm:text-sm">
                  Media pembelajaran digital interaktif berbasis game edukasi
                  platformer 2D untuk peserta didik{" "}
                  <strong>Madrasah Aliyah (MA) Kelas XI (Fase F)</strong>, mata
                  pelajaran <strong>Sejarah Kebudayaan Islam (SKI)</strong>.
                </p>
                <p className="mt-2 text-xs leading-relaxed sm:text-sm">
                  Fokus materi:{" "}
                  <em>
                    Perkembangan Peradaban &amp; Ilmu Pengetahuan Islam Masa
                    Daulah Abbasiyah
                  </em>{" "}
                  dengan penguatan nilai{" "}
                  <strong>
                    Islam Moderat (Wasathiyah): Tasamuh, Tawazun, I&apos;tidal,
                    Berpikir Kritis, dan Rahmatan lil &apos;Alamin
                  </strong>
                  .
                </p>
              </section>

              <section className="border-2 border-[#704B35]/40 bg-white/60 p-4">
                <div className="flex items-center gap-2 font-pixel text-[10px] text-[#123B32]">
                  <BookOpen className="h-4 w-4 text-[#704B35]" />
                  DAFTAR PUSTAKA &amp; SUMBER SEJARAH
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed sm:text-sm">
                  <li>
                    Kementerian Agama RI.{" "}
                    <em>Sejarah Kebudayaan Islam MA Kelas XI</em>.
                  </li>
                  <li>
                    Dimitri Gutas (1998).{" "}
                    <em>Greek Thought, Arabic Culture</em>.
                  </li>
                  <li>
                    Jim Al-Khalili (2011).{" "}
                    <em>
                      The House of Wisdom: How Arabic Science Saved Ancient
                      Knowledge
                    </em>
                    .
                  </li>
                  <li>
                    Roshdi Rashed (1994).{" "}
                    <em>The Development of Arabic Mathematics</em>.
                  </li>
                  <li>
                    George Saliba (2007).{" "}
                    <em>
                      Islamic Science and the Making of the European Renaissance
                    </em>
                    .
                  </li>
                </ul>
              </section>
            </>
          )}
        </div>

        <div className="border-t-2 border-[#704B35]/30 bg-[#E8D9B7] px-5 py-3">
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
