"use client";

import { useEffect, useRef } from "react";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: 2 | 3;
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
  size: 3 | 5;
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
  age: number;
  life: number;
  phase: number;
  swayAmp: number;
  swayFreq: number;
  flipPhase: number;
}

const DUST_COLORS = ["#FFE8B6", "#F7DC88", "#F4A261", "#FFF6D6"] as const;
const SPARK_COLORS = ["#FFF2CC", "#D5A64A"] as const;
const LEAF_COLORS = ["#4E6B3A", "#6B8E4E"] as const;

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createDust(w: number, h: number, randomAge: boolean): DustParticle {
  const life = rand(6.0, 11.0);
  return {
    x: rand(w * 0.04, w * 0.96),
    y: randomAge ? rand(h * 0.14, h * 0.92) : rand(h * 0.45, h * 0.95),
    vx: rand(-6, 10),
    vy: rand(-20, -8),
    size: Math.random() < 0.62 ? 2 : 3,
    color: pick(DUST_COLORS),
    maxAlpha: rand(0.26, 0.62),
    age: randomAge ? rand(0, life) : 0,
    life,
    phase: rand(0, Math.PI * 2),
    swayAmp: rand(4, 12),
    swayFreq: rand(0.6, 1.3),
  };
}

function createSpark(w: number, h: number, randomAge: boolean): SparkParticle {
  const life = rand(2.2, 4.5);
  const zoneRoll = Math.random();
  let x: number;
  let y: number;

  if (zoneRoll < 0.45) {
    // Upper-middle sunset sky
    x = rand(w * 0.16, w * 0.84);
    y = rand(h * 0.06, h * 0.36);
  } else if (zoneRoll < 0.75) {
    // River reflection band
    x = rand(w * 0.18, w * 0.78);
    y = rand(h * 0.52, h * 0.72);
  } else {
    // Bottom-right armillary sphere & lantern area
    x = rand(w * 0.72, w * 0.96);
    y = rand(h * 0.56, h * 0.9);
  }

  return {
    x,
    y,
    size: Math.random() < 0.65 ? 3 : 5,
    color: pick(SPARK_COLORS),
    maxAlpha: rand(0.32, 0.68),
    age: randomAge ? rand(0, life) : 0,
    life,
  };
}

function createLeaf(w: number, h: number, randomAge: boolean): LeafParticle {
  const life = rand(7.5, 11.5);
  return {
    x: rand(w * 0.01, w * 0.21),
    y: rand(h * 0.02, h * 0.18),
    vx: rand(8, 17),
    vy: rand(13, 23),
    color: pick(LEAF_COLORS),
    age: randomAge ? rand(0, life * 0.7) : 0,
    life,
    phase: rand(0, Math.PI * 2),
    swayAmp: rand(10, 20),
    swayFreq: rand(1.1, 1.9),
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
      const dustCount = reducedMotion ? 10 : compact ? 16 : 26;
      const sparkCount = reducedMotion ? 4 : compact ? 7 : 11;
      const leafCount = reducedMotion ? 0 : compact ? 2 : 3;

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

      // 1. Warm Sunset Golden Dust Motes (2x2 & 3x3 sharp squares)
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

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
      }

      // 2. 16-bit Pixel Plus (+) Glint Sparkles (3x3 & 5x5)
      for (const s of sparkList) {
        const t = Math.min(1, Math.max(0, s.age / s.life));
        const alpha = reducedMotion
          ? s.maxAlpha * 0.6
          : Math.sin(t * Math.PI) * s.maxAlpha;
        if (alpha <= 0.01) continue;

        const sx = Math.round(s.x);
        const sy = Math.round(s.y);
        const half = s.size === 5 ? 2 : 1;

        ctx.globalAlpha = alpha * 0.85;
        ctx.fillStyle = s.color;
        ctx.fillRect(sx, sy - half, 1, s.size);
        ctx.fillRect(sx - half, sy, s.size, 1);

        // Bright pixel core
        ctx.globalAlpha = Math.min(1, alpha * 1.15);
        ctx.fillStyle = "#FFFDF0";
        ctx.fillRect(sx, sy, 1, 1);
      }

      // 3. Rare Olive Pixel Leaves drifting from top-left tree canopy
      const maxLeafY = height * 0.74;
      for (const l of leafList) {
        const t = Math.min(1, Math.max(0, l.age / l.life));
        const yFade =
          l.y > maxLeafY - 60
            ? Math.max(0, (maxLeafY - l.y) / 60)
            : 1;
        const alpha = Math.sin(t * Math.PI) * 0.75 * yFade;
        if (alpha <= 0.01) continue;

        const lx = Math.round(
          l.x + Math.sin(l.age * l.swayFreq + l.phase) * l.swayAmp
        );
        const ly = Math.round(l.y);
        const tilt = Math.sin(l.age * 2.4 + l.flipPhase) > 0;

        ctx.globalAlpha = alpha;
        ctx.fillStyle = l.color;
        if (tilt) {
          ctx.fillRect(lx, ly, 3, 2);
        } else {
          ctx.fillRect(lx, ly, 2, 2);
          ctx.fillRect(lx + 2, ly + 1, 1, 1);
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
        if (p.age >= p.life || p.y < -10 || p.x < -20 || p.x > width + 20) {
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

      const maxLeafY = height * 0.74;
      for (let i = 0; i < leafList.length; i++) {
        const l = leafList[i];
        l.age += dt;
        l.x += l.vx * dt;
        l.y += l.vy * dt;
        if (l.age >= l.life || l.y >= maxLeafY || l.x > width * 0.55) {
          leafList[i] = createLeaf(width, height, false);
        }
      }
    };

    seedParticles();

    // If user prefers reduced motion, draw a single serene static frame and stop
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
