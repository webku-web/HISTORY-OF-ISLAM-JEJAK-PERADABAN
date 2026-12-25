"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  Award,
  BookOpen,
  HelpCircle,
  Info,
  Maximize2,
  Minimize2,
  Music,
  Play,
  ScrollText,
  Settings,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { CreditsModal, type CreditsTab } from "@/components/CreditsModal";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { MainMenuParticles } from "@/components/MainMenuParticles";
import { SettingsModal } from "@/components/SettingsModal";
import { StudyBookModal } from "@/components/StudyBookModal";
import {
  getLevelCurriculum,
  type LevelCurriculumData,
} from "@/data/curriculum";
import { isMuted, toggleMuted } from "@/lib/audio";
import {
  createDefaultProgress,
  getProgress,
  hasCompletedAllLevels,
  resetProgress,
} from "@/lib/storage";
import { downloadCompleteStudyBookPdf } from "@/utils/generateStudyBookPdf";
import type { PlayerProgress } from "@/types/game";
import {
  getFullscreenElement,
  isFullscreenSupported,
  subscribeFullscreen,
  toggleFullscreen,
} from "@/utils/fullscreen";
import {
  isBgmMuted,
  setBgmDucked,
  subscribeBgmMute,
  toggleBgmMuted,
} from "@/utils/bgmManager";

interface ChamferButtonProps {
  variant: "gold" | "emerald" | "brown";
  icon: ReactNode;
  label: string;
  badge?: string;
  href?: string;
  compact?: boolean;
  disabled?: boolean;
  title?: string;
  onClick?: () => void;
}

function ChamferButton({
  variant,
  icon,
  label,
  badge,
  href,
  compact = false,
  disabled = false,
  title,
  onClick,
}: ChamferButtonProps) {
  const isGold = variant === "gold";
  const isBrown = variant === "brown";

  const bgClass = isGold
    ? "bg-gradient-to-b from-[#F2C96B] via-[#D5A64A] to-[#B8872E] text-[#1E140A] shadow-[inset_0_2px_0_rgba(255,255,255,0.45)]"
    : isBrown
      ? "bg-gradient-to-b from-[#6A4733] to-[#4A2F1D] text-[#E8D9B7]/85 shadow-[inset_0_2px_0_rgba(255,255,255,0.14)] group-hover:from-[#77513B] group-hover:to-[#563824]"
      : "bg-gradient-to-b from-[#174A3F] to-[#123B32] text-[#E8D9B7] shadow-[inset_0_2px_0_rgba(255,255,255,0.18)] group-hover:from-[#1D5C4E] group-hover:to-[#15453B]";

  const innerContent = (
    <span
      className={`chamfer-oct relative flex h-full w-full items-center justify-between transition-colors ${
        compact
          ? "px-2.5 sm:px-3 [@media(max-height:500px)]:px-2"
          : "px-3.5 sm:px-4 [@media(max-height:500px)]:px-3"
      } ${bgClass}`}
    >
      <span
        className={`flex min-w-0 items-center ${
          compact ? "gap-1.5" : "gap-2 sm:gap-2.5"
        }`}
      >
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center sm:h-5 sm:w-5 ${
            isGold ? "text-[#1E140A]" : "text-[#D5A64A]"
          }`}
        >
          {icon}
        </span>
        <span
          className={`whitespace-nowrap font-pixel tracking-wide ${
            isGold
              ? "text-[11px] font-bold sm:text-xs [@media(max-height:500px)]:text-[10px]"
              : compact
                ? "truncate text-[10px] sm:text-[11px] [@media(max-height:500px)]:text-[9px]"
                : "text-[11px] sm:text-xs [@media(max-height:500px)]:text-[10px]"
          }`}
        >
          {label}
        </span>
      </span>

      {badge && (
        <span
          className={`ml-2 shrink-0 border px-1.5 py-0.5 font-pixel text-[9px] [@media(max-height:500px)]:text-[8px] ${
            isBrown
              ? "border-[#D5A64A]/40 bg-[#2B1D12] text-[#E8D9B7]/85"
              : "border-[#D5A64A]/60 bg-[#0B231E] text-[#D5A64A]"
          }`}
        >
          {badge}
        </span>
      )}
    </span>
  );

  const outerClass = `group chamfer-oct relative block h-[38px] sm:h-[42px] [@media(max-height:500px)]:h-[31px] [@media(max-height:380px)]:h-[28px] w-full ${
    isBrown ? "bg-[#A8823A]" : "bg-[#D5A64A]"
  } p-[2.5px] drop-shadow-[0_3px_0_rgba(7,20,17,0.85)] transition-transform duration-100 ${
    disabled
      ? "cursor-wait opacity-85"
      : "hover:brightness-110 active:translate-y-[2px]"
  }`;

  if (href) {
    return (
      <Link href={href} title={title} className={outerClass}>
        {innerContent}
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      title={title}
      onClick={onClick}
      className={`${outerClass} ${disabled ? "" : "cursor-pointer"} text-left`}
    >
      {innerContent}
    </button>
  );
}

export function MainMenu() {
  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [muted, setMutedState] = useState(false);
  const [bgmMuted, setBgmMutedState] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [idleFrame, setIdleFrame] = useState<0 | 1>(0);

  const [showCollection, setShowCollection] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const [creditsTab, setCreditsTab] = useState<CreditsTab>("howto");
  const [showSettings, setShowSettings] = useState(false);
  const [studyBookLevel, setStudyBookLevel] =
    useState<LevelCurriculumData | null>(null);
  const [pdfStatus, setPdfStatus] = useState<
    "idle" | "loading" | "done" | "error"
  >("idle");
  const [showPdfLockToast, setShowPdfLockToast] = useState(false);
  const pdfTimerRef = useRef<number | null>(null);
  const lockToastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (pdfTimerRef.current !== null) {
        window.clearTimeout(pdfTimerRef.current);
      }
      if (lockToastTimerRef.current !== null) {
        window.clearTimeout(lockToastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setProgress(getProgress());
    setMutedState(isMuted());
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
    setBgmDucked(
      showCollection || showCredits || showSettings || Boolean(studyBookLevel)
    );
  }, [showCollection, showCredits, showSettings, studyBookLevel]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setIdleFrame((prev) => (prev === 0 ? 1 : 0));
    }, 450);
    return () => window.clearInterval(interval);
  }, []);

  const totalCollected = progress.collectedArtifacts.length;
  const completedCount = progress.completedLevels.length;
  const allCompleted = hasCompletedAllLevels(progress.completedLevels);
  const hasProgress =
    progress.completedLevels.length > 0 ||
    totalCollected > 0 ||
    progress.totalScore > 0;

  const highestUnlockedLevel =
    progress.unlockedLevels[progress.unlockedLevels.length - 1] ?? 1;

  const targetLevel = progress.levels[progress.lastPlayedLevel]?.unlocked
    ? progress.lastPlayedLevel
    : highestUnlockedLevel;

  const handleToggleMute = () => {
    setMutedState(toggleMuted());
  };

  const handleResetProgress = () => {
    setProgress(resetProgress());
  };

  const openCreditsOnTab = (tab: CreditsTab) => {
    setCreditsTab(tab);
    setShowCredits(true);
  };

  const handleDownloadPdfClick = async () => {
    if (!allCompleted) {
      setShowPdfLockToast(true);
      if (lockToastTimerRef.current !== null) {
        window.clearTimeout(lockToastTimerRef.current);
      }
      lockToastTimerRef.current = window.setTimeout(() => {
        setShowPdfLockToast(false);
      }, 4200);
      return;
    }

    if (pdfStatus === "loading") return;
    if (pdfTimerRef.current !== null) {
      window.clearTimeout(pdfTimerRef.current);
      pdfTimerRef.current = null;
    }

    setPdfStatus("loading");
    try {
      await downloadCompleteStudyBookPdf();
      setPdfStatus("done");
      pdfTimerRef.current = window.setTimeout(() => {
        setPdfStatus("idle");
      }, 3000);
    } catch {
      setPdfStatus("error");
      pdfTimerRef.current = window.setTimeout(() => {
        setPdfStatus("idle");
      }, 3500);
    }
  };

  return (
    <div className="fixed inset-0 h-[100dvh] w-screen overflow-hidden select-none">
      {/* 1. Fullscreen Sunset Baghdad Panorama Background */}
      <img
        src="/assets/ui/main-menu-bg.jpeg"
        alt="Panorama Baghdad Masa Keemasan Daulah Abbasiyah"
        className="pixelated fixed inset-0 h-full w-full object-cover object-[center_60%]"
      />

      {/* Subtle Edge Vignette */}
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,transparent_52%,rgba(8,25,21,0.52)_100%)]"
        aria-hidden="true"
      />

      {/* 1b. Procedural 16-Bit Sunset Atmospheric Particles (above background, below UI) */}
      <MainMenuParticles />

      {/* 2a. Top-Left Plaque: Skor Tertinggi */}
      <div className="fixed top-3 left-3 z-20 sm:top-4 sm:left-5 [@media(max-height:500px)]:top-2 [@media(max-height:500px)]:left-3">
        <div className="pixel-panel flex items-center gap-3 px-3.5 py-2 [@media(max-height:500px)]:gap-2 [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1.5">
          <div className="flex h-9 w-9 items-center justify-center border-2 border-[#D5A64A] bg-[#0B231E] text-[#D5A64A] [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7">
            <Trophy className="h-5 w-5 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          </div>
          <div>
            <p className="text-[10px] font-semibold tracking-wide text-[#E8D9B7]/90 [@media(max-height:500px)]:text-[8px]">
              Skor Tertinggi
            </p>
            <div className="flex items-baseline gap-2">
              <span className="font-pixel text-base leading-none text-[#F2C96B] sm:text-lg [@media(max-height:500px)]:text-sm">
                {progress.totalScore}
              </span>
              {allCompleted && (
                <Link
                  href="/result"
                  className="inline-flex items-center gap-0.5 font-pixel text-[9px] text-[#D5A64A] underline underline-offset-2 hover:brightness-110"
                >
                  <Award className="h-3 w-3" />
                  HASIL
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2b. Top-Right Plaque: Tagline + Fullscreen Toggle */}
      <div className="fixed top-3 right-3 z-20 flex items-center gap-2 sm:top-4 sm:right-5 [@media(max-height:500px)]:top-2 [@media(max-height:500px)]:right-3">
        <div className="relative hidden items-center gap-2 border-2 border-[#704B35] bg-[#E8D9B7] px-4 py-2 text-[#2B1D12] shadow-[inset_0_0_0_2px_rgba(213,166,74,0.45),0_4px_0_#2B1D12] sm:flex [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1">
          <span className="absolute top-1 left-1 h-1.5 w-1.5 bg-[#704B35]" />
          <span className="absolute top-1 right-1 h-1.5 w-1.5 bg-[#704B35]" />
          <span className="absolute bottom-1 left-1 h-1.5 w-1.5 bg-[#704B35]" />
          <span className="absolute right-1 bottom-1 h-1.5 w-1.5 bg-[#704B35]" />

          <BookOpen className="h-4 w-4 text-[#704B35] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
          <span className="text-xs font-bold tracking-wide text-[#2B1D12] [@media(max-height:500px)]:text-[10px]">
            Edukasi &bull; Petualangan &bull; Sejarah
          </span>
        </div>

        <button
          type="button"
          onClick={() => setBgmMutedState(toggleBgmMuted())}
          aria-label={
            bgmMuted ? "Nyalakan Musik Latar" : "Matikan Musik Latar"
          }
          title={bgmMuted ? "Nyalakan Musik Latar" : "Matikan Musik Latar"}
          className="pixel-btn pixel-btn-emerald relative p-2 [@media(max-height:500px)]:p-1.5"
        >
          <Music
            className={`h-4 w-4 ${bgmMuted ? "text-[#E8D9B7]/45" : "text-[#D5A64A]"}`}
          />
          {bgmMuted && (
            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="h-[2px] w-5 -rotate-45 bg-rose-400" />
            </span>
          )}
        </button>

        <button
          type="button"
          data-no-sfx="true"
          onClick={handleToggleMute}
          aria-label={
            muted ? "Nyalakan Efek Suara" : "Matikan Efek Suara"
          }
          title={muted ? "Nyalakan Efek Suara" : "Matikan Efek Suara"}
          className="pixel-btn pixel-btn-emerald p-2 [@media(max-height:500px)]:p-1.5"
        >
          {muted ? (
            <VolumeX className="h-4 w-4 text-[#E8D9B7]/50" />
          ) : (
            <Volume2 className="h-4 w-4 text-[#D5A64A]" />
          )}
        </button>

        {canFullscreen && (
          <button
            type="button"
            data-fullscreen-toggle="true"
            onClick={() => void toggleFullscreen()}
            aria-label={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
            title={isFullscreen ? "Keluar Layar Penuh" : "Layar Penuh"}
            className="pixel-btn pixel-btn-emerald p-2 [@media(max-height:500px)]:p-1.5"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4 text-[#D5A64A]" />
            ) : (
              <Maximize2 className="h-4 w-4 text-[#D5A64A]" />
            )}
          </button>
        )}
      </div>

      {/* 4a. Animated Idle Character Standing on Left Stone Platform */}
      <div
        className="pointer-events-none fixed bottom-[13%] left-[3%] z-10 hidden sm:bottom-[15%] sm:left-[5%] sm:block"
        aria-hidden="true"
      >
        <div
          className="pixelated h-[50vh] min-h-[260px] max-h-[380px] w-[50vh] min-w-[260px] max-w-[380px] drop-shadow-[0_4px_0_rgba(8,25,21,0.65)] [@media(max-height:500px)]:h-[44dvh] [@media(max-height:500px)]:min-h-[140px] [@media(max-height:500px)]:w-[44dvh] [@media(max-height:500px)]:min-w-[140px]"
          style={{
            backgroundImage: "url('/assets/characters/player-sheet.png')",
            backgroundRepeat: "no-repeat",
            backgroundSize: "700% 100%",
            backgroundPosition: idleFrame === 0 ? "0% 0%" : "16.6667% 0%",
          }}
        />
      </div>

      {/* 4b. Bottom-Left Quote Plaque */}
      <div className="fixed bottom-4 left-4 z-20 hidden sm:block [@media(max-height:500px)]:hidden">
        <div className="border-2 border-[#704B35] bg-[#E8D9B7] px-3.5 py-2 text-xs font-semibold italic text-[#2B1D12] shadow-[inset_0_0_0_1px_rgba(213,166,74,0.5),0_4px_0_#2B1D12]">
          &ldquo;Ilmu adalah cahaya bagi peradaban.&rdquo;
        </div>
      </div>

      {/* 3 & 5. Center Composition: Viewport-Responsive Logo + Compact Chamfered Buttons */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center px-4 pt-3 pb-4 [@media(max-height:500px)]:py-1.5">
        <img
          src="/assets/ui/logo.png"
          alt="History of Islam — Jejak Peradaban"
          className="pixelated animate-float h-[30vh] min-h-[165px] max-h-[250px] w-auto object-contain drop-shadow-[0_6px_0_rgba(7,20,17,0.75)] [@media(max-height:500px)]:h-[74px] [@media(max-height:500px)]:min-h-0 [@media(max-height:500px)]:max-h-[78px] [@media(max-height:380px)]:h-[56px]"
        />

        <nav
          aria-label="Menu Utama"
          className="mt-2 flex w-[280px] flex-col gap-1.5 sm:mt-2.5 sm:w-[332px] sm:gap-2 [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:w-[274px] [@media(max-height:500px)]:gap-1"
        >
          <ChamferButton
            variant="gold"
            icon={<Play className="h-4 w-4 fill-current" />}
            label={hasProgress ? "Lanjutkan Petualangan" : "Mulai Petualangan"}
            href="/map"
          />

          <ChamferButton
            variant="emerald"
            icon={<Users className="h-4 w-4" />}
            label="Mode Kelas"
            badge="LIVE"
            href="/kelas"
          />

          <ChamferButton
            variant="emerald"
            icon={<BookOpen className="h-4 w-4" />}
            label="Kitab Materi"
            badge="5 BAB"
            onClick={() => setStudyBookLevel(getLevelCurriculum(targetLevel))}
          />

          <ChamferButton
            variant="emerald"
            icon={<ScrollText className="h-4 w-4" />}
            label="Koleksi Sejarah"
            badge={`${totalCollected}/15`}
            onClick={() => setShowCollection(true)}
          />

          <div className="grid grid-cols-2 gap-1.5 sm:gap-2 [@media(max-height:500px)]:gap-1">
            <ChamferButton
              variant="emerald"
              compact={true}
              icon={<HelpCircle className="h-4 w-4" />}
              label="Cara Main"
              onClick={() => openCreditsOnTab("howto")}
            />

            <ChamferButton
              variant="emerald"
              compact={true}
              icon={<Info className="h-4 w-4" />}
              label="Tentang"
              onClick={() => openCreditsOnTab("about")}
            />
          </div>

          <ChamferButton
            variant="emerald"
            icon={<Settings className="h-4 w-4" />}
            label="Pengaturan"
            onClick={() => setShowSettings(true)}
          />
        </nav>
      </div>

      {/* 4c. Bottom-Right Floating Study Book PDF Download Button */}
      <div className="fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 flex flex-col items-end gap-2 [@media(max-height:500px)]:right-[max(0.75rem,env(safe-area-inset-right))] [@media(max-height:500px)]:bottom-[max(0.75rem,env(safe-area-inset-bottom))]">
        {/* Locked 16-bit Parchment Toast Popover */}
        {showPdfLockToast && !allCompleted && (
          <div
            role="status"
            onClick={() => setShowPdfLockToast(false)}
            className="w-[260px] cursor-pointer border-2 border-[#704B35] bg-[#F6EFE0] p-3 text-left text-[#2B1D12] shadow-[inset_0_0_0_1px_#D5A64A,0_5px_0_#071411] sm:w-[300px] [@media(max-height:500px)]:w-[250px] [@media(max-height:500px)]:p-2"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-pixel text-[9px] text-[#704B35]">
                KITAB PDF TERKUNCI ({completedCount}/5 BAB)
              </p>
              <button
                type="button"
                aria-label="Tutup pesan"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowPdfLockToast(false);
                }}
                className="shrink-0 text-[#704B35] hover:text-[#123B32]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-1.5 text-[11px] leading-snug text-[#2B1D12] sm:text-xs [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:text-[10px]">
              Selesaikan seluruh 5 Bab untuk membuka unduhan Kitab Materi (PDF).
              Sementara ini, baca materi melalui{" "}
              <strong>Kitab Materi</strong> di dalam game.
            </p>
          </div>
        )}

        <button
          type="button"
          disabled={pdfStatus === "loading"}
          data-sfx={!allCompleted ? "locked" : undefined}
          onClick={() => void handleDownloadPdfClick()}
          aria-label={
            allCompleted
              ? "Unduh Kitab Materi Lengkap (PDF)"
              : `Kitab Materi PDF Terkunci (${completedCount} dari 5 Bab selesai)`
          }
          title={
            allCompleted
              ? "Unduh Kitab Materi Lengkap (Bab 1–5 + 15 Arsip Sejarah) dalam format PDF"
              : `Terkunci (${completedCount}/5 Bab): Selesaikan seluruh 5 Bab untuk mengunduh PDF`
          }
          className={`group relative flex flex-col items-center px-2.5 pt-2 pb-1.5 transition-transform duration-150 [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:pt-1.5 [@media(max-height:500px)]:pb-1 ${
            allCompleted
              ? "cursor-pointer border-2 border-[#D5A64A] bg-[#123B32]/92 shadow-[0_0_14px_rgba(213,166,74,0.45),0_4px_0_#071411] hover:scale-105 hover:brightness-110 active:scale-95"
              : "cursor-pointer border-2 border-[#704B35] bg-[#162724]/88 shadow-[0_4px_0_#071411] hover:brightness-110 active:scale-95"
          } ${pdfStatus === "loading" ? "animate-pulse cursor-wait" : ""}`}
        >
          {/* Top-Right Mini Status Badge */}
          <span
            className={`absolute -top-2 -right-2 border px-1.5 py-0.5 font-pixel text-[9px] leading-none shadow-[0_2px_0_#071411] [@media(max-height:500px)]:text-[8px] ${
              allCompleted
                ? "border-[#081915] bg-[#D5A64A] text-[#1E140A]"
                : "border-[#704B35] bg-[#2B1D14] text-[#E8D9B7]"
            }`}
          >
            {allCompleted ? "UNDUH" : `${completedCount}/5`}
          </span>

          <img
            src={
              allCompleted
                ? "/assets/ui/icon-download-book.png"
                : "/assets/ui/icon-download-book-locked.png"
            }
            alt={
              allCompleted
                ? "Unduh Kitab Materi PDF"
                : "Kitab Materi PDF Terkunci"
            }
            style={{ imageRendering: "pixelated" }}
            className="h-12 w-12 object-contain sm:h-14 sm:w-14 [@media(max-height:500px)]:h-10 [@media(max-height:500px)]:w-10"
          />

          <span
            className={`mt-1 whitespace-nowrap font-pixel text-[9px] leading-none tracking-wide [@media(max-height:500px)]:text-[8px] ${
              allCompleted
                ? pdfStatus === "done"
                  ? "text-emerald-300"
                  : "text-[#F7DC88]"
                : "text-[#C7BFA8]"
            }`}
          >
            {allCompleted
              ? pdfStatus === "loading"
                ? "MEMUAT..."
                : pdfStatus === "done"
                  ? "TERUNDUH ✓"
                  : pdfStatus === "error"
                    ? "COBA LAGI"
                    : "KITAB PDF"
              : "KITAB PDF"}
          </span>
        </button>
      </div>

      {/* Connected Modals */}
      <HistoricalCollection
        isOpen={showCollection}
        progress={progress}
        onClose={() => setShowCollection(false)}
      />

      <CreditsModal
        isOpen={showCredits}
        initialTab={creditsTab}
        onClose={() => setShowCredits(false)}
      />

      <SettingsModal
        isOpen={showSettings}
        muted={muted}
        onToggleMute={handleToggleMute}
        onResetProgress={handleResetProgress}
        onClose={() => setShowSettings(false)}
      />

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
    </div>
  );
}
