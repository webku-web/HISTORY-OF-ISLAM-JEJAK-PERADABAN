"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { HistoricalCollection } from "@/components/HistoricalCollection";
import { ResultPanel } from "@/components/ResultPanel";
import {
  createDefaultProgress,
  getProgress,
  resetProgress,
} from "@/lib/storage";
import type { PlayerProgress } from "@/types/game";

export default function ResultPage() {
  const [progress, setProgress] = useState<PlayerProgress>(createDefaultProgress);
  const [showCollection, setShowCollection] = useState(false);

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  const handleResetProgress = () => {
    setProgress(resetProgress());
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden px-4 py-8 sm:px-6">
      <img
        src="/assets/backgrounds/bg-level-3.jpeg"
        alt="Latar Legacy of Knowledge"
        className="pixelated fixed inset-0 -z-20 h-full w-full object-cover"
      />
      <div
        className="fixed inset-0 -z-10 bg-gradient-to-b from-[#081915]/85 via-[#123B32]/85 to-[#081915]/95"
        aria-hidden="true"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="pixel-btn pixel-btn-navy gap-2 px-3.5 py-2 font-pixel text-[10px]"
          >
            <ArrowLeft className="h-4 w-4 text-[#D5A64A]" />
            MENU UTAMA
          </Link>
          <span className="pixel-panel px-3 py-1.5 font-pixel text-[10px] text-[#D5A64A]">
            RINGKASAN AKHIR
          </span>
        </div>

        <ResultPanel
          progress={progress}
          onOpenCollection={() => setShowCollection(true)}
          onResetProgress={handleResetProgress}
        />
      </div>

      <HistoricalCollection
        isOpen={showCollection}
        progress={progress}
        onClose={() => setShowCollection(false)}
      />
    </main>
  );
}
