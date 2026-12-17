"use client";

import Link from "next/link";
import {
  Award,
  BookOpen,
  CheckCircle2,
  Lock,
  Play,
  ScrollText,
  X,
} from "lucide-react";
import { ALL_LEVELS, type LevelCurriculumData } from "@/data/curriculum";
import type { PlayerProgress } from "@/types/game";

interface LevelSelectionProps {
  isOpen: boolean;
  progress: PlayerProgress;
  onClose: () => void;
  onOpenStudyBook?: (levelData: LevelCurriculumData) => void;
}

const PREVIEW_BG_MAP: Record<string, string> = {
  "bg-level-1": "/assets/backgrounds/bg-level-1.jpeg",
  "bg-level-2": "/assets/backgrounds/bg-level-2.jpeg",
  "bg-level-3": "/assets/backgrounds/bg-level-3.jpeg",
  "bg-level-4": "/assets/backgrounds/bg-level-4.PNG",
  "bg-level-5": "/assets/backgrounds/bg-level-5.PNG",
};

export function LevelSelection({
  isOpen,
  progress,
  onClose,
  onOpenStudyBook,
}: LevelSelectionProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Level"
    >
      <div className="pixel-panel flex max-h-[88vh] w-full max-w-5xl flex-col overflow-hidden">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b-2 border-[#D5A64A]/40 bg-[#0B231E] px-5 py-3.5">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              PETA PETUALANGAN &bull; 5 BAB SEJARAH
            </p>
            <h2 className="mt-1 font-pixel text-sm text-white sm:text-base">
              PILIH LEVEL PERADABAN
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pilih Level"
            className="pixel-btn pixel-btn-brown p-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable 5-Level Grid */}
        <div className="grid flex-1 gap-4 overflow-y-auto p-4 sm:grid-cols-2 lg:grid-cols-3 sm:p-5">
          {ALL_LEVELS.map((level) => {
            const state = progress.levels[level.id];
            const isUnlocked = Boolean(state?.unlocked || level.id === 1);
            const isCompleted = Boolean(state?.completed);
            const bestScore = progress.levelScores[level.id] ?? state?.bestQuizScore ?? 0;

            const collectedCount = level.artifacts.filter((art) =>
              progress.collectedArtifacts.includes(art.id)
            ).length;

            const previewSrc =
              PREVIEW_BG_MAP[level.backgroundKey] ?? level.backgroundPath;

            return (
              <div
                key={level.id}
                className={`flex flex-col border-3 border-[#081915] bg-[#0B231E] shadow-[0_4px_0_#071411] ${
                  isUnlocked ? "ring-2 ring-[#D5A64A]/75" : "opacity-85"
                }`}
              >
                {/* Background Preview */}
                <div className="relative h-28 w-full overflow-hidden border-b-2 border-[#081915] bg-[#27364C]">
                  <img
                    src={previewSrc}
                    alt={level.title}
                    className={`pixelated h-full w-full object-cover ${
                      isUnlocked ? "" : "grayscale brightness-50"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081915] via-transparent to-transparent" />

                  <div className="absolute top-2 left-2 border-2 border-[#081915] bg-[#123B32] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
                    BAB {level.id}
                  </div>

                  <div className="absolute top-2 right-2">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 border-2 border-[#081915] bg-emerald-700 px-2 py-0.5 font-pixel text-[9px] text-white">
                        <CheckCircle2 className="h-3 w-3" />
                        SELESAI
                      </span>
                    ) : isUnlocked ? (
                      <span className="inline-flex items-center border-2 border-[#081915] bg-[#D5A64A] px-2 py-0.5 font-pixel text-[9px] text-[#081915]">
                        TERBUKA
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 border-2 border-[#081915] bg-[#27364C] px-2 py-0.5 font-pixel text-[9px] text-[#E8D9B7]/85">
                        <Lock className="h-3 w-3" />
                        TERKUNCI
                      </span>
                    )}
                  </div>

                  <span className="pixel-text-shadow absolute bottom-1.5 left-2 font-pixel text-[9px] text-[#E8D9B7]">
                    {level.era}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-3.5">
                  <div>
                    <h3 className="text-sm font-extrabold leading-snug text-white sm:text-base">
                      {level.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#D5A64A]">
                      {level.subtitle}
                    </p>
                  </div>

                  <div className="mt-3.5 space-y-2.5">
                    <div className="flex items-center justify-between border-2 border-[#081915] bg-[#123B32] px-3 py-1.5 text-xs">
                      <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#E8D9B7]">
                        <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
                        {collectedCount}/3
                      </span>
                      <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#D5A64A]">
                        <Award className="h-3.5 w-3.5" />
                        {bestScore}/100
                      </span>
                    </div>

                    <div className="flex gap-2">
                      {isUnlocked ? (
                        <Link
                          href={`/game?level=level-${level.id}`}
                          onClick={onClose}
                          className="pixel-btn pixel-btn-gold flex-1 gap-1.5 px-3 py-2 font-pixel text-[9px]"
                        >
                          <Play className="h-3 w-3 fill-current" />
                          {isCompleted ? "ULANGI" : "MAINKAN"}
                        </Link>
                      ) : (
                        <div className="flex flex-1 items-center justify-center border-2 border-[#081915] bg-black/35 px-2 py-2 text-center text-[10px] text-[#E8D9B7]/65">
                          Lulus Bab {level.id - 1} (&ge; 60)
                        </div>
                      )}

                      {onOpenStudyBook && (
                        <button
                          type="button"
                          onClick={() => onOpenStudyBook(level)}
                          title={`Buka Kitab Materi Bab ${level.id}`}
                          className="pixel-btn pixel-btn-emerald gap-1 px-2.5 py-2 font-pixel text-[9px]"
                        >
                          <BookOpen className="h-3.5 w-3.5 text-[#D5A64A]" />
                          <span>KITAB</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
