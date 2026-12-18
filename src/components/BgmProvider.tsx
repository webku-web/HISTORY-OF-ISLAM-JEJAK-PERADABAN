"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useIsPortraitBlocked } from "@/components/OrientationGuard";
import {
  playBgmTrack,
  setBgmDucked,
  setBgmPortraitBlocked,
  type BgmTrackId,
} from "@/utils/bgmManager";

function parseGameLevel(raw: string | null): number {
  if (!raw) return 1;
  const n = Number.parseInt(raw.replace(/^level-/i, ""), 10);
  if (Number.isInteger(n) && n >= 1 && n <= 5) return n;
  return 1;
}

function BgmRouteController() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isPortraitBlocked = useIsPortraitBlocked();

  useEffect(() => {
    setBgmPortraitBlocked(isPortraitBlocked);
  }, [isPortraitBlocked]);

  useEffect(() => {
    // Reset ducking cleanly on route changes
    setBgmDucked(false);

    let track: BgmTrackId = "menu";
    if (pathname === "/map") {
      track = "map";
    } else if (pathname === "/result") {
      track = "ending";
    } else if (pathname === "/game") {
      const lvl = parseGameLevel(searchParams.get("level"));
      track = `level-${lvl}` as BgmTrackId;
    } else {
      track = "menu";
    }

    playBgmTrack(track);
  }, [pathname, searchParams]);

  return null;
}

export function BgmProvider() {
  return (
    <Suspense fallback={null}>
      <BgmRouteController />
    </Suspense>
  );
}
