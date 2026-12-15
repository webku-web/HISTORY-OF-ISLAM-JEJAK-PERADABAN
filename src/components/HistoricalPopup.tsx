"use client";

import { BookOpenCheck, X } from "lucide-react";
import type { HistoricalItem } from "@/types/game";

interface HistoricalPopupProps {
  item: HistoricalItem | null;
  onClose: () => void;
}

export function HistoricalPopup({ item, onClose }: HistoricalPopupProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="historical-popup-title"
    >
      <div className="pixel-panel-parchment relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden">
        {/* Top RPG Header Bar */}
        <div className="flex items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3 text-[#E8D9B7]">
          <div className="flex items-center gap-2">
            <span className="font-pixel text-[10px] text-[#D5A64A] sm:text-[11px]">
              ARTEFAK SEJARAH DITEMUKAN
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup popup"
            className="pixel-btn pixel-btn-brown p-1.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Parchment Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            {/* Pixel Frame for Artifact */}
            <div className="flex h-28 w-28 shrink-0 items-center justify-center border-3 border-[#081915] bg-[#123B32] p-2 shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#4A2F1D]">
              <img
                src={item.imagePath}
                alt={item.title}
                className="pixelated h-22 w-22 object-contain"
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="border-2 border-[#081915] bg-[#704B35] px-2.5 py-0.5 font-pixel text-[9px] text-[#E8D9B7]">
                  {item.category}
                </span>
                <span className="border-2 border-[#704B35]/50 bg-white/65 px-2.5 py-0.5 text-[11px] font-bold text-[#704B35]">
                  {item.era}
                </span>
              </div>

              <h2
                id="historical-popup-title"
                className="mt-2 text-2xl font-extrabold text-[#123B32]"
              >
                {item.title}
              </h2>
              <p className="mt-0.5 text-sm font-bold text-[#704B35]">
                {item.subtitle}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#2B1D12] sm:text-[15px]">
            {item.description}
          </p>

          {/* Moderate Islam Value Highlight Box */}
          <div className="mt-5 border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7] shadow-[0_4px_0_#081915]">
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              NILAI ISLAM MODERAT (WASATHIYAH)
            </p>
            <p className="mt-1.5 text-sm font-bold text-white">
              {item.moderateValue.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#E8D9B7]/95 sm:text-sm">
              {item.moderateValue.explanation}
            </p>
          </div>
        </div>

        {/* Footer Action */}
        <div className="border-t-2 border-[#704B35]/30 bg-[#E8D9B7] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-3 font-pixel text-xs"
          >
            <BookOpenCheck className="h-4 w-4" />
            SIMPAN KE KOLEKSI &amp; LANJUTKAN
          </button>
        </div>
      </div>
    </div>
  );
}
