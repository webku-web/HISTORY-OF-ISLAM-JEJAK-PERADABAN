"use client";

import { useEffect } from "react";
import {
  enterFullscreen,
  getFullscreenElement,
  hasUserExitedFullscreen,
  isFullscreenSupported,
} from "@/utils/fullscreen";

/**
 * Global touch-device auto-fullscreen controller.
 * On coarse-pointer (mobile/tablet) devices, the first user tap anywhere
 * requests fullscreen on document.documentElement so it persists across
 * client-side Next.js route transitions (/ <-> /map <-> /game).
 */
export function FullscreenManager() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isFullscreenSupported()) return;

    const isTouchDevice =
      window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    if (!isTouchDevice) return;

    const handleFirstInteraction = (e: Event) => {
      // Do not re-enter fullscreen if user explicitly tapped the exit-fullscreen button
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-fullscreen-toggle='true']")) {
        return;
      }

      if (getFullscreenElement() || hasUserExitedFullscreen()) {
        return;
      }

      void enterFullscreen();
    };

    window.addEventListener("pointerdown", handleFirstInteraction, {
      passive: true,
    });
    window.addEventListener("click", handleFirstInteraction, {
      passive: true,
    });

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("click", handleFirstInteraction);
    };
  }, []);

  return null;
}
