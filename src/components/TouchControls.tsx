"use client";

import { useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { TouchInputState } from "@/game/events";

interface TouchControlsProps {
  visible: boolean;
  onInputChange: (state: TouchInputState) => void;
}

export function TouchControls({ visible, onInputChange }: TouchControlsProps) {
  const stateRef = useRef<TouchInputState>({
    left: false,
    right: false,
    jump: false,
  });

  if (!visible) return null;

  const updateKey = (key: keyof TouchInputState, active: boolean) => {
    if (stateRef.current[key] === active) return;
    stateRef.current = { ...stateRef.current, [key]: active };
    onInputChange(stateRef.current);
  };

  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 flex items-end justify-between px-4 sm:bottom-5 sm:px-6">
      <div className="pointer-events-auto flex items-center gap-3">
        <button
          type="button"
          aria-label="Gerak Kiri"
          onPointerDown={(e) => {
            e.preventDefault();
            updateKey("left", true);
          }}
          onPointerUp={() => updateKey("left", false)}
          onPointerLeave={() => updateKey("left", false)}
          onPointerCancel={() => updateKey("left", false)}
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border-2 border-gold/70 bg-deep-green/65 text-parchment backdrop-blur-xs transition active:scale-95 active:bg-gold active:text-deep-green sm:h-16 sm:w-16"
        >
          <ArrowLeft className="h-6 w-6" />
        </button>

        <button
          type="button"
          aria-label="Gerak Kanan"
          onPointerDown={(e) => {
            e.preventDefault();
            updateKey("right", true);
          }}
          onPointerUp={() => updateKey("right", false)}
          onPointerLeave={() => updateKey("right", false)}
          onPointerCancel={() => updateKey("right", false)}
          className="flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border-2 border-gold/70 bg-deep-green/65 text-parchment backdrop-blur-xs transition active:scale-95 active:bg-gold active:text-deep-green sm:h-16 sm:w-16"
        >
          <ArrowRight className="h-6 w-6" />
        </button>
      </div>

      <button
        type="button"
        aria-label="Lompat"
        onPointerDown={(e) => {
          e.preventDefault();
          updateKey("jump", true);
        }}
        onPointerUp={() => updateKey("jump", false)}
        onPointerLeave={() => updateKey("jump", false)}
        onPointerCancel={() => updateKey("jump", false)}
        className="pointer-events-auto flex h-16 w-20 touch-none select-none flex-col items-center justify-center rounded-2xl border-2 border-gold bg-gold/80 text-deep-green shadow-lg backdrop-blur-xs transition active:scale-95 active:bg-gold sm:h-18 sm:w-22"
      >
        <ArrowUp className="h-6 w-6 stroke-[2.5]" />
        <span className="font-pixel text-[9px]">LOMPAT</span>
      </button>
    </div>
  );
}
