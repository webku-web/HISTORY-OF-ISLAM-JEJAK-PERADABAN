"use client";

import { useCallback, useEffect, useRef, type PointerEvent } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  DoorOpen,
  MessageSquare,
} from "lucide-react";
import type { NearbyInteractable, TouchInputState } from "@/game/events";

interface TouchControlsProps {
  visible: boolean;
  nearbyInteractable: NearbyInteractable | null;
  onInputChange: (state: TouchInputState) => void;
  onInteract: () => void;
}

export function TouchControls({
  visible,
  nearbyInteractable,
  onInputChange,
  onInteract,
}: TouchControlsProps) {
  // Multi-touch pointer map: tracks every active finger independently by pointerId
  const activePointersRef = useRef<Map<number, keyof TouchInputState>>(
    new Map()
  );
  const lastEmittedRef = useRef<TouchInputState>({
    left: false,
    right: false,
    jump: false,
  });

  const emitFromPointers = useCallback(() => {
    let left = false;
    let right = false;
    let jump = false;

    activePointersRef.current.forEach((key) => {
      if (key === "left") left = true;
      if (key === "right") right = true;
      if (key === "jump") jump = true;
    });

    const prev = lastEmittedRef.current;
    if (prev.left === left && prev.right === right && prev.jump === jump) {
      return;
    }

    const next = { left, right, jump };
    lastEmittedRef.current = next;
    onInputChange(next);
  }, [onInputChange]);

  // Clear all active touches whenever controls hide (modal open / portrait lock)
  useEffect(() => {
    if (!visible && activePointersRef.current.size > 0) {
      activePointersRef.current.clear();
      emitFromPointers();
    }
  }, [visible, emitFromPointers]);

  if (!visible && !nearbyInteractable) return null;

  const handlePointerDown =
    (key: keyof TouchInputState) => (e: PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      activePointersRef.current.set(e.pointerId, key);
      emitFromPointers();
    };

  const handlePointerRelease = (e: PointerEvent<HTMLButtonElement>) => {
    if (activePointersRef.current.delete(e.pointerId)) {
      emitFromPointers();
    }
  };

  return (
    <div
      data-no-sfx="true"
      onContextMenu={(e) => e.preventDefault()}
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-end justify-between select-none"
      style={{
        paddingLeft: "max(1.25rem, env(safe-area-inset-left))",
        paddingRight: "max(1.25rem, env(safe-area-inset-right))",
        paddingBottom: "max(1rem, env(safe-area-inset-bottom))",
      }}
    >
      {/* Left/Right Multi-Touch Directional Pad */}
      <div className="pointer-events-auto flex items-center gap-5 sm:gap-6">
        {visible && (
          <>
            <button
              type="button"
              data-no-sfx="true"
              aria-label="Gerak Kiri"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={handlePointerDown("left")}
              onPointerUp={handlePointerRelease}
              onPointerLeave={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              onLostPointerCapture={handlePointerRelease}
              className="pixel-btn flex h-14 w-14 touch-none items-center justify-center border-2 border-[#D5A64A] border-b-4 border-b-[#8C641D] bg-[#123B32]/80 text-[#F2CA68] backdrop-blur-[1px] select-none active:scale-95 sm:h-16 sm:w-16"
            >
              <ArrowLeft className="h-6 w-6 stroke-[2.5]" />
            </button>

            <button
              type="button"
              data-no-sfx="true"
              aria-label="Gerak Kanan"
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={handlePointerDown("right")}
              onPointerUp={handlePointerRelease}
              onPointerLeave={handlePointerRelease}
              onPointerCancel={handlePointerRelease}
              onLostPointerCapture={handlePointerRelease}
              className="pixel-btn flex h-14 w-14 touch-none items-center justify-center border-2 border-[#D5A64A] border-b-4 border-b-[#8C641D] bg-[#123B32]/80 text-[#F2CA68] backdrop-blur-[1px] select-none active:scale-95 sm:h-16 sm:w-16"
            >
              <ArrowRight className="h-6 w-6 stroke-[2.5]" />
            </button>
          </>
        )}
      </div>

      {/* Right Side: Contextual Interact Button + Multi-Touch Jump */}
      <div className="pointer-events-auto flex items-end gap-4 sm:gap-5">
        {nearbyInteractable && (
          <button
            type="button"
            data-no-sfx="true"
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={(e) => {
              e.preventDefault();
              onInteract();
            }}
            className="pixel-btn pixel-btn-gold h-14 touch-none gap-1.5 px-3.5 font-pixel text-[10px] shadow-lg select-none active:scale-95 sm:h-16"
          >
            {nearbyInteractable.type === "npc" ? (
              <MessageSquare className="h-4 w-4" />
            ) : (
              <DoorOpen className="h-4 w-4" />
            )}
            <span>
              {nearbyInteractable.type === "npc" ? "BICARA" : "GERBANG"}
            </span>
          </button>
        )}

        {visible && (
          <button
            type="button"
            data-no-sfx="true"
            aria-label="Lompat"
            onContextMenu={(e) => e.preventDefault()}
            onPointerDown={handlePointerDown("jump")}
            onPointerUp={handlePointerRelease}
            onPointerLeave={handlePointerRelease}
            onPointerCancel={handlePointerRelease}
            onLostPointerCapture={handlePointerRelease}
            className="pixel-btn pixel-btn-gold flex h-16 w-16 touch-none flex-col items-center justify-center gap-0.5 bg-[#D5A64A]/90 select-none active:scale-95 sm:h-16 sm:w-20"
          >
            <ArrowUp className="h-6 w-6 stroke-[2.5]" />
            <span className="font-pixel text-[8px] sm:text-[9px]">LOMPAT</span>
          </button>
        )}
      </div>
    </div>
  );
}
