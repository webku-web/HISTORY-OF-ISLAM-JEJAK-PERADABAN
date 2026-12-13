"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Award,
  BookMarked,
  Compass,
  HelpCircle,
  Map,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { CreditsModal } from "@/components/CreditsModal";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { LevelSelection } from "@/components/LevelSelection";
import { LEVELS } from "@/data/levels";
import { isMuted, toggleMuted } from "@/lib/audio";
import {
  createDefaultProgress,
  getProgress,
  resetProgress,
} from "@/lib/storage";
import type { LevelId, PlayerProgress } from "@/types/game";

export function MainMenu() {
  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [muted, setMutedState] = useState(false);
  const [showLevelSelect, setShowLevelSelect] = useState(false);
  const [showCollection, setShowCollection] = useState(false);
  const [showCredits, setShowCredits] = useState(false);

  useEffect(() => {
    setProgress(getProgress());
    setMutedState(isMuted());
  }, []);

  const totalCollected =
    progress.levels[1].collectedItemIds.length +
    progress.levels[2].collectedItemIds.length +
    progress.levels[3].collectedItemIds.length;

  const hasPlayed = totalCollected > 0 || progress.totalScore > 0 || progress.levels[1].attempts > 0;
  const allCompleted =
    progress.levels[1].completed &&
    progress.levels[2].completed &&
    progress.levels[3].completed;

  const highestUnlockedLevel: LevelId = progress.levels[3].unlocked
    ? 3
    : progress.levels[2].unlocked
      ? 2
      : 1;

  const targetLevel: LevelId = progress.levels[progress.lastPlayedLevel]?.unlocked
    ? progress.lastPlayedLevel
    : highestUnlockedLevel;

  const handleToggleMute = () => {
    const nextMuted = toggleMuted();
    setMutedState(nextMuted);
  };

  const handleResetProgress = () => {
    const fresh = resetProgress();
    setProgress(fresh);
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-4 py-10">
      {/* Fullscreen Background Image */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/backgrounds/bg-level-1.jpeg')" }}
        aria-hidden="true"
      />

      {/* Emerald Gradient Dimming Overlay */}
      <div
        className="absolute inset-0 bg-gradient-to-b from-[#0B231E]/90 via-[#123B32]/80 to-[#0B231E]/95"
        aria-hidden="true"
      />

      {/* Top-Right Mute/Unmute SFX Button */}
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <button
          type="button"
          onClick={handleToggleMute}
          aria-label={muted ? "Aktifkan Suara SFX" : "Matikan Suara SFX"}
          className="inline-flex items-center gap-2 rounded-xl border border-[#D5A64A]/50 bg-[#0B231E]/85 px-3 py-2 text-xs font-semibold text-[#E8D9B7] backdrop-blur-xs transition hover:border-[#D5A64A] hover:text-[#D5A64A]"
        >
          {muted ? (
            <>
              <VolumeX className="h-4 w-4 text-[#D5A64A]" />
              <span>SFX Mati</span>
            </>
          ) : (
            <>
              <Volume2 className="h-4 w-4 text-[#D5A64A]" />
              <span>SFX Aktif</span>
            </>
          )}
        </button>
      </div>

      {/* Main Ornamental Card */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl border-2 border-[#D5A64A]/70 bg-[#0B231E]/80 p-6 text-center shadow-2xl backdrop-blur-sm sm:p-10">
        {/* Corner Islamic-inspired geometric gold accents */}
        <div className="pointer-events-none absolute top-3 left-3 h-5 w-5 border-t-2 border-l-2 border-[#D5A64A]" />
        <div className="pointer-events-none absolute top-3 right-3 h-5 w-5 border-t-2 border-r-2 border-[#D5A64A]" />
        <div className="pointer-events-none absolute bottom-3 left-3 h-5 w-5 border-b-2 border-l-2 border-[#D5A64A]" />
        <div className="pointer-events-none absolute right-3 bottom-3 h-5 w-5 border-r-2 border-b-2 border-[#D5A64A]" />

        <div className="inline-flex items-center gap-2 rounded-full border border-[#D5A64A]/50 bg-[#123B32] px-4 py-1.5 font-pixel text-[10px] text-[#D5A64A]">
          <Compass className="h-3.5 w-3.5" />
          SKI MADRASAH ALIYAH KELAS XI • DAULAH ABBASIYAH
        </div>

        <h1 className="mt-6 font-pixel text-2xl leading-snug tracking-wide text-[#D5A64A] drop-shadow sm:text-4xl">
          HISTORY OF ISLAM
        </h1>
        <p className="mt-1 font-pixel text-sm tracking-widest text-[#E8D9B7] sm:text-lg">
          JEJAK PERADABAN
        </p>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#E8D9B7]/90 sm:text-base">
          Jelajahi masa keemasan ilmu pengetahuan Daulah Abbasiyah dari Baghdad
          hingga warisan peradaban global sambil menggali nilai-nilai Islam
          Moderat (<em>Wasathiyah</em>).
        </p>

        {/* Mini Progress Summary */}
        {hasPlayed && (
          <div className="mx-auto mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-xl border border-[#D5A64A]/40 bg-[#123B32]/90 px-4 py-2 text-xs font-semibold text-[#E8D9B7]">
            <span>
              Artefak:{" "}
              <strong className="text-[#D5A64A]">{totalCollected}/9</strong>
            </span>
            <span className="text-[#D5A64A]/50">&bull;</span>
            <span>
              Skor Total:{" "}
              <strong className="text-[#D5A64A]">
                {progress.totalScore}/300
              </strong>
            </span>
            {allCompleted && (
              <>
                <span className="text-[#D5A64A]/50">&bull;</span>
                <Link
                  href="/result"
                  className="inline-flex items-center gap-1 text-[#D5A64A] underline underline-offset-2 hover:brightness-110"
                >
                  <Award className="h-3.5 w-3.5" />
                  Hasil Akhir
                </Link>
              </>
            )}
          </div>
        )}

        {/* Primary Menu Buttons */}
        <div className="mx-auto mt-7 flex max-w-md flex-col gap-3">
          <Link
            href={`/game?level=level-${targetLevel}`}
            className="inline-flex w-full items-center justify-center gap-2.5 rounded-xl border-2 border-[#D5A64A] bg-[#D5A64A] px-6 py-3.5 font-pixel text-xs text-[#123B32] shadow-lg transition hover:brightness-110 sm:text-sm"
          >
            <Play className="h-4 w-4 fill-current" />
            {hasPlayed ? "LANJUTKAN PETUALANGAN" : "MULAI PETUALANGAN"}
          </Link>

          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setShowLevelSelect(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5A64A]/50 bg-[#27364C]/90 px-4 py-3 text-sm font-bold text-[#E8D9B7] transition hover:border-[#D5A64A] hover:bg-[#27364C]"
            >
              <Map className="h-4 w-4 text-[#D5A64A]" />
              Pilih Level
            </button>

            <button
              type="button"
              onClick={() => setShowCollection(true)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#D5A64A]/50 bg-[#123B32]/90 px-4 py-3 text-sm font-bold text-[#E8D9B7] transition hover:border-[#D5A64A] hover:bg-[#123B32]"
            >
              <BookMarked className="h-4 w-4 text-[#D5A64A]" />
              Koleksi Sejarah
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowCredits(true)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#E8D9B7]/25 bg-[#704B35]/75 px-4 py-2.5 text-sm font-semibold text-[#E8D9B7] transition hover:border-[#D5A64A]"
          >
            <HelpCircle className="h-4 w-4 text-[#D5A64A]" />
            Panduan &amp; Kredit
          </button>
        </div>
      </div>

      {/* Modals */}
      <LevelSelection
        isOpen={showLevelSelect}
        levels={LEVELS}
        progress={progress}
        onClose={() => setShowLevelSelect(false)}
      />

      <HistoricalCollection
        isOpen={showCollection}
        progress={progress}
        onClose={() => setShowCollection(false)}
      />

      <CreditsModal
        isOpen={showCredits}
        onClose={() => setShowCredits(false)}
        onResetProgress={handleResetProgress}
      />
    </div>
  );
}
