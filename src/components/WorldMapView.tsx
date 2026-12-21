"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Award,
  BookMarked,
  BookOpen,
  Check,
  Lock,
  Maximize2,
  Minimize2,
  Music,
  Play,
  ScrollText,
  Trophy,
  Volume2,
  VolumeX,
} from "lucide-react";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { StudyBookModal } from "@/components/StudyBookModal";
import {
  getLevelCurriculum,
  type LevelCurriculumData,
} from "@/data/curriculum";
import { isMuted, playLevelComplete, playStep, toggleMuted } from "@/lib/audio";
import { createDefaultProgress, getProgress } from "@/lib/storage";
import type { PlayerProgress } from "@/types/game";
import {
  getFullscreenElement,
  isFullscreenSupported,
  subscribeFullscreen,
  toggleFullscreen,
} from "@/utils/fullscreen";
import { preloadLevelAssets } from "@/utils/assetPreloader";
import {
  isBgmMuted,
  setBgmDucked,
  subscribeBgmMute,
  toggleBgmMuted,
} from "@/utils/bgmManager";
import { subscribeToRoom } from "@/utils/classroomService";
import {
  getClassroomSession,
  type ClassroomSessionState,
} from "@/utils/classroomSession";

interface MapNode {
  id: number;
  x: number;
  y: number;
  label: string;
}

// Positioned safely above the bottom parchment card (y <= 69%) while keeping landmarks unobstructed
const MAP_NODES: MapNode[] = [
  { id: 1, x: 15.0, y: 66.0, label: "1. Baghdad" },
  { id: 2, x: 35.8, y: 48.0, label: "2. Bayt al-Hikmah" },
  { id: 3, x: 50.5, y: 69.0, label: "3. Sains & Medis" },
  { id: 4, x: 65.2, y: 48.0, label: "4. Ilmu Agama" },
  { id: 5, x: 79.0, y: 67.5, label: "5. Warisan Dunia" },
];

type Point = [number, number];

const ROAD_SEGMENTS: Record<number, Point[]> = {
  1: [
    [15.0, 66.0],
    [22.8, 53.0],
    [25.5, 47.5],
    [29.8, 45.0],
    [35.8, 48.0],
  ],
  2: [
    [35.8, 48.0],
    [42.2, 48.0],
    [43.0, 52.5],
    [39.5, 58.0],
    [37.5, 64.5],
    [39.0, 69.0],
    [44.5, 70.5],
    [50.5, 69.0],
  ],
  3: [
    [50.5, 69.0],
    [44.5, 70.5],
    [39.0, 69.0],
    [38.0, 63.5],
    [40.8, 56.5],
    [43.8, 49.5],
    [49.0, 47.0],
    [55.0, 45.0],
    [61.2, 47.0],
    [65.2, 48.0],
  ],
  4: [
    [65.2, 48.0],
    [62.2, 49.8],
    [64.5, 52.2],
    [69.8, 53.0],
    [74.5, 56.2],
    [76.8, 61.5],
    [79.0, 67.5],
  ],
};

// Static atmospheric decoration coordinates (zero Math.random() for hydration safety)
const SEA_GLINTS = [
  { left: "86.5%", top: "73.5%", delay: "0s", duration: "2.9s" },
  { left: "91.8%", top: "76.2%", delay: "1.1s", duration: "3.4s" },
  { left: "88.2%", top: "80.5%", delay: "2.0s", duration: "2.6s" },
  { left: "94.5%", top: "68.5%", delay: "0.6s", duration: "3.1s" },
];

const DESERT_DUST = [
  { left: "18%", top: "42%", delay: "0s", duration: "7.5s" },
  { left: "31%", top: "60%", delay: "2.1s", duration: "8.2s" },
  { left: "44%", top: "36%", delay: "4.0s", duration: "6.8s" },
  { left: "58%", top: "63%", delay: "1.2s", duration: "7.9s" },
  { left: "71%", top: "38%", delay: "3.3s", duration: "8.6s" },
  { left: "26%", top: "75%", delay: "5.0s", duration: "7.1s" },
  { left: "62%", top: "76%", delay: "2.7s", duration: "8.0s" },
];

function getNodeById(id: number): MapNode {
  return MAP_NODES.find((n) => n.id === id) ?? MAP_NODES[0];
}

function parseValidLevel(raw: string | null): number | null {
  if (!raw) return null;
  const n = Number.parseInt(raw.replace(/^level-/i, ""), 10);
  if (Number.isInteger(n) && n >= 1 && n <= 5) return n;
  return null;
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

const WALK_SPEED_UNITS_PER_SEC = 20;

export function WorldMapView() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const fromParam = useMemo(
    () => parseValidLevel(searchParams.get("from")),
    [searchParams]
  );
  const toParam = useMemo(
    () => parseValidLevel(searchParams.get("to")),
    [searchParams]
  );
  const currentParam = useMemo(
    () => parseValidLevel(searchParams.get("current")),
    [searchParams]
  );
  const unlockedParam = searchParams.get("unlocked") === "1";
  const isClassroomParam = searchParams.get("mode") === "classroom";

  const hasAutoTravel = Boolean(
    fromParam !== null && toParam !== null && fromParam !== toParam
  );

  const initialNodeId =
    hasAutoTravel && fromParam !== null ? fromParam : (currentParam ?? 1);

  const [classroomSession, setClassroomSession] =
    useState<ClassroomSessionState | null>(null);
  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [muted, setMutedState] = useState(false);
  const [bgmMuted, setBgmMutedState] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [charLevelId, setCharLevelId] = useState<number>(initialNodeId);
  const [selectedLevelId, setSelectedLevelId] = useState<number>(initialNodeId);
  const [charPos, setCharPos] = useState<{ x: number; y: number }>(() => {
    const n = getNodeById(initialNodeId);
    return { x: n.x, y: n.y };
  });
  const [isWalking, setIsWalking] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [spriteFrame, setSpriteFrame] = useState<number>(0);

  // Holds the newly unlocked node visually locked during the first 500ms of auto-travel
  const [pendingUnlockNodeId, setPendingUnlockNodeId] = useState<number | null>(
    () => (hasAutoTravel && unlockedParam && toParam !== null ? toParam : null)
  );
  // Tracks node temporarily unlocked via ?from=X&to=Y&unlocked=1 (including direct URL testing)
  const [visualUnlockedNodeId, setVisualUnlockedNodeId] = useState<
    number | null
  >(null);

  const [unlockToast, setUnlockToast] = useState<string | null>(null);
  const [toastVisible, setToastVisible] = useState(false);
  const [poppingNodeId, setPoppingNodeId] = useState<number | null>(null);
  const [showCollection, setShowCollection] = useState(false);
  const [studyBookLevel, setStudyBookLevel] =
    useState<LevelCurriculumData | null>(null);

  const rafRef = useRef<number | null>(null);
  const stepSoundTimerRef = useRef<number>(0);

  const animateWalkAlongRoute = useCallback(
    (startId: number, targetId: number, onArrived?: () => void) => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }

      const route = buildRoute(startId, targetId);
      if (route.length < 2) {
        const dest = getNodeById(targetId);
        setCharPos({ x: dest.x, y: dest.y });
        setCharLevelId(targetId);
        setSelectedLevelId(targetId);
        setIsWalking(false);
        onArrived?.();
        return;
      }

      const segLengths: number[] = [];
      let totalDist = 0;
      for (let i = 0; i < route.length - 1; i++) {
        const dx = route[i + 1][0] - route[i][0];
        const dy = route[i + 1][1] - route[i][1];
        const len = Math.hypot(dx, dy);
        segLengths.push(len);
        totalDist += len;
      }

      setCharPos({ x: route[0][0], y: route[0][1] });
      setIsWalking(true);
      playStep();

      let traveled = 0;
      let lastTime: number | null = null;
      stepSoundTimerRef.current = 0;

      const tick = (now: number) => {
        if (lastTime === null) {
          lastTime = now;
          rafRef.current = window.requestAnimationFrame(tick);
          return;
        }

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
          setSelectedLevelId(targetId);
          setIsWalking(false);
          rafRef.current = null;
          onArrived?.();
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
            if (Math.abs(dx) > 0.05) {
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
    []
  );

  // Hydrate progress & run StrictMode-safe auto-travel choreography or normal placement
  useEffect(() => {
    let cancelled = false;
    const timers: number[] = [];

    let loaded: PlayerProgress;
    if (isClassroomParam) {
      const session = getClassroomSession();
      if (!session) {
        router.replace("/kelas");
        return;
      }
      setClassroomSession(session);
      loaded = session.progress;
    } else {
      setClassroomSession(null);
      loaded = getProgress();
    }
    setProgress(loaded);
    setMutedState(isMuted());

    // Scenario B: Auto-travel choreography (?from=X&to=Y&unlocked=1|0)
    if (hasAutoTravel && fromParam !== null && toParam !== null) {
      const startNode = getNodeById(fromParam);
      setCharLevelId(fromParam);
      setSelectedLevelId(fromParam);
      setCharPos({ x: startNode.x, y: startNode.y });
      setIsWalking(false);

      if (unlockedParam) {
        setPendingUnlockNodeId(toParam);
        setPoppingNodeId(null);
        setUnlockToast(null);
        setToastVisible(false);
      } else {
        setPendingUnlockNodeId(null);
      }

      const destCurriculum = getLevelCurriculum(toParam);

      // t = 500ms: Padlock unlocks with golden glow + road lights up + temporary toast
      const unlockTimer = window.setTimeout(() => {
        if (cancelled) return;
        setPendingUnlockNodeId(null);
        setVisualUnlockedNodeId(toParam);
        if (unlockedParam) {
          playLevelComplete();
          setPoppingNodeId(toParam);
          setUnlockToast(
            `Bab ${toParam}: ${destCurriculum.shortLabel} Terbuka!`
          );
          setToastVisible(true);
        }
      }, 500);
      timers.push(unlockTimer);

      // t = 900ms: Character starts running smoothly along waypoints to destination
      const walkTimer = window.setTimeout(() => {
        if (cancelled) return;
        animateWalkAlongRoute(fromParam, toParam, () => {
          if (cancelled) return;
          setPoppingNodeId(toParam);
          if (typeof window !== "undefined") {
            window.history.replaceState(
              null,
              "",
              isClassroomParam ? "/map?mode=classroom" : "/map"
            );
          }
          // Fade out toast smoothly ~1.8s after arrival and unmount cleanly
          const fadeTimer = window.setTimeout(() => {
            if (cancelled) return;
            setToastVisible(false);
          }, 1500);
          const clearTimer = window.setTimeout(() => {
            if (cancelled) return;
            setPoppingNodeId(null);
            setUnlockToast(null);
          }, 2050);
          timers.push(fadeTimer, clearTimer);
        });
      }, 900);
      timers.push(walkTimer);

      return () => {
        cancelled = true;
        timers.forEach((id) => window.clearTimeout(id));
        if (rafRef.current !== null) {
          window.cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
        }
      };
    }

    // Scenario A: Normal entry or return from Pause Menu (?current=X)
    const highestUnlocked =
      loaded.unlockedLevels[loaded.unlockedLevels.length - 1] ?? 1;
    const startId =
      currentParam !== null && loaded.levels[currentParam]?.unlocked
        ? currentParam
        : highestUnlocked;
    const node = getNodeById(startId);
    setCharLevelId(startId);
    setSelectedLevelId(startId);
    setCharPos({ x: node.x, y: node.y });
    setPendingUnlockNodeId(null);

    return () => {
      cancelled = true;
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [
    hasAutoTravel,
    fromParam,
    toParam,
    currentParam,
    unlockedParam,
    isClassroomParam,
    router,
    animateWalkAlongRoute,
  ]);

  // If teacher ends the classroom session while student is on the map, redirect cleanly to live leaderboard
  useEffect(() => {
    if (!isClassroomParam || !classroomSession?.roomId) return;
    const unsub = subscribeToRoom(classroomSession.roomId, (room) => {
      if (room && room.status === "ended") {
        router.replace(
          `/kelas/papan?room=${encodeURIComponent(classroomSession.roomId)}`
        );
      }
    });
    return () => unsub();
  }, [isClassroomParam, classroomSession?.roomId, router]);

  useEffect(() => {
    setBgmMutedState(isBgmMuted());
    const unsubBgm = subscribeBgmMute(setBgmMutedState);
    let unsubFs: (() => void) | undefined;
    if (isFullscreenSupported()) {
      setCanFullscreen(true);
      setIsFullscreen(Boolean(getFullscreenElement()));
      unsubFs = subscribeFullscreen(setIsFullscreen);
    }
    return () => {
      unsubBgm();
      unsubFs?.();
    };
  }, []);

  useEffect(() => {
    setBgmDucked(showCollection || Boolean(studyBookLevel));
  }, [showCollection, studyBookLevel]);

  // Non-blocking background preloader for Phaser chunk + selected level assets
  useEffect(() => {
    if (typeof window === "undefined") return;
    const win = window as Window & {
      requestIdleCallback?: (
        cb: () => void,
        opts?: { timeout: number }
      ) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      const idleId = win.requestIdleCallback(
        () => preloadLevelAssets(selectedLevelId),
        { timeout: 1000 }
      );
      return () => win.cancelIdleCallback?.(idleId);
    }

    const timer = window.setTimeout(() => {
      preloadLevelAssets(selectedLevelId);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [selectedLevelId]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Sprite frame cycle: idle (0 <-> 1) when stopped, run (2..5) when walking
  useEffect(() => {
    if (isWalking) {
      let runIdx = 2;
      setSpriteFrame(2);
      const id = window.setInterval(() => {
        runIdx = runIdx >= 5 ? 2 : runIdx + 1;
        setSpriteFrame(runIdx);
      }, 105);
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
  }, [isWalking]);

  const isLevelVisuallyUnlocked = useCallback(
    (id: number) => {
      if (id === 1) return true;
      if (pendingUnlockNodeId === id) return false;
      return Boolean(
        progress.levels[id]?.unlocked || visualUnlockedNodeId === id
      );
    },
    [pendingUnlockNodeId, progress.levels, visualUnlockedNodeId]
  );

  const handleNodeClick = useCallback(
    (targetId: number) => {
      // Never leave an unlock banner lingering when player clicks nodes manually
      setToastVisible(false);
      setUnlockToast(null);

      const isTargetUnlocked = isLevelVisuallyUnlocked(targetId);
      setSelectedLevelId(targetId);

      if (!isTargetUnlocked || targetId === charLevelId) {
        return;
      }

      animateWalkAlongRoute(charLevelId, targetId);
    },
    [charLevelId, isLevelVisuallyUnlocked, animateWalkAlongRoute]
  );

  // Keyboard navigation on Overworld Map
  useEffect(() => {
    if (studyBookLevel || showCollection) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        e.preventDefault();
        const nextId = Math.min(5, selectedLevelId + 1);
        if (nextId !== selectedLevelId) handleNodeClick(nextId);
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        e.preventDefault();
        const prevId = Math.max(1, selectedLevelId - 1);
        if (prevId !== selectedLevelId) handleNodeClick(prevId);
        return;
      }
      if (e.key === "Enter") {
        const unlocked = isLevelVisuallyUnlocked(selectedLevelId);
        if (unlocked && !isWalking) {
          e.preventDefault();
          router.push(
            isClassroomParam
              ? `/game?level=${selectedLevelId}&mode=classroom`
              : `/game?level=${selectedLevelId}`
          );
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    selectedLevelId,
    isWalking,
    isLevelVisuallyUnlocked,
    studyBookLevel,
    showCollection,
    handleNodeClick,
    isClassroomParam,
    router,
  ]);

  const selectedLevelData = getLevelCurriculum(selectedLevelId);
  const selectedShortEra = selectedLevelData.era.split("(")[0].trim();
  const selectedState = progress.levels[selectedLevelId];
  const isSelectedUnlocked = isLevelVisuallyUnlocked(selectedLevelId);
  const isSelectedCompleted = Boolean(selectedState?.completed);
  const selectedBestScore =
    progress.levelScores[selectedLevelId] ?? selectedState?.bestQuizScore ?? 0;
  const selectedArtifactCount = selectedLevelData.artifacts.filter((a) =>
    progress.collectedArtifacts.includes(a.id)
  ).length;

  const totalCompletedLevels = progress.completedLevels.length;
  const totalArtifacts = progress.collectedArtifacts.length;

  return (
    <div className="relative flex h-[100dvh] w-screen items-center justify-center overflow-hidden bg-[#1A130C] text-[#E8D9B7] select-none">
      {/* Ambient Blurred Map Backdrop (eliminates plain black bars on ultrawide screens) */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        aria-hidden="true"
      >
        <img
          src="/assets/ui/world-map-bg.jpeg"
          alt=""
          className="h-full w-full scale-110 object-cover blur-xl brightness-[0.38] saturate-75"
        />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_32%,rgba(16,10,6,0.72)_100%)]" />
      </div>

      {/* Full-Bleed Smart-Cover 16:9 Overworld Canvas (fills 20:9 mobile landscape cleanly, exact 16:9 on desktop) */}
      <div className="relative z-10 aspect-video w-[max(100vw,calc(100dvh*16/9))] max-w-[calc(100dvh*2.3)] shrink-0 overflow-hidden bg-[#1A140E] shadow-[0_0_60px_rgba(0,0,0,0.75)]">
        {/* 1. World Map Artwork */}
        <img
          src="/assets/ui/world-map-bg.jpeg"
          alt="Peta Dunia Peradaban Islam 5 Bab"
          className="pixelated h-full w-full object-fill select-none"
          draggable={false}
        />

        {/* 2. Warm Cartographic Inner Vignette + Subtle Parchment Grain */}
        <div
          className="pointer-events-none absolute inset-0 z-[5]"
          style={{
            boxShadow: "inset 0 0 60px rgba(24, 16, 8, 0.45)",
          }}
          aria-hidden="true"
        />
        <svg
          className="pointer-events-none absolute inset-0 z-[6] h-full w-full opacity-[0.06] mix-blend-overlay"
          aria-hidden="true"
        >
          <filter id="worldmap-grain">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="2"
              stitchTiles="stitch"
            />
          </filter>
          <rect width="100%" height="100%" filter="url(#worldmap-grain)" />
        </svg>

        {/* 3. Living Map Atmosphere Layer (Clouds, Lighthouse Beacon, Sea Glints, Desert Dust) */}
        <div
          className="pointer-events-none absolute inset-0 z-[8] overflow-hidden"
          aria-hidden="true"
        >
          {/* Drifting Cloud Shadows across Upper Sky */}
          <div
            className="animate-map-cloud absolute top-[6%] left-0 h-14 w-56 rounded-full bg-[#24180D] opacity-[0.08] blur-2xl"
            style={{ animationDuration: "52s", animationDelay: "-8s" }}
          />
          <div
            className="animate-map-cloud absolute top-[15%] left-0 h-12 w-72 rounded-full bg-[#FFF2D6] opacity-[0.08] blur-2xl"
            style={{ animationDuration: "64s", animationDelay: "-28s" }}
          />
          <div
            className="animate-map-cloud absolute top-[24%] left-0 h-10 w-44 rounded-full bg-[#24180D] opacity-[0.07] blur-2xl"
            style={{ animationDuration: "58s", animationDelay: "-42s" }}
          />

          {/* Bab 5 Lighthouse Lantern Warm Beacon Pulse (x: 90.2%, y: 54.0%) */}
          <div
            className="animate-map-glint absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              left: "90.2%",
              top: "54.0%",
              width: "28px",
              height: "28px",
              background:
                "radial-gradient(circle, rgba(255,232,150,0.92) 0%, rgba(213,166,74,0.45) 45%, transparent 75%)",
              animationDuration: "2.4s",
            }}
          />

          {/* Sea Water Glints (Bottom-Right Blue Sea) */}
          {SEA_GLINTS.map((g, idx) => (
            <span
              key={idx}
              className="animate-map-glint absolute h-[3px] w-[3px] bg-[#FFF4CC] shadow-[0_0_4px_#FFF4CC]"
              style={{
                left: g.left,
                top: g.top,
                animationDelay: g.delay,
                animationDuration: g.duration,
              }}
            />
          ))}

          {/* Warm Golden Desert Dust Pixels */}
          {DESERT_DUST.map((d, idx) => (
            <span
              key={idx}
              className="animate-map-dust absolute h-[2px] w-[2px] bg-[#F5D68A]"
              style={{
                left: d.left,
                top: d.top,
                animationDelay: d.delay,
                animationDuration: d.duration,
              }}
            />
          ))}
        </div>

        {/* 4. Fine Dotted Cartographic Road Trail Overlay */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        >
          {[1, 2, 3, 4].map((segIdx) => {
            const pts = ROAD_SEGMENTS[segIdx];
            const pointsAttr = pts.map(([x, y]) => `${x},${y}`).join(" ");
            const targetLevelId = segIdx + 1;
            const segUnlocked = isLevelVisuallyUnlocked(targetLevelId);

            return (
              <polyline
                key={segIdx}
                points={pointsAttr}
                fill="none"
                stroke={
                  segUnlocked
                    ? "rgba(247, 220, 136, 0.85)"
                    : "rgba(92, 61, 46, 0.35)"
                }
                strokeWidth="0.45"
                strokeDasharray="0.2 1.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={
                  segUnlocked
                    ? {
                        filter:
                          "drop-shadow(0px 0.25px 0.35px rgba(24, 16, 8, 0.65))",
                      }
                    : undefined
                }
              />
            );
          })}
        </svg>

        {/* 5. Classic RPG Diamond/Medallion City Markers */}
        {MAP_NODES.map((node) => {
          const lvlState = progress.levels[node.id];
          const isUnlocked = isLevelVisuallyUnlocked(node.id);
          const isCompleted = Boolean(lvlState?.completed);
          const isSelected = selectedLevelId === node.id;
          const isPopping = poppingNodeId === node.id;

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
                data-sfx={!isUnlocked ? "locked" : undefined}
                onClick={() => handleNodeClick(node.id)}
                aria-label={`${node.label} (${
                  isCompleted
                    ? "Selesai"
                    : isUnlocked
                      ? "Terbuka"
                      : "Terkunci"
                })`}
                className={`group relative flex cursor-pointer flex-col items-center transition-transform duration-200 focus:outline-none [@media(max-height:500px)]:scale-[0.82] ${
                  isPopping ? "scale-125" : isSelected ? "scale-105" : ""
                }`}
              >
                {/* Diamond / Medallion Stone */}
                <span
                  className={`relative flex h-6 w-6 rotate-45 items-center justify-center border transition-all duration-200 group-hover:scale-110 sm:h-7 sm:w-7 ${
                    isCompleted
                      ? "border-[#E6C067] bg-[#1B5E4B] text-[#F5D06B] shadow-[0_2px_4px_rgba(14,10,6,0.75)]"
                      : isUnlocked
                        ? "animate-map-gem-glow border-[#FFF1C2] bg-gradient-to-br from-[#F7DC88] via-[#E6B84C] to-[#B68227] text-[#24160A]"
                        : "border-[#7A6A58]/70 bg-[#4A3F35]/95 text-[#D2C2A8]/75 shadow-[0_2px_3px_rgba(14,10,6,0.65)]"
                  } ${
                    isSelected
                      ? "ring-2 ring-[#F7DC88]/90 ring-offset-1 ring-offset-[#22170F]/70"
                      : ""
                  }`}
                >
                  <span className="-rotate-45 flex items-center justify-center">
                    {isCompleted ? (
                      <Check className="h-3.5 w-3.5 stroke-[3]" />
                    ) : isUnlocked ? (
                      <span className="font-pixel text-[10px] leading-none font-bold sm:text-[11px]">
                        {node.id}
                      </span>
                    ) : (
                      <Lock className="h-3 w-3" />
                    )}
                  </span>
                </span>

                {/* Warm Antique Map Ribbon Label */}
                <span
                  className={`mt-1 whitespace-nowrap border px-1.5 py-0.5 font-pixel text-[9px] tracking-wider transition-all duration-150 sm:text-[10px] ${
                    isSelected
                      ? "scale-105 border-[#F5D06B] bg-[#22170F]/95 text-[#FFF2CC] shadow-[0_0_10px_rgba(230,184,76,0.45),0_2px_0_rgba(14,10,6,0.85)]"
                      : "border-[#D5A64A]/60 bg-[#22170F]/85 text-[#F2E5C6] shadow-[0_2px_0_rgba(14,10,6,0.75)] group-hover:scale-105 group-hover:border-[#F5D06B]/90"
                  }`}
                >
                  {node.label}
                </span>
              </button>
            </div>
          );
        })}

        {/* 6. Grounded Walking Player Character with Contact Shadow */}
        <div
          className="pointer-events-none absolute z-[25]"
          style={{
            left: `${charPos.x}%`,
            top: `${charPos.y}%`,
            transform: "translate(-50%, -86%)",
          }}
          aria-hidden="true"
        >
          <div className="relative flex flex-col items-center">
            {/* Soft Ground Contact Shadow under Shoes */}
            <span
              className="absolute bottom-[3px] left-1/2 h-2 w-7 -translate-x-1/2 rounded-full bg-[#2B1D12]/50 blur-[1px]"
              style={{
                transform: isWalking ? "scale(0.88)" : "scale(1)",
                transition: "transform 120ms ease",
              }}
            />

            {/* Sprite Wrapper (FlipX + Subtle Run Bounce) */}
            <div
              className={isWalking ? "animate-map-run-bounce" : ""}
              style={{
                transform: `scaleX(${facingLeft ? -1 : 1})`,
              }}
            >
              <div
                className="pixelated h-12 w-12 drop-shadow-[0_2px_1px_rgba(20,14,8,0.65)] sm:h-14 sm:w-14 md:h-[66px] md:w-[66px]"
                style={{
                  backgroundImage: "url('/assets/characters/player-sheet.png')",
                  backgroundRepeat: "no-repeat",
                  backgroundSize: "700% 100%",
                  backgroundPosition: FRAME_POSITIONS[spriteFrame] ?? "0% 0%",
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* 7 & 8. Separated Full-Viewport (100vw) Floating HUD Overlay (Never Cramped Inside 16:9 Box) */}
      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between">
        {/* Top Bar + Temporary Unlock Toast */}
        <div className="relative w-full">
          <header className="flex items-start justify-between gap-2 px-3 pt-2.5 sm:px-4 sm:pt-3 [@media(max-height:500px)]:h-9 [@media(max-height:500px)]:items-center [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:pt-1">
            {/* Top-Left Title Ribbon (with pl-4 safe margin from Next.js dev badge) */}
            <div className="pointer-events-auto pl-4 [@media(max-height:500px)]:pl-1">
              <div className="flex items-center gap-2 border border-[#D5A64A]/65 bg-[#162721]/88 px-3 py-1.5 shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] [@media(max-height:500px)]:gap-1.5 [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1">
                <h1 className="whitespace-nowrap font-pixel text-[10px] tracking-wide text-[#F2CA68] sm:text-xs [@media(max-height:500px)]:text-[9px]">
                  {isClassroomParam && classroomSession
                    ? `KELAS ${classroomSession.roomId}`
                    : "JEJAK PERADABAN"}
                </h1>
                <span className="hidden whitespace-nowrap border-l border-[#D5A64A]/40 pl-2 font-pixel text-[9px] text-[#E8D9B7]/90 sm:inline [@media(max-height:500px)]:pl-1.5 [@media(max-height:500px)]:text-[8px]">
                  {isClassroomParam && classroomSession
                    ? `${classroomSession.studentName} • ${totalCompletedLevels}/5 BAB`
                    : `${totalCompletedLevels}/5 BAB • ${totalArtifacts}/15 ARTEFAK`}
                </span>
              </div>
            </div>

            {/* Top-Right Compact Controls */}
            <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => setBgmMutedState(toggleBgmMuted())}
                aria-label={
                  bgmMuted ? "Nyalakan Musik Latar" : "Matikan Musik Latar"
                }
                title={
                  bgmMuted ? "Nyalakan Musik Latar" : "Matikan Musik Latar"
                }
                className="relative flex cursor-pointer items-center justify-center border border-[#D5A64A]/65 bg-[#162721]/88 p-1.5 text-[#E6B84C] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#1E362D] active:translate-y-[1px] [@media(max-height:500px)]:p-1"
              >
                <Music
                  className={`h-3.5 w-3.5 ${bgmMuted ? "opacity-45" : ""}`}
                />
                {bgmMuted && (
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <span className="h-[2px] w-4 -rotate-45 bg-rose-400" />
                  </span>
                )}
              </button>

              <button
                type="button"
                data-no-sfx="true"
                onClick={() => setMutedState(toggleMuted())}
                aria-label={
                  muted ? "Nyalakan Efek Suara" : "Matikan Efek Suara"
                }
                title={muted ? "Nyalakan Efek Suara" : "Matikan Efek Suara"}
                className="flex cursor-pointer items-center justify-center border border-[#D5A64A]/65 bg-[#162721]/88 p-1.5 text-[#E6B84C] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#1E362D] active:translate-y-[1px] [@media(max-height:500px)]:p-1"
              >
                {muted ? (
                  <VolumeX className="h-3.5 w-3.5 opacity-55" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>

              {canFullscreen && (
                <button
                  type="button"
                  data-fullscreen-toggle="true"
                  onClick={() => void toggleFullscreen()}
                  aria-label={
                    isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"
                  }
                  title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
                  className="flex cursor-pointer items-center justify-center border border-[#D5A64A]/65 bg-[#162721]/88 p-1.5 text-[#E6B84C] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#1E362D] active:translate-y-[1px] [@media(max-height:500px)]:p-1"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" />
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowCollection(true)}
                className="flex cursor-pointer items-center gap-1.5 border border-[#D5A64A]/65 bg-[#162721]/88 px-2.5 py-1.5 font-pixel text-[9px] text-[#E8D9B7] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#1E362D] active:translate-y-[1px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[8px]"
              >
                <BookMarked className="h-3.5 w-3.5 text-[#E6B84C]" />
                <span className="hidden sm:inline">
                  KOLEKSI ({totalArtifacts}/15)
                </span>
              </button>

              {isClassroomParam && classroomSession && (
                <Link
                  href={`/kelas/papan?room=${encodeURIComponent(classroomSession.roomId)}`}
                  className="flex items-center gap-1 border border-[#D5A64A]/65 bg-[#123B32]/92 px-2.5 py-1.5 font-pixel text-[9px] text-[#F2CA68] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#194E43] active:translate-y-[1px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[8px]"
                >
                  <Trophy className="h-3.5 w-3.5 text-[#E6B84C]" />
                  <span>PERINGKAT</span>
                </Link>
              )}

              <Link
                href={isClassroomParam ? "/kelas" : "/"}
                className="flex items-center gap-1 border border-[#D5A64A]/65 bg-[#3A271B]/90 px-2.5 py-1.5 font-pixel text-[9px] text-[#F2E5C6] shadow-[0_3px_0_rgba(12,18,15,0.65)] backdrop-blur-[2px] transition hover:bg-[#4D3424] active:translate-y-[1px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[8px]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#E6B84C]" />
                <span>{isClassroomParam ? "HUB KELAS" : "MENU"}</span>
              </Link>
            </div>
          </header>

          {/* Temporary Unlock Notification Toast (Thin Single-Line Ribbon Below Top Bar) */}
          {unlockToast && (
            <div
              className={`pointer-events-none mt-1.5 flex justify-center px-4 transition-opacity duration-500 [@media(max-height:500px)]:mt-1 ${
                toastVisible ? "opacity-100" : "opacity-0"
              }`}
            >
              <div className="whitespace-nowrap border border-[#F5D06B] bg-[#162721]/92 px-3 py-1 text-center font-pixel text-[10px] text-[#F7DC88] shadow-[0_3px_10px_rgba(10,16,13,0.75)] sm:text-xs [@media(max-height:500px)]:text-[10px]">
                {unlockToast}
              </div>
            </div>
          )}
        </div>

        {/* Compact Floating Bottom Parchment Card (Full 100vw Safe Area) */}
        <footer className="w-full pb-3 [@media(max-height:500px)]:pb-1.5">
          <div className="pointer-events-auto relative mx-auto flex w-[94%] flex-row items-center justify-between gap-2.5 border-2 border-[#5C3D2E] bg-[#F2E5C6]/95 px-3.5 py-2 text-[#2B1D12] shadow-[0_5px_0_rgba(28,18,10,0.55),inset_0_0_0_2px_#D5A64A] backdrop-blur-[2px] sm:left-[54%] sm:mx-0 sm:w-[78%] sm:max-w-[820px] sm:-translate-x-1/2 md:gap-3 [@media(max-height:500px)]:left-0 [@media(max-height:500px)]:mx-auto [@media(max-height:500px)]:w-[96%] [@media(max-height:500px)]:max-w-5xl [@media(max-height:500px)]:translate-x-0 [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
            {/* Left: Compact Era Badge + Single-Line Readable Title */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="shrink-0 border border-[#2B1D12] bg-[#123B32] px-1.5 py-0.5 font-pixel text-[8px] text-[#F2CA68]">
                  BAB {selectedLevelData.id}
                  <span className="hidden sm:inline [@media(max-height:500px)]:hidden">
                    {" "}
                    &bull; {selectedShortEra}
                  </span>
                </span>
                {isSelectedCompleted ? (
                  <span className="shrink-0 border border-[#164A3E] bg-[#1B5E4B] px-1.5 py-0.5 font-pixel text-[7px] text-[#F7DC88]">
                    SELESAI
                  </span>
                ) : isSelectedUnlocked ? (
                  <span className="shrink-0 border border-[#8C641D] bg-[#E6B84C] px-1.5 py-0.5 font-pixel text-[7px] text-[#24160A]">
                    TERBUKA
                  </span>
                ) : (
                  <span className="shrink-0 border border-[#4A3F35] bg-[#6E5A47] px-1.5 py-0.5 font-pixel text-[7px] text-[#F2E5C6]">
                    TERKUNCI
                  </span>
                )}
              </div>

              <h2 className="mt-0.5 truncate text-xs font-bold leading-tight text-[#2B1D12] sm:text-sm lg:text-[15px]">
                {selectedLevelData.title}
              </h2>
              <p className="hidden truncate text-[11px] leading-tight text-[#6B4C35] opacity-85 sm:block lg:text-xs [@media(max-height:500px)]:hidden">
                {isSelectedUnlocked
                  ? selectedLevelData.subtitle
                  : `Selesaikan Bab ${selectedLevelId - 1} (skor minimal 60) untuk membuka bab ini.`}
              </p>
            </div>

            {/* Center: Compact Warm Mini Stat Badges */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <div className="flex items-center gap-1 border border-[#5C3D2E]/45 bg-[#E4D2A8] px-2 py-1 [@media(max-height:500px)]:px-1.5 [@media(max-height:500px)]:py-0.5">
                <Award className="h-3.5 w-3.5 shrink-0 text-[#6B4C35]" />
                <div className="leading-none">
                  <p className="font-pixel text-[7px] text-[#6B4C35]">SKOR</p>
                  <p className="mt-0.5 whitespace-nowrap font-pixel text-[9px] text-[#2B1D12]">
                    {selectedBestScore}/100
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 border border-[#5C3D2E]/45 bg-[#E4D2A8] px-2 py-1 [@media(max-height:500px)]:px-1.5 [@media(max-height:500px)]:py-0.5">
                <ScrollText className="h-3.5 w-3.5 shrink-0 text-[#6B4C35]" />
                <div className="leading-none">
                  <p className="font-pixel text-[7px] text-[#6B4C35]">
                    ARTEFAK
                  </p>
                  <p className="mt-0.5 whitespace-nowrap font-pixel text-[9px] text-[#2B1D12]">
                    {selectedArtifactCount}/3
                  </p>
                </div>
              </div>
            </div>

            {/* Right: Compact RPG Action Buttons */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setStudyBookLevel(selectedLevelData)}
                className="pixel-btn pixel-btn-emerald gap-1 border-[#D5A64A] px-2.5 py-1.5 font-pixel text-[9px] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-1"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#F2CA68]" />
                <span>KITAB</span>
              </button>

              <button
                type="button"
                disabled={!isSelectedUnlocked || isWalking}
                onClick={() =>
                  router.push(
                    isClassroomParam
                      ? `/game?level=${selectedLevelId}&mode=classroom`
                      : `/game?level=${selectedLevelId}`
                  )
                }
                className="pixel-btn pixel-btn-gold gap-1 px-3 py-1.5 font-pixel text-[9px] sm:text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                <span className="whitespace-nowrap">
                  {isWalking
                    ? "BERJALAN..."
                    : isSelectedCompleted
                      ? `ULANGI BAB ${selectedLevelId}`
                      : `MULAI BAB ${selectedLevelId}`}
                </span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Connected Modals */}
      {studyBookLevel && (
        <StudyBookModal
          isOpen={true}
          levelData={studyBookLevel}
          allowChapterSwitch={true}
          completedLevels={progress.completedLevels}
          onSelectChapter={(lvl) => setStudyBookLevel(lvl)}
          onClose={() => setStudyBookLevel(null)}
        />
      )}

      <HistoricalCollection
        isOpen={showCollection}
        progress={progress}
        onClose={() => setShowCollection(false)}
      />
    </div>
  );
}
