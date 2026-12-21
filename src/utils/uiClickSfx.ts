"use client";

import { getSharedAudioContext, isMuted } from "@/lib/audio";

const CLICK_COOLDOWN_MS = 50;
let lastPlayedAt = 0;

function canTriggerSfx(): boolean {
  if (typeof window === "undefined") return false;
  if (isMuted()) return false;

  const now = performance.now();
  if (now - lastPlayedAt < CLICK_COOLDOWN_MS) {
    return false;
  }
  lastPlayedAt = now;
  return true;
}

/**
 * Crisp, warm 16-bit RPG pluck for buttons, tabs, links, and cards (55ms, triangle).
 */
export function playUiClick(): void {
  if (!canTriggerSfx()) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.055;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.17, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  } catch {
    // Ignore autoplay/audio errors safely
  }
}

/**
 * Soft downward 16-bit tone for Close (X), Back, Cancel, and Exit buttons (65ms, triangle).
 */
export function playUiBack(): void {
  if (!canTriggerSfx()) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.065;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  } catch {
    // Ignore autoplay/audio errors safely
  }
}

/**
 * Softly low-pass-filtered retro knock for locked actions like locked PDF or chapters (70ms, filtered square).
 */
export function playUiLocked(): void {
  if (!canTriggerSfx()) return;
  const ctx = getSharedAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const duration = 0.07;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = "square";
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(150, now + duration);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(680, now);
    filter.Q.setValueAtTime(1.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.15, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.015);
  } catch {
    // Ignore autoplay/audio errors safely
  }
}
