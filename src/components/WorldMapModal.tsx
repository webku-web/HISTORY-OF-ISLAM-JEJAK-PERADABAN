"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookOpen,
  Check,
  Lock,
  Play,
  ScrollText,
} from "lucide-react";
import { getLevelCurriculum } from "@/data/curriculum";
import { playStep } from "@/lib/audio";
import type { PlayerProgress } from "@/types/game";

export interface WorldMapModalProps {
  isOpen: boolean;
  progress: PlayerProgress;
  currentLevelId?: number;
  onClose: () => void;
  onSelectLevel: (levelId: number) => void;
  onOpenStudyBook: (levelId: number) => void;
}

interface MapNode {
  id: number;
  x: number;
  y: number;
  label: string;
}

const MAP_NODES: MapNode[] = [
  { id: 1, x: 15.0, y: 66.5, label: "1. Baghdad" },
  { id: 2, x: 35.8, y: 45.5, label: "2. Bayt al-Hikmah" },
  { id: 3, x: 50.5, y: 72.5, label: "3. Sains & Medis" },
  { id: 4, x: 65.2, y: 45.8, label: "4. Ilmu Agama" },
  { id: 5, x: 78.5, y: 66.5, label: "5. Warisan Dunia" },
];

type Point = [number, number];

// Road waypoints between consecutive chapters (in % of 16:9 map)
const ROAD_SEGMENTS: Record<number, Point[]> = {
  1: [
    [15.0, 66.5],
    [22.8, 52.8],
    [25.5, 46.5],
    [29.8, 43.5],
    [35.8, 45.5],
  ],
  2: [
    [35.8, 45.5],
    [42.2, 47.0],
    [43.0, 52.0],
    [39.5, 58.0],
    [37.2, 65.5],
    [37.8, 71.5],
    [44.0, 74.5],
    [50.5, 72.5],
  ],
  3: [
    [50.5, 72.5],
    [44.0, 74.5],
    [37.8, 71.5],
    [37.5, 64.5],
    [40.5, 56.5],
    [43.8, 49.0],
    [49.0, 46.5],
    [55.0, 43.8],
    [61.2, 45.8],
    [65.2, 45.8],
  ],
  4: [
    [65.2, 45.8],
    [61.8, 47.5],
    [64.0, 50.5],
    [69.5, 51.2],
    [74.5, 54.5],
    [76.5, 60.0],
    [78.5, 66.5],
  ],
};

function getNodeById(id: number): MapNode {
  return MAP_NODES.find((n) => n.id === id) ?? MAP_NODES[0];
}

function buildRoute(fromId: number, toId: number): Point[] {
  if (fromId === toId) {
    const n = getNodeById(fromId);
    return [[n.x, n.y]];
  }

  const points: Point[] = [];
  if (fromId < toId) {
    for (let seg = fromId; seg < toId; seg++) {
      const segPts = ROAD_SEGMENTS[seg] ?? [];
      segPts.forEach((pt, idx) => {
        if (points.length > 0 && idx === 0) return;
        points.push(pt);
      });
    }
  } else {
    for (let seg = fromId - 1; seg >= toId; seg--) {
      const segPts = [...(ROAD_SEGMENTS[seg] ?? [])].reverse();
      segPts.forEach((pt, idx) => {
        if (points.length > 0 && idx === 0) return;
        points.push(pt);
      });
    }
  }
  return points;
}

const FRAME_POSITIONS = [
  "0% 0%", // 0: idle 1
  "16.6667% 0%", // 1: idle 2
  "33.3333% 0%", // 2: run 1
  "50% 0%", // 3: run 2
  "66.6667% 0%", // 4: run 3
  "83.3333% 0%", // 5: run 4
];

const WALK_SPEED_UNITS_PER_SEC = 25;

export function WorldMapModal({
  isOpen,
  progress,
  currentLevelId,
  onClose,
  onSelectLevel,
  onOpenStudyBook,
}: WorldMapModalProps) {
  const highestUnlocked = useMemo(() => {
    const list = progress.unlockedLevels;
    return list.length > 0 ? list[list.length - 1] : 1;
  }, [progress.unlockedLevels]);

  const initialLevel = useMemo(() => {
    if (
      currentLevelId &&
      currentLevelId >= 1 &&
      currentLevelId <= 5 &&
      progress.levels[currentLevelId]?.unlocked
    ) {
      return currentLevelId;
    }
    return highestUnlocked;
  }, [currentLevelId, highestUnlocked, progress.levels]);

  const [charLevelId, setCharLevelId] = useState<number>(initialLevel);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(initialLevel);
  const [charPos, setCharPos] = useState<{ x: number; y: number }>(() => {
    const n = getNodeById(initialLevel);
    return { x: n.x, y: n.y };
  });
  const [isWalking, setIsWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [spriteFrame, setSpriteFrame] = useState<number>(0);

  const rafRef = useRef<number | null>(null);
  const stepSoundTimerRef = useRef<number>(0);

  // Reset position when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const startNode = getNodeById(initialLevel);
    setCharLevelId(initialLevel);
    setSelectedLevelId(initialLevel);
    setCharPos({ x: startNode.x, y: startNode.y });
    setIsWalking(false);
    setFacingLeft(false);
    setSpriteFrame(0);
  }, [isOpen, initialLevel]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Sprite frame cycle: idle (0 <-> 1) when stopped, run (2..5) when walking
  useEffect(() => {
    if (!isOpen) return;
    if (isWalking) {
      let runIdx = 2;
      setSpriteFrame(2);
      const id = window.setInterval(() => {
        runIdx = runIdx >= 5 ? 2 : runIdx + 1;
        setSpriteFrame(runIdx);
      }, 110);
      return () => window.clearInterval(id);
    } else {
      let idleIdx = 0;
      setSpriteFrame(0);
      const id = window.setInterval(() => {
        idleIdx = idleIdx === 0 ? 1 : 0;
        setSpriteFrame(idleIdx);
      }, 420);
      return () => window.clearInterval(id);
    }
  }, [isOpen, isWalking]);

  const walkToLevel = useCallback(
    (targetId: number) => {
      const isTargetUnlocked = Boolean(
        targetId === 1 || progress.levels[targetId]?.unlocked
      );
      setSelectedLevelId(targetId);

      if (!isTargetUnlocked || targetId === charLevelId) {
        return;
      }

      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const route = buildRoute(charLevelId, targetId);
      if (route.length < 2) {
        const dest = getNodeById(targetId);
        setCharPos({ x: dest.x, y: dest.y });
        setCharLevelId(targetId);
        return;
      }

      // Compute cumulative segment distances
      const segLengths: number[] = [];
      let totalDist = 0;
      for (let i = 0; i < route.length - 1; i++) {
        const dx = route[i + 1][0] - route[i][0];
        const dy = route[i + 1][1] - route[i][1];
        const len = Math.hypot(dx, dy);
        segLengths.push(len);
        totalDist += len;
      }

      setIsWalking(true);
      playStep();
      let traveled = 0;
      let lastTime = performance.now();
      stepSoundTimerRef.current = 0;

      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        traveled += WALK_SPEED_UNITS_PER_SEC * dt;
        stepSoundTimerRef.current += dt;
        if (stepSoundTimerRef.current >= 0.24) {
          stepSoundTimerRef.current = 0;
          playStep();
        }

        if (traveled >= totalDist) {
          const endPt = route[route.length - 1];
          setCharPos({ x: endPt[0], y: endPt[1] });
          setCharLevelId(targetId);
          setIsWalking(false);
          rafRef.current = null;
          return;
        }

        let acc = 0;
        for (let i = 0; i < segLengths.length; i++) {
          const len = segLengths[i];
          if (traveled <= acc + len || i === segLengths.length - 1) {
            const t = len > 0 ? (traveled - acc) / len : 0;
            const [x1, y1] = route[i];
            const [x2, y2] = route[i + 1];
            const dx = x2 - x1;
            if (Math.abs(dx) > 0.1) {
              setFacingLeft(dx < 0);
            }
            setCharPos({
              x: x1 + dx * t,
              y: y1 + (y2 - y1) * t,
            });
            break;
          }
          acc += len;
        }

        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [charLevelId, progress.levels]
  );

  // Keyboard navigation on World Map (Left/Right between unlocked levels, Enter to launch, Esc to close)
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }

      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        const nextId = Math.min(5, selectedLevelId + 1);
        if (nextId !== selectedLevelId) {
          walkToLevel(nextId);
        }
        return;
      }

      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        const prevId = Math.max(1, selectedLevelId - 1);
        if (prevId !== selectedLevelId) {
          walkToLevel(prevId);
        }
        return;
      }

      if (e.key === "Enter") {
        const unlocked = Boolean(
          selectedLevelId === 1 || progress.levels[selectedLevelId]?.unlocked
        );
        if (unlocked && !isWalking) {
          e.preventDefault();
          onSelectLevel(selectedLevelId);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isOpen,
    selectedLevelId,
    isWalking,
    progress.levels,
    walkToLevel,
    onSelectLevel,
    onClose,
  ]);

  if (!isOpen) return null;

  const selectedLevelData = getLevelCurriculum(selectedLevelId);
  const selectedState = progress.levels[selectedLevelId];
  const isSelectedUnlocked = Boolean(
    selectedLevelId === 1 || selectedState?.unlocked
  );
  const isSelectedCompleted = Boolean(selectedState?.completed);
  const selectedBestScore =
    progress.levelScores[selectedLevelId] ?? selectedState?.bestQuizScore ?? 0;
  const selectedArtifactCount = selectedLevelData.artifacts.filter((a) =>
    progress.collectedArtifacts.includes(a.id)
  ).length;

  const totalCompletedLevels = progress.completedLevels.length;
  const totalArtifacts = progress.collectedArtifacts.length;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-2 bg-[#071411]/95 p-2 sm:gap-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Peta Perjalanan Peradaban"
    >
      {/* Strict 16:9 Map Viewport Container (auto-scales to fit 1366x768 & 1920x1080 cleanly) */}
      <div
        className="relative aspect-video overflow-hidden border-3 border-[#081915] bg-[#123B32] shadow-[inset_0_0_0_2px_#D5A64A,0_6px_0_#071411]"
        style={{
          width: "min(100%, 1160px, calc((100vh - 148px) * 16 / 9))",
        }}
      >
        {/* World Map Background */}
        <img
          src="/assets/ui/world-map-bg.jpeg"
          alt="Peta Dunia Peradaban Islam 5 Bab"
          className="pixelated h-full w-full object-fill select-none"
          draggable={false}
        />

        {/* Floating Header Bar in Upper 12% Open Area */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-2 sm:p-3">
          <div className="pointer-events-auto pixel-panel flex flex-wrap items-center gap-2 px-3 py-1.5 sm:gap-3">
            <h2 className="font-pixel text-[10px] text-[#D5A64A] sm:text-xs">
              PETA PERJALANAN PERADABAN
            </h2>
            <span className="hidden text-[#D5A64A]/50 sm:inline">|</span>
            <span className="font-pixel text-[9px] text-[#E8D9B7]">
              {totalCompletedLevels}/5 BAB SELESAI &bull; {totalArtifacts}/15
              ARTEFAK
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="pointer-events-auto pixel-btn pixel-btn-brown gap-1.5 px-3 py-1.5 font-pixel text-[10px]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>KEMBALI</span>
          </button>
        </div>

        {/* SVG Road Path Overlay */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {[1, 2, 3, 4].map((segIdx) => {
            const pts = ROAD_SEGMENTS[segIdx];
            const pointsAttr = pts.map(([x, y]) => `${x},${y}`).join(" ");
            const targetLevelId = segIdx + 1;
            const segUnlocked = Boolean(progress.levels[targetLevelId]?.unlocked);

            return (
              <g key={segIdx}>
                {segUnlocked && (
                  <polyline
                    points={pointsAttr}
                    fill="none"
                    stroke="rgba(8, 25, 21, 0.72)"
                    strokeWidth="1.25"
                    strokeDasharray="1.8 1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                <polyline
                  points={pointsAttr}
                  fill="none"
                  stroke={segUnlocked ? "#F5D06B" : "rgba(112, 75, 53, 0.45)"}
                  strokeWidth={segUnlocked ? "0.75" : "0.65"}
                  strokeDasharray="1.8 1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            );
          })}
        </svg>

        {/* 5 Chapter Node Pins */}
        {MAP_NODES.map((node) => {
          const lvlState = progress.levels[node.id];
          const isUnlocked = Boolean(node.id === 1 || lvlState?.unlocked);
          const isCompleted = Boolean(lvlState?.completed);
          const isSelected = selectedLevelId === node.id;

          return (
            <div
              key={node.id}
              className="absolute z-20"
              style={{
                left: `${node.x}%`,
                top: `${node.y}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              <button
                type="button"
                onClick={() => walkToLevel(node.id)}
                aria-label={`${node.label} (${
                  isCompleted
                    ? "Selesai"
                    : isUnlocked
                      ? "Terbuka"
                      : "Terkunci"
                })`}
                className="group relative flex flex-col items-center focus:outline-none"
              >
                {/* Selected Gold Ring */}
                {isSelected && (
                  <span className="pointer-events-none absolute -inset-1.5 rounded-full border-2 border-[#F5D06B] shadow-[0_0_12px_rgba(245,208,107,0.9)]" />
                )}

                {/* Pulse Aura for Active Unlocked Node */}
                {isUnlocked && !isCompleted && (
                  <span className="pointer-events-none absolute -inset-1 animate-ping rounded-full bg-[#D5A64A]/40" />
                )}

                {/* 16-bit Circular Node Pin */}
                <span
                  className={`relative flex h-8 w-8 items-center justify-center rounded-full border-2 shadow-[0_3px_0_#081915] transition group-hover:scale-110 sm:h-9 sm:w-9 ${
                    isCompleted
                      ? "border-[#D5A64A] bg-[#123B32] text-[#D5A64A]"
                      : isUnlocked
                        ? "border-[#081915] bg-gradient-to-b from-[#F5D06B] to-[#C8932F] text-[#081915]"
                        : "border-[#081915] bg-[#4A3B31] text-[#E8D9B7]/75"
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4 stroke-[3]" />
                  ) : isUnlocked ? (
                    <span className="font-pixel text-xs font-bold">
                      {node.id}
                    </span>
                  ) : (
                    <Lock className="h-3.5 w-3.5" />
                  )}
                </span>

                {/* Compact City Ribbon Below Pin */}
                <span className="mt-1 whitespace-nowrap border border-[#D5A64A]/70 bg-[#0B231E]/90 px-1.5 py-0.5 font-pixel text-[8px] text-[#E8D9B7] shadow-[0_2px_0_#071411] sm:text-[9px]">
                  {node.label}
                </span>
              </button>
            </div>
          );
        })}

        {/* Animated Walking Player Character on Map */}
        <div
          className="pointer-events-none absolute z-30"
          style={{
            left: `${charPos.x}%`,
            top: `${charPos.y}%`,
            transform: `translate(-50%, -88%) scaleX(${facingLeft ? -1 : 1})`,
          }}
          aria-hidden="true"
        >
          <div
            className="pixelated h-14 w-14 drop-shadow-[0_3px_0_rgba(7,20,17,0.85)] sm:h-16 sm:w-16 md:h-20 md:w-20"
            style={{
              backgroundImage: "url('/assets/characters/player-sheet.png')",
              backgroundRepeat: "no-repeat",
              backgroundSize: "700% 100%",
              backgroundPosition: FRAME_POSITIONS[spriteFrame] ?? "0% 0%",
            }}
          />
        </div>
      </div>

      {/* Bottom Selected Chapter Info Dock */}
      <div
        className="pixel-panel-parchment flex w-full flex-col items-stretch justify-between gap-2.5 px-4 py-2.5 sm:flex-row sm:items-center sm:gap-4 sm:px-5"
        style={{
          maxWidth: "min(100%, 1160px, calc((100vh - 148px) * 16 / 9))",
        }}
      >
        {/* Left: Chapter Badge + Title + Subtitle / Lock Notice */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="border-2 border-[#081915] bg-[#123B32] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
              BAB {selectedLevelData.id} &bull; {selectedLevelData.era}
            </span>
            {isSelectedCompleted && (
              <span className="border border-[#081915] bg-emerald-700 px-1.5 py-0.5 font-pixel text-[8px] text-white">
                SELESAI
              </span>
            )}
            {!isSelectedUnlocked && (
              <span className="border border-[#081915] bg-[#704B35] px-1.5 py-0.5 font-pixel text-[8px] text-[#E8D9B7]">
                TERKUNCI
              </span>
            )}
          </div>
          <h3 className="mt-1 truncate text-sm font-extrabold text-[#123B32] sm:text-base">
            {selectedLevelData.title}
          </h3>
          <p className="truncate text-xs text-[#704B35]">
            {isSelectedUnlocked
              ? selectedLevelData.subtitle
              : `Selesaikan Bab ${selectedLevelId - 1} (skor minimal 60) untuk membuka bab ini.`}
          </p>
        </div>

        {/* Center: Chapter Progress Stats */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1.5 border-2 border-[#704B35]/40 bg-white/75 px-2.5 py-1.5">
            <Award className="h-4 w-4 text-[#704B35]" />
            <div>
              <p className="font-pixel text-[8px] text-[#704B35]">SKOR</p>
              <p className="font-pixel text-[10px] text-[#123B32]">
                {selectedBestScore}/100
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 border-2 border-[#704B35]/40 bg-white/75 px-2.5 py-1.5">
            <ScrollText className="h-4 w-4 text-[#704B35]" />
            <div>
              <p className="font-pixel text-[8px] text-[#704B35]">ARTEFAK</p>
              <p className="font-pixel text-[10px] text-[#123B32]">
                {selectedArtifactCount}/3
              </p>
            </div>
          </div>
        </div>

        {/* Right: Action Buttons */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenStudyBook(selectedLevelId)}
            className="pixel-btn pixel-btn-emerald gap-1.5 px-3 py-2 font-pixel text-[9px] sm:text-[10px]"
          >
            <BookOpen className="h-3.5 w-3.5 text-[#D5A64A]" />
            <span>KITAB MATERI</span>
          </button>

          <button
            type="button"
            disabled={!isSelectedUnlocked || isWalking}
            onClick={() => onSelectLevel(selectedLevelId)}
            className="pixel-btn pixel-btn-gold gap-1.5 px-4 py-2 font-pixel text-[9px] sm:text-[10px]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>
              {isWalking
                ? "BERJALAN..."
                : `MULAI BAB ${selectedLevelId}`}
            </span>
          </button>
        </div>
      </div>

      {/* Subtle hint */}
      <p className="hidden font-pixel text-[9px] text-[#E8D9B7]/65 sm:block">
        Klik node bab di peta atau gunakan Panah Kiri/Kanan + Enter
      </p>
    </div>
  );
}
