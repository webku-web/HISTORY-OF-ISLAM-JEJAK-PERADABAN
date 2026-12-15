"use client";

import Link from "next/link";
import { Award, CheckCircle2, Lock, Play, ScrollText, X } from "lucide-react";
import type { LevelConfig, PlayerProgress } from "@/types/game";

interface LevelSelectionProps {
  isOpen: boolean;
  levels: LevelConfig[];
  progress: PlayerProgress;
  onClose: () => void;
}

export function LevelSelection({
  isOpen,
  levels,
  progress,
  onClose,
}: LevelSelectionProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Level"
    >
      <div className="pixel-panel flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden">
        <div className="flex items-center justify-between border-b-2 border-[#D5A64A]/40 bg-[#0B231E] px-5 py-3.5">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              PETA PETUALANGAN
            </p>
            <h2 className="mt-1 font-pixel text-sm text-white sm:text-base">
              PILIH STAGE PERADABAN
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

        <div className="grid flex-1 gap-4 overflow-y-auto p-5 sm:grid-cols-3 sm:p-6">
          {levels.map((level) => {
            const state = progress.levels[level.id];
            const isUnlocked = state.unlocked;
            const isCompleted = state.completed;

            return (
              <div
                key={level.id}
                className={`flex flex-col border-3 border-[#081915] bg-[#0B231E] shadow-[0_4px_0_#071411] ${
                  isUnlocked
                    ? "ring-2 ring-[#D5A64A]/80"
                    : "opacity-80"
                }`}
              >
                {/* Background Preview */}
                <div className="relative h-32 w-full overflow-hidden border-b-2 border-[#081915] bg-[#27364C]">
                  <img
                    src={level.backgroundPath}
                    alt={level.title}
                    className={`pixelated h-full w-full object-cover ${
                      isUnlocked ? "" : "grayscale brightness-50"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#081915] via-transparent to-transparent" />

                  <div className="absolute top-2 left-2 border-2 border-[#081915] bg-[#123B32] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
                    STAGE {level.id}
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

                  <span className="pixel-text-shadow absolute bottom-2 left-2 font-pixel text-[9px] text-[#E8D9B7]">
                    {level.era}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {level.title}
                    </h3>
                    <p className="mt-1 text-xs font-semibold text-[#D5A64A]">
                      {level.subtitle}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#E8D9B7]/85">
                      {level.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between border-2 border-[#081915] bg-[#123B32] px-3 py-2 text-xs">
                      <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#E8D9B7]">
                        <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
                        {state.collectedItemIds.length}/3
                      </span>
                      <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#D5A64A]">
                        <Award className="h-3.5 w-3.5" />
                        {state.bestQuizScore}/100
                      </span>
                    </div>

                    {isUnlocked ? (
                      <Link
                        href={`/game?level=level-${level.id}`}
                        onClick={onClose}
                        className="pixel-btn pixel-btn-gold w-full gap-2 px-4 py-2.5 font-pixel text-[10px]"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {isCompleted ? "MAINKAN ULANG" : "MULAI STAGE"}
                      </Link>
                    ) : (
                      <div className="border-2 border-[#081915] bg-black/35 px-3 py-2.5 text-center text-[11px] text-[#E8D9B7]/70">
                        Lulus Kuis Level {level.id - 1} (Skor &ge; 60)
                      </div>
                    )}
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
