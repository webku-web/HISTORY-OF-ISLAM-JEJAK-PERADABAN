"use client";

import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  Gamepad2,
  Heart,
  Maximize2,
  Minimize2,
  Pause,
  ScrollText,
  Users,
  Volume2,
  VolumeX,
} from "lucide-react";
import type Phaser from "phaser";
import { TouchControls } from "@/components/TouchControls";
import { getLevelCurriculum } from "@/data/curriculum";
import { createPhaserConfig } from "@/game/config";
import {
  gameEvents,
  type HudUpdatePayload,
  type NearbyInteractable,
} from "@/game/events";

interface GameCanvasProps {
  levelId: number;
  initialCollectedIds: string[];
  initialTalkedNpcIds: string[];
  isAnyModalOpen: boolean;
  muted: boolean;
  onToggleMute: () => void;
  onOpenStudyBook: () => void;
  onOpenPause: () => void;
}

export function GameCanvas({
  levelId,
  initialCollectedIds,
  initialTalkedNpcIds,
  isAnyModalOpen,
  muted,
  onToggleMute,
  onOpenStudyBook,
  onOpenPause,
}: GameCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const gameRef = useRef<Phaser.Game | null>(null);

  const initialCollectedRef = useRef<string[]>(initialCollectedIds);
  const initialTalkedRef = useRef<string[]>(initialTalkedNpcIds);
  const isModalOpenRef = useRef<boolean>(isAnyModalOpen);

  useEffect(() => {
    initialCollectedRef.current = initialCollectedIds;
  }, [levelId, initialCollectedIds]);

  useEffect(() => {
    initialTalkedRef.current = initialTalkedNpcIds;
  }, [levelId, initialTalkedNpcIds]);

  useEffect(() => {
    isModalOpenRef.current = isAnyModalOpen;
    if (gameRef.current) {
      gameRef.current.registry.set("isPaused", isAnyModalOpen);
    }
    gameEvents.emit("SET_MODAL_PAUSED", { paused: isAnyModalOpen });

    if (!isAnyModalOpen && typeof document !== "undefined") {
      (document.activeElement as HTMLElement | null)?.blur();
    }
  }, [isAnyModalOpen]);

  const levelData = getLevelCurriculum(levelId);

  const [hud, setHud] = useState<HudUpdatePayload>({
    levelId,
    lives: 3,
    maxLives: 3,
    collectedItemIds: initialCollectedIds,
    totalItems: levelData.artifacts.length,
    talkedNpcIds: initialTalkedNpcIds,
    totalNpcs: levelData.npcs.length,
  });
  const [nearby, setNearby] = useState<NearbyInteractable | null>(null);
  const [gateToast, setGateToast] = useState<string | null>(null);
  const [showTouchControls, setShowTouchControls] = useState(false);
  const [showHint, setShowHint] = useState(true);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      if (window.matchMedia("(pointer: coarse)").matches) {
        setShowTouchControls(true);
      }
    }
    if (
      typeof document !== "undefined" &&
      typeof document.documentElement?.requestFullscreen === "function"
    ) {
      setCanFullscreen(true);
      const onFsChange = () => {
        setIsFullscreen(Boolean(document.fullscreenElement));
      };
      document.addEventListener("fullscreenchange", onFsChange);
      return () => document.removeEventListener("fullscreenchange", onFsChange);
    }
  }, []);

  const handleToggleFullscreen = () => {
    if (typeof document === "undefined") return;
    try {
      if (!document.fullscreenElement) {
        void document.documentElement.requestFullscreen().catch(() => {});
      } else {
        void document.exitFullscreen().catch(() => {});
      }
    } catch {
      // Ignore fullscreen errors on unsupported browsers
    }
  };

  useEffect(() => {
    if (isAnyModalOpen) return;
    const timer = window.setTimeout(() => setShowHint(false), 7500);
    return () => window.clearTimeout(timer);
  }, [isAnyModalOpen, levelId]);

  useEffect(() => {
    setHud({
      levelId,
      lives: 3,
      maxLives: 3,
      collectedItemIds: initialCollectedRef.current,
      totalItems: levelData.artifacts.length,
      talkedNpcIds: initialTalkedRef.current,
      totalNpcs: levelData.npcs.length,
    });
    setNearby(null);

    const unsubHud = gameEvents.on("HUD_UPDATE", (payload) => {
      setHud(payload);
    });
    const unsubNearby = gameEvents.on("NEARBY_INTERACTABLE", (item) => {
      setNearby(item);
    });
    const unsubGateHint = gameEvents.on(
      "GATE_LOCKED_HINT",
      ({ collectedCount, totalItems }) => {
        setGateToast(
          `Kumpulkan 3 Artefak Sejarah (${collectedCount}/${totalItems}) terlebih dahulu untuk membuka Knowledge Gate!`
        );
        window.setTimeout(() => setGateToast(null), 3200);
      }
    );

    const unsubSceneReady = gameEvents.on("SCENE_READY", () => {
      if (gameRef.current) {
        gameRef.current.registry.set("isPaused", isModalOpenRef.current);
      }
      gameEvents.emit("SET_MODAL_PAUSED", { paused: isModalOpenRef.current });
      if (!isModalOpenRef.current && typeof document !== "undefined") {
        (document.activeElement as HTMLElement | null)?.blur();
      }
    });

    return () => {
      unsubHud();
      unsubNearby();
      unsubGateHint();
      unsubSceneReady();
    };
  }, [levelId, levelData.artifacts.length, levelData.npcs.length]);

  // Mount Phaser Game ONLY when levelId changes (never recreates on modal/item updates)
  useEffect(() => {
    if (!containerRef.current) return;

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

      const config = createPhaserConfig(PhaserLib, containerRef.current, [
        GameScene,
      ]);
      const game = new PhaserLib.Game(config);
      game.registry.set("levelId", levelId);
      game.registry.set("initialCollectedIds", initialCollectedRef.current);
      game.registry.set("initialTalkedNpcIds", initialTalkedRef.current);
      game.registry.set("isPaused", isModalOpenRef.current);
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
  }, [levelId]);

  return (
    <div className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#081915]">
      {/* Floating Retro HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2.5 sm:p-4">
        {/* Top-Left HUD Panel: Bab + Hearts + Artefak X/3 + Cendekiawan X/2 */}
        <div className="pointer-events-auto pixel-panel flex flex-wrap items-center gap-2.5 px-3 py-2 sm:gap-3">
          <div className="border-r border-[#D5A64A]/35 pr-2.5">
            <p className="font-pixel text-[9px] text-[#D5A64A]">
              BAB {levelData.id}
            </p>
            <p className="font-pixel text-[10px] text-[#E8D9B7]">
              {levelData.shortLabel}
            </p>
          </div>

          {/* Hearts */}
          <div
            className="flex items-center gap-1"
            aria-label={`Sisa nyawa ${hud.lives} dari ${hud.maxLives}`}
          >
            {Array.from({ length: hud.maxLives }).map((_, idx) => {
              const active = idx < hud.lives;
              return (
                <Heart
                  key={idx}
                  className={`h-4 w-4 transition ${
                    active
                      ? "fill-rose-500 text-rose-400 drop-shadow-[0_1px_0_#081915]"
                      : "fill-[#081915] text-[#E8D9B7]/25"
                  }`}
                />
              );
            })}
          </div>

          {/* Artefak X/3 */}
          <div className="flex items-center gap-1.5 border-l border-[#D5A64A]/35 pl-2.5">
            <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
            <div className="hidden items-center gap-1 sm:flex">
              {Array.from({ length: hud.totalItems }).map((_, idx) => {
                const filled = idx < hud.collectedItemIds.length;
                return (
                  <span
                    key={idx}
                    className={`h-2.5 w-2.5 border border-[#081915] transition ${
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

          {/* Cendekiawan X/2 */}
          <div
            className="flex items-center gap-1.5 border-l border-[#D5A64A]/35 pl-2.5"
            title="Cendekiawan yang sudah diajak berdialog"
          >
            <Users className="h-3.5 w-3.5 text-[#D5A64A]" />
            <span className="font-pixel text-[10px] text-[#E8D9B7]">
              {hud.talkedNpcIds.length}/{hud.totalNpcs}
            </span>
          </div>
        </div>

        {/* Top-Right Compact Action Bar */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenStudyBook}
            title="Buka Kitab Materi (Tombol M)"
            className="pixel-btn pixel-btn-gold gap-1.5 px-2.5 py-2 font-pixel text-[9px]"
          >
            <BookOpen className="h-4 w-4" />
            <span className="hidden sm:inline">KITAB MATERI</span>
          </button>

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
            className={`pixel-btn gap-1 px-2 py-2 font-pixel text-[9px] ${
              showTouchControls ? "pixel-btn-gold" : "pixel-btn-emerald"
            }`}
          >
            <Gamepad2 className="h-4 w-4" />
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
              title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
              className="pixel-btn pixel-btn-emerald p-2"
            >
              {isFullscreen ? (
                <Minimize2 className="h-4 w-4 text-[#D5A64A]" />
              ) : (
                <Maximize2 className="h-4 w-4 text-[#D5A64A]" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPause}
            title="Menu / Jeda (ESC)"
            className="pixel-btn pixel-btn-parchment gap-1.5 px-2.5 py-2 font-pixel text-[9px]"
          >
            <Pause className="h-4 w-4" />
            <span className="hidden md:inline">JEDA</span>
          </button>
        </div>
      </div>

      {/* Friendly Gate Locked Toast */}
      {gateToast && (
        <div className="pointer-events-none fixed top-18 left-1/2 z-30 -translate-x-1/2 px-4">
          <div className="pixel-panel-parchment px-4 py-2 text-center text-xs font-bold text-[#123B32]">
            {gateToast}
          </div>
        </div>
      )}

      {/* Full-Viewport Phaser Mount Container */}
      <div ref={containerRef} className="h-full w-full [&>canvas]:block" />

      {/* Subtle Bottom Control Hint */}
      {!isAnyModalOpen && (
        <div
          className={`pointer-events-none absolute bottom-2.5 left-1/2 z-10 hidden -translate-x-1/2 border border-[#D5A64A]/30 bg-[#081915]/75 px-3 py-1 font-pixel text-[9px] text-[#E8D9B7]/85 transition-opacity duration-700 sm:block ${
            showHint ? "opacity-85" : "opacity-0"
          }`}
        >
          A/D: Gerak &bull; Space: Lompat &bull; E: Bicara/Gerbang &bull; M:
          Kitab &bull; ESC: Jeda
        </div>
      )}

      {/* Mobile Touch Controls + Contextual Interact Button */}
      <TouchControls
        visible={!isAnyModalOpen && showTouchControls}
        nearbyInteractable={!isAnyModalOpen ? nearby : null}
        onInputChange={(state) => gameEvents.emit("TOUCH_INPUT", state)}
        onInteract={() => gameEvents.emit("TRIGGER_INTERACT", undefined)}
      />
    </div>
  );
}
