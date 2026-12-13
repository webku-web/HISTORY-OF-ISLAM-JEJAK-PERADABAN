"use client";

import { BookOpenCheck, Sparkles, X } from "lucide-react";
import type { HistoricalItem } from "@/types/game";

interface HistoricalPopupProps {
  item: HistoricalItem | null;
  onClose: () => void;
}

export function HistoricalPopup({ item, onClose }: HistoricalPopupProps) {
  if (!item) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="historical-popup-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] text-[#2B1D12] shadow-2xl">
        {/* Top ornamental bar */}
        <div className="flex items-center justify-between border-b border-[#704B35]/25 bg-[#123B32] px-5 py-3 text-[#E8D9B7]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#D5A64A]" />
            <span className="font-pixel text-[11px] text-[#D5A64A]">
              ARTEFAK SEJARAH DITEMUKAN
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup popup"
            className="rounded-lg p-1 text-[#E8D9B7]/80 transition hover:bg-white/10 hover:text-[#D5A64A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Parchment Body */}
        <div className="overflow-y-auto p-5 sm:p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border-2 border-[#D5A64A] bg-[#123B32]/90 p-2 shadow-inner">
              <img
                src={item.imagePath}
                alt={item.title}
                className="h-24 w-24 object-contain"
                style={{ imageRendering: "pixelated" }}
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="rounded-full bg-[#704B35] px-2.5 py-0.5 text-[11px] font-bold text-[#E8D9B7]">
                  {item.category}
                </span>
                <span className="rounded-full border border-[#704B35]/35 bg-white/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#704B35]">
                  {item.era}
                </span>
              </div>

              <h2
                id="historical-popup-title"
                className="mt-2 text-2xl font-extrabold text-[#123B32]"
              >
                {item.title}
              </h2>
              <p className="mt-0.5 text-sm font-semibold text-[#704B35]">
                {item.subtitle}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#2B1D12] sm:text-[15px]">
            {item.description}
          </p>

          {/* Moderate Islam Value Highlight Box */}
          <div className="mt-5 rounded-xl border-l-4 border-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7] shadow-md">
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              NILAI ISLAM MODERAT (WASATHIYAH)
            </p>
            <p className="mt-1 text-sm font-bold text-white">
              {item.moderateValue.label}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#E8D9B7]/90 sm:text-sm">
              {item.moderateValue.explanation}
            </p>
          </div>
        </div>

        {/* Footer Action */}
        <div className="border-t border-[#704B35]/20 bg-[#E8D9B7] px-5 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 font-pixel text-xs text-[#D5A64A] shadow-md transition hover:brightness-110"
          >
            <BookOpenCheck className="h-4 w-4" />
            SIMPAN KE KOLEKSI &amp; LANJUTKAN
          </button>
        </div>
      </div>
    </div>
  );
}
