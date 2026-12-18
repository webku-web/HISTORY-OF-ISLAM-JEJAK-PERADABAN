"use client";

import { useState } from "react";
import { CheckCircle2, Lock, X } from "lucide-react";
import { ArtifactDetailModal } from "@/components/ArtifactDetailModal";
import {
  ALL_ARTIFACTS,
  ALL_LEVELS,
  type ArtifactData,
} from "@/data/curriculum";
import type { PlayerProgress } from "@/types/game";

interface HistoricalCollectionProps {
  isOpen: boolean;
  progress: PlayerProgress;
  onClose: () => void;
}

export function HistoricalCollection({
  isOpen,
  progress,
  onClose,
}: HistoricalCollectionProps) {
  const [filterLevel, setFilterLevel] = useState<number | "all">("all");
  const [selectedArtifact, setSelectedArtifact] =
    useState<ArtifactData | null>(null);

  if (!isOpen) return null;

  const collectedSet = new Set(progress.collectedArtifacts);
  const totalCollected = collectedSet.size;

  const filteredArtifacts =
    filterLevel === "all"
      ? ALL_ARTIFACTS
      : ALL_ARTIFACTS.filter((art) => art.levelId === filterLevel);

  const getLevelShortLabel = (levelId: number): string =>
    ALL_LEVELS.find((l) => l.id === levelId)?.shortLabel ?? `Level ${levelId}`;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
        role="dialog"
        aria-modal="true"
        aria-label="Koleksi Sejarah"
      >
        <div className="pixel-panel flex max-h-[92dvh] w-full max-w-5xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
          {/* Sticky Header (1 slim line on short landscape screens) */}
          <div className="flex shrink-0 items-center justify-between border-b-2 border-[#D5A64A]/40 bg-[#0B231E] px-5 py-3.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
            <div className="min-w-0 [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2">
              <p className="font-pixel text-[10px] text-[#D5A64A] [@media(max-height:500px)]:hidden">
                CODEX PERADABAN ABBASIYAH
              </p>
              <h2 className="mt-1 font-pixel text-sm text-white sm:text-base [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
                KOLEKSI SEJARAH ({totalCollected}/15)
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                setSelectedArtifact(null);
                onClose();
              }}
              aria-label="Tutup Koleksi"
              className="pixel-btn pixel-btn-brown p-2 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:p-0"
            >
              <X className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            </button>
          </div>

          {/* Unified Scroll Wrapper on Short Screens (filter bar scrolls away smoothly) */}
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden [@media(max-height:500px)]:block [@media(max-height:500px)]:overflow-y-auto [@media(max-height:500px)]:overscroll-contain">
            {/* Level Filter Tabs */}
            <div className="flex shrink-0 gap-1.5 overflow-x-auto border-b-2 border-[#D5A64A]/25 bg-[#0F3129] px-4 py-2.5 sm:px-5 [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1">
              <button
                type="button"
                onClick={() => setFilterLevel("all")}
                className={`pixel-btn shrink-0 px-3 py-1.5 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[8px] ${
                  filterLevel === "all" ? "pixel-btn-gold" : "pixel-btn-emerald"
                }`}
              >
                SEMUA ({totalCollected}/15)
              </button>

              {ALL_LEVELS.map((lvl) => {
                const lvlCount = lvl.artifacts.filter((a) =>
                  collectedSet.has(a.id)
                ).length;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    onClick={() => setFilterLevel(lvl.id)}
                    className={`pixel-btn shrink-0 px-3 py-1.5 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[8px] ${
                      filterLevel === lvl.id
                        ? "pixel-btn-gold"
                        : "pixel-btn-emerald"
                    }`}
                  >
                    BAB {lvl.id} ({lvlCount}/3)
                  </button>
                );
              })}
            </div>

            {/* Scrollable 15-Artifact Grid */}
            <div className="grid min-h-0 flex-1 gap-3.5 overflow-y-auto overscroll-contain p-4 sm:grid-cols-2 md:grid-cols-3 sm:p-5 [@media(max-height:500px)]:grid-cols-3 sm:[@media(max-height:500px)]:grid-cols-4 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:overflow-visible [@media(max-height:500px)]:p-2.5">
            {filteredArtifacts.map((artifact) => {
              const unlocked = collectedSet.has(artifact.id);
              const levelLabel = getLevelShortLabel(artifact.levelId);

              if (!unlocked) {
                return (
                  <div
                    key={artifact.id}
                    className="flex flex-col items-center justify-center border-3 border-[#081915] bg-[#0B231E] p-4 text-center shadow-[0_4px_0_#071411]"
                  >
                    <div className="relative flex h-20 w-20 items-center justify-center border-2 border-[#081915] bg-black/50">
                      <img
                        src={artifact.imagePath}
                        alt="Artefak terkunci"
                        className="pixelated h-16 w-16 object-contain brightness-0 opacity-30"
                      />
                      <Lock className="absolute h-5 w-5 text-[#D5A64A]/80" />
                    </div>
                    <p className="mt-3 font-pixel text-[10px] text-[#E8D9B7]/70">
                      TERKUNCI
                    </p>
                    <p className="mt-1 text-xs text-[#D5A64A]/85">
                      Jelajahi Level {artifact.levelId} ({levelLabel})
                    </p>
                  </div>
                );
              }

              return (
                <button
                  key={artifact.id}
                  type="button"
                  onClick={() => setSelectedArtifact(artifact)}
                  className="pixel-btn pixel-btn-navy group flex-col p-4 text-center"
                >
                  <div className="relative flex h-20 w-20 items-center justify-center border-2 border-[#081915] bg-[#123B32] p-1.5 shadow-[inset_0_0_0_1px_#D5A64A]">
                    <img
                      src={artifact.imagePath}
                      alt={artifact.name}
                      className="pixelated h-16 w-16 object-contain transition group-hover:scale-105"
                    />
                    <CheckCircle2 className="absolute -top-2 -right-2 h-5 w-5 bg-[#123B32] text-[#D5A64A]" />
                  </div>
                  <p className="mt-2.5 font-pixel text-[9px] text-[#D5A64A]">
                    LEVEL {artifact.levelId} &bull; {levelLabel.toUpperCase()}
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#E8D9B7] group-hover:text-[#D5A64A]">
                    {artifact.name}
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#E8D9B7]/75">
                    {artifact.category}
                  </p>
                  <span className="mt-2 font-pixel text-[9px] text-[#D5A64A]">
                    BUKA DETAIL &rarr;
                  </span>
                </button>
              );
            })}
            </div>
          </div>
        </div>
      </div>

      {/* Full Artifact Detail Modal */}
      <ArtifactDetailModal
        artifact={selectedArtifact}
        actionLabel="KEMBALI KE KOLEKSI"
        onClose={() => setSelectedArtifact(null)}
      />
    </>
  );
}
