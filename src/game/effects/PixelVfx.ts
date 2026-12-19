import Phaser from "phaser";
import { GAME_HEIGHT } from "@/game/config";

export const VFX_TEXTURES = {
  DOT: "vfx-pixel-dot",
  SPARK: "vfx-pixel-spark",
  STAR: "vfx-pixel-star",
  STREAK: "vfx-pixel-streak",
} as const;

export interface PixelVfxDepths {
  atmoBack: number;
  atmoFront: number;
  particlesText: number;
}

/**
 * Generates 4 sharp 16-bit procedural pixel textures once per Phaser TextureManager.
 * Zero external image assets required.
 */
export function ensurePixelVfxTextures(scene: Phaser.Scene): void {
  // 1. vfx-pixel-dot (3x3 px): crisp white pixel square
  if (!scene.textures.exists(VFX_TEXTURES.DOT)) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 3, 3);
    g.generateTexture(VFX_TEXTURES.DOT, 3, 3);
    g.destroy();
  }

  // 2. vfx-pixel-spark (5x5 px): 16-bit pixel plus/cross (+)
  if (!scene.textures.exists(VFX_TEXTURES.SPARK)) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 0.85);
    g.fillRect(2, 0, 1, 5);
    g.fillRect(0, 2, 5, 1);
    g.fillStyle(0xffffff, 1);
    g.fillRect(2, 1, 1, 3);
    g.fillRect(1, 2, 3, 1);
    g.generateTexture(VFX_TEXTURES.SPARK, 5, 5);
    g.destroy();
  }

  // 3. vfx-pixel-star (7x7 px): crisp 4-point 16-bit star
  if (!scene.textures.exists(VFX_TEXTURES.STAR)) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 0.8);
    g.fillRect(3, 0, 1, 7);
    g.fillRect(0, 3, 7, 1);
    g.fillStyle(0xffffff, 1);
    g.fillRect(2, 2, 3, 3);
    g.fillRect(3, 1, 1, 5);
    g.fillRect(1, 3, 5, 1);
    g.generateTexture(VFX_TEXTURES.STAR, 7, 7);
    g.destroy();
  }

  // 4. vfx-pixel-streak (12x2 px): tapered horizontal pixel streak
  if (!scene.textures.exists(VFX_TEXTURES.STREAK)) {
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 0.25);
    g.fillRect(0, 0, 3, 1);
    g.fillStyle(0xffffff, 0.65);
    g.fillRect(3, 0, 4, 2);
    g.fillStyle(0xffffff, 1);
    g.fillRect(7, 0, 5, 2);
    g.generateTexture(VFX_TEXTURES.STREAK, 12, 2);
    g.destroy();
  }
}

function detectTouchDevice(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/**
 * Manages per-chapter camera-space pixel atmospheres and lightweight 16-bit
 * gameplay juice (floating text, bursts, footstep dust, micro screen-shake).
 */
export class PixelVfxManager {
  private readonly scene: Phaser.Scene;
  private readonly depths: PixelVfxDepths;
  private readonly isTouchDevice: boolean;
  private readonly densityScale: number;
  private readonly freqMult: number;

  private atmosphereEmitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private atmosphereObjects: Phaser.GameObjects.GameObject[] = [];
  private timers: Phaser.Time.TimerEvent[] = [];
  private tweens: Phaser.Tweens.Tween[] = [];

  private footDustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private artifactStarEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private checkpointSparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private switchSparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private stoneDebrisEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private waterSplashEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private isDestroyed = false;

  constructor(scene: Phaser.Scene, depths: PixelVfxDepths) {
    this.scene = scene;
    this.depths = depths;
    this.isTouchDevice = detectTouchDevice();
    // Reduce atmospheric density by ~30% on mobile touch screens for rock-solid 60 FPS
    this.densityScale = this.isTouchDevice ? 0.7 : 1.0;
    this.freqMult = this.isTouchDevice ? 1.43 : 1.0;

    ensurePixelVfxTextures(scene);
    this.initInteractionEmitters();
  }

  private initInteractionEmitters(): void {
    // Subtle sand dust on jump / landing (lifespan 280ms)
    this.footDustEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        tint: [0xe8d9b7, 0xd6c49e],
        speedX: { min: -58, max: 58 },
        speedY: { min: -52, max: -14 },
        scale: { start: 1.35, end: 0.2 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 280,
        gravityY: 160,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);

    // 4-point golden star burst on artifact collection & gate unlock
    this.artifactStarEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.STAR, {
        tint: [0xd5a64a, 0xfff2cc, 0xf7dc88],
        speed: { min: 55, max: 165 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.5, end: 0.2 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 450, max: 720 },
        gravityY: 140,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);

    // Upward lantern spark burst on checkpoint activation
    this.checkpointSparkEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.SPARK, {
        tint: [0x8be0c8, 0xf7dc88, 0xffffff],
        speedX: { min: -55, max: 55 },
        speedY: { min: -150, max: -55 },
        scale: { start: 1.45, end: 0.2 },
        alpha: { start: 0.95, end: 0 },
        lifespan: { min: 520, max: 820 },
        gravityY: 90,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);

    // Golden sparks around light-bridge switch
    this.switchSparkEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.SPARK, {
        tint: [0xf7dc88, 0xd5a64a, 0xfff2cc],
        speedX: { min: -75, max: 75 },
        speedY: { min: -125, max: -35 },
        scale: { start: 1.4, end: 0.2 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 420, max: 660 },
        gravityY: 140,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);

    // Stone debris for crumbling rocks & obstacle hits
    this.stoneDebrisEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        tint: [0xc9b393, 0x704b35, 0xe8d9b7],
        speedX: { min: -90, max: 90 },
        speedY: { min: -120, max: -20 },
        scale: { start: 1.6, end: 0.4 },
        alpha: { start: 0.9, end: 0 },
        lifespan: { min: 340, max: 520 },
        gravityY: 320,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);

    // Water splash droplets when falling into canals/pits
    this.waterSplashEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        tint: [0x6ec6e6, 0xbfeaff, 0xffffff],
        speedX: { min: -105, max: 105 },
        speedY: { min: -220, max: -95 },
        scale: { start: 1.8, end: 0.4 },
        alpha: { start: 0.92, end: 0 },
        lifespan: { min: 420, max: 650 },
        gravityY: 380,
        emitting: false,
      })
      .setDepth(this.depths.particlesText);
  }

  /**
   * Builds unique camera-space atmospheric particles for Bab 1 through Bab 5.
   */
  setupLevelAtmosphere(levelId: number): void {
    this.clearAtmosphere();
    const viewW = Math.max(this.scene.scale.width, 1440);

    switch (levelId) {
      case 1:
        this.buildBab1MorningGoldDust(viewW);
        break;
      case 2:
        this.buildBab2LibrarySparkles(viewW);
        break;
      case 3:
        this.buildBab3NightObservatory(viewW);
        break;
      case 4:
        this.buildBab4SereneMadrasahGlow(viewW);
        break;
      case 5:
      default:
        this.buildBab5DuskHarborWind(viewW);
        break;
    }
  }

  // Bab 1 (Baghdad): Warm morning golden dust motes drifting diagonally upward
  private buildBab1MorningGoldDust(viewW: number): void {
    const emitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        x: { min: 0, max: viewW },
        y: { min: 60, max: GAME_HEIGHT - 120 },
        tint: [0xf7dc88, 0xe8d9b7],
        speedX: { min: -12, max: 10 },
        speedY: { min: -22, max: -8 },
        scale: { min: 0.9, max: 1.5 },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.55,
        },
        lifespan: { min: 4500, max: 7000 },
        frequency: Math.round(280 * this.freqMult),
        advance: 4500,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    this.atmosphereEmitters.push(emitter);
  }

  // Bab 2 (Bayt al-Hikmah): Warm cream-gold & teal-turquoise library light sparkles
  private buildBab2LibrarySparkles(viewW: number): void {
    const dustEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        x: { min: 0, max: viewW },
        y: { min: 30, max: GAME_HEIGHT * 0.68 },
        tint: [0xfff2cc, 0xd5a64a, 0x8be0c8],
        speedX: { min: -8, max: 8 },
        speedY: { min: -10, max: 6 },
        scale: {
          onEmit: () => 1.0,
          onUpdate: (_p, _k, t) => 0.75 + 0.45 * Math.sin(t * Math.PI * 2),
        },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.45,
        },
        lifespan: { min: 3800, max: 5800 },
        frequency: Math.round(310 * this.freqMult),
        advance: 3600,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    const sparkEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.SPARK, {
        x: { min: 20, max: viewW - 20 },
        y: { min: 24, max: GAME_HEIGHT * 0.52 },
        tint: [0xfff2cc, 0xd5a64a, 0x8be0c8],
        speedX: { min: -4, max: 4 },
        speedY: { min: -6, max: 4 },
        scale: {
          onEmit: () => 0.9,
          onUpdate: (_p, _k, t) => 0.7 + 0.55 * Math.sin(t * Math.PI * 2),
        },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.42,
        },
        lifespan: { min: 2600, max: 4200 },
        frequency: Math.round(480 * this.freqMult),
        advance: 2600,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    this.atmosphereEmitters.push(dustEmitter, sparkEmitter);
  }

  // Bab 3 (Observatorium Malam): Twinkling starfield in top 45% + occasional shooting stars
  private buildBab3NightObservatory(viewW: number): void {
    const starCount = Math.max(20, Math.round(34 * this.densityScale));
    const skyMaxY = Math.round(GAME_HEIGHT * 0.45);
    const starTints = [0xffffff, 0xfff2cc, 0xfde68a, 0xcbe4ff];
    const parallaxSpanW = viewW + 380;

    for (let i = 0; i < starCount; i++) {
      // Spread evenly across full parallax sky span so stars cover the entire 4200px level
      const x = ((i + 0.5) / starCount) * parallaxSpanW + Phaser.Math.Between(-24, 24);
      const y = Phaser.Math.Between(16, skyMaxY);
      const useSpark = i % 3 === 0;
      const star = this.scene.add
        .image(x, y, useSpark ? VFX_TEXTURES.SPARK : VFX_TEXTURES.DOT)
        .setTint(starTints[i % starTints.length])
        .setScale(
          useSpark
            ? Phaser.Math.FloatBetween(0.85, 1.25)
            : Phaser.Math.FloatBetween(0.8, 1.3)
        )
        .setAlpha(Phaser.Math.FloatBetween(0.2, 0.9))
        .setScrollFactor(0.08)
        .setDepth(this.depths.atmoBack);

      const twinkle = this.scene.tweens.add({
        targets: star,
        alpha: { from: 0.2, to: 0.95 },
        duration: Phaser.Math.Between(1200, 2800),
        delay: Phaser.Math.Between(0, 1400),
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      this.atmosphereObjects.push(star);
      this.tweens.push(twinkle);
    }

    // Schedule occasional shooting stars every 4.5 - 8 seconds
    this.scheduleNextShootingStar(Phaser.Math.Between(2200, 4200));
  }

  private scheduleNextShootingStar(delayMs: number): void {
    if (this.isDestroyed) return;
    const timer = this.scene.time.delayedCall(delayMs, () => {
      if (this.isDestroyed) return;
      if (!this.scene.physics?.world?.isPaused) {
        this.spawnShootingStar();
      }
      this.scheduleNextShootingStar(Phaser.Math.Between(4500, 8000));
    });
    this.timers.push(timer);
  }

  private spawnShootingStar(): void {
    const viewW = Math.max(this.scene.scale.width, 1280);
    const startX = Phaser.Math.Between(
      Math.round(viewW * 0.25),
      Math.round(viewW * 0.95)
    );
    const startY = Phaser.Math.Between(24, Math.round(GAME_HEIGHT * 0.24));
    const travelX = -Phaser.Math.Between(240, 380);
    const travelY = Phaser.Math.Between(95, 155);
    const angleDeg = Phaser.Math.RadToDeg(Math.atan2(travelY, travelX));

    const streak = this.scene.add
      .image(startX, startY, VFX_TEXTURES.STREAK)
      .setTint(0xfff5d6)
      .setScale(2.2, 1.4)
      .setAngle(angleDeg)
      .setAlpha(0)
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack + 0.1);

    this.atmosphereObjects.push(streak);

    const trailEmitter = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        tint: [0xfff2cc, 0xd5a64a],
        speed: { min: 4, max: 18 },
        scale: { start: 1.0, end: 0 },
        alpha: { start: 0.7, end: 0 },
        lifespan: 260,
        emitting: false,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);
    this.atmosphereEmitters.push(trailEmitter);

    const tween = this.scene.tweens.add({
      targets: streak,
      x: startX + travelX,
      y: startY + travelY,
      duration: 600,
      ease: "Cubic.easeOut",
      onUpdate: (tw) => {
        const progress = tw.progress;
        streak.setAlpha(Math.sin(progress * Math.PI) * 0.95);
        if (Math.random() < 0.45 && !this.isDestroyed) {
          trailEmitter.emitParticleAt(streak.x, streak.y, 1);
        }
      },
      onComplete: () => {
        streak.destroy();
        const cleanupTimer = this.scene.time.delayedCall(320, () => {
          if (trailEmitter.active) {
            trailEmitter.destroy();
          }
        });
        this.timers.push(cleanupTimer);
      },
    });
    this.tweens.push(tween);
  }

  // Bab 4 (Ilmu Agama / Madrasah): Serene warm golden-white particles rising slowly
  private buildBab4SereneMadrasahGlow(viewW: number): void {
    const risingDots = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        x: { min: 0, max: viewW },
        y: { min: GAME_HEIGHT - 160, max: GAME_HEIGHT - 40 },
        tint: [0xfce8b2, 0xffffff],
        speedX: { min: -8, max: 8 },
        speedY: { min: -24, max: -10 },
        scale: { min: 0.85, max: 1.3 },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.4,
        },
        lifespan: { min: 5200, max: 7600 },
        frequency: Math.round(330 * this.freqMult),
        advance: 4800,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    const risingSparks = this.scene.add
      .particles(0, 0, VFX_TEXTURES.SPARK, {
        x: { min: 20, max: viewW - 20 },
        y: { min: GAME_HEIGHT - 220, max: GAME_HEIGHT - 80 },
        tint: [0xfce8b2, 0xffffff],
        speedX: { min: -6, max: 6 },
        speedY: { min: -18, max: -10 },
        scale: { min: 0.8, max: 1.15 },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.36,
        },
        lifespan: { min: 4800, max: 6800 },
        frequency: Math.round(560 * this.freqMult),
        advance: 4200,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    this.atmosphereEmitters.push(risingDots, risingSparks);
  }

  // Bab 5 (Warisan Dunia / Pelabuhan Senja): Warm dusk wind streaks & golden motes
  private buildBab5DuskHarborWind(viewW: number): void {
    const duskDots = this.scene.add
      .particles(0, 0, VFX_TEXTURES.DOT, {
        x: { min: 0, max: viewW + 80 },
        y: { min: 50, max: GAME_HEIGHT - 130 },
        tint: [0xf4a261, 0xd5a64a, 0xffe8b6],
        speedX: { min: -92, max: -55 },
        speedY: { min: -8, max: 8 },
        scale: { min: 0.9, max: 1.4 },
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.45,
        },
        lifespan: { min: 3400, max: 5200 },
        frequency: Math.round(250 * this.freqMult),
        advance: 3500,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoBack);

    const windStreaks = this.scene.add
      .particles(0, 0, VFX_TEXTURES.STREAK, {
        x: { min: 0, max: viewW + 80 },
        y: { min: 70, max: GAME_HEIGHT - 170 },
        tint: [0xf4a261, 0xffe8b6],
        speedX: { min: -95, max: -65 },
        speedY: { min: -6, max: 6 },
        scaleX: { min: 1.2, max: 2.0 },
        scaleY: 1,
        alpha: {
          onEmit: () => 0,
          onUpdate: (_p, _k, t) => Math.sin(t * Math.PI) * 0.32,
        },
        lifespan: { min: 2800, max: 4400 },
        frequency: Math.round(620 * this.freqMult),
        advance: 3000,
      })
      .setScrollFactor(0)
      .setDepth(this.depths.atmoFront);

    this.atmosphereEmitters.push(duskDots, windStreaks);
  }

  // --- LIGHTWEIGHT INTERACTION JUICE ---

  /**
   * 16-bit outlined floating pixel text that rises 34px and fades out over 950ms.
   */
  spawnFloatingText(
    x: number,
    y: number,
    text: string,
    color = "#F7DC88"
  ): void {
    if (this.isDestroyed) return;
    const label = this.scene.add
      .text(x, y, text, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color,
        stroke: "#1B120C",
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(this.depths.particlesText);

    const tw = this.scene.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 950,
      ease: "Quad.easeOut",
      onComplete: () => {
        label.destroy();
      },
    });
    this.tweens.push(tw);
  }

  emitArtifactCollect(x: number, y: number): void {
    this.artifactStarEmitter.explode(14, x, y);
    this.spawnFloatingText(x, y - 22, "+1 ARTEFAK SEJARAH", "#F7DC88");
  }

  emitCheckpointActivate(x: number, y: number): void {
    this.checkpointSparkEmitter.explode(16, x, y);
    this.spawnFloatingText(x, y - 48, "CHECKPOINT!", "#8BE0C8");
  }

  emitSwitchActivate(x: number, y: number): void {
    this.switchSparkEmitter.explode(14, x, y);
    this.spawnFloatingText(x, y - 36, "JEMBATAN AKTIF!", "#F7DC88");
  }

  emitGateBurst(x: number, y: number): void {
    this.artifactStarEmitter.explode(24, x, y);
    this.checkpointSparkEmitter.explode(12, x, y);
  }

  emitFootstepDust(x: number, y: number, count = 5): void {
    this.footDustEmitter.explode(count, x, y);
  }

  emitCrumbleShakeDust(x: number, y: number, count = 2): void {
    this.stoneDebrisEmitter.explode(count, x, y);
  }

  emitCrumbleCollapse(x: number, y: number): void {
    this.scene.cameras.main.shake(140, 0.003);
    this.stoneDebrisEmitter.explode(9, x, y);
  }

  emitObstacleHit(x: number, y: number): void {
    this.scene.cameras.main.shake(180, 0.0055);
    this.stoneDebrisEmitter.explode(10, x, y);
  }

  emitWaterFall(x: number, y: number): void {
    this.scene.cameras.main.shake(180, 0.0055);
    this.waterSplashEmitter.explode(12, x, y);
  }

  private clearAtmosphere(): void {
    this.timers.forEach((t) => t.remove(false));
    this.timers = [];

    this.tweens.forEach((tw) => {
      if (tw.isPlaying()) tw.stop();
    });
    this.tweens = [];

    this.atmosphereEmitters.forEach((em) => {
      if (em.active) em.destroy();
    });
    this.atmosphereEmitters = [];

    this.atmosphereObjects.forEach((obj) => {
      if (obj.active) obj.destroy();
    });
    this.atmosphereObjects = [];
  }

  destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.clearAtmosphere();

    const interactionEmitters = [
      this.footDustEmitter,
      this.artifactStarEmitter,
      this.checkpointSparkEmitter,
      this.switchSparkEmitter,
      this.stoneDebrisEmitter,
      this.waterSplashEmitter,
    ];
    interactionEmitters.forEach((em) => {
      if (em?.active) em.destroy();
    });
  }
}
