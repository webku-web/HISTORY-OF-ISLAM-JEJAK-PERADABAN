"use client";

import { useEffect, useRef, useState } from "react";
import { BookMarked, Gamepad2, Heart, Pause, ScrollText } from "lucide-react";
import type Phaser from "phaser";
import { TouchControls } from "@/components/TouchControls";
import { getLevelById } from "@/data/levels";
import { createPhaserConfig } from "@/game/config";
import { gameEvents, type HudUpdatePayload } from "@/game/events";
import type { LevelId } from "@/types/game";

interface GameCanvasProps {
  levelId: LevelId;
  initialCollectedIds: string[];
  isStarted: boolean;
  onOpenCollection: () => void;
  onOpenPause: () => void;
}

export function GameCanvas({
  levelId,
  initialCollectedIds,
  isStarted,
  onOpenCollection,
  onOpenPause,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const [hud, setHud] = useState<HudUpdatePayload>({
    levelId,
    lives: 3,
    maxLives: 3,
    collectedItemIds: initialCollectedIds,
    totalItems: 3,
    statusMessage: "Siap menjelajah...",
  });
  const [showTouchControls, setShowTouchControls] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      if (isCoarse) {
        setShowTouchControls(true);
      }
    }
  }, []);

  useEffect(() => {
    setHud({
      levelId,
      lives: 3,
      maxLives: 3,
      collectedItemIds: initialCollectedIds,
      totalItems: 3,
      statusMessage: "Jelajahi lintasan & kumpulkan 3 artefak sejarah!",
    });

    const unsub = gameEvents.on("HUD_UPDATE", (payload) => {
      setHud(payload);
    });

    return () => unsub();
  }, [levelId, initialCollectedIds]);

  useEffect(() => {
    if (!isStarted || !containerRef.current) return;

    let isMounted = true;

    const bootPhaser = async () => {
      const [{ default: PhaserLib }, { GameScene }] = await Promise.all([
        import("phaser"),
        import("@/game/scenes/GameScene"),
      ]);

      if (!isMounted || !containerRef.current) return;

      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }

      const config = createPhaserConfig(PhaserLib, containerRef.current, [GameScene]);
      const game = new PhaserLib.Game(config);
      game.registry.set("levelId", levelId);
      game.registry.set("initialCollectedIds", initialCollectedIds);
      gameRef.current = game;
    };

    bootPhaser();

    return () => {
      isMounted = false;
      if (gameRef.current) {
        gameRef.current.destroy(true);
        gameRef.current = null;
      }
    };
  }, [isStarted, levelId, initialCollectedIds]);

  const levelConfig = getLevelById(levelId);

  return (
    <div className="relative flex h-full w-full max-w-full aspect-video max-h-full items-center justify-center overflow-hidden rounded-xl border border-[#D5A64A]/40 bg-[#123B32] shadow-2xl">
      {/* Compact In-Canvas Top-Left Status Strip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 bg-gradient-to-b from-[#0E2A24]/85 via-[#0E2A24]/45 to-transparent px-3 py-2 sm:px-4">
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3">
          <div className="rounded-lg border border-[#D5A64A]/40 bg-[#123B32]/90 px-2.5 py-1">
            <p className="font-pixel text-[9px] text-[#D5A64A]">
              LEVEL {levelId} • {levelConfig?.title}
            </p>
          </div>

          <div
            className="flex items-center gap-1 rounded-lg border border-[#D5A64A]/40 bg-[#123B32]/90 px-2 py-1"
            aria-label={`Sisa nyawa ${hud.lives} dari ${hud.maxLives}`}
          >
            {Array.from({ length: hud.maxLives }).map((_, idx) => {
              const active = idx < hud.lives;
              return (
                <Heart
                  key={idx}
                  className={`h-3.5 w-3.5 transition sm:h-4 sm:w-4 ${
                    active
                      ? "fill-[#D5A64A] text-[#D5A64A]"
                      : "fill-transparent text-[#E8D9B7]/30"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-[#D5A64A]/40 bg-[#123B32]/90 px-2 py-1 text-xs font-semibold text-[#E8D9B7]">
            <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
            <span className="font-pixel text-[10px] text-[#D5A64A]">
              {hud.collectedItemIds.length}/{hud.totalItems}
            </span>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => setShowTouchControls((prev) => !prev)}
            title="Tampilkan/Sembunyikan Kontrol Sentuh"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold transition ${
              showTouchControls
                ? "border-[#D5A64A] bg-[#D5A64A] text-[#123B32]"
                : "border-[#D5A64A]/40 bg-[#123B32]/90 text-[#E8D9B7] hover:border-[#D5A64A]"
            }`}
          >
            <Gamepad2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Kontrol HP</span>
          </button>

          <button
            type="button"
            onClick={onOpenCollection}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D5A64A]/40 bg-[#123B32]/90 px-2 py-1 text-[11px] font-semibold text-[#E8D9B7] transition hover:border-[#D5A64A]"
          >
            <BookMarked className="h-3.5 w-3.5 text-[#D5A64A]" />
            <span className="hidden md:inline">Koleksi</span>
          </button>

          <button
            type="button"
            onClick={onOpenPause}
            className="inline-flex items-center gap-1 rounded-lg border border-[#D5A64A]/60 bg-[#E8D9B7] px-2 py-1 text-[11px] font-bold text-[#123B32] transition hover:brightness-105"
          >
            <Pause className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Jeda</span>
          </button>
        </div>
      </div>

      {/* Status Toast */}
      {hud.statusMessage && isStarted && (
        <div className="pointer-events-none absolute bottom-2.5 left-1/2 z-10 hidden -translate-x-1/2 rounded-full border border-[#D5A64A]/40 bg-[#0E2A24]/80 px-3.5 py-1 text-[11px] text-[#E8D9B7]/90 sm:block">
          {hud.statusMessage}
        </div>
      )}

      {/* Phaser Mount Container */}
      <div
        ref={containerRef}
        className="h-full w-full [&>canvas]:block [&>canvas]:h-full [&>canvas]:w-full"
      />

      {/* Mobile Touch Controls */}
      <TouchControls
        visible={isStarted && showTouchControls}
        onInputChange={(state) => gameEvents.emit("TOUCH_INPUT", state)}
      />
    </div>
  );
}
