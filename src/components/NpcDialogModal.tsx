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
  const isPlayerSpeaking =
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Dialog dengan ${npc.name}`}
    >
      <div className="pixel-panel flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden">
        {/* Header Bar */}
        <div className="flex shrink-0 items-center justify-between border-b-2 border-[#D5A64A]/40 bg-[#0B231E] px-4 py-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-pixel text-[10px] text-[#D5A64A]">
              {isPlayerSpeaking ? "PENGELANA (KAMU)" : npc.name.toUpperCase()}
            </span>
            <span className="text-xs text-[#E8D9B7]/75">&bull; {npc.role}</span>
            <span className="hidden items-center gap-1 text-[11px] text-[#D5A64A]/85 sm:inline-flex">
              <MapPin className="h-3 w-3" />
              {npc.location}
            </span>
          </div>

          <div className="flex items-center gap-2">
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
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-[#F6EFE0] p-4 text-[#2B1D12] sm:flex-row sm:p-5">
          {/* Portrait */}
          <div className="flex shrink-0 items-center gap-3 sm:flex-col">
            <div
              className={`flex h-20 w-20 items-center justify-center border-3 p-1.5 transition sm:h-24 sm:w-24 ${
                isPlayerSpeaking
                  ? "border-[#704B35] bg-[#27364C]/90 opacity-75"
                  : "border-[#081915] bg-[#123B32] shadow-[inset_0_0_0_2px_#D5A64A]"
              }`}
            >
              <img
                src={npc.spritePath}
                alt={npc.name}
                className="pixelated h-full w-full object-contain"
              />
            </div>
            <div className="sm:hidden">
              <p className="font-pixel text-[10px] text-[#123B32]">{npc.name}</p>
              <p className="text-xs text-[#704B35]">{npc.location}</p>
            </div>
          </div>

          {/* Dialogue / Reflection / Closing Area */}
          <div className="flex-1 space-y-3">
            {phase === "dialogue" && currentTurn && (
              <div
                className={`border-2 p-4 ${
                  isPlayerSpeaking
                    ? "border-[#27364C] bg-[#27364C]/10"
                    : "border-[#704B35]/35 bg-[#E8D9B7]/65"
                }`}
              >
                <p className="font-pixel text-[9px] text-[#704B35]">
                  {isPlayerSpeaking ? "KAMU BERTANYA:" : `${npc.name}:`}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed sm:text-base">
                  {currentTurn.text}
                </p>
              </div>
            )}

            {phase === "reflection" && npc.reflection && (
              <div className="space-y-3">
                <div className="border-2 border-[#123B32] bg-[#123B32] p-3.5 text-[#E8D9B7]">
                  <p className="font-pixel text-[9px] text-[#D5A64A]">
                    PERTANYAAN REFLEKSI
                  </p>
                  <p className="mt-1 text-sm leading-relaxed sm:text-base">
                    {npc.reflection.question}
                  </p>
                </div>

                <div className="space-y-2">
                  {npc.reflection.choices.map((choice) => {
                    const isPicked = selectedChoice?.id === choice.id;
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => setSelectedChoice(choice)}
                        className={`pixel-btn w-full justify-start gap-2.5 px-3.5 py-2.5 text-left text-sm ${
                          isPicked
                            ? choice.isRecommended
                              ? "border-[#081915] border-b-[#14532d] bg-emerald-200 text-emerald-950 font-bold"
                              : "border-[#081915] border-b-[#92400e] bg-amber-100 text-amber-950 font-bold"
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
                    className={`border-2 border-l-[6px] p-3.5 text-sm leading-relaxed ${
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
              <div className="border-3 border-[#081915] border-l-[6px] border-l-[#D5A64A] bg-[#123B32] p-4 text-[#E8D9B7]">
                <p className="font-pixel text-[9px] text-[#D5A64A]">
                  PESAN PENUTUP {npc.name.toUpperCase()}
                </p>
                <p className="mt-2 text-sm italic leading-relaxed sm:text-base">
                  &ldquo;{npc.closingMessage}&rdquo;
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Controls */}
        <div className="flex shrink-0 items-center justify-between border-t-2 border-[#704B35]/35 bg-[#E8D9B7] px-4 py-2.5">
          <button
            type="button"
            disabled={phase === "dialogue" && turnIndex === 0}
            onClick={handleBack}
            className="pixel-btn pixel-btn-emerald gap-1 px-3 py-1.5 font-pixel text-[10px]"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            KEMBALI
          </button>

          <button
            type="button"
            disabled={phase === "reflection" && !selectedChoice}
            onClick={handleNext}
            className="pixel-btn pixel-btn-gold gap-1 px-4 py-1.5 font-pixel text-[10px]"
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
