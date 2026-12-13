"use client";

import { useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Gamepad2,
  GraduationCap,
  RotateCcw,
  X,
} from "lucide-react";

interface CreditsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetProgress: () => void;
}

export function CreditsModal({
  isOpen,
  onClose,
  onResetProgress,
}: CreditsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmReset(false);
    onClose();
  };

  const handleConfirmReset = () => {
    onResetProgress();
    setConfirmReset(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan dan Kredit"
    >
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] text-[#2B1D12] shadow-2xl">
        <div className="flex items-center justify-between bg-[#123B32] px-5 py-4 text-[#E8D9B7]">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              PANDUAN, KURIKULUM &amp; KREDIT
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-white">
              History of Islam: Jejak Peradaban
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Tutup Panduan"
            className="rounded-lg p-1.5 text-[#E8D9B7]/80 transition hover:bg-white/10 hover:text-[#D5A64A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          {/* Cara Bermain */}
          <section className="rounded-xl border border-[#704B35]/25 bg-white/60 p-4">
            <div className="flex items-center gap-2 font-pixel text-[11px] text-[#123B32]">
              <Gamepad2 className="h-4 w-4 text-[#704B35]" />
              CARA BERMAIN
            </div>
            <p className="mt-2 text-xs font-semibold text-[#704B35]">
              Alur Belajar: Discover &rarr; Learn &rarr; Answer &rarr; Reflect
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs leading-relaxed sm:text-sm">
              <li>
                <strong>Desktop:</strong> Gunakan tombol <code>A / D</code> atau{" "}
                <code>Panah Kiri / Kanan</code> untuk berjalan,{" "}
                <code>W / Space / Panah Atas</code> untuk melompat, dan{" "}
                <code>ESC</code> untuk jeda.
              </li>
              <li>
                <strong>Mobile / Tablet:</strong> Gunakan tombol sentuh Kiri,
                Kanan, dan Lompat di layar (dapat diaktifkan/nonaktifkan lewat
                tombol <em>Kontrol HP</em>).
              </li>
              <li>
                Kumpulkan 3 artefak sejarah di tiap level, hindari batu &amp;
                celah jurang, lalu capai <strong>Knowledge Gate</strong> untuk
                mengerjakan 5 soal kuis (nilai lulus minimal 60).
              </li>
            </ul>
          </section>

          {/* Identitas & Kurikulum */}
          <section className="rounded-xl border border-[#704B35]/25 bg-white/60 p-4">
            <div className="flex items-center gap-2 font-pixel text-[11px] text-[#123B32]">
              <GraduationCap className="h-4 w-4 text-[#704B35]" />
              IDENTITAS &amp; KURIKULUM
            </div>
            <p className="mt-2 text-xs leading-relaxed sm:text-sm">
              Media pembelajaran digital interaktif untuk peserta didik{" "}
              <strong>Madrasah Aliyah (MA) Kelas XI (Fase F)</strong>, mata
              pelajaran <strong>Sejarah Kebudayaan Islam (SKI)</strong>, fokus
              materi{" "}
              <em>
                Perkembangan Peradaban &amp; Ilmu Pengetahuan Islam Masa Daulah
                Abbasiyah
              </em>{" "}
              dengan penguatan nilai{" "}
              <strong>Islam Moderat (Wasathiyah)</strong>.
            </p>
          </section>

          {/* Daftar Pustaka */}
          <section className="rounded-xl border border-[#704B35]/25 bg-white/60 p-4">
            <div className="flex items-center gap-2 font-pixel text-[11px] text-[#123B32]">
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
                <em>The House of Wisdom: How Arabic Science Saved Ancient Knowledge</em>.
              </li>
              <li>
                Roshdi Rashed (1994).{" "}
                <em>The Development of Arabic Mathematics</em>.
              </li>
              <li>
                George Saliba (2007).{" "}
                <em>Islamic Science and the Making of the European Renaissance</em>.
              </li>
            </ul>
          </section>

          {/* Reset Progress 2-Step */}
          <section className="rounded-xl border border-rose-800/30 bg-rose-950/5 p-4">
            {!confirmReset ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-[#123B32]">
                    Reset Seluruh Progres
                  </p>
                  <p className="text-xs text-[#704B35]">
                    Hapus catatan artefak terkumpul dan skor kuis di perangkat ini.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-700 bg-rose-700 px-3 py-2 text-xs font-bold text-white transition hover:bg-rose-800"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Reset Progres
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-start gap-2 text-xs font-semibold text-rose-900 sm:text-sm">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
                  <span>
                    Yakin ingin menghapus seluruh progres artefak &amp; skor kuis?
                    Tindakan ini tidak dapat dibatalkan.
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleConfirmReset}
                    className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
                  >
                    Ya, Hapus Semua Progres
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="rounded-lg border border-[#704B35]/40 bg-white px-4 py-2 text-xs font-bold text-[#123B32]"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>

        <div className="border-t border-[#704B35]/20 bg-[#E8D9B7] px-5 py-3">
          <button
            type="button"
            onClick={handleClose}
            className="w-full rounded-xl bg-[#123B32] px-4 py-2.5 font-pixel text-xs text-[#D5A64A]"
          >
            TUTUP
          </button>
        </div>
      </div>
    </div>
  );
}
