"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Compass, Lock, Play, RotateCcw } from "lucide-react";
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
      <div className="flex h-full w-full items-center justify-center bg-[#081915]">
        <div className="pixel-panel px-6 py-4">
          <p className="font-pixel text-xs text-[#D5A64A]">
            MEMUAT ENGINE PHASER 3...
          </p>
        </div>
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
    setMutedState(toggleMuted());
  }, []);

  return (
    <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#081915]">
      <DynamicGameCanvas
        key={levelId}
        levelId={levelId}
        initialCollectedIds={initialCollectedIds}
        isStarted={hasStarted}
        muted={muted}
        onToggleMute={handleToggleMute}
        onOpenCollection={handleOpenCollection}
        onOpenPause={handleOpenPause}
      />

      {/* 16-bit Level Intro Modal */}
      {!hasStarted && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
          <div className="pixel-panel-parchment w-full max-w-lg p-6">
            <div className="flex items-center justify-between border-b-2 border-[#704B35]/30 pb-3">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#704B35]">
                <Compass className="h-4 w-4" />
                LEVEL {levelId}
              </div>
              <span className="border-2 border-[#081915] bg-[#123B32] px-2.5 py-0.5 font-pixel text-[10px] text-[#D5A64A]">
                {levelConfig?.era}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-extrabold text-[#123B32]">
              {levelConfig?.title}
            </h1>
            <p className="mt-1 text-sm font-bold text-[#704B35]">
              {levelConfig?.subtitle}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#2B1D12]">
              {levelConfig?.description}
            </p>

            <div className="mt-4 border-2 border-[#704B35]/40 bg-white/55 p-3 text-xs">
              <p className="font-pixel text-[10px] text-[#123B32]">
                MISI PENJELAJAHAN:
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-[#2B1D12]">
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
              className="pixel-btn pixel-btn-gold mt-5 w-full gap-2 px-5 py-3 font-pixel text-xs"
            >
              <Play className="h-4 w-4 fill-current" />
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

      {/* 16-bit Pause Modal (includes Quick Level Switcher & Main Menu) */}
      {isPaused && !activeItem && !isGateOpen && !isGameOver && !isCollectionOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel-parchment w-full max-w-sm p-6 text-center">
            <p className="font-pixel text-[10px] text-[#704B35]">GAME DIJEDA</p>
            <h2 className="mt-2 text-xl font-extrabold text-[#123B32]">
              Istirahat Sejenak
            </h2>

            {/* Quick Level Switcher */}
            <div className="mt-4 border-2 border-[#704B35]/35 bg-white/50 p-3">
              <p className="font-pixel text-[9px] text-[#704B35]">
                PINDAH CEPAT LEVEL
              </p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {([1, 2, 3] as LevelId[]).map((id) => {
                  const unlocked = progress.levels[id].unlocked;
                  if (!unlocked) {
                    return (
                      <span
                        key={id}
                        title={`Lulus Level ${id - 1} untuk membuka`}
                        className="inline-flex items-center justify-center gap-1 border-2 border-[#704B35]/30 bg-black/15 px-2 py-2 font-pixel text-[9px] text-[#704B35]/60"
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
                      onClick={() => setIsPaused(false)}
                      className={`pixel-btn px-2 py-2 font-pixel text-[9px] ${
                        id === levelId ? "pixel-btn-gold" : "pixel-btn-navy"
                      }`}
                    >
                      LVL {id}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={handleResumeFromPause}
                className="pixel-btn pixel-btn-gold w-full px-4 py-2.5 font-pixel text-xs"
              >
                LANJUTKAN
              </button>
              <button
                type="button"
                onClick={handleRestartLevel}
                className="pixel-btn pixel-btn-emerald w-full px-4 py-2.5 font-pixel text-[11px]"
              >
                ULANGI POSISI LEVEL
              </button>
              <Link
                href="/"
                className="pixel-btn pixel-btn-brown w-full px-4 py-2.5 font-pixel text-[11px]"
              >
                KEMBALI KE MENU UTAMA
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

      {/* 16-bit Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel-parchment w-full max-w-sm p-6 text-center">
            <p className="font-pixel text-[10px] text-[#704B35]">NYAWA HABIS</p>
            <h2 className="mt-2 text-xl font-extrabold text-[#123B32]">
              Jangan Menyerah!
            </h2>
            <p className="mt-2 text-sm text-[#2B1D12]">
              Artefak yang sudah kamu kumpulkan di level ini tetap tersimpan.
            </p>
            <button
              type="button"
              onClick={handleRestartLevel}
              className="pixel-btn pixel-btn-gold mt-5 w-full gap-2 px-4 py-3 font-pixel text-xs"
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
        <main className="fixed inset-0 flex h-screen w-screen items-center justify-center bg-[#081915]">
          <div className="pixel-panel px-6 py-4">
            <p className="font-pixel text-xs text-[#D5A64A]">
              MEMUAT HALAMAN GAME...
            </p>
          </div>
        </main>
      }
    >
      <GamePageContent />
    </Suspense>
  );
}
