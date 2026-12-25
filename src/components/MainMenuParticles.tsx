"use client";

import { useEffect, useRef } from "react";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 3 | 4;
  color: string;
  maxAlpha: number;
  age: number;
  life: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
}

interface SparkParticle {
  x: number;
  y: number;
  size: 5 | 7;
  color: string;
  maxAlpha: number;
  age: number;
  life: number;
}

interface LeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  accentColor: string;
  age: number;
  life: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  flipPhase: number;
}

const DUST_COLORS = ["#FFF8DB", "#FFE89E", "#FFD166", "#FFB56B"] as const;
const SPARK_COLORS = ["#FFF4C4", "#F5C451", "#FFE082"] as const;
const LEAF_PALETTES = [
  { fill: "#6E944F", accent: "#3B572A" },
  { fill: "#8AB363", accent: "#4E6B3A" },
] as const;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createDust(w: number, h: number, randomAge: boolean): DustParticle {
  const life = rand(5.5, 9.8);
  return {
    x: rand(w * 0.03, w * 0.97),
    y: randomAge ? rand(h * 0.1, h * 0.94) : rand(h * 0.42, h * 0.96),
    vx: rand(-8, 14),
    vy: rand(-28, -12),
    size: Math.random() < 0.6 ? 3 : 4,
    color: pick(DUST_COLORS),
    maxAlpha: rand(0.48, 0.85),
    age: randomAge ? rand(0, life) : 0,
    life,
    phase: rand(0, Math.PI * 2),
    swayAmp: rand(6, 16),
    swayFreq: rand(0.7, 1.45),
  };
}

function createSpark(w: number, h: number, randomAge: boolean): SparkParticle {
  const life = rand(2.0, 3.8);
  const zoneRoll = Math.random();
  let x: number;
  let y: number;

  if (zoneRoll < 0.42) {
    // Upper-middle sunset sky
    x = rand(w * 0.14, w * 0.86);
    y = rand(h * 0.05, h * 0.38);
  } else if (zoneRoll < 0.72) {
    // River reflection band
    x = rand(w * 0.16, w * 0.82);
    y = rand(h * 0.48, h * 0.72);
  } else {
    // Bottom-right armillary sphere & lantern area
    x = rand(w * 0.68, w * 0.96);
    y = rand(h * 0.54, h * 0.9);
  }

  return {
    x,
    y,
    size: Math.random() < 0.58 ? 5 : 7,
    color: pick(SPARK_COLORS),
    maxAlpha: rand(0.55, 0.92),
    age: randomAge ? rand(0, life) : 0,
    life,
  };
}

function createLeaf(w: number, h: number, randomAge: boolean): LeafParticle {
  const life = rand(7.0, 10.5);
  const palette = pick(LEAF_PALETTES);
  return {
    x: rand(w * 0.01, w * 0.24),
    y: rand(h * 0.02, h * 0.2),
    vx: rand(10, 22),
    vy: rand(16, 28),
    color: palette.fill,
    accentColor: palette.accent,
    age: randomAge ? rand(0, life * 0.72) : 0,
    life,
    phase: rand(0, Math.PI * 2),
    swayAmp: rand(12, 24),
    swayFreq: rand(1.2, 2.1),
    flipPhase: rand(0, Math.PI * 2),
  };
}

export function MainMenuParticles() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === "undefined") return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );

    const isCompactViewport = () =>
      Boolean(window.matchMedia?.("(pointer: coarse)").matches) ||
      window.innerWidth < 900;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    ctx.imageSmoothingEnabled = false;

    let dustList: DustParticle[] = [];
    let sparkList: SparkParticle[] = [];
    let leafList: LeafParticle[] = [];

    const seedParticles = () => {
      const compact = isCompactViewport();
      const dustCount = reducedMotion ? 12 : compact ? 22 : 36;
      const sparkCount = reducedMotion ? 6 : compact ? 10 : 16;
      const leafCount = reducedMotion ? 0 : compact ? 3 : 5;

      dustList = Array.from({ length: dustCount }, () =>
        createDust(width, height, true)
      );
      sparkList = Array.from({ length: sparkCount }, () =>
        createSpark(width, height, true)
      );
      leafList = Array.from({ length: leafCount }, () =>
        createLeaf(width, height, true)
      );
    };

    const drawFrame = () => {
      ctx.clearRect(0, 0, width, height);

      // 1. Warm Sunset Golden Dust Motes (3x3 & 4x4 sharp pixels + soft 1px warm halo)
      for (const p of dustList) {
        const t = Math.min(1, Math.max(0, p.age / p.life));
        const alpha = reducedMotion
          ? p.maxAlpha * 0.65
          : Math.sin(t * Math.PI) * p.maxAlpha;
        if (alpha <= 0.01) continue;

        const swayX = reducedMotion
          ? 0
          : Math.sin(p.age * p.swayFreq + p.phase) * p.swayAmp;
        const px = Math.round(p.x + swayX);
        const py = Math.round(p.y);

        // Subtle 1px golden pixel glow around each mote for crisp readability
        ctx.globalAlpha = alpha * 0.26;
        ctx.fillStyle = "#F4A261";
        ctx.fillRect(px - 1, py - 1, p.size + 2, p.size + 2);

        // Crisp core square
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }

      // 2. 16-bit Pixel 4-Point Sparkles (5x5 & 7x7 crisp stars)
      for (const s of sparkList) {
        const t = Math.min(1, Math.max(0, s.age / s.life));
        const alpha = reducedMotion
          ? s.maxAlpha * 0.6
          : Math.sin(t * Math.PI) * s.maxAlpha;
        if (alpha <= 0.01) continue;

        const sx = Math.round(s.x);
        const sy = Math.round(s.y);
        const half = s.size === 7 ? 3 : 2;

        // Soft pixel glow square behind center
        ctx.globalAlpha = alpha * 0.25;
        ctx.fillStyle = "#D5A64A";
        ctx.fillRect(sx - 1, sy - 1, 3, 3);

        // Crisp cross arms
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = s.color;
        ctx.fillRect(sx, sy - half, 1, s.size);
        ctx.fillRect(sx - half, sy, s.size, 1);

        // Bright pixel center
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = "#FFFDF2";
        if (s.size === 7) {
          ctx.fillRect(sx - 1, sy, 3, 1);
          ctx.fillRect(sx, sy - 1, 1, 3);
        } else {
          ctx.fillRect(sx, sy, 1, 1);
        }
      }

      // 3. Crisp Olive Pixel Leaves drifting lazily from top-left tree canopy
      const maxLeafY = height * 0.76;
      for (const l of leafList) {
        const t = Math.min(1, Math.max(0, l.age / l.life));
        const yFade =
          l.y > maxLeafY - 64 ? Math.max(0, (maxLeafY - l.y) / 64) : 1;
        const alpha = Math.sin(t * Math.PI) * 0.9 * yFade;
        if (alpha <= 0.01) continue;

        const lx = Math.round(
          l.x + Math.sin(l.age * l.swayFreq + l.phase) * l.swayAmp
        );
        const ly = Math.round(l.y);
        const tilt = Math.sin(l.age * 2.5 + l.flipPhase) > 0;

        ctx.globalAlpha = alpha;
        if (tilt) {
          ctx.fillStyle = l.accentColor;
          ctx.fillRect(lx, ly + 2, 4, 1);
          ctx.fillStyle = l.color;
          ctx.fillRect(lx, ly, 4, 2);
          ctx.fillRect(lx + 4, ly + 1, 1, 1);
        } else {
          ctx.fillStyle = l.accentColor;
          ctx.fillRect(lx + 1, ly + 2, 3, 1);
          ctx.fillStyle = l.color;
          ctx.fillRect(lx, ly, 3, 2);
          ctx.fillRect(lx + 2, ly + 1, 2, 1);
        }
      }

      ctx.globalAlpha = 1;
    };

    const stepParticles = (dt: number) => {
      for (let i = 0; i < dustList.length; i++) {
        const p = dustList[i];
        p.age += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.age >= p.life || p.y < -12 || p.x < -24 || p.x > width + 24) {
          dustList[i] = createDust(width, height, false);
        }
      }

      for (let i = 0; i < sparkList.length; i++) {
        const s = sparkList[i];
        s.age += dt;
        if (s.age >= s.life) {
          sparkList[i] = createSpark(width, height, false);
        }
      }

      const maxLeafY = height * 0.76;
      for (let i = 0; i < leafList.length; i++) {
        const l = leafList[i];
        l.age += dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        if (l.age >= l.life || l.y >= maxLeafY || l.x > width * 0.58) {
          leafList[i] = createLeaf(width, height, false);
        }
      }
    };

    seedParticles();

    if (reducedMotion) {
      drawFrame();
      const handleStaticResize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width;
        canvas.height = height;
        ctx.imageSmoothingEnabled = false;
        seedParticles();
        drawFrame();
      };
      window.addEventListener("resize", handleStaticResize);
      return () => {
        window.removeEventListener("resize", handleStaticResize);
      };
    }

    let rafId: number | null = null;
    let lastTime: number | null = null;

    const loop = (now: number) => {
      if (document.hidden) {
        rafId = null;
        lastTime = null;
        return;
      }

      if (lastTime === null) {
        lastTime = now;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      stepParticles(dt);
      drawFrame();

      rafId = window.requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (rafId !== null || document.hidden) return;
      lastTime = null;
      rafId = window.requestAnimationFrame(loop);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = null;
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else {
        startLoop();
      }
    };

    const handleResize = () => {
      const prevW = Math.max(1, width);
      const prevH = Math.max(1, height);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = false;

      const scaleX = width / prevW;
      const scaleY = height / prevH;

      for (const p of dustList) {
        p.x *= scaleX;
        p.y *= scaleY;
      }
      for (const s of sparkList) {
        s.x *= scaleX;
        s.y *= scaleY;
      }
      for (const l of leafList) {
        l.x *= scaleX;
        l.y *= scaleY;
      }
    };

    drawFrame();
    startLoop();

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("resize", handleResize);

    return () => {
      stopLoop();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      dustList = [];
      sparkList = [];
      leafList = [];
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pixelated pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  );
}
