"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  BookOpen,
  Compass,
  LogOut,
  Map,
  Play,
  RotateCcw,
  Trophy,
  Users,
} from "lucide-react";
import { ArtifactDetailModal } from "@/components/ArtifactDetailModal";
import { CurriculumQuizModal } from "@/components/CurriculumQuizModal";
import { GameEpilogueModal } from "@/components/GameEpilogueModal";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { NpcDialogModal } from "@/components/NpcDialogModal";
import { useIsPortraitBlocked } from "@/components/OrientationGuard";
import { PreQuizScrollModal } from "@/components/PreQuizScrollModal";
import { StudyBookModal } from "@/components/StudyBookModal";
import {
  getArtifactById,
  getLevelCurriculum,
  type ArtifactData,
  type LevelCurriculumData,
  type NpcData,
} from "@/data/curriculum";
import { gameEvents } from "@/game/events";
import { isMuted, toggleMuted } from "@/lib/audio";
import {
  createDefaultProgress,
  getProgress,
  markItemCollected,
  markNpcTalked,
  saveQuizResult,
} from "@/lib/storage";
import type { PlayerProgress } from "@/types/game";
import {
  playBgmTrack,
  setBgmDucked,
  type BgmTrackId,
} from "@/utils/bgmManager";
import {
  subscribeToRoom,
  syncStudentProgress,
} from "@/utils/classroomService";
import {
  buildStudentSyncPayload,
  clearClassroomSession,
  getClassroomSession,
  markClassroomItemCollected,
  markClassroomNpcTalked,
  saveClassroomQuizResult,
  type ClassroomSessionState,
} from "@/utils/classroomSession";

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

function parseLevelParam(raw: string | null): number {
  if (!raw) return 1;
  const cleaned = raw.replace(/^level-/i, "");
  const num = Number.parseInt(cleaned, 10);
  if (Number.isInteger(num) && num >= 1 && num <= 5) {
    return num;
  }
  return 1;
}

type StudyBookReturnTarget = "gameplay" | "intro" | "prequiz" | "quiz";

function GamePageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const levelId = useMemo(
    () => parseLevelParam(searchParams.get("level")),
    [searchParams]
  );
  const isClassroomParam = searchParams.get("mode") === "classroom";

  const levelData = useMemo(() => getLevelCurriculum(levelId), [levelId]);

  const [classroomSession, setClassroomSession] =
    useState<ClassroomSessionState | null>(null);
  const [roomEndedByTeacher, setRoomEndedByTeacher] = useState(false);
  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [muted, setMutedState] = useState(false);

  const isClassroomMode = isClassroomParam && classroomSession !== null;
  const classroomSessionRef = useRef<ClassroomSessionState | null>(null);
  useEffect(() => {
    classroomSessionRef.current = classroomSession;
  }, [classroomSession]);

  // Scene loading screen state (eliminates blank green screen while Phaser loads assets)
  const [isSceneReady, setIsSceneReady] = useState(false);
  const [showLoadingCurtain, setShowLoadingCurtain] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);

  // Modals state
  const [showIntro, setShowIntro] = useState(true);
  const [activeArtifact, setActiveArtifact] = useState<ArtifactData | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcData | null>(null);
  const [showPreQuizScroll, setShowPreQuizScroll] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [quizKey, setQuizKey] = useState(0);
  const [showEpilogue, setShowEpilogue] = useState(false);
  const [showPause, setShowPause] = useState(false);
  const [showCollection, setShowCollection] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);
  const wasNextLockedBeforePassRef = useRef<boolean>(false);

  // StudyBookModal state with return-target preservation
  const [studyBookOpen, setStudyBookOpen] = useState(false);
  const [studyBookLevel, setStudyBookLevel] =
    useState<LevelCurriculumData>(levelData);
  const [studyBookTabId, setStudyBookTabId] = useState<string | undefined>(
    "overview"
  );
  const [studyBookReturn, setStudyBookReturn] =
    useState<StudyBookReturnTarget>("gameplay");

  // Reset per-level state cleanly when navigating between levels
  useEffect(() => {
    if (isClassroomParam) {
      const session = getClassroomSession();
      if (session) {
        setClassroomSession(session);
        classroomSessionRef.current = session;
        setProgress(session.progress);
        void syncStudentProgress(
          session.roomId,
          buildStudentSyncPayload(session, levelId)
        );
      } else {
        setClassroomSession(null);
        classroomSessionRef.current = null;
        router.replace("/kelas");
        return;
      }
    } else {
      setClassroomSession(null);
      classroomSessionRef.current = null;
      setProgress(getProgress());
    }
    setRoomEndedByTeacher(false);
    setMutedState(isMuted());
    setIsSceneReady(false);
    setShowLoadingCurtain(true);
    setLoadProgress(0);
    setShowIntro(true);
    setActiveArtifact(null);
    setActiveNpc(null);
    setShowPreQuizScroll(false);
    setShowQuiz(false);
    setShowEpilogue(false);
    setShowPause(false);
    setShowCollection(false);
    setIsGameOver(false);
    setStudyBookOpen(false);
    setStudyBookLevel(getLevelCurriculum(levelId));
    wasNextLockedBeforePassRef.current = false;
  }, [levelId, isClassroomParam, router]);

  // Live room status listener in Classroom Mode (detects if teacher ends the session)
  useEffect(() => {
    if (!isClassroomParam || !classroomSession?.roomId) return;
    const unsub = subscribeToRoom(classroomSession.roomId, (room) => {
      if (room && room.status === "ended") {
        setRoomEndedByTeacher(true);
      }
    });
    return () => unsub();
  }, [isClassroomParam, classroomSession?.roomId]);

  const isPortraitBlocked = useIsPortraitBlocked();

  // Smart BGM ducking when reading/quiz/pause overlays are open (kept full volume for Epilogue)
  const shouldDuckBgm =
    showIntro ||
    studyBookOpen ||
    activeArtifact !== null ||
    activeNpc !== null ||
    showPreQuizScroll ||
    showQuiz ||
    showPause ||
    showCollection;

  useEffect(() => {
    setBgmDucked(shouldDuckBgm && !showEpilogue);
  }, [shouldDuckBgm, showEpilogue]);

  // Switch seamlessly to ending BGM when GameEpilogueModal opens after Level 5
  useEffect(() => {
    if (showEpilogue) {
      playBgmTrack("ending");
    } else {
      playBgmTrack(`level-${levelId}` as BgmTrackId);
    }
  }, [showEpilogue, levelId]);

  // Unified modal-open flag: freezes Phaser physics & disables Phaser keyboard completely
  const isAnyModalOpen =
    !isSceneReady ||
    isPortraitBlocked ||
    roomEndedByTeacher ||
    showIntro ||
    studyBookOpen ||
    activeArtifact !== null ||
    activeNpc !== null ||
    showPreQuizScroll ||
    showQuiz ||
    showEpilogue ||
    showPause ||
    showCollection ||
    isGameOver;

  // Listen to Phaser events
  useEffect(() => {
    let curtainTimer: number | null = null;

    const unsubLoadProgress = gameEvents.on("LOAD_PROGRESS", ({ percent }) => {
      setLoadProgress((prev) => Math.max(prev, percent));
    });

    const unsubSceneReady = gameEvents.on("SCENE_READY", () => {
      setLoadProgress(100);
      setIsSceneReady(true);
      if (curtainTimer !== null) window.clearTimeout(curtainTimer);
      curtainTimer = window.setTimeout(() => {
        setShowLoadingCurtain(false);
      }, 260);
    });

    const unsubItem = gameEvents.on(
      "ITEM_COLLECTED",
      ({ levelId: lvl, itemId }) => {
        if (isClassroomParam && classroomSessionRef.current) {
          const updatedSession = markClassroomItemCollected(lvl, itemId);
          if (updatedSession) {
            setClassroomSession(updatedSession);
            classroomSessionRef.current = updatedSession;
            setProgress(updatedSession.progress);
            void syncStudentProgress(
              updatedSession.roomId,
              buildStudentSyncPayload(updatedSession, lvl)
            );
          }
        } else {
          const updated = markItemCollected(lvl, itemId);
          setProgress(updated);
        }
        const found = getArtifactById(itemId) ?? null;
        setActiveArtifact(found);
      }
    );

    const unsubNpc = gameEvents.on("NPC_INTERACT", ({ npcId }) => {
      const found = levelData.npcs.find((n) => n.id === npcId) ?? null;
      setActiveNpc(found);
    });

    const unsubGate = gameEvents.on("GATE_REACHED", () => {
      setShowPreQuizScroll(true);
    });

    const unsubPause = gameEvents.on("PAUSE_TOGGLED", ({ paused }) => {
      setShowPause(paused);
    });

    const unsubStudyBook = gameEvents.on("OPEN_STUDY_BOOK", () => {
      setStudyBookLevel(levelData);
      setStudyBookTabId("overview");
      setStudyBookReturn("gameplay");
      setStudyBookOpen(true);
    });

    const unsubGameOver = gameEvents.on("GAME_OVER", () => {
      setIsGameOver(true);
    });

    return () => {
      if (curtainTimer !== null) window.clearTimeout(curtainTimer);
      unsubLoadProgress();
      unsubSceneReady();
      unsubItem();
      unsubNpc();
      unsubGate();
      unsubPause();
      unsubStudyBook();
      unsubGameOver();
    };
  }, [levelData, isClassroomParam]);

  // Collected artifacts & talked NPCs for current level
  const levelCollectedIds = useMemo(() => {
    const ids = new Set(levelData.artifacts.map((a) => a.id));
    return progress.collectedArtifacts.filter((id) => ids.has(id));
  }, [progress.collectedArtifacts, levelData.artifacts]);

  const levelTalkedNpcIds = useMemo(() => {
    const ids = new Set(levelData.npcs.map((n) => n.id));
    return progress.talkedNpcs.filter((id) => ids.has(id));
  }, [progress.talkedNpcs, levelData.npcs]);

  const handleToggleMute = useCallback(() => {
    setMutedState(toggleMuted());
  }, []);

  const handleRestartLevel = useCallback(() => {
    setIsGameOver(false);
    setShowPause(false);
    setShowPreQuizScroll(false);
    setShowQuiz(false);
    gameEvents.emit("RESTART_LEVEL", undefined);
  }, []);

  const handleNpcComplete = useCallback(
    (npcId: string) => {
      if (isClassroomParam && classroomSessionRef.current) {
        const updatedSession = markClassroomNpcTalked(npcId);
        if (updatedSession) {
          setClassroomSession(updatedSession);
          classroomSessionRef.current = updatedSession;
          setProgress(updatedSession.progress);
        }
      } else {
        const updated = markNpcTalked(npcId);
        setProgress(updated);
      }
      gameEvents.emit("NPC_TALKED_UPDATED", { npcId });
      setActiveNpc(null);
    },
    [isClassroomParam]
  );

  const handleOpenStudyBook = useCallback(
    (
      returnTarget: StudyBookReturnTarget,
      tabId: string = "overview",
      customLevel?: LevelCurriculumData
    ) => {
      setStudyBookLevel(customLevel ?? levelData);
      setStudyBookTabId(tabId);
      setStudyBookReturn(returnTarget);
      if (returnTarget === "intro") setShowIntro(false);
      if (returnTarget === "prequiz") setShowPreQuizScroll(false);
      // Note: when returnTarget === "quiz", we keep showQuiz === true underneath so quiz state is preserved!
      setStudyBookOpen(true);
    },
    [levelData]
  );

  const handleCloseStudyBook = useCallback(() => {
    setStudyBookOpen(false);
    if (studyBookReturn === "intro") {
      setShowIntro(true);
    } else if (studyBookReturn === "prequiz") {
      setShowPreQuizScroll(true);
    }
    // If returnTarget === "quiz", CurriculumQuizModal is still mounted right underneath!
  }, [studyBookReturn]);

  const handleStartQuizFromScroll = useCallback(() => {
    setShowPreQuizScroll(false);
    setQuizKey((prev) => prev + 1);
    setShowQuiz(true);
  }, []);

  const handleQuizComplete = useCallback(
    (score: number) => {
      if (isClassroomParam && classroomSessionRef.current) {
        const beforeSession = getClassroomSession();
        wasNextLockedBeforePassRef.current =
          beforeSession?.scope === "all" && levelId < 5
            ? !beforeSession.progress.levels[levelId + 1]?.unlocked
            : false;
        const updatedSession = saveClassroomQuizResult(levelId, score, 60);
        if (updatedSession) {
          setClassroomSession(updatedSession);
          classroomSessionRef.current = updatedSession;
          setProgress(updatedSession.progress);
          void syncStudentProgress(
            updatedSession.roomId,
            buildStudentSyncPayload(updatedSession, levelId)
          );
        }
        return;
      }

      const before = getProgress();
      wasNextLockedBeforePassRef.current =
        levelId < 5 ? !before.levels[levelId + 1]?.unlocked : false;
      const updated = saveQuizResult(levelId, score, 60);
      setProgress(updated);
    },
    [levelId, isClassroomParam]
  );

  const handleQuizNextLevel = useCallback(() => {
    setShowQuiz(false);
    if (isClassroomParam && classroomSessionRef.current) {
      const session = classroomSessionRef.current;
      if (session.scope === "all" && levelId < 5) {
        const unlockedFlag = wasNextLockedBeforePassRef.current ? "1" : "0";
        router.push(
          `/map?mode=classroom&from=${levelId}&to=${levelId + 1}&unlocked=${unlockedFlag}`
        );
      } else {
        router.push(`/kelas/papan?room=${encodeURIComponent(session.roomId)}`);
      }
      return;
    }

    if (levelId < 5) {
      const unlockedFlag = wasNextLockedBeforePassRef.current ? "1" : "0";
      router.push(
        `/map?from=${levelId}&to=${levelId + 1}&unlocked=${unlockedFlag}`
      );
    } else {
      setShowEpilogue(true);
    }
  }, [levelId, isClassroomParam, router]);

  return (
    <main className="fixed inset-0 h-screen w-screen overflow-hidden bg-[#081915]">
      <DynamicGameCanvas
        key={`${levelId}-${isClassroomParam ? "classroom" : "solo"}`}
        levelId={levelId}
        initialCollectedIds={levelCollectedIds}
        initialTalkedNpcIds={levelTalkedNpcIds}
        isAnyModalOpen={isAnyModalOpen}
        muted={muted}
        onToggleMute={handleToggleMute}
        onOpenStudyBook={() => handleOpenStudyBook("gameplay", "overview")}
        onOpenPause={() => setShowPause(true)}
      />

      {/* Slim Floating Classroom Session Indicator Badge */}
      {isClassroomMode && classroomSession && isSceneReady && (
        <div className="pointer-events-none fixed bottom-2.5 left-1/2 z-20 -translate-x-1/2 [@media(max-height:500px)]:bottom-1.5">
          <div className="flex items-center gap-1.5 border border-[#D5A64A]/80 bg-[#0B231E]/90 px-2.5 py-1 font-pixel text-[8px] text-[#F2CA68] shadow-[0_2px_0_#071411] sm:text-[9px]">
            <Users className="h-3 w-3 shrink-0 text-[#D5A64A]" />
            <span className="whitespace-nowrap">
              KELAS {classroomSession.roomId} &bull; {classroomSession.studentName}
            </span>
          </div>
        </div>
      )}

      {/* 0. 16-bit Real-Progress Loading Curtain (covers canvas & HUD until first frame renders) */}
      {showLoadingCurtain && (
        <div
          className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0B211C] p-4 transition-opacity duration-250 ${
            isSceneReady ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          role="status"
          aria-live="polite"
          aria-label={`Memuat Bab ${levelData.id}`}
        >
          <div className="pointer-events-none fixed inset-3 border-2 border-[#D5A64A]/65 shadow-[inset_0_0_0_3px_rgba(8,25,21,0.85),inset_0_0_0_5px_rgba(213,166,74,0.3)]" />

          <div className="pixel-panel-parchment relative z-10 w-full max-w-lg p-5 text-center sm:p-6">
            <div className="inline-flex items-center gap-2 border-2 border-[#081915] bg-[#123B32] px-3 py-1 font-pixel text-[9px] text-[#F2CA68] sm:text-[10px]">
              <Compass className="h-3.5 w-3.5" />
              <span>
                BAB {levelData.id} &bull; {levelData.era.split("(")[0].trim()}
              </span>
            </div>

            <h1 className="mt-2.5 text-base font-extrabold leading-snug text-[#123B32] sm:text-xl">
              {levelData.title}
            </h1>

            <p className="mt-3 font-pixel text-[10px] tracking-wide text-[#704B35] sm:text-xs">
              MEMUAT DUNIA SEJARAH... {loadProgress}%
            </p>

            {/* 16-bit Golden Pixel Progress Bar */}
            <div className="mt-2 h-4 w-full border-2 border-[#081915] bg-[#123B32] p-0.5 shadow-[inset_0_2px_0_rgba(0,0,0,0.45)]">
              <div
                className="h-full bg-gradient-to-r from-[#C8932F] via-[#E6B84C] to-[#F7DC88] transition-all duration-150"
                style={{ width: `${Math.max(4, loadProgress)}%` }}
              />
            </div>

            <blockquote className="mt-4 border-l-4 border-[#D5A64A] bg-[#123B32] px-3.5 py-2.5 text-left text-xs italic leading-relaxed text-[#E8D9B7] sm:text-sm">
              &ldquo;{levelData.wasathiyahClosingQuote}&rdquo;
            </blockquote>
          </div>
        </div>
      )}

      {/* 1. Level Intro Modal */}
      {showIntro && isSceneReady && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5">
          <div className="pixel-panel-parchment flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
            <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3.5 text-[#E8D9B7] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
              <div className="flex items-center gap-2 font-pixel text-xs text-[#D5A64A] [@media(max-height:500px)]:text-[10px]">
                <Compass className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
                BAB {levelData.id} &bull; {levelData.shortLabel.toUpperCase()}
              </div>
              <span className="border-2 border-[#081915] bg-[#0B231E] px-2.5 py-0.5 font-pixel text-[9px] text-[#E8D9B7] [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:text-[8px]">
                {levelData.era.split("(")[0].trim()}
              </span>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-2.5">
              <div>
                <h1 className="text-xl font-extrabold text-[#123B32] sm:text-2xl [@media(max-height:500px)]:text-base">
                  {levelData.title}
                </h1>
                <p className="mt-1 text-sm font-bold text-[#704B35] [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:text-xs">
                  {levelData.subtitle}
                </p>
              </div>

              <p className="text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:text-[13px]">
                {levelData.introText}
              </p>

              <div className="border-2 border-[#704B35]/35 bg-white/80 p-3.5 [@media(max-height:500px)]:p-2.5">
                <p className="font-pixel text-[9px] text-[#123B32]">
                  TUJUAN PEMBELAJARAN BAB {levelData.id}:
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed sm:text-sm [@media(max-height:500px)]:mt-1.5 [@media(max-height:500px)]:text-xs">
                  {levelData.learningObjectives.slice(0, 4).map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2.5 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3.5 sm:flex-row [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
              <button
                type="button"
                onClick={() => handleOpenStudyBook("intro", "overview")}
                className="pixel-btn pixel-btn-emerald flex-1 gap-2 px-4 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
              >
                <BookOpen className="h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
                BACA KITAB MATERI
              </button>
              <button
                type="button"
                onClick={() => setShowIntro(false)}
                className="pixel-btn pixel-btn-gold flex-1 gap-2 px-4 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
              >
                <Play className="h-4 w-4 fill-current [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
                MULAI MENJELAJAH
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Artifact Detail Modal */}
      <ArtifactDetailModal
        artifact={activeArtifact}
        actionLabel="SIMPAN KE KOLEKSI & LANJUTKAN"
        onClose={() => setActiveArtifact(null)}
      />

      {/* 3. NPC Dialog Modal */}
      <NpcDialogModal
        isOpen={activeNpc !== null}
        npc={activeNpc}
        onComplete={handleNpcComplete}
        onClose={() => setActiveNpc(null)}
      />

      {/* 4. Pre-Quiz Scroll Modal */}
      <PreQuizScrollModal
        isOpen={showPreQuizScroll}
        levelData={levelData}
        collectedCount={levelCollectedIds.length}
        onOpenStudyBook={() => handleOpenStudyBook("prequiz", "overview")}
        onStartQuiz={handleStartQuizFromScroll}
        onClose={() => setShowPreQuizScroll(false)}
      />

      {/* 5. Curriculum Diagnostic Quiz Modal */}
      <CurriculumQuizModal
        key={`${levelId}-${quizKey}`}
        isOpen={showQuiz}
        levelData={levelData}
        onComplete={handleQuizComplete}
        onOpenStudyBookAt={(subId) => handleOpenStudyBook("quiz", subId)}
        onClose={() => setShowQuiz(false)}
        onNextLevel={handleQuizNextLevel}
      />

      {/* 6. Study Book Modal (renders above Quiz when opened from diagnostic review) */}
      {studyBookOpen && (
        <div className="pointer-events-auto fixed inset-0 z-[100]">
          <StudyBookModal
            isOpen={true}
            levelData={studyBookLevel}
            initialTabId={studyBookTabId}
            completedLevels={progress.completedLevels}
            onClose={handleCloseStudyBook}
            actionButton={
              studyBookReturn === "intro"
                ? {
                    label: "MULAI MENJELAJAH",
                    onClick: () => {
                      setStudyBookOpen(false);
                      setShowIntro(false);
                    },
                  }
                : studyBookReturn === "prequiz"
                  ? {
                      label: "KEMBALI KE GULUNGAN",
                      onClick: handleCloseStudyBook,
                    }
                  : studyBookReturn === "quiz"
                    ? {
                        label: "KEMBALI KE HASIL KUIS",
                        onClick: handleCloseStudyBook,
                      }
                    : {
                        label: "LANJUT BERMAIN",
                        onClick: handleCloseStudyBook,
                      }
            }
          />
        </div>
      )}

      {/* 7. Game Epilogue Modal (After Level 5) */}
      <GameEpilogueModal
        isOpen={showEpilogue}
        totalScore={progress.totalScore}
        totalArtifacts={progress.collectedArtifacts.length}
        onBackToMenu={() => router.push("/")}
        onBackToMap={() => router.push("/map?current=5")}
        onOpenCollection={() => {
          setShowEpilogue(false);
          setShowCollection(true);
        }}
      />

      {/* 8. Pause Modal */}
      {showPause &&
        !activeArtifact &&
        !activeNpc &&
        !showPreQuizScroll &&
        !showQuiz &&
        !isGameOver &&
        !studyBookOpen &&
        !showCollection && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 [@media(max-height:500px)]:p-2">
            <div className="pixel-panel-parchment flex max-h-[96dvh] w-full max-w-sm flex-col overflow-hidden p-6 text-center [@media(max-height:500px)]:p-3.5">
              <p className="font-pixel text-[10px] text-[#704B35]">
                GAME DIJEDA &bull; BAB {levelData.id}
              </p>
              <h2 className="mt-2 text-xl font-extrabold text-[#123B32] [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:text-base">
                Istirahat Sejenak
              </h2>

              <div className="mt-5 flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto overscroll-contain [@media(max-height:500px)]:mt-3 [@media(max-height:500px)]:gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowPause(false)}
                  className="pixel-btn pixel-btn-gold w-full px-4 py-2.5 font-pixel text-xs [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                >
                  LANJUTKAN
                </button>
                <button
                  type="button"
                  onClick={handleRestartLevel}
                  className="pixel-btn pixel-btn-emerald w-full px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                >
                  ULANGI LEVEL
                </button>
                {isClassroomMode && classroomSession ? (
                  <>
                    <Link
                      href={`/kelas/papan?room=${encodeURIComponent(classroomSession.roomId)}`}
                      className="pixel-btn pixel-btn-navy w-full gap-1.5 px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                    >
                      <Trophy className="h-3.5 w-3.5 text-[#D5A64A]" />
                      PAPAN PERINGKAT LIVE
                    </Link>
                    {classroomSession.scope === "all" && (
                      <Link
                        href={`/map?mode=classroom&current=${levelId}`}
                        className="pixel-btn pixel-btn-emerald w-full gap-1.5 px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                      >
                        <Map className="h-3.5 w-3.5 text-[#D5A64A]" />
                        PETA MODE KELAS
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        clearClassroomSession();
                        router.push("/kelas");
                      }}
                      className="pixel-btn pixel-btn-brown w-full gap-1.5 px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      KELUAR MODE KELAS
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      href={`/map?current=${levelId}`}
                      className="pixel-btn pixel-btn-navy w-full gap-1.5 px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                    >
                      <Map className="h-3.5 w-3.5 text-[#D5A64A]" />
                      PETA DUNIA / PILIH BAB
                    </Link>
                    <Link
                      href="/"
                      className="pixel-btn pixel-btn-brown w-full px-4 py-2.5 font-pixel text-[11px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[10px]"
                    >
                      KEMBALI KE MENU UTAMA
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}

      {/* 8b. Classroom Ended by Teacher Modal */}
      {roomEndedByTeacher && classroomSession && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4">
          <div className="pixel-panel-parchment w-full max-w-md p-6 text-center text-[#2B1D12]">
            <p className="font-pixel text-[10px] text-[#704B35]">
              MODE KELAS &bull; {classroomSession.roomId}
            </p>
            <h2 className="mt-2 text-xl font-extrabold text-[#123B32]">
              Sesi Kelas Telah Diakhiri Guru
            </h2>
            <p className="mt-2 text-sm leading-relaxed">
              Seluruh skor dan artefak yang sudah kamu kumpulkan telah tercatat
              otomatis. Klik tombol di bawah untuk melihat hasil akhir dan papan
              peringkat kelas.
            </p>
            <div className="mt-5 flex flex-col gap-2.5">
              <Link
                href={`/kelas/papan?room=${encodeURIComponent(classroomSession.roomId)}`}
                className="pixel-btn pixel-btn-gold w-full gap-2 py-2.5 font-pixel text-[10px]"
              >
                <Trophy className="h-4 w-4" />
                LIHAT PAPAN PERINGKAT AKHIR
              </Link>
              <button
                type="button"
                onClick={() => {
                  clearClassroomSession();
                  router.push("/");
                }}
                className="pixel-btn pixel-btn-brown w-full py-2 font-pixel text-[10px]"
              >
                KEMBALI KE MENU UTAMA
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 9. Historical Collection from Epilogue */}
      <HistoricalCollection
        isOpen={showCollection}
        progress={progress}
        onClose={() => setShowCollection(false)}
      />

      {/* 11. Game Over Modal */}
      {isGameOver && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="pixel-panel-parchment w-full max-w-sm p-6 text-center">
            <p className="font-pixel text-[10px] text-[#704B35]">NYAWA HABIS</p>
            <h2 className="mt-2 text-xl font-extrabold text-[#123B32]">
              Jangan Menyerah!
            </h2>
            <p className="mt-2 text-sm text-[#2B1D12]">
              Artefak dan dialog cendekiawan yang sudah kamu capai di level ini
              tetap tersimpan.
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
