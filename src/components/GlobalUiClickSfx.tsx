"use client";

import { useEffect } from "react";
import {
  playUiBack,
  playUiClick,
  playUiLocked,
} from "@/utils/uiClickSfx";

const INTERACTIVE_SELECTOR =
  'button, a[href], [role="button"], [role="tab"]';

const BACK_TEXT_PATTERN =
  /\b(tutup|close|kembali|batal|keluar|cancel|back)\b|^[✕×x]$/i;

function isDisabledElement(el: HTMLElement): boolean {
  if (el.getAttribute("aria-disabled") === "true") return true;
  if ("disabled" in el && Boolean((el as HTMLButtonElement).disabled)) {
    return true;
  }
  return false;
}

function isBackElement(el: HTMLElement): boolean {
  if (el.dataset.sfx === "back") return true;
  const ariaLabel = el.getAttribute("aria-label") ?? "";
  const text = (el.textContent ?? "").trim();
  return BACK_TEXT_PATTERN.test(ariaLabel) || BACK_TEXT_PATTERN.test(text);
}

export function GlobalUiClickSfx() {
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      // Only respond to primary mouse button or touch/pen taps
      if (e.pointerType === "mouse" && e.button !== 0) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Ignore Phaser canvas and explicitly opted-out gameplay regions
      if (target.closest('canvas, [data-no-sfx="true"]')) return;

      const el = target.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
      if (!el) return;
      if (el.closest('canvas, [data-no-sfx="true"]')) return;

      if (el.dataset.sfx === "locked") {
        playUiLocked();
        return;
      }

      if (isDisabledElement(el)) return;

      if (isBackElement(el)) {
        playUiBack();
        return;
      }

      playUiClick();
    };

    document.addEventListener("pointerdown", handlePointerDown, {
      capture: true,
    });

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, {
        capture: true,
      });
    };
  }, []);

  return null;
}
