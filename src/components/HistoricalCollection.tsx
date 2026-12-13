"use client";

import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lock,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { HISTORICAL_ITEMS } from "@/data/items";
import { LEVELS } from "@/data/levels";
import type { HistoricalItem, LevelId, PlayerProgress } from "@/types/game";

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
  const [selectedItem, setSelectedItem] = useState<HistoricalItem | null>(null);

  if (!isOpen) return null;

  const totalCollected =
    progress.levels[1].collectedItemIds.length +
    progress.levels[2].collectedItemIds.length +
    progress.levels[3].collectedItemIds.length;

  const isCollected = (item: HistoricalItem): boolean =>
    progress.levels[item.levelId].collectedItemIds.includes(item.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Koleksi Sejarah"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border-2 border-[#D5A64A] bg-[#123B32] text-[#E8D9B7] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#D5A64A]/30 bg-[#0B231E] px-5 py-4">
          <div>
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              ENSIKLOPEDIA PERADABAN
            </p>
            <h2 className="mt-1 text-lg font-extrabold text-[#E8D9B7] sm:text-xl">
              Koleksi Artefak Sejarah ({totalCollected}/9)
            </h2>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedItem(null);
              onClose();
            }}
            aria-label="Tutup Koleksi"
            className="rounded-lg border border-[#D5A64A]/40 bg-[#123B32] p-2 text-[#E8D9B7] transition hover:border-[#D5A64A] hover:text-[#D5A64A]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {selectedItem ? (
            <div className="rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] p-5 text-[#2B1D12] sm:p-6">
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="mb-4 inline-flex items-center gap-1.5 rounded-lg border border-[#704B35]/35 bg-white/60 px-3 py-1.5 text-xs font-bold text-[#123B32] transition hover:bg-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Kembali ke Daftar Koleksi
              </button>

              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border-2 border-[#D5A64A] bg-[#123B32] p-2">
                  <img
                    src={selectedItem.imagePath}
                    alt={selectedItem.title}
                    className="h-24 w-24 object-contain"
                    style={{ imageRendering: "pixelated" }}
                  />
                </div>
                <div className="text-center sm:text-left">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <span className="rounded-full bg-[#704B35] px-2.5 py-0.5 text-[11px] font-bold text-[#E8D9B7]">
                      {selectedItem.category}
                    </span>
                    <span className="rounded-full border border-[#704B35]/30 bg-white/60 px-2.5 py-0.5 text-[11px] font-semibold text-[#704B35]">
                      {selectedItem.era}
                    </span>
                  </div>
                  <h3 className="mt-2 text-2xl font-extrabold text-[#123B32]">
                    {selectedItem.title}
                  </h3>
                  <p className="text-sm font-semibold text-[#704B35]">
                    {selectedItem.subtitle}
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed sm:text-[15px]">
                {selectedItem.description}
              </p>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-[#704B35]/25 bg-white/55 p-4">
                  <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#704B35]">
                    <Users className="h-3.5 w-3.5" />
                    TOKOH TERKAIT
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs font-medium text-[#2B1D12] sm:text-sm">
                    {selectedItem.keyFigures.map((figure) => (
                      <li key={figure}>{figure}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-[#704B35]/25 bg-white/55 p-4">
                  <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#704B35]">
                    <Sparkles className="h-3.5 w-3.5" />
                    FAKTA KUNCI
                  </div>
                  <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-[#2B1D12] sm:text-sm">
                    {selectedItem.keyFacts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-4 rounded-xl border-l-4 border-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]">
                <p className="font-pixel text-[10px] text-[#D5A64A]">
                  NILAI ISLAM MODERAT: {selectedItem.moderateValue.label}
                </p>
                <p className="mt-1 text-xs leading-relaxed sm:text-sm">
                  {selectedItem.moderateValue.explanation}
                </p>
              </div>

              <div className="mt-4 rounded-xl border border-[#704B35]/25 bg-white/45 p-3.5">
                <div className="flex items-center gap-1.5 font-pixel text-[10px] text-[#704B35]">
                  <BookOpen className="h-3.5 w-3.5" />
                  REFERENSI SUMBER SEJARAH
                </div>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs text-[#2B1D12]/85">
                  {selectedItem.sources.map((src) => (
                    <li key={src}>{src}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {LEVELS.map((level) => {
                const items = HISTORICAL_ITEMS.filter(
                  (item) => item.levelId === (level.id as LevelId)
                );
                return (
                  <section key={level.id}>
                    <div className="mb-3 flex items-center justify-between border-b border-[#D5A64A]/25 pb-2">
                      <div>
                        <p className="font-pixel text-[10px] text-[#D5A64A]">
                          LEVEL {level.id} • {level.era}
                        </p>
                        <h3 className="text-base font-bold text-[#E8D9B7]">
                          {level.title}
                        </h3>
                      </div>
                      <span className="font-pixel text-[10px] text-[#E8D9B7]/80">
                        {progress.levels[level.id].collectedItemIds.length}/3
                      </span>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-3">
                      {items.map((item) => {
                        const unlocked = isCollected(item);
                        if (!unlocked) {
                          return (
                            <div
                              key={item.id}
                              className="flex flex-col items-center justify-center rounded-xl border border-[#D5A64A]/20 bg-[#0B231E]/75 p-4 text-center"
                            >
                              <div className="relative flex h-20 w-20 items-center justify-center rounded-lg bg-black/40">
                                <img
                                  src={item.imagePath}
                                  alt="Artefak belum ditemukan"
                                  className="h-16 w-16 object-contain brightness-0 opacity-35"
                                  style={{ imageRendering: "pixelated" }}
                                />
                                <Lock className="absolute h-5 w-5 text-[#D5A64A]/75" />
                              </div>
                              <p className="mt-3 text-xs font-bold text-[#E8D9B7]/65">
                                Belum Ditemukan
                              </p>
                              <p className="mt-0.5 text-[11px] text-[#D5A64A]/80">
                                Jelajahi Level {item.levelId}
                              </p>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setSelectedItem(item)}
                            className="group flex flex-col items-center rounded-xl border border-[#D5A64A]/50 bg-[#27364C]/70 p-4 text-center transition hover:border-[#D5A64A] hover:bg-[#27364C]"
                          >
                            <div className="relative flex h-20 w-20 items-center justify-center rounded-lg border border-[#D5A64A]/30 bg-[#123B32] p-1.5">
                              <img
                                src={item.imagePath}
                                alt={item.title}
                                className="h-16 w-16 object-contain transition group-hover:scale-105"
                                style={{ imageRendering: "pixelated" }}
                              />
                              <CheckCircle2 className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-[#123B32] text-[#D5A64A]" />
                            </div>
                            <p className="mt-3 text-sm font-bold text-[#E8D9B7] group-hover:text-[#D5A64A]">
                              {item.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-[#E8D9B7]/75">
                              {item.category}
                            </p>
                            <span className="mt-2 font-pixel text-[9px] text-[#D5A64A]">
                              LIHAT MATERI &rarr;
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
