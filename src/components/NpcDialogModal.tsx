"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  X,
} from "lucide-react";
import type { NpcData, NpcReflectionChoice } from "@/data/curriculum";

interface NpcDialogModalProps {
  isOpen: boolean;
  npc: NpcData | null;
  onComplete: (npcId: string) => void;
  onClose: () => void;
}

type DialogPhase = "dialogue" | "reflection" | "closing";

/**
 * Renders ONLY frame 0 (idle) head-to-upper-torso of /assets/characters/player-sheet.png
 * (1792x256, 7 columns x 1 row, frame size 256x256) facing right toward the dialogue box.
 */
function PlayerPortrait() {
  return (
    <div
      role="img"
      aria-label="Potret Karakter Petualang"
      className="pixelated h-full w-full"
      style={{
        backgroundImage: "url('/assets/characters/player-sheet.png')",
        backgroundRepeat: "no-repeat",
        backgroundSize: "1600% 228.5714%",
        backgroundPosition: "4.2857% 20.8333%",
      }}
    />
  );
}

/**
 * Renders head-to-upper-torso crop of an NPC 256x256 pixel sprite
 * so it matches the framing scale of PlayerPortrait.
 */
function NpcPortrait({ src, alt }: { src: string; alt: string }) {
  return (
    <div
      role="img"
      aria-label={alt}
      className="pixelated h-full w-full"
      style={{
        backgroundImage: `url('${src}')`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "177.7778% 177.7778%",
        backgroundPosition: "50% 12.5%",
      }}
    />
  );
}

export function NpcDialogModal({
  isOpen,
  npc,
  onComplete,
  onClose,
}: NpcDialogModalProps) {
  const [turnIndex, setTurnIndex] = useState(0);
  const [phase, setPhase] = useState<DialogPhase>("dialogue");
  const [selectedChoice, setSelectedChoice] =
    useState<NpcReflectionChoice | null>(null);

  useEffect(() => {
    if (isOpen && npc) {
      setTurnIndex(0);
      setPhase("dialogue");
      setSelectedChoice(null);
    }
  }, [isOpen, npc]);

  // Keyboard shortcut: Enter / Space to advance dialogue
  useEffect(() => {
    if (!isOpen || !npc) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      if (phase === "reflection" && !selectedChoice) return;

      e.preventDefault();
      if (phase === "dialogue") {
        if (turnIndex + 1 < npc.dialogues.length) {
          setTurnIndex((prev) => prev + 1);
        } else if (npc.reflection) {
          setPhase("reflection");
        } else {
          setPhase("closing");
        }
      } else if (phase === "reflection" && selectedChoice) {
        setPhase("closing");
      } else if (phase === "closing") {
        onComplete(npc.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, npc, phase, turnIndex, selectedChoice, onComplete]);

  if (!isOpen || !npc) return null;

  const currentTurn = npc.dialogues[turnIndex];
  const isCurrentLinePlayer =
    phase === "dialogue" && currentTurn?.speaker === "player";

  const handleNext = () => {
    if (phase === "dialogue") {
      if (turnIndex + 1 < npc.dialogues.length) {
        setTurnIndex((prev) => prev + 1);
      } else if (npc.reflection) {
        setPhase("reflection");
      } else {
        setPhase("closing");
      }
      return;
    }

    if (phase === "reflection" && selectedChoice) {
      setPhase("closing");
      return;
    }

    if (phase === "closing") {
      onComplete(npc.id);
    }
  };

  const handleBack = () => {
    if (phase === "closing") {
      if (npc.reflection) {
        setPhase("reflection");
      } else {
        setPhase("dialogue");
        setTurnIndex(Math.max(0, npc.dialogues.length - 1));
      }
      return;
    }
    if (phase === "reflection") {
      setPhase("dialogue");
      setSelectedChoice(null);
      setTurnIndex(Math.max(0, npc.dialogues.length - 1));
      return;
    }
    if (turnIndex > 0) {
      setTurnIndex((prev) => prev - 1);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 sm:p-6 [@media(max-height:500px)]:items-end [@media(max-height:500px)]:p-1.5"
      role="dialog"
      aria-modal="true"
      aria-label={`Dialog dengan ${npc.name}`}
    >
      <div className="pixel-panel flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden [@media(max-height:500px)]:max-h-[82dvh]">
        {/* Header Bar */}
        <div className="flex shrink-0 items-center justify-between border-b-2 border-[#D5A64A]/40 bg-[#0B231E] px-4 py-2.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <span className="font-pixel text-[10px] text-[#D5A64A]">
              {isCurrentLinePlayer ? "PETUALANG" : npc.name.toUpperCase()}
            </span>
            {isCurrentLinePlayer ? (
              <span className="border border-[#D5A64A]/60 bg-[#1B5E4B] px-1.5 py-0.5 font-pixel text-[8px] text-[#F2CA68]">
                KAMU
              </span>
            ) : (
              <span className="truncate text-xs text-[#E8D9B7]/80">
                &bull; {npc.role}
              </span>
            )}
            <span className="hidden items-center gap-1 text-[11px] text-[#D5A64A]/85 sm:inline-flex">
              <MapPin className="h-3 w-3" />
              {npc.location}
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {phase === "dialogue" && (
              <span className="border border-[#D5A64A]/50 bg-[#123B32] px-2 py-0.5 font-pixel text-[9px] text-[#D5A64A]">
                {turnIndex + 1} / {npc.dialogues.length}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Dialog"
              className="pixel-btn pixel-btn-brown p-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-[#F6EFE0] p-4 text-[#2B1D12] sm:flex-row sm:p-5 [@media(max-height:500px)]:flex-row [@media(max-height:500px)]:gap-3 [@media(max-height:500px)]:p-2.5">
          {/* Dynamic Speaker Portrait (Switches between Player and NPC) */}
          <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-center sm:gap-1.5 [@media(max-height:500px)]:flex-col [@media(max-height:500px)]:gap-1">
            <div
              key={isCurrentLinePlayer ? "player" : npc.id}
              className={`animate-portrait-swap flex h-20 w-20 items-center justify-center overflow-hidden border-3 p-1 transition-colors sm:h-24 sm:w-24 [@media(max-height:500px)]:h-16 [@media(max-height:500px)]:w-16 ${
                isCurrentLinePlayer
                  ? "border-[#1B5E4B] bg-[#0F3329] shadow-[inset_0_0_0_2px_#D5A64A,0_3px_0_#081915]"
                  : "border-[#704B35] bg-[#123B32] shadow-[inset_0_0_0_2px_#D5A64A,0_3px_0_#4A2F1D]"
              }`}
            >
              {isCurrentLinePlayer ? (
                <PlayerPortrait />
              ) : (
                <NpcPortrait src={npc.spritePath} alt={npc.name} />
              )}
            </div>

            {/* Compact speaker badge under portrait */}
            <div className="sm:text-center [@media(max-height:500px)]:text-center">
              <p className="font-pixel text-[9px] text-[#123B32]">
                {isCurrentLinePlayer ? "PETUALANG" : npc.name}
              </p>
              <p className="text-[11px] text-[#704B35] sm:max-w-[104px] sm:truncate [@media(max-height:500px)]:hidden">
                {isCurrentLinePlayer ? "Penjelajah (Kamu)" : npc.role}
              </p>
            </div>
          </div>

          {/* Dialogue / Reflection / Closing Area */}
          <div className="min-w-0 flex-1 space-y-3">
            {phase === "dialogue" && currentTurn && (
              <div
                className={`border-2 p-4 [@media(max-height:500px)]:p-3 ${
                  isCurrentLinePlayer
                    ? "border-[#1B5E4B] bg-[#1B5E4B]/10"
                    : "border-[#704B35]/35 bg-[#E8D9B7]/65"
                }`}
              >
                <p className="font-pixel text-[9px] text-[#704B35]">
                  {isCurrentLinePlayer
                    ? "PETUALANG (KAMU):"
                    : `${npc.name.toUpperCase()}:`}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:mt-1 [@media(max-height:500px)]:text-[13px] [@media(max-height:500px)]:leading-snug">
                  {currentTurn.text}
                </p>
              </div>
            )}

            {phase === "reflection" && npc.reflection && (
              <div className="space-y-3 [@media(max-height:500px)]:space-y-2">
                <div className="border-2 border-[#123B32] bg-[#123B32] p-3.5 text-[#E8D9B7] [@media(max-height:500px)]:p-2.5">
                  <p className="font-pixel text-[9px] text-[#D5A64A]">
                    PERTANYAAN REFLEKSI
                  </p>
                  <p className="mt-1 text-sm leading-relaxed sm:text-base [@media(max-height:500px)]:text-xs">
                    {npc.reflection.question}
                  </p>
                </div>

                <div className="space-y-2 [@media(max-height:500px)]:space-y-1.5">
                  {npc.reflection.choices.map((choice) => {
                    const isPicked = selectedChoice?.id === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => setSelectedChoice(choice)}
                        className={`pixel-btn w-full justify-start gap-2.5 px-3.5 py-2.5 text-left text-sm [@media(max-height:500px)]:py-2 [@media(max-height:500px)]:text-xs ${
                          isPicked
                            ? choice.isRecommended
                              ? "border-[#081915] border-b-[#14532d] bg-emerald-200 font-bold text-emerald-950"
                              : "border-[#081915] border-b-[#92400e] bg-amber-100 font-bold text-amber-950"
                            : "pixel-btn-parchment bg-white/85 text-[#2B1D12]"
                        }`}
                      >
                        <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center border border-[#081915] bg-[#123B32] font-pixel text-[10px] text-[#D5A64A]">
                          {choice.id}
                        </span>
                        <span className="leading-snug">{choice.label}</span>
                      </button>
                    );
                  })}
                </div>

                {selectedChoice && (
                  <div
                    className={`border-2 border-l-[6px] p-3.5 text-sm leading-relaxed [@media(max-height:500px)]:p-2.5 [@media(max-height:500px)]:text-xs ${
                      selectedChoice.isRecommended
                        ? "border-emerald-800 bg-emerald-950/10 text-[#123B32]"
                        : "border-amber-700 bg-amber-950/10 text-[#2B1D12]"
                    }`}
                  >
                    <p className="inline-flex items-center gap-1.5 font-pixel text-[9px]">
                      {selectedChoice.isRecommended ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                          <span className="text-emerald-800">
                            REFLEKSI BIJAK
                          </span>
                        </>
                      ) : (
                        <>
                          <Info className="h-3.5 w-3.5 text-amber-700" />
                          <span className="text-amber-800">
                            CATATAN PENGINGAT
                          </span>
                        </>
                      )}
                    </p>
                    <p className="mt-1.5">{selectedChoice.npcResponse}</p>
                  </div>
                )}
              </div>
            )}

            {phase === "closing" && (
              <div className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7] [@media(max-height:500px)]:p-3">
                <p className="font-pixel text-[9px] text-[#D5A64A]">
                  PESAN PENUTUP {npc.name.toUpperCase()}
                </p>
                <p className="mt-2 text-sm italic leading-relaxed sm:text-base [@media(max-height:500px)]:text-xs">
                  &ldquo;{npc.closingMessage}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex shrink-0 items-center justify-between border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-4 py-2.5 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1.5">
          <button
            type="button"
            disabled={phase === "dialogue" && turnIndex === 0}
            onClick={handleBack}
            className="pixel-btn pixel-btn-emerald gap-1 px-3 py-1.5 font-pixel text-[10px] [@media(max-height:500px)]:px-2.5 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            KEMBALI
          </button>

          <button
            type="button"
            disabled={phase === "reflection" && !selectedChoice}
            onClick={handleNext}
            className="pixel-btn pixel-btn-gold gap-1 px-4 py-1.5 font-pixel text-[10px] [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1 [@media(max-height:500px)]:text-[9px]"
          >
            <span>
              {phase === "closing" ? "SELESAI BERDIALOG" : "LANJUT"}
            </span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
