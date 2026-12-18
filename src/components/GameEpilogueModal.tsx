"use client";

import { Award, BookMarked, Home, Map, ScrollText, Trophy } from "lucide-react";
import { GAME_EPILOGUE } from "@/data/curriculum";

interface GameEpilogueModalProps {
  isOpen: boolean;
  totalScore: number;
  totalArtifacts: number;
  onBackToMenu: () => void;
  onBackToMap?: () => void;
  onOpenCollection: () => void;
}

export function GameEpilogueModal({
  isOpen,
  totalScore,
  totalArtifacts,
  onBackToMenu,
  onBackToMap,
  onOpenCollection,
}: GameEpilogueModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label="Epilog Penutup Jejak Peradaban"
    >
      <div className="pixel-panel flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Header */}
        <div className="shrink-0 border-b-2 border-[#D5A64A]/45 bg-[#0B231E] px-6 py-4 text-center [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:justify-center [@media(max-height:500px)]:gap-2.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border-3 border-[#081915] bg-[#123B32] text-[#D5A64A] shadow-[inset_0_0_0_2px_#D5A64A] [@media(max-height:500px)]:mx-0 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:border-2">
            <Trophy className="h-8 w-8 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
          </div>
          <h2 className="mt-3 font-pixel text-base text-[#D5A64A] sm:text-xl [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {GAME_EPILOGUE.title}
          </h2>
          <p className="mt-1 text-xs font-semibold text-[#E8D9B7] sm:text-sm [@media(max-height:500px)]:hidden">
            {GAME_EPILOGUE.subtitle}
          </p>
        </div>

        {/* Scrollable Epilogue Body */}
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-2.5">
          {/* Achievement Summary */}
          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7]">
              <Award className="mx-auto h-4 w-4 text-[#D5A64A]" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A]">5 / 5</p>
              <p className="mt-0.5 text-[11px]">Level Selesai</p>
            </div>
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7]">
              <ScrollText className="mx-auto h-4 w-4 text-[#D5A64A]" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A]">
                {totalArtifacts} / 15
              </p>
              <p className="mt-0.5 text-[11px]">Artefak Sejarah</p>
            </div>
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7]">
              <Trophy className="mx-auto h-4 w-4 text-[#D5A64A]" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A]">
                {totalScore} / 500
              </p>
              <p className="mt-0.5 text-[11px]">Total Skor</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed sm:text-base">
            {GAME_EPILOGUE.narrative}
          </p>

          <blockquote className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-center text-sm italic leading-relaxed text-[#E8D9B7] sm:text-base">
            &ldquo;{GAME_EPILOGUE.closingQuote}&rdquo;
          </blockquote>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-col gap-2 border-t-2 border-[#D5A64A]/40 bg-[#0B231E] px-5 py-3.5 sm:flex-row [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={onOpenCollection}
            className="pixel-btn pixel-btn-navy flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px]"
          >
            <BookMarked className="h-4 w-4 text-[#D5A64A]" />
            KOLEKSI SEJARAH
          </button>
          {onBackToMap && (
            <button
              type="button"
              onClick={onBackToMap}
              className="pixel-btn pixel-btn-emerald flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px]"
            >
              <Map className="h-4 w-4 text-[#D5A64A]" />
              PETA DUNIA
            </button>
          )}
          <button
            type="button"
            onClick={onBackToMenu}
            className="pixel-btn pixel-btn-gold flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px]"
          >
            <Home className="h-4 w-4" />
            MENU UTAMA
          </button>
        </div>
      </div>
    </div>
  );
}
