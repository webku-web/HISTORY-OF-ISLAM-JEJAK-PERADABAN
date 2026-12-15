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
    <div className="pointer-events-none absolute inset-x-0 bottom-4 z-30 flex items-end justify-between px-4 sm:bottom-6 sm:px-6">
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
          className="pixel-btn pixel-btn-emerald h-14 w-14 touch-none select-none opacity-85 sm:h-16 sm:w-16"
        >
          <ArrowLeft className="h-6 w-6 text-[#D5A64A]" />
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
          className="pixel-btn pixel-btn-emerald h-14 w-14 touch-none select-none opacity-85 sm:h-16 sm:w-16"
        >
          <ArrowRight className="h-6 w-6 text-[#D5A64A]" />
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
        className="pixel-btn pixel-btn-gold h-16 w-20 touch-none select-none flex-col gap-0.5 opacity-90 sm:h-18 sm:w-24"
      >
        <ArrowUp className="h-6 w-6 stroke-[2.5]" />
        <span className="font-pixel text-[9px]">LOMPAT</span>
      </button>
    </div>
  );
}
