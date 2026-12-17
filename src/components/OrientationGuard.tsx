"use client";

import { useEffect, useState } from "react";

function checkIsPortraitBlocked(): boolean {
  if (typeof window === "undefined") return false;
  return window.innerHeight > window.innerWidth && window.innerWidth <= 768;
}

/**
 * Hydration-safe hook that returns true only on small/mobile viewports
 * held in portrait orientation (height > width and width <= 768px).
 */
export function useIsPortraitBlocked(): boolean {
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const update = () => {
      setBlocked(checkIsPortraitBlocked());
    };

    update();
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);

    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return blocked;
}

export function OrientationGuard() {
  const isPortraitBlocked = useIsPortraitBlocked();

  if (!isPortraitBlocked) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Putar Perangkat ke Mode Landscape"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#0B211C] p-5 text-[#E8D9B7]"
    >
      {/* Double Antique Gold Frame */}
      <div className="pointer-events-none fixed inset-3 border-2 border-[#D5A64A]/70 shadow-[inset_0_0_0_3px_rgba(8,25,21,0.85),inset_0_0_0_5px_rgba(213,166,74,0.35)]" />

      <div className="pixel-panel-parchment relative z-10 w-full max-w-sm p-6 text-center">
        {/* Animated Pixel-Style Phone Rotating 0deg -> -90deg */}
        <div className="mx-auto flex h-24 w-24 items-center justify-center border-3 border-[#4A2F1D] bg-[#123B32] shadow-[inset_0_0_0_2px_#D5A64A]">
          <svg
            viewBox="0 0 64 64"
            className="animate-phone-rotate h-14 w-14 text-[#F2CA68]"
            fill="none"
            aria-hidden="true"
          >
            {/* Phone Body */}
            <rect
              x="19"
              y="8"
              width="26"
              height="48"
              rx="3"
              stroke="currentColor"
              strokeWidth="3.5"
              fill="#0B231E"
            />
            {/* Top Speaker */}
            <line
              x1="28"
              y1="14"
              x2="36"
              y2="14"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="square"
            />
            {/* Screen Accent */}
            <rect
              x="23"
              y="19"
              width="18"
              height="26"
              fill="#D5A64A"
              fillOpacity="0.22"
              stroke="#D5A64A"
              strokeWidth="1.5"
            />
            {/* Home Indicator */}
            <rect x="29" y="49" width="6" height="3" fill="currentColor" />
          </svg>
        </div>

        <p className="mt-4 font-pixel text-[10px] tracking-wide text-[#704B35]">
          HISTORY OF ISLAM &bull; JEJAK PERADABAN
        </p>

        <h2 className="mt-2 font-pixel text-sm leading-snug text-[#123B32]">
          PUTAR PERANGKAT KE MODE LANDSCAPE
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#2B1D12]">
          History of Islam: Jejak Peradaban dirancang untuk layar horizontal
          agar peta, lintasan petualangan, dan tombol kontrol tampil utuh dan
          nyaman dimainkan.
        </p>

        <div className="mt-4 border-t-2 border-[#704B35]/30 pt-3">
          <p className="text-xs font-semibold text-[#704B35]">
            Aktifkan rotasi otomatis pada ponselmu, lalu miringkan layar.
          </p>
        </div>
      </div>
    </div>
  );
}
