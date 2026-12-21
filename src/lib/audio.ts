"use client";

const MUTE_STORAGE_KEY = "history-of-islam-sfx-muted-v1";

let audioCtx: AudioContext | null = null;

function isClient(): boolean {
  return typeof window !== "undefined";
}

export function getSharedAudioContext(): AudioContext | null {
  if (!isClient()) return null;

  try {
    if (!audioCtx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      void audioCtx.resume().catch(() => {
        // Ignore browser autoplay policy rejection silently
      });
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function getAudioContext(): AudioContext | null {
  return getSharedAudioContext();
}

export function isMuted(): boolean {
  if (!isClient()) return false;
  try {
    return window.localStorage.getItem(MUTE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  if (!isClient()) return;
  try {
    window.localStorage.setItem(MUTE_STORAGE_KEY, muted ? "true" : "false");
  } catch {
    // Ignore storage errors safely
  }
}

export function toggleMuted(): boolean {
  const next = !isMuted();
  setMuted(next);
  if (!next) {
    // Immediate gentle confirmation click when unmuting SFX
    playTone(620, 880, 0.055, "triangle", 0.16, 0);
  }
  return next;
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType = "triangle",
  volume = 0.08,
  delaySec = 0
): void {
  if (isMuted()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(20, freqEnd),
        now + durationSec
      );
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore autoplay restrictions safely
  }
}

export function playJump(): void {
  playTone(260, 520, 0.14, "triangle", 0.08);
}

export function playStep(): void {
  playTone(180, 140, 0.055, "triangle", 0.04);
}

export function playCollect(): void {
  playTone(587.33, 587.33, 0.09, "square", 0.05, 0);
  playTone(880, 1046.5, 0.16, "triangle", 0.08, 0.08);
}

export function playHit(): void {
  playTone(200, 85, 0.22, "sawtooth", 0.07, 0);
}

export function playCorrect(): void {
  playTone(523.25, 523.25, 0.09, "triangle", 0.08, 0);
  playTone(659.25, 659.25, 0.09, "triangle", 0.08, 0.08);
  playTone(783.99, 783.99, 0.18, "triangle", 0.09, 0.16);
}

export function playWrong(): void {
  playTone(290, 230, 0.13, "square", 0.05, 0);
  playTone(220, 165, 0.2, "square", 0.05, 0.12);
}

export function playLevelComplete(): void {
  playTone(523.25, 523.25, 0.1, "triangle", 0.08, 0);
  playTone(659.25, 659.25, 0.1, "triangle", 0.08, 0.09);
  playTone(783.99, 783.99, 0.1, "triangle", 0.08, 0.18);
  playTone(1046.5, 1046.5, 0.28, "triangle", 0.1, 0.27);
}

export function playCheckpoint(): void {
  playTone(440, 440, 0.09, "triangle", 0.07, 0);
  playTone(659.25, 659.25, 0.14, "triangle", 0.08, 0.08);
}

export function playSwitch(): void {
  playTone(392, 587.33, 0.12, "sine", 0.08, 0);
  playTone(783.99, 783.99, 0.14, "triangle", 0.06, 0.09);
}
