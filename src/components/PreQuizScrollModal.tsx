"use client";

import { BookOpen, Play, ScrollText, X } from "lucide-react";
import type { LevelCurriculumData } from "@/data/curriculum";

interface PreQuizScrollModalProps {
  isOpen: boolean;
  levelData: LevelCurriculumData;
  collectedCount: number;
  onOpenStudyBook: () => void;
  onStartQuiz: () => void;
  onClose: () => void;
}

export function PreQuizScrollModal({
  isOpen,
  levelData,
  collectedCount,
  onOpenStudyBook,
  onStartQuiz,
  onClose,
}: PreQuizScrollModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Gulungan Pengetahuan Level ${levelData.id}`}
    >
      <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="min-w-0 [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2">
            <div className="flex shrink-0 items-center gap-1.5 font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:text-[9px]">
              <ScrollText className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
              <span>BAB {levelData.id}</span>
            </div>
            <h2 className="mt-1 truncate text-base font-extrabold text-white sm:text-lg [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs sm:[@media(max-height:500px)]:text-sm">
              Rangkuman Sebelum Knowledge Gate
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Gulungan"
            className="pixel-btn pixel-btn-brown ml-2 shrink-0 p-1.5 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
          >
            <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-[#704B35]/35 bg-[#E8D9B7]/70 px-3.5 py-2 text-xs">
            <span className="font-bold text-[#123B32]">
              {levelData.title}
            </span>
            <span className="border border-[#081915] bg-[#123B32] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
              ARTEFAK: {collectedCount}/3
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {levelData.preQuizScroll.points.map((point, idx) => (
              <div
                key={point.title}
                className="border-2 border-[#704B35]/35 bg-white/85 p-3.5"
              >
                <p className="font-pixel text-[9px] text-[#704B35]">
                  POIN {idx + 1}
                </p>
                <h3 className="mt-1 text-sm font-extrabold text-[#123B32]">
                  {point.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#2B1D12] sm:text-sm">
                  {point.summary}
                </p>
              </div>
            ))}
          </div>

          <blockquote className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-sm italic leading-relaxed text-[#E8D9B7]">
            &ldquo;{levelData.preQuizScroll.closingQuote}&rdquo;
          </blockquote>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-col gap-2.5 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3.5 sm:flex-row [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={onOpenStudyBook}
            className="pixel-btn pixel-btn-emerald flex-1 gap-2 px-4 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
          >
            <BookOpen className="h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            BUKA KITAB MATERI DULU
          </button>
          <button
            type="button"
            onClick={onStartQuiz}
            className="pixel-btn pixel-btn-gold flex-1 gap-2 px-4 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
          >
            <Play className="h-4 w-4 fill-current [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            MASUKI KNOWLEDGE GATE
          </button>
        </div>
      </div>
    </div>
  );
}
