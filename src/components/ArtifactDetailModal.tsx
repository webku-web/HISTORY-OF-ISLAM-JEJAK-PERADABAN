"use client";

import { BookOpen, BookOpenCheck, Users, X } from "lucide-react";
import type { ArtifactData } from "@/data/curriculum";

interface ArtifactDetailModalProps {
  artifact: ArtifactData | null;
  actionLabel?: string;
  onClose: () => void;
}

export function ArtifactDetailModal({
  artifact,
  actionLabel = "SIMPAN & LANJUTKAN",
  onClose,
}: ArtifactDetailModalProps) {
  if (!artifact) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="artifact-detail-title"
    >
      <div className="pixel-panel-parchment flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden">
        {/* Sticky Header */}
        <div className="flex shrink-0 items-center justify-between border-b-3 border-[#4a2f1d] bg-[#123B32] px-5 py-3 text-[#E8D9B7]">
          <span className="font-pixel text-[10px] text-[#D5A64A] sm:text-[11px]">
            ARTEFAK SEJARAH &bull; BAB {artifact.levelId}
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Detail Artefak"
            className="pixel-btn pixel-btn-brown p-1.5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-5 text-[#2B1D12] sm:p-6">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="flex h-28 w-28 shrink-0 items-center justify-center border-3 border-[#081915] bg-[#123B32] p-2 shadow-[inset_0_0_0_2px_#D5A64A,0_4px_0_#4A2F1D]">
              <img
                src={artifact.imagePath}
                alt={artifact.name}
                className="pixelated h-22 w-22 object-contain"
              />
            </div>

            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                <span className="border-2 border-[#081915] bg-[#704B35] px-2.5 py-0.5 font-pixel text-[9px] text-[#E8D9B7]">
                  {artifact.category}
                </span>
                <span className="border-2 border-[#704B35]/45 bg-white/80 px-2.5 py-0.5 text-[11px] font-bold text-[#704B35]">
                  {artifact.period}
                </span>
              </div>

              <h2
                id="artifact-detail-title"
                className="mt-2 text-xl font-extrabold text-[#123B32] sm:text-2xl"
              >
                {artifact.name}
              </h2>
              <p className="mt-1 text-sm font-semibold text-[#704B35]">
                {artifact.summary}
              </p>
            </div>
          </div>

          <p className="text-sm leading-relaxed sm:text-base">
            {artifact.history}
          </p>

          {/* Key Figures & Key Facts */}
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="border-2 border-[#704B35]/35 bg-white/80 p-3.5">
              <div className="flex items-center gap-1.5 font-pixel text-[9px] text-[#704B35]">
                <Users className="h-3.5 w-3.5" />
                TOKOH KUNCI
              </div>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed">
                {artifact.keyFigures.map((fig) => (
                  <li key={fig}>{fig}</li>
                ))}
              </ul>
            </div>

            <div className="border-2 border-[#704B35]/35 bg-white/80 p-3.5">
              <p className="font-pixel text-[9px] text-[#704B35]">
                FAKTA KUNCI
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-sm leading-relaxed">
                {artifact.keyFacts.map((fact) => (
                  <li key={fact}>{fact}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Wasathiyah Note */}
          <div className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]">
            <p className="font-pixel text-[10px] text-[#D5A64A]">
              NILAI ISLAM MODERAT (WASATHIYAH)
            </p>
            <p className="mt-1.5 text-sm leading-relaxed sm:text-base">
              {artifact.wasathiyahNote}
            </p>
          </div>

          {/* References */}
          <div className="border-2 border-[#704B35]/30 bg-[#E8D9B7]/60 p-3.5">
            <div className="flex items-center gap-1.5 font-pixel text-[9px] text-[#704B35]">
              <BookOpen className="h-3.5 w-3.5" />
              REFERENSI SUMBER SEJARAH
            </div>
            <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs leading-relaxed text-[#2B1D12]/90">
              {artifact.references.map((ref) => (
                <li key={ref}>{ref}</li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="shrink-0 border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="pixel-btn pixel-btn-gold w-full gap-2 px-5 py-2.5 font-pixel text-xs"
          >
            <BookOpenCheck className="h-4 w-4" />
            {actionLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
