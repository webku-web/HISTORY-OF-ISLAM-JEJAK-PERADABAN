"use client";

import { useEffect } from "react";
import { Archive, Info, X } from "lucide-react";
import type { ArchiveDocument } from "@/data/curriculum";

interface ArchiveLightboxModalProps {
  archive: ArchiveDocument | null;
  onClose: () => void;
}

export function ArchiveLightboxModal({
  archive,
  onClose,
}: ArchiveLightboxModalProps) {
  useEffect(() => {
    if (!archive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [archive, onClose]);

  if (!archive) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/90 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Dokumentasi Arsip: ${archive.title}`}
      onClick={onClose}
    >
      <div
        className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-4xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-3 border-[#4a2f1d] bg-[#123B32] px-4 py-2.5 text-[#E8D9B7] sm:px-5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex min-w-0 items-center gap-2">
            <Archive className="h-4 w-4 shrink-0 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            <span className="truncate font-pixel text-[9px] text-[#D5A64A] sm:text-[10px]">
              DOKUMENTASI ARSIP SEJARAH &bull; BAB {archive.levelId}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pratinjau Arsip"
            className="pixel-btn pixel-btn-brown shrink-0 p-1.5 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
          >
            <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </button>
        </div>

        {/* Body: 2-Column on Desktop & Mobile Landscape (max-height: 500px), Stacked on narrow portrait */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden bg-[#F6EFE0] md:flex-row [@media(max-height:500px)]:flex-row">
          {/* Left: Museum Parchment Photo Frame */}
          <div className="flex shrink-0 items-center justify-center border-b-2 border-[#704B35]/30 bg-[#1B140E] p-3 sm:p-4 md:w-[56%] md:border-r-2 md:border-b-0 [@media(max-height:500px)]:w-[50%] [@media(max-height:500px)]:border-r-2 [@media(max-height:500px)]:border-b-0 [@media(max-height:500px)]:p-2">
            <div className="flex max-h-[42dvh] w-full items-center justify-center border-3 border-[#704B35] bg-[#F6EFE0] p-1.5 shadow-[inset_0_0_0_2px_#D5A64A,0_4px_14px_rgba(0,0,0,0.55)] md:max-h-[72dvh] [@media(max-height:500px)]:h-full [@media(max-height:500px)]:max-h-full">
              <img
                src={archive.imagePath}
                alt={archive.title}
                loading="lazy"
                className="max-h-[38dvh] w-auto max-w-full object-contain md:max-h-[68dvh] [@media(max-height:500px)]:max-h-[76dvh]"
              />
            </div>
          </div>

          {/* Right: Scrollable Archival Metadata */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain p-4 text-[#2B1D12] sm:p-5 [@media(max-height:500px)]:space-y-2 [@media(max-height:500px)]:p-2.5">
            <span className="inline-block border border-[#704B35]/50 bg-[#E8D9B7] px-2.5 py-0.5 text-[11px] font-bold text-[#704B35]">
              {archive.periodLabel}
            </span>

            <h2 className="text-base font-extrabold leading-snug text-[#123B32] sm:text-lg [@media(max-height:500px)]:text-sm">
              {archive.title}
            </h2>

            <p className="text-xs leading-relaxed text-[#2B1D12] sm:text-sm">
              {archive.caption}
            </p>

            {archive.accuracyNote && (
              <div className="border-2 border-[#704B35]/40 border-l-4 border-l-[#D5A64A] bg-[#E8D9B7]/75 p-3">
                <div className="flex items-center gap-1.5 font-pixel text-[8px] text-[#704B35] sm:text-[9px]">
                  <Info className="h-3.5 w-3.5 shrink-0" />
                  <span>CATATAN AKURASI HISTORIS</span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[#2B1D12]/90">
                  {archive.accuracyNote}
                </p>
              </div>
            )}

            <div className="border-t-2 border-[#704B35]/25 pt-3 text-xs text-[#704B35]">
              <p className="font-pixel text-[8px] text-[#123B32] sm:text-[9px]">
                SUMBER &amp; LISENSI ARSIP
              </p>
              <p className="mt-1 font-semibold leading-relaxed text-[#2B1D12]">
                {archive.sourceCredit}
              </p>
              <p className="mt-0.5 text-[11px] text-[#704B35]">
                Lisensi: {archive.license}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
