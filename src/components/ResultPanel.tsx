"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookMarked,
  CheckCircle2,
  Download,
  FileText,
  Home,
  Loader2,
  RotateCcw,
  ScrollText,
} from "lucide-react";
import { ALL_LEVELS } from "@/data/curriculum";
import { hasUnlockedCompleteBook } from "@/lib/storage";
import { downloadCompleteStudyBookPdf } from "@/utils/generateStudyBookPdf";
import type { PlayerProgress } from "@/types/game";

interface ResultPanelProps {
  progress: PlayerProgress;
  onOpenCollection: () => void;
  onResetProgress: () => void;
}

function getPredicate(totalScore: number): {
  title: string;
  description: string;
} {
  if (totalScore >= 420) {
    return {
      title: "Cendekiawan Peradaban",
      description:
        "Penguasaan materi sejarah Daulah Abbasiyah dan nilai-nilai Islam Moderat sangat luar biasa!",
    };
  }
  if (totalScore >= 300) {
    return {
      title: "Penjelajah Ilmu",
      description:
        "Pemahamanmu tentang keemasan Daulah Abbasiyah sudah sangat baik dan terus berkembang.",
    };
  }
  return {
    title: "Pelajar Sejarah",
    description:
      "Langkah awal yang baik! Terus jelajahi 5 bab sejarah, koleksi artefak, dan tingkatkan skormu.",
  };
}

export function ResultPanel({
  progress,
  onOpenCollection,
  onResetProgress,
}: ResultPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<
    "idle" | "loading" | "done" | "error"
  >("idle");
  const [progressLabel, setProgressLabel] = useState<string>("");
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const totalCollected = progress.collectedArtifacts.length;
  const predicate = getPredicate(progress.totalScore);
  const bookUnlocked = hasUnlockedCompleteBook(progress);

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
    <div className="space-y-6">
      {/* Main Trophy Banner */}
      <section className="pixel-panel p-6 text-center sm:p-8">
        <div className="mx-auto flex h-20 w-20 items-center justify-center border-3 border-[#081915] bg-[#0B231E] text-[#D5A64A] shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#071411]">
          <Award className="h-10 w-10" />
        </div>

        <p className="mt-4 font-pixel text-[10px] text-[#D5A64A]">
          PREDIKAT PENJELAJAH SEJARAH
        </p>
        <h1 className="pixel-text-shadow mt-1 font-pixel text-xl text-white sm:text-3xl">
          {predicate.title}
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-[#E8D9B7]/90">
          {predicate.description}
        </p>

        {/* Summary Metrics */}
        <div className="mx-auto mt-6 grid max-w-lg grid-cols-2 gap-4">
          <div className="border-3 border-[#081915] bg-[#0B231E] p-4 shadow-[inset_0_0_0_2px_#D5A64A]">
            <p className="font-pixel text-[9px] text-[#D5A64A]">TOTAL SKOR</p>
            <p className="mt-1 font-pixel text-2xl text-white">
              {progress.totalScore}
              <span className="text-sm text-[#E8D9B7]/70"> / 500</span>
            </p>
          </div>
          <div className="border-3 border-[#081915] bg-[#0B231E] p-4 shadow-[inset_0_0_0_2px_#D5A64A]">
            <p className="font-pixel text-[9px] text-[#D5A64A]">
              ARTEFAK TERKUMPUL
            </p>
            <p className="mt-1 font-pixel text-2xl text-white">
              {totalCollected}
              <span className="text-sm text-[#E8D9B7]/70"> / 15</span>
            </p>
          </div>
        </div>
      </section>

      {/* Bab 5 Completion PDF Reward Card */}
      {bookUnlocked && (
        <section className="border-3 border-[#081915] bg-[#123B32] p-5 text-[#E8D9B7] shadow-[inset_0_0_0_2px_#D5A64A,0_6px_0_#071411]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 border border-[#D5A64A] bg-[#0B231E] px-2.5 py-1 font-pixel text-[9px] text-[#F2CA68]">
                <FileText className="h-3.5 w-3.5 shrink-0" />
                <span>HADIAH TAMAT TERBUKA!</span>
              </div>
              <h2 className="mt-2 text-lg font-extrabold text-white">
                Kitab Materi Lengkap (Bab 1&ndash;5 + 15 Arsip Sejarah)
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#E8D9B7]/90">
                Selamat menyelesaikan seluruh ekspedisi Daulah Abbasiyah! Unduh
                seluruh materi SKI, refleksi Wasathiyah, dan 15 dokumentasi
                arsip sejarah dalam format PDF A4 siap cetak.
              </p>
            </div>

            <button
              type="button"
              disabled={downloadStatus === "loading"}
              onClick={handleDownloadPdf}
              className={`pixel-btn shrink-0 gap-2 px-5 py-3 font-pixel text-[10px] ${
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
          </div>

          {downloadStatus === "loading" && progressLabel && (
            <p className="mt-3 border-t border-[#D5A64A]/30 pt-2 text-xs text-[#F2CA68]">
              {progressLabel}
            </p>
          )}
          {downloadStatus === "error" && (
            <p className="mt-3 border-t border-rose-400/40 pt-2 text-xs text-rose-300">
              Gagal menyusun PDF. Silakan coba klik tombol unduh sekali lagi.
            </p>
          )}
        </section>
      )}

      {/* Per-Level Score Breakdown (5 Chapters) */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {ALL_LEVELS.map((level) => {
          const state = progress.levels[level.id];
          const collectedCount = state?.collectedItemIds.length ?? 0;
          const bestScore = state?.bestQuizScore ?? 0;
          return (
            <div
              key={level.id}
              className="border-3 border-[#081915] bg-[#27364C] p-4 shadow-[inset_0_0_0_2px_#D5A64A,0_5px_0_#071411]"
            >
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#D5A64A]">
                  BAB {level.id} &bull; {level.shortLabel.toUpperCase()}
                </span>
                {state?.completed && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
              </div>
              <h2 className="mt-1 font-bold text-white">{level.title}</h2>
              <p className="text-xs text-[#E8D9B7]/75">{level.era}</p>
              <div className="mt-3 flex items-center justify-between border-2 border-[#081915] bg-[#0B231E] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#E8D9B7]">
                  <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
                  {collectedCount}/3
                </span>
                <span className="font-pixel text-[9px] text-[#D5A64A]">
                  {bestScore}/100
                </span>
              </div>
            </div>
          );
        })}
      </section>

      {/* Wasathiyah Reflection Card */}
      <section className="pixel-panel-parchment p-6">
        <div className="font-pixel text-[11px] text-[#704B35]">
          REFLEKSI NILAI ISLAM MODERAT (WASATHIYAH)
        </div>
        <h2 className="mt-2 text-xl font-extrabold text-[#123B32]">
          Pelajaran Berharga dari Peradaban Daulah Abbasiyah
        </h2>
        <p className="mt-1 text-sm text-[#704B35]">
          Nilai utama yang merangkum perjalananmu dari kelima bab:{" "}
          <strong>
            Tasamuh, Tawazun, I&apos;tidal, Berpikir Kritis, dan Rahmatan lil
            &apos;Alamin
          </strong>
          .
        </p>

        <div className="mt-4 space-y-3">
          {ALL_LEVELS.map((level) => (
            <div
              key={level.id}
              className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]"
            >
              <p className="font-pixel text-[10px] text-[#D5A64A]">
                BAB {level.id}: {level.title.toUpperCase()}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">
                {level.levelClosing.summary}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Action Buttons */}
      <section className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={onOpenCollection}
            className="pixel-btn pixel-btn-navy gap-2 px-4 py-3 font-pixel text-[10px]"
          >
            <BookMarked className="h-4 w-4 text-[#D5A64A]" />
            JELAJAHI KOLEKSI SEJARAH
          </button>

          <Link
            href="/"
            className="pixel-btn pixel-btn-gold gap-2 px-5 py-3 font-pixel text-[10px]"
          >
            <Home className="h-4 w-4" />
            MAIN LAGI DARI MENU UTAMA
          </Link>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="pixel-btn pixel-btn-brown gap-2 px-4 py-3 font-pixel text-[10px]"
          >
            <RotateCcw className="h-4 w-4" />
            RESET PROGRES
          </button>
        ) : (
          <div className="pixel-panel flex flex-wrap items-center gap-2 px-4 py-2.5 text-xs">
            <AlertTriangle className="h-4 w-4 text-[#D5A64A]" />
            <span>Hapus semua skor &amp; artefak?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="pixel-btn border-[#081915] border-b-[#7f1d1d] bg-rose-700 px-3 py-1 font-pixel text-[9px] text-white"
            >
              YA, RESET
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="pixel-btn pixel-btn-parchment px-3 py-1 font-pixel text-[9px]"
            >
              BATAL
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
