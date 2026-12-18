"use client";

export type BgmTrackId =
  | "menu"
  | "map"
  | "level-1"
  | "level-2"
  | "level-3"
  | "level-4"
  | "level-5"
  | "ending";

const BGM_TRACK_PATHS: Record<BgmTrackId, string> = {
  menu: "/assets/audio/bgm-menu.mp3",
  map: "/assets/audio/bgm-map.mp3",
  "level-1": "/assets/audio/bgm-level-1.mp3",
  "level-2": "/assets/audio/bgm-level-2.mp3",
  "level-3": "/assets/audio/bgm-level-3.mp3",
  "level-4": "/assets/audio/bgm-level-4.mp3",
  "level-5": "/assets/audio/bgm-level-5.mp3",
  ending: "/assets/audio/bgm-ending.mp3",
};

const BGM_MUTE_STORAGE_KEY = "history-of-islam-bgm-muted-v1";
const NORMAL_VOLUME = 0.35;
const DUCKED_VOLUME = 0.14;
const FADE_OUT_MS = 350;
const FADE_IN_MS = 450;
const DUCK_RAMP_MS = 220;

type MuteListener = (muted: boolean) => void;

class BgmManager {
  private audio: HTMLAudioElement | null = null;
  private currentTrack: BgmTrackId | null = null;
  private desiredTrack: BgmTrackId | null = null;
  private isMutedState = false;
  private isDucked = false;
  private isHidden = false;
  private isPortraitBlocked = false;
  private pendingAutoplay = false;
  private initialized = false;

  private fadeRafId: number | null = null;
  private transitionToken = 0;
  private muteListeners = new Set<MuteListener>();
  private unlockListenersAttached = false;

  private isClient(): boolean {
    return typeof window !== "undefined";
  }

  private initIfNeeded(): void {
    if (!this.isClient() || this.initialized) return;
    this.initialized = true;

    try {
      this.isMutedState =
        window.localStorage.getItem(BGM_MUTE_STORAGE_KEY) === "true";
    } catch {
      this.isMutedState = false;
    }

    const el = new window.Audio();
    el.loop = true;
    el.preload = "none";
    el.volume = 0;
    this.audio = el;

    this.isHidden = document.hidden;
    document.addEventListener("visibilitychange", this.handleVisibilityChange);
  }

  private getTargetVolume(): number {
    if (this.isMutedState || this.isHidden || this.isPortraitBlocked) {
      return 0;
    }
    return this.isDucked ? DUCKED_VOLUME : NORMAL_VOLUME;
  }

  private cancelFade(): void {
    if (this.fadeRafId !== null && this.isClient()) {
      window.cancelAnimationFrame(this.fadeRafId);
      this.fadeRafId = null;
    }
  }

  private fadeVolumeTo(
    targetVolume: number,
    durationMs: number,
    token: number
  ): Promise<boolean> {
    return new Promise((resolve) => {
      if (!this.audio || !this.isClient()) {
        resolve(false);
        return;
      }

      this.cancelFade();
      const clampedTarget = Math.max(0, Math.min(1, targetVolume));
      const startVolume = this.audio.volume;

      if (durationMs <= 0 || Math.abs(startVolume - clampedTarget) < 0.004) {
        this.audio.volume = clampedTarget;
        resolve(token === this.transitionToken);
        return;
      }

      let startTime: number | null = null;

      const step = (now: number) => {
        if (token !== this.transitionToken || !this.audio) {
          this.fadeRafId = null;
          resolve(false);
          return;
        }

        if (startTime === null) {
          startTime = now;
        }

        const progress = Math.min(1, (now - startTime) / durationMs);
        this.audio.volume = Math.max(
          0,
          Math.min(1, startVolume + (clampedTarget - startVolume) * progress)
        );

        if (progress >= 1) {
          this.fadeRafId = null;
          resolve(true);
          return;
        }

        this.fadeRafId = window.requestAnimationFrame(step);
      };

      this.fadeRafId = window.requestAnimationFrame(step);
    });
  }

  private attachUnlockListeners(): void {
    if (!this.isClient() || this.unlockListenersAttached) return;
    this.unlockListenersAttached = true;

    window.addEventListener("pointerdown", this.handleFirstUserGesture, {
      passive: true,
    });
    window.addEventListener("keydown", this.handleFirstUserGesture, {
      passive: true,
    });
    window.addEventListener("touchstart", this.handleFirstUserGesture, {
      passive: true,
    });
  }

  private detachUnlockListeners(): void {
    if (!this.isClient() || !this.unlockListenersAttached) return;
    this.unlockListenersAttached = false;

    window.removeEventListener("pointerdown", this.handleFirstUserGesture);
    window.removeEventListener("keydown", this.handleFirstUserGesture);
    window.removeEventListener("touchstart", this.handleFirstUserGesture);
  }

  private handleFirstUserGesture = (): void => {
    this.detachUnlockListeners();
    if (!this.pendingAutoplay) return;
    this.pendingAutoplay = false;

    if (
      this.desiredTrack &&
      !this.isMutedState &&
      !this.isHidden &&
      !this.isPortraitBlocked
    ) {
      void this.startCurrentOrDesired();
    }
  };

  private handleVisibilityChange = (): void => {
    if (typeof document === "undefined") return;
    this.isHidden = document.hidden;
    this.syncPlaybackState();
  };

  private syncPlaybackState(): void {
    this.initIfNeeded();
    if (!this.audio) return;

    const shouldPause =
      this.isMutedState || this.isHidden || this.isPortraitBlocked;

    if (shouldPause) {
      this.cancelFade();
      this.audio.pause();
      this.audio.volume = 0;
      return;
    }

    if (this.desiredTrack) {
      void this.startCurrentOrDesired();
    }
  }

  private async startCurrentOrDesired(): Promise<void> {
    if (!this.audio || !this.desiredTrack) return;
    if (this.isMutedState || this.isHidden || this.isPortraitBlocked) return;

    const token = ++this.transitionToken;
    const targetTrack = this.desiredTrack;
    const targetPath = BGM_TRACK_PATHS[targetTrack];

    if (this.currentTrack !== targetTrack || !this.audio.src.endsWith(targetPath)) {
      this.audio.pause();
      this.audio.src = targetPath;
      this.audio.currentTime = 0;
      this.currentTrack = targetTrack;
    }

    this.audio.volume = 0;
    try {
      await this.audio.play();
      if (token !== this.transitionToken) return;
      this.pendingAutoplay = false;
      await this.fadeVolumeTo(this.getTargetVolume(), FADE_IN_MS, token);
    } catch {
      // Blocked by browser autoplay policy before first gesture — queue cleanly
      this.pendingAutoplay = true;
      this.attachUnlockListeners();
    }
  }

  public async playTrack(trackId: BgmTrackId): Promise<void> {
    this.initIfNeeded();
    if (!this.audio) return;

    this.desiredTrack = trackId;

    // Anti-restart: if same track is already active and playing, just keep flowing
    if (this.currentTrack === trackId) {
      if (
        !this.isMutedState &&
        !this.isHidden &&
        !this.isPortraitBlocked &&
        this.audio.paused
      ) {
        await this.startCurrentOrDesired();
      }
      return;
    }

    const token = ++this.transitionToken;

    // If muted/hidden/portrait-blocked, record track silently without downloading yet
    if (this.isMutedState || this.isHidden || this.isPortraitBlocked) {
      this.cancelFade();
      this.audio.pause();
      this.audio.volume = 0;
      this.currentTrack = null;
      return;
    }

    // Smooth fade-out of old track before swapping source
    if (this.currentTrack !== null && !this.audio.paused) {
      const ok = await this.fadeVolumeTo(0, FADE_OUT_MS, token);
      if (!ok || token !== this.transitionToken) return;
      this.audio.pause();
    }

    if (token !== this.transitionToken) return;

    this.audio.src = BGM_TRACK_PATHS[trackId];
    this.audio.currentTime = 0;
    this.audio.volume = 0;
    this.currentTrack = trackId;

    try {
      await this.audio.play();
      if (token !== this.transitionToken) return;
      this.pendingAutoplay = false;
      await this.fadeVolumeTo(this.getTargetVolume(), FADE_IN_MS, token);
    } catch {
      this.pendingAutoplay = true;
      this.attachUnlockListeners();
    }
  }

  public setDucked(ducked: boolean): void {
    this.initIfNeeded();
    if (this.isDucked === ducked) return;
    this.isDucked = ducked;

    if (
      !this.audio ||
      this.audio.paused ||
      this.isMutedState ||
      this.isHidden ||
      this.isPortraitBlocked
    ) {
      return;
    }

    const token = ++this.transitionToken;
    void this.fadeVolumeTo(this.getTargetVolume(), DUCK_RAMP_MS, token);
  }

  public setPortraitBlocked(blocked: boolean): void {
    this.initIfNeeded();
    if (this.isPortraitBlocked === blocked) return;
    this.isPortraitBlocked = blocked;
    this.syncPlaybackState();
  }

  public isMuted(): boolean {
    this.initIfNeeded();
    return this.isMutedState;
  }

  public setMuted(muted: boolean): void {
    this.initIfNeeded();
    if (this.isMutedState === muted) return;
    this.isMutedState = muted;

    try {
      window.localStorage.setItem(BGM_MUTE_STORAGE_KEY, muted ? "true" : "false");
    } catch {
      // Ignore storage errors safely
    }

    this.syncPlaybackState();
    this.muteListeners.forEach((cb) => cb(muted));
  }

  public toggleMuted(): boolean {
    const next = !this.isMuted();
    this.setMuted(next);
    return next;
  }

  public subscribeMute(listener: MuteListener): () => void {
    this.initIfNeeded();
    this.muteListeners.add(listener);
    return () => {
      this.muteListeners.delete(listener);
    };
  }
}

export const bgmManager = new BgmManager();

export function playBgmTrack(trackId: BgmTrackId): void {
  void bgmManager.playTrack(trackId);
}

export function setBgmDucked(ducked: boolean): void {
  bgmManager.setDucked(ducked);
}

export function setBgmPortraitBlocked(blocked: boolean): void {
  bgmManager.setPortraitBlocked(blocked);
}

export function isBgmMuted(): boolean {
  return bgmManager.isMuted();
}

export function toggleBgmMuted(): boolean {
  return bgmManager.toggleMuted();
}

export function subscribeBgmMute(listener: MuteListener): () => void {
  return bgmManager.subscribeMute(listener);
}
