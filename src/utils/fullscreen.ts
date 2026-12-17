"use client";

type FullscreenDoc = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};

type FullscreenEl = HTMLElement & {
  webkitRequestFullscreen?: () => Promise<void> | void;
};

type OrientationWithLock = ScreenOrientation & {
  lock?: (orientation: string) => Promise<void>;
};

let userManuallyExitedFullscreen = false;

export function isFullscreenSupported(): boolean {
  if (typeof document === "undefined") return false;
  const el = document.documentElement as FullscreenEl | null;
  return Boolean(
    el &&
      (typeof el.requestFullscreen === "function" ||
        typeof el.webkitRequestFullscreen === "function")
  );
}

export function getFullscreenElement(): Element | null {
  if (typeof document === "undefined") return null;
  const doc = document as FullscreenDoc;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function hasUserExitedFullscreen(): boolean {
  return userManuallyExitedFullscreen;
}

export async function enterFullscreen(): Promise<boolean> {
  if (typeof document === "undefined") return false;
  if (getFullscreenElement()) return true;

  const el = document.documentElement as FullscreenEl;
  try {
    userManuallyExitedFullscreen = false;
    if (typeof el.requestFullscreen === "function") {
      await el.requestFullscreen();
    } else if (typeof el.webkitRequestFullscreen === "function") {
      await el.webkitRequestFullscreen();
    } else {
      return false;
    }

    // Best-effort landscape orientation lock on mobile browsers
    try {
      const orientation = window.screen?.orientation as
        | OrientationWithLock
        | undefined;
      if (orientation && typeof orientation.lock === "function") {
        void orientation.lock("landscape").catch(() => {});
      }
    } catch {
      // Ignore unsupported orientation lock
    }

    return true;
  } catch {
    return false;
  }
}

export async function exitFullscreen(): Promise<void> {
  if (typeof document === "undefined") return;
  const doc = document as FullscreenDoc;
  userManuallyExitedFullscreen = true;
  try {
    if (typeof doc.exitFullscreen === "function" && doc.fullscreenElement) {
      await doc.exitFullscreen();
    } else if (
      typeof doc.webkitExitFullscreen === "function" &&
      doc.webkitFullscreenElement
    ) {
      await doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore exit errors safely
  }
}

export async function toggleFullscreen(): Promise<boolean> {
  if (getFullscreenElement()) {
    await exitFullscreen();
    return false;
  }
  return enterFullscreen();
}

export function subscribeFullscreen(
  callback: (isFs: boolean) => void
): () => void {
  if (typeof document === "undefined") return () => {};
  const handler = () => {
    callback(Boolean(getFullscreenElement()));
  };
  document.addEventListener("fullscreenchange", handler);
  document.addEventListener("webkitfullscreenchange", handler);
  return () => {
    document.removeEventListener("fullscreenchange", handler);
    document.removeEventListener("webkitfullscreenchange", handler);
  };
}
