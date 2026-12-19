"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  BookMarked,
  CheckCircle2,
  Download,
  FileText,
  Home,
  Loader2,
  Lock,
  Map,
  ScrollText,
  Trophy,
} from "lucide-react";
import { GAME_EPILOGUE } from "@/data/curriculum";
import { hasUnlockedCompleteBook } from "@/lib/storage";
import { downloadCompleteStudyBookPdf } from "@/utils/generateStudyBookPdf";

interface GameEpilogueModalProps {
  isOpen: boolean;
  totalScore: number;
  totalArtifacts: number;
  onBackToMenu: () => void;
  onBackToMap?: () => void;
  onOpenCollection: () => void;
}

export function GameEpilogueModal({
  isOpen,
  totalScore,
  totalArtifacts,
  onBackToMenu,
  onBackToMap,
  onOpenCollection,
}: GameEpilogueModalProps) {
  const [downloadStatus, setDownloadStatus] = useState<
    "idle" | "loading" | "done" | "error"
  >("idle");
  const [progressLabel, setProgressLabel] = useState<string>("");
  const [isBookUnlocked, setIsBookUnlocked] = useState<boolean>(true);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setIsBookUnlocked(hasUnlockedCompleteBook());
    }
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  if (!isOpen) return null;

  const handleDownloadPdf = async () => {
    if (downloadStatus === "loading") return;
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }

    setDownloadStatus("loading");
    setProgressLabel("Menyusun PDF...");
    try {
      await downloadCompleteStudyBookPdf((label) => setProgressLabel(label));
      setDownloadStatus("done");
      setProgressLabel("");
      resetTimerRef.current = window.setTimeout(() => {
        setDownloadStatus("idle");
      }, 3000);
    } catch {
      setDownloadStatus("error");
      setProgressLabel("");
      resetTimerRef.current = window.setTimeout(() => {
        setDownloadStatus("idle");
      }, 3500);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-3 sm:p-5 [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label="Epilog Penutup Jejak Peradaban"
    >
      <div className="pixel-panel flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden [@media(max-height:500px)]:h-[96dvh] [@media(max-height:500px)]:max-h-[96dvh]">
        {/* Sticky Header */}
        <div className="shrink-0 border-b-2 border-[#D5A64A]/45 bg-[#0B231E] px-6 py-4 text-center [@media(max-height:500px)]:flex [@media(max-height:500px)]:items-center [@media(max-height:500px)]:justify-center [@media(max-height:500px)]:gap-2.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center border-3 border-[#081915] bg-[#123B32] text-[#D5A64A] shadow-[inset_0_0_0_2px_#D5A64A] [@media(max-height:500px)]:mx-0 [@media(max-height:500px)]:h-7 [@media(max-height:500px)]:w-7 [@media(max-height:500px)]:border-2">
            <Trophy className="h-8 w-8 [@media(max-height:500px)]:h-4 [@media(max-height:500px)]:w-4" />
          </div>
          <h2 className="mt-3 font-pixel text-base text-[#D5A64A] sm:text-xl [@media(max-height:500px)]:mt-0 [@media(max-height:500px)]:text-xs">
            {GAME_EPILOGUE.title}
          </h2>
          <p className="mt-1 text-xs font-semibold text-[#E8D9B7] sm:text-sm [@media(max-height:500px)]:hidden">
            {GAME_EPILOGUE.subtitle}
          </p>
        </div>

        {/* Scrollable Epilogue Body */}
        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6 [@media(max-height:500px)]:space-y-2.5 [@media(max-height:500px)]:p-2.5">
          {/* Achievement Summary */}
          <div className="grid grid-cols-3 gap-2.5 text-center [@media(max-height:500px)]:gap-2">
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7] [@media(max-height:500px)]:p-1.5">
              <Award className="mx-auto h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A] [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:text-xs">
                5 / 5
              </p>
              <p className="mt-0.5 text-[11px] [@media(max-height:500px)]:text-[10px]">
                Level Selesai
              </p>
            </div>
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7] [@media(max-height:500px)]:p-1.5">
              <ScrollText className="mx-auto h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A] [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:text-xs">
                {totalArtifacts} / 15
              </p>
              <p className="mt-0.5 text-[11px] [@media(max-height:500px)]:text-[10px]">
                Artefak Sejarah
              </p>
            </div>
            <div className="border-2 border-[#081915] bg-[#123B32] p-3 text-[#E8D9B7] [@media(max-height:500px)]:p-1.5">
              <Trophy className="mx-auto h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
              <p className="mt-1 font-pixel text-sm text-[#D5A64A] [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:text-xs">
                {totalScore} / 500
              </p>
              <p className="mt-0.5 text-[11px] [@media(max-height:500px)]:text-[10px]">
                Total Skor
              </p>
            </div>
          </div>

          {/* 16-bit Gold Reward Card: Download Complete Study Book PDF */}
          <div className="border-3 border-[#081915] bg-[#123B32] p-4 text-[#E8D9B7] shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#071411] [@media(max-height:500px)]:p-2.5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:items-center [@media(max-height:500px)]:gap-2.5">
              <div className="min-w-0 flex-1">
                <div className="inline-flex items-center gap-1.5 border border-[#D5A64A] bg-[#0B231E] px-2 py-0.5 font-pixel text-[9px] text-[#F2CA68]">
                  {isBookUnlocked ? (
                    <FileText className="h-3 w-3 shrink-0" />
                  ) : (
                    <Lock className="h-3 w-3 shrink-0" />
                  )}
                  <span>
                    {isBookUnlocked
                      ? "HADIAH TAMAT TERBUKA!"
                      : "HADIAH TAMAT TERKUNCI"}
                  </span>
                </div>
                <h3 className="mt-1.5 text-sm font-extrabold text-white sm:text-base [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:text-xs">
                  Kitab Materi Lengkap (Bab 1&ndash;5 + 15 Arsip Sejarah)
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#E8D9B7]/90 [@media(max-height:500px)]:mt-0.5 [@media(max-height:500px)]:text-[11px] [@media(max-height:500px)]:leading-snug">
                  {isBookUnlocked
                    ? "Unduh modul belajar PDF bergaya kitab sejarah berisi seluruh materi SKI Daulah Abbasiyah, nilai Wasathiyah, dan 15 foto arsip primer."
                    : "Selesaikan seluruh 5 bab (Bab 1–5) untuk membuka unduhan PDF lengkap."}
                </p>
              </div>

              {isBookUnlocked && (
                <button
                  type="button"
                  disabled={downloadStatus === "loading"}
                  onClick={handleDownloadPdf}
                  className={`pixel-btn shrink-0 gap-2 px-4 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-2 [@media(max-height:500px)]:text-[9px] ${
                    downloadStatus === "done"
                      ? "pixel-btn-emerald"
                      : "pixel-btn-gold"
                  }`}
                >
                  {downloadStatus === "loading" ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>MENYUSUN PDF...</span>
                    </>
                  ) : downloadStatus === "done" ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                      <span>BERHASIL DIUNDUH &#10003;</span>
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      <span>UNDUH KITAB MATERI (PDF)</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {downloadStatus === "loading" && progressLabel && (
              <p className="mt-2 border-t border-[#D5A64A]/30 pt-1.5 text-[11px] text-[#F2CA68]">
                {progressLabel}
              </p>
            )}
            {downloadStatus === "error" && (
              <p className="mt-2 border-t border-rose-400/40 pt-1.5 text-[11px] text-rose-300">
                Gagal menyusun PDF. Silakan coba klik tombol unduh sekali lagi.
              </p>
            )}
          </div>

          <p className="text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:text-[13px]">
            {GAME_EPILOGUE.narrative}
          </p>

          <blockquote className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-center text-sm italic leading-relaxed text-[#E8D9B7] sm:text-base [@media(max-height:500px)]:p-2.5 [@media(max-height:500px)]:text-xs">
            &ldquo;{GAME_EPILOGUE.closingQuote}&rdquo;
          </blockquote>
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-col gap-2 border-t-2 border-[#D5A64A]/40 bg-[#0B231E] px-5 py-3.5 sm:flex-row [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            onClick={onOpenCollection}
            className="pixel-btn pixel-btn-navy flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
          >
            <BookMarked className="h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            KOLEKSI SEJARAH
          </button>
          {onBackToMap && (
            <button
              type="button"
              onClick={onBackToMap}
              className="pixel-btn pixel-btn-emerald flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
            >
              <Map className="h-4 w-4 text-[#D5A64A] [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
              PETA DUNIA
            </button>
          )}
          <button
            type="button"
            onClick={onBackToMenu}
            className="pixel-btn pixel-btn-gold flex-1 gap-1.5 px-3 py-2.5 font-pixel text-[10px] [@media(max-height:500px)]:py-1.5 [@media(max-height:500px)]:text-[9px]"
          >
            <Home className="h-4 w-4 [@media(max-height:500px)]:h-3.5 [@media(max-height:500px)]:w-3.5" />
            MENU UTAMA
          </button>
        </div>
      </div>
    </div>
  );
}
