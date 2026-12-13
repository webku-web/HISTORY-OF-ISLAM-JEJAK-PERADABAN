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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Level"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#123B32] text-[#E8D9B7] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D5A64A]/30 bg-[#0B231E] px-5 py-4">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              PETA PETUALANGAN
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-white sm:text-xl">
              Pilih Level Peradaban
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Pilih Level"
            className="rounded-lg border border-[#D5A64A]/40 bg-[#123B32] p-2 text-[#E8D9B7] transition hover:border-[#D5A64A] hover:text-[#D5A64A]"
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
                className={`flex flex-col overflow-hidden rounded-2xl border-2 transition ${
                  isUnlocked
                    ? "border-[#D5A64A]/65 bg-[#0B231E]/90 shadow-lg"
                    : "border-[#D5A64A]/20 bg-[#0B231E]/60 opacity-80"
                }`}
              >
                {/* Background Preview */}
                <div className="relative h-32 w-full overflow-hidden bg-[#27364C]">
                  <img
                    src={level.backgroundPath}
                    alt={level.title}
                    className={`h-full w-full object-cover ${
                      isUnlocked ? "" : "grayscale brightness-50"
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B231E] via-[#0B231E]/35 to-transparent" />

                  <div className="absolute top-2.5 left-2.5 rounded-md border border-[#D5A64A]/50 bg-[#123B32]/90 px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
                    LEVEL {level.id}
                  </div>

                  <div className="absolute top-2.5 right-2.5">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-700/90 px-2 py-0.5 text-[10px] font-bold text-white">
                        <CheckCircle2 className="h-3 w-3" />
                        Selesai
                      </span>
                    ) : isUnlocked ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#D5A64A] px-2 py-0.5 text-[10px] font-bold text-[#123B32]">
                        Terbuka
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-[#E8D9B7]/80">
                        <Lock className="h-3 w-3" />
                        Terkunci
                      </span>
                    )}
                  </div>

                  <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-[#E8D9B7]/90">
                    {level.era}
                  </span>
                </div>

                {/* Card Body */}
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      {level.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#D5A64A]">
                      {level.subtitle}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#E8D9B7]/80">
                      {level.description}
                    </p>
                  </div>

                  <div className="mt-4 space-y-3">
                    <div className="flex items-center justify-between rounded-lg border border-[#D5A64A]/20 bg-[#123B32]/65 px-3 py-2 text-xs">
                      <span className="inline-flex items-center gap-1 text-[#E8D9B7]/85">
                        <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
                        {state.collectedItemIds.length}/3 Artefak
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#D5A64A]">
                        <Award className="h-3.5 w-3.5" />
                        {state.bestQuizScore}/100
                      </span>
                    </div>

                    {isUnlocked ? (
                      <Link
                        href={`/game?level=level-${level.id}`}
                        onClick={onClose}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#D5A64A] px-4 py-2.5 font-pixel text-[11px] text-[#123B32] transition hover:brightness-110"
                      >
                        <Play className="h-3.5 w-3.5" />
                        {isCompleted ? "MAINKAN ULANG" : "MULAI LEVEL"}
                      </Link>
                    ) : (
                      <div className="rounded-xl border border-[#D5A64A]/20 bg-black/30 px-3 py-2.5 text-center text-[11px] text-[#E8D9B7]/65">
                        Lulus Kuis Level {level.id - 1} (Skor &ge; 60) untuk
                        membuka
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
