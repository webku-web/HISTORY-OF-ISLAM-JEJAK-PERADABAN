"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Compass,
  Lock,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { HistoricalPopup } from "@/components/HistoricalPopup";
import { QuizModal } from "@/components/QuizModal";
import { getItemById } from "@/data/items";
import { getLevelById } from "@/data/levels";
import { gameEvents } from "@/game/events";
import { isMuted, toggleMuted } from "@/lib/audio";
import { createDefaultProgress, getProgress, markItemCollected } from "@/lib/storage";
import type { HistoricalItem, LevelId, PlayerProgress } from "@/types/game";

const DynamicGameCanvas = dynamic(
  () => import("@/components/GameCanvas").then((mod) => mod.GameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex aspect-video h-full max-h-full max-w-full items-center justify-center rounded-xl border border-[#D5A64A]/40 bg-[#123B32]">
        <p className="font-pixel text-xs text-[#D5A64A]">MEMUAT ENGINE PHASER 3...</p>
      </div>
    ),
  }
);

function parseLevelParam(raw: string | null): LevelId {
  if (raw === "level-2" || raw === "2") return 2;
  if (raw === "level-3" || raw === "3") return 3;
  return 1;
}

function GamePageContent() {
  const searchParams = useSearchParams();
  const levelId = useMemo(
    () => parseLevelParam(searchParams.get("level")),
    [searchParams]
  );

  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [hasStarted, setHasStarted] = useState(false);
  const [activeItem, setActiveItem] = useState<HistoricalItem | null>(null);
  const [isGateOpen, setIsGateOpen] = useState(false);
  const [quizInstanceKey, setQuizInstanceKey] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isCollectionOpen, setIsCollectionOpen] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const [muted, setMutedState] = useState(false);

  const levelConfig = getLevelById(levelId);
  const initialCollectedIds = useMemo(
    () => progress.levels[levelId].collectedItemIds,
    [progress, levelId]
  );

  useEffect(() => {
    setProgress(getProgress());
    setMutedState(isMuted());
    setHasStarted(false);
    setActiveItem(null);
    setIsGateOpen(false);
    setIsPaused(false);
    setIsCollectionOpen(false);
    setIsGameOver(false);
  }, [levelId]);

  useEffect(() => {
    const unsubItem = gameEvents.on("ITEM_COLLECTED", ({ levelId: lvl, itemId }) => {
      const updated = markItemCollected(lvl, itemId);
      setProgress(updated);
      const found = getItemById(itemId) ?? null;
      setActiveItem(found);
    });

    const unsubGate = gameEvents.on("GATE_REACHED", () => {
      setQuizInstanceKey((prev) => prev + 1);
      setIsGateOpen(true);
    });

    const unsubPause = gameEvents.on("PAUSE_TOGGLED", ({ paused }) => {
      setIsPaused(paused);
    });

    const unsubGameOver = gameEvents.on("GAME_OVER", () => {
      setIsGameOver(true);
    });

    return () => {
      unsubItem();
      unsubGate();
      unsubPause();
      unsubGameOver();
    };
  }, []);

  const handleCloseItemPopup = useCallback(() => {
    setActiveItem(null);
    gameEvents.emit("RESUME_GAME", undefined);
  }, []);

  const handleOpenPause = useCallback(() => {
    setIsPaused(true);
    gameEvents.emit("PAUSE_GAME", undefined);
  }, []);

  const handleResumeFromPause = useCallback(() => {
    setIsPaused(false);
    gameEvents.emit("RESUME_GAME", undefined);
  }, []);

  const handleOpenCollection = useCallback(() => {
    setIsCollectionOpen(true);
    gameEvents.emit("PAUSE_GAME", undefined);
  }, []);

  const handleCloseCollection = useCallback(() => {
    setIsCollectionOpen(false);
    if (!isGateOpen && !activeItem && !isPaused && !isGameOver) {
      gameEvents.emit("RESUME_GAME", undefined);
    }
  }, [isGateOpen, activeItem, isPaused, isGameOver]);

  const handleRestartLevel = useCallback(() => {
    setIsGameOver(false);
    setIsPaused(false);
    setIsGateOpen(false);
    gameEvents.emit("RESTART_LEVEL", undefined);
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = toggleMuted();
    setMutedState(next);
  }, []);

  return (
    <main className="flex h-screen w-screen flex-col overflow-hidden bg-[#0E2A24]">
      {/* Compact Top Navigation Bar (max 56px) */}
      <header className="flex h-13 max-h-14 shrink-0 items-center justify-between border-b border-[#D5A64A]/25 bg-[#123B32]/95 px-3 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#D5A64A]/40 bg-[#27364C]/80 px-2.5 py-1.5 text-xs font-semibold text-[#E8D9B7] transition hover:border-[#D5A64A]"
          >
            <ArrowLeft className="h-3.5 w-3.5 text-[#D5A64A]" />
            <span>Menu Utama</span>
          </Link>

          <span className="hidden font-pixel text-[11px] text-[#D5A64A] md:inline">
            HISTORY OF ISLAM • JEJAK PERADABAN
          </span>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={muted ? "Aktifkan SFX" : "Matikan SFX"}
            className="inline-flex items-center gap-1 rounded-md border border-[#D5A64A]/35 bg-[#27364C]/75 px-2 py-1 text-[11px] font-semibold text-[#E8D9B7] transition hover:border-[#D5A64A]"
          >
            {muted ? (
              <VolumeX className="h-3.5 w-3.5 text-[#D5A64A]" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-[#D5A64A]" />
            )}
          </button>

          {([1, 2, 3] as LevelId[]).map((id) => {
            const unlocked = progress.levels[id].unlocked;
            if (!unlocked) {
              return (
                <span
                  key={id}
                  title={`Lulus Level ${id - 1} untuk membuka`}
                  className="inline-flex items-center gap-1 rounded-md border border-[#D5A64A]/20 bg-black/30 px-2.5 py-1 font-pixel text-[10px] text-[#E8D9B7]/45"
                >
                  <Lock className="h-2.5 w-2.5" />
                  LVL {id}
                </span>
              );
            }

            return (
              <Link
                key={id}
                href={`/game?level=level-${id}`}
                className={`rounded-md border px-2.5 py-1 font-pixel text-[10px] transition ${
                  id === levelId
                    ? "border-[#D5A64A] bg-[#D5A64A] text-[#123B32]"
                    : "border-[#D5A64A]/35 bg-[#27364C]/70 text-[#E8D9B7] hover:border-[#D5A64A]"
                }`}
              >
                LVL {id}
              </Link>
            );
          })}
        </div>
      </header>

      {/* Center 16:9 Canvas Area */}
      <section className="flex min-h-0 flex-1 items-center justify-center px-3 py-2 sm:px-6 sm:py-3">
        <DynamicGameCanvas
          levelId={levelId}
          initialCollectedIds={initialCollectedIds}
          isStarted={hasStarted}
          onOpenCollection={handleOpenCollection}
          onOpenPause={handleOpenPause}
        />
      </section>

      {/* Compact Control Hint Footer */}
      <footer className="shrink-0 pb-2 text-center text-[11px] text-[#E8D9B7]/75">
        Kontrol: <span className="text-[#D5A64A]">A / D</span> atau{" "}
        <span className="text-[#D5A64A]">Panah Kiri/Kanan</span> bergerak •{" "}
        <span className="text-[#D5A64A]">W / Space / Panah Atas</span> lompat •{" "}
        <span className="text-[#D5A64A]">ESC</span> jeda
      </footer>

      {/* Level Intro Modal */}
      {!hasStarted && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-lg rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] p-6 text-[#123B32] shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#704B35]">
                <Compass className="h-4 w-4" />
                LEVEL {levelId}
              </div>
              <span className="rounded-full bg-[#123B32] px-2.5 py-0.5 text-[11px] font-bold text-[#D5A64A]">
                {levelConfig?.era}
              </span>
            </div>
            <h1 className="mt-2 text-2xl font-extrabold">
              {levelConfig?.title}
            </h1>
            <p className="mt-1 text-sm font-semibold text-[#704B35]">
              {levelConfig?.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed">
              {levelConfig?.description}
            </p>
            <div className="mt-4 rounded-xl border border-[#704B35]/25 bg-white/55 p-3 text-xs">
              <p className="font-bold text-[#123B32]">Misi Penjelajahan:</p>
              <ul className="mt-1 list-disc space-y-1 pl-4">
                <li>Kumpulkan 3 artefak sejarah di sepanjang lintasan.</li>
                <li>Hindari batu &amp; celah jurang (3 kesempatan nyawa).</li>
                <li>
                  Capai <strong>Knowledge Gate</strong> di ujung lintasan untuk
                  menjawab 5 soal kuis.
                </li>
              </ul>
            </div>
            <button
              type="button"
              onClick={() => setHasStarted(true)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-5 py-3 font-pixel text-xs text-[#D5A64A] transition hover:brightness-110"
            >
              <Play className="h-4 w-4" />
              MULAI LEVEL {levelId}
            </button>
          </div>
        </div>
      )}

      {/* Historical Artifact Popup */}
      <HistoricalPopup item={activeItem} onClose={handleCloseItemPopup} />

      {/* Knowledge Gate Quiz Modal */}
      <QuizModal
        key={`${levelId}-${quizInstanceKey}`}
        isOpen={isGateOpen}
        levelId={levelId}
        onProgressUpdated={setProgress}
        onOpenCollection={() => setIsCollectionOpen(true)}
      />

      {/* Pause Modal */}
      {isPaused && !activeItem && !isGateOpen && !isGameOver && !isCollectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] p-6 text-center text-[#123B32] shadow-2xl">
            <p className="font-pixel text-xs text-[#704B35]">GAME DIJEDA</p>
            <h2 className="mt-2 text-xl font-extrabold">Istirahat Sejenak</h2>
            <div className="mt-5 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleResumeFromPause}
                className="rounded-xl bg-[#123B32] px-4 py-2.5 font-pixel text-xs text-[#D5A64A]"
              >
                LANJUTKAN
              </button>
              <button
                type="button"
                onClick={handleRestartLevel}
                className="rounded-xl border border-[#123B32] px-4 py-2.5 text-sm font-bold text-[#123B32]"
              >
                Ulangi Posisi Level
              </button>
              <Link
                href="/"
                className="rounded-xl border border-[#704B35]/40 px-4 py-2.5 text-sm font-semibold text-[#704B35]"
              >
                Kembali ke Menu Utama
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Historical Collection Modal */}
      <HistoricalCollection
        isOpen={isCollectionOpen}
        progress={progress}
        onClose={handleCloseCollection}
      />

      {/* Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-sm rounded-2xl border-2 border-[#D5A64A] bg-[#E8D9B7] p-6 text-center text-[#123B32] shadow-2xl">
            <p className="font-pixel text-xs text-[#704B35]">NYAWA HABIS</p>
            <h2 className="mt-2 text-xl font-extrabold">Jangan Menyerah!</h2>
            <p className="mt-2 text-sm">
              Artefak yang sudah kamu kumpulkan di level ini tetap tersimpan.
            </p>
            <button
              type="button"
              onClick={handleRestartLevel}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#123B32] px-4 py-3 font-pixel text-xs text-[#D5A64A]"
            >
              <RotateCcw className="h-4 w-4" />
              ULANGI LEVEL {levelId}
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default function GamePage() {
  return (
    <Suspense
      fallback={
        <main className="flex h-screen w-screen items-center justify-center bg-[#0E2A24]">
          <p className="font-pixel text-xs text-[#D5A64A]">MEMUAT HALAMAN GAME...</p>
        </main>
      }
    >
      <GamePageContent />
    </Suspense>
  );
}
