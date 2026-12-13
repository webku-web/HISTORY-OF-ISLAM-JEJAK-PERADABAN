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
    const fresh = resetProgress();
    setProgress(fresh);
  };

  return (
    <main className="relative min-h-screen w-full overflow-x-hidden px-4 py-8 sm:px-6">
      <div
        className="fixed inset-0 -z-20 bg-cover bg-center"
        style={{ backgroundImage: "url('/assets/backgrounds/bg-level-3.jpeg')" }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 -z-10 bg-gradient-to-b from-[#0B231E]/92 via-[#123B32]/88 to-[#0B231E]/96"
        aria-hidden="true"
      />

      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-xl border border-[#D5A64A]/45 bg-[#0B231E]/80 px-3.5 py-2 text-xs font-semibold text-[#E8D9B7] transition hover:border-[#D5A64A]"
          >
            <ArrowLeft className="h-4 w-4 text-[#D5A64A]" />
            Kembali ke Menu Utama
          </Link>
          <span className="font-pixel text-[10px] text-[#D5A64A]">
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
