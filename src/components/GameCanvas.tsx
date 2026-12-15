"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookMarked,
  Gamepad2,
  Heart,
  Pause,
  ScrollText,
  Volume2,
  VolumeX,
} from "lucide-react";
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
  muted: boolean;
  onToggleMute: () => void;
  onOpenCollection: () => void;
  onOpenPause: () => void;
}

export function GameCanvas({
  levelId,
  initialCollectedIds,
  isStarted,
  muted,
  onToggleMute,
  onOpenCollection,
  onOpenPause,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);
  const initialCollectedRef = useRef<string[]>(initialCollectedIds);

  useEffect(() => {
    initialCollectedRef.current = initialCollectedIds;
  }, [levelId, initialCollectedIds]);

  const [hud, setHud] = useState<HudUpdatePayload>({
    levelId,
    lives: 3,
    maxLives: 3,
    collectedItemIds: initialCollectedIds,
    totalItems: 3,
    statusMessage: "Jelajahi lintasan & kumpulkan 3 artefak sejarah!",
  });
  const [showTouchControls, setShowTouchControls] = useState(false);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      const isCoarse = window.matchMedia("(pointer: coarse)").matches;
      if (isCoarse) {
        setShowTouchControls(true);
      }
    }
  }, []);

  useEffect(() => {
    if (!isStarted) {
      setShowHint(true);
      return;
    }
    const timer = window.setTimeout(() => setShowHint(false), 7000);
    return () => window.clearTimeout(timer);
  }, [isStarted, levelId]);

  useEffect(() => {
    setHud({
      levelId,
      lives: 3,
      maxLives: 3,
      collectedItemIds: initialCollectedRef.current,
      totalItems: 3,
      statusMessage: "Jelajahi lintasan & kumpulkan 3 artefak sejarah!",
    });

    const unsub = gameEvents.on("HUD_UPDATE", (payload) => {
      setHud(payload);
    });

    return () => unsub();
  }, [levelId]);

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
      game.registry.set("initialCollectedIds", initialCollectedRef.current);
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
  }, [isStarted, levelId]);

  const levelConfig = getLevelById(levelId);
  const shortTitle = levelConfig?.title.split(":")[0] ?? `Level ${levelId}`;

  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#081915]">
      {/* Floating Retro HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2.5 sm:p-4">
        {/* Top-Left HUD Panel: Level + Hearts + 3 Artifact Slots */}
        <div className="pointer-events-auto pixel-panel flex flex-wrap items-center gap-2.5 px-3 py-2 sm:gap-3">
          <div className="border-r border-[#D5A64A]/35 pr-2.5">
            <p className="font-pixel text-[9px] text-[#D5A64A]">
              LVL {levelId}
            </p>
            <p className="font-pixel text-[10px] text-[#E8D9B7]">
              {shortTitle}
            </p>
          </div>

          <div
            className="flex items-center gap-1"
            aria-label={`Sisa nyawa ${hud.lives} dari ${hud.maxLives}`}
          >
            {Array.from({ length: hud.maxLives }).map((_, idx) => {
              const active = idx < hud.lives;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition sm:h-4.5 sm:w-4.5 ${
                    active
                      ? "fill-rose-500 text-rose-400 drop-shadow-[0_1px_0_#081915]"
                      : "fill-[#081915] text-[#E8D9B7]/25"
                  }`}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 border-l border-[#D5A64A]/35 pl-2.5">
            <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
            <div className="flex items-center gap-1">
              {Array.from({ length: hud.totalItems }).map((_, idx) => {
                const filled = idx < hud.collectedItemIds.length;
                return (
                  <span
                    key={idx}
                    className={`h-3 w-3 border border-[#081915] transition ${
                      filled
                        ? "bg-[#D5A64A] shadow-[0_0_6px_rgba(213,166,74,0.85)]"
                        : "bg-[#081915]/70"
                    }`}
                  />
                );
              })}
            </div>
            <span className="font-pixel text-[10px] text-[#D5A64A]">
              {hud.collectedItemIds.length}/{hud.totalItems}
            </span>
          </div>
        </div>

        {/* Top-Right Compact Action Bar: 4 buttons only */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? "Aktifkan SFX" : "Matikan SFX"}
            title={muted ? "Aktifkan SFX" : "Matikan SFX"}
            className="pixel-btn pixel-btn-emerald p-2"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 text-[#D5A64A]" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#D5A64A]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowTouchControls((prev) => !prev)}
            title="Tampilkan/Sembunyikan Kontrol Sentuh"
            className={`pixel-btn gap-1.5 px-2.5 py-2 font-pixel text-[9px] ${
              showTouchControls ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
            <span className="hidden md:inline">HP</span>
          </button>

          <button
            type="button"
            onClick={onOpenCollection}
            title="Koleksi Sejarah"
            className="pixel-btn pixel-btn-emerald gap-1.5 px-2.5 py-2 font-pixel text-[9px]"
          >
            <BookMarked className="h-4 w-4 text-[#D5A64A]" />
            <span className="hidden md:inline">KOLEKSI</span>
          </button>

          <button
            type="button"
            onClick={onOpenPause}
            title="Jeda (ESC)"
            className="pixel-btn pixel-btn-parchment gap-1.5 px-2.5 py-2 font-pixel text-[9px]"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden md:inline">JEDA</span>
          </button>
        </div>
      </div>

      {/* Full-Viewport Phaser Mount Container */}
      <div
        ref={containerRef}
        className="h-full w-full [&>canvas]:block"
      />

      {/* Subtle Bottom Control Hint (auto-fades after 7s) */}
      {isStarted && (
        <div
          className={`pointer-events-none absolute bottom-2.5 left-1/2 z-10 hidden -translate-x-1/2 border border-[#D5A64A]/30 bg-[#081915]/75 px-3 py-1 font-pixel text-[9px] text-[#E8D9B7]/85 transition-opacity duration-700 sm:block ${
            showHint ? "opacity-85" : "opacity-0"
          }`}
        >
          A/D atau Panah: Gerak &bull; W/Space: Lompat &bull; ESC: Jeda
        </div>
      )}

      {/* Mobile Touch Controls */}
      <TouchControls
        visible={isStarted && showTouchControls}
        onInputChange={(state) => gameEvents.emit("TOUCH_INPUT", state)}
      />
    </div>
  );
}
