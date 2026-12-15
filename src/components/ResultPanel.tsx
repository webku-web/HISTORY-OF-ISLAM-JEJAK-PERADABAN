"use client";

import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  Award,
  BookMarked,
  CheckCircle2,
  Home,
  RotateCcw,
  ScrollText,
} from "lucide-react";
import { LEVELS } from "@/data/levels";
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
  if (totalScore >= 260) {
    return {
      title: "Cendekiawan Peradaban",
      description:
        "Penguasaan materi sejarah dan nilai-nilai Islam Moderat sangat luar biasa!",
    };
  }
  if (totalScore >= 180) {
    return {
      title: "Penjelajah Ilmu",
      description:
        "Pemahamanmu tentang keemasan Daulah Abbasiyah sudah sangat baik dan terus berkembang.",
    };
  }
  return {
    title: "Pelajar Sejarah",
    description:
      "Langkah awal yang baik! Terus jelajahi koleksi artefak dan tingkatkan skormu.",
  };
}

export function ResultPanel({
  progress,
  onOpenCollection,
  onResetProgress,
}: ResultPanelProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalCollected =
    progress.levels[1].collectedItemIds.length +
    progress.levels[2].collectedItemIds.length +
    progress.levels[3].collectedItemIds.length;

  const predicate = getPredicate(progress.totalScore);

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
              <span className="text-sm text-[#E8D9B7]/70"> / 300</span>
            </p>
          </div>
          <div className="border-3 border-[#081915] bg-[#0B231E] p-4 shadow-[inset_0_0_0_2px_#D5A64A]">
            <p className="font-pixel text-[9px] text-[#D5A64A]">
              ARTEFAK TERKUMPUL
            </p>
            <p className="mt-1 font-pixel text-2xl text-white">
              {totalCollected}
              <span className="text-sm text-[#E8D9B7]/70"> / 9</span>
            </p>
          </div>
        </div>
      </section>

      {/* Per-Level Score Breakdown */}
      <section className="grid gap-4 md:grid-cols-3">
        {LEVELS.map((level) => {
          const state = progress.levels[level.id];
          return (
            <div
              key={level.id}
              className="border-3 border-[#081915] bg-[#27364C] p-4 shadow-[inset_0_0_0_2px_#D5A64A,0_5px_0_#071411]"
            >
              <div className="flex items-center justify-between">
                <span className="font-pixel text-[10px] text-[#D5A64A]">
                  STAGE {level.id}
                </span>
                {state.completed && (
                  <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                )}
              </div>
              <h2 className="mt-1 font-bold text-white">{level.title}</h2>
              <p className="text-xs text-[#E8D9B7]/75">{level.era}</p>
              <div className="mt-3 flex items-center justify-between border-2 border-[#081915] bg-[#0B231E] px-3 py-2 text-xs">
                <span className="inline-flex items-center gap-1 font-pixel text-[9px] text-[#E8D9B7]">
                  <ScrollText className="h-3.5 w-3.5 text-[#D5A64A]" />
                  {state.collectedItemIds.length}/3
                </span>
                <span className="font-pixel text-[9px] text-[#D5A64A]">
                  {state.bestQuizScore}/100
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
          Nilai utama yang merangkum perjalananmu dari ketiga level:{" "}
          <strong>
            Tasamuh, Tawazun, I&apos;tidal, Berpikir Kritis, dan Rahmatan lil
            &apos;Alamin
          </strong>
          .
        </p>

        <div className="mt-4 space-y-3">
          {LEVELS.map((level) => (
            <div
              key={level.id}
              className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]"
            >
              <p className="font-pixel text-[10px] text-[#D5A64A]">
                LEVEL {level.id}: {level.title.toUpperCase()}
              </p>
              <p className="mt-1.5 text-sm leading-relaxed">
                {level.summaryText}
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
