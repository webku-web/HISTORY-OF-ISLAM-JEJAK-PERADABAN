import Phaser from "phaser";
import { getItemsByLevel } from "@/data/items";
import { getLevelById } from "@/data/levels";
import { GAME_HEIGHT, GAME_WIDTH } from "@/game/config";
import { gameEvents, type TouchInputState } from "@/game/events";
import {
  GROUND_TOP_Y,
  LEVEL_LAYOUTS,
  PLATFORM_HEIGHT,
  PLATFORM_WIDTH,
  TILE_SIZE,
  type LevelLayout,
} from "@/game/levelsLayout";
import { playCollect, playHit, playJump } from "@/lib/audio";
import type { LevelId } from "@/types/game";

const PLAYER_SCALE = 0.45;
const PLAYER_SPEED = 310;
const PLAYER_JUMP_VELOCITY = -650;
const MAX_LIVES = 3;

// Explicit depth layers
const DEPTH_BG = 0;
const DEPTH_DIM_OVERLAY = 1;
const DEPTH_GROUND = 5;
const DEPTH_GATE_GLOW = 5.5;
const DEPTH_OBSTACLE_GATE = 6;
const DEPTH_ITEM_GLOW = 7;
const DEPTH_ITEM = 8;
const DEPTH_PLAYER = 10;
const DEPTH_PARTICLES_TEXT = 12;

export interface GameSceneInitData {
  levelId?: LevelId;
  initialCollectedIds?: string[];
}

export class GameScene extends Phaser.Scene {
  private levelId: LevelId = 1;
  private layout!: LevelLayout;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private player!: Phaser.Physics.Arcade.Sprite;
  private groundGroup!: Phaser.Physics.Arcade.StaticGroup;
  private rockGroup!: Phaser.Physics.Arcade.StaticGroup;
  private itemGroup!: Phaser.Physics.Arcade.Group;
  private gate!: Phaser.Physics.Arcade.Sprite;

  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private goldEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;

  private touchInput: TouchInputState = { left: false, right: false, jump: false };
  private prevTouchJump = false;

  private lives = MAX_LIVES;
  private collectedItemIds = new Set<string>();
  private initiallyCollectedIds = new Set<string>();
  private visitedItemIdsThisRun = new Set<string>();

  private lastSafeX = 120;
  private lastSafeY = GROUND_TOP_Y - 70;
  private isInvulnerable = false;
  private isPausedByOverlay = false;
  private isGameOver = false;
  private gateTriggered = false;
  private wasOnGround = false;
  private coyoteTimerMs = 0;

  private unsubscribers: Array<() => void> = [];

  constructor() {
    super({ key: "GameScene" });
  }

  init(data?: GameSceneInitData): void {
    const registryLevel = this.game.registry.get("levelId") as LevelId | undefined;
    const registryCollected = this.game.registry.get("initialCollectedIds") as
      | string[]
      | undefined;

    this.levelId = data?.levelId ?? registryLevel ?? 1;
    this.layout = LEVEL_LAYOUTS[this.levelId];

    const saved = data?.initialCollectedIds ?? registryCollected ?? [];
    this.collectedItemIds = new Set(saved);
    this.initiallyCollectedIds = new Set(saved);
    this.visitedItemIdsThisRun = new Set();

    this.lives = MAX_LIVES;
    this.lastSafeX = 120;
    this.lastSafeY = GROUND_TOP_Y - 70;
    this.isInvulnerable = false;
    this.isPausedByOverlay = false;
    this.isGameOver = false;
    this.gateTriggered = false;
    this.wasOnGround = false;
    this.coyoteTimerMs = 0;
    this.touchInput = { left: false, right: false, jump: false };
    this.prevTouchJump = false;
  }

  preload(): void {
    const levelConfig = getLevelById(this.levelId);
    const bgPath =
      levelConfig?.backgroundPath ?? `/assets/backgrounds/bg-level-${this.levelId}.jpeg`;

    this.load.spritesheet("player", "/assets/characters/player-sheet.png", {
      frameWidth: 256,
      frameHeight: 256,
    });

    this.load.image("bg-level", bgPath);
    this.load.image("ground-top-raw", "/assets/tiles/ground-top.png");
    this.load.image("ground-fill-raw", "/assets/tiles/ground-fill.png");
    this.load.image("platform-raw", "/assets/tiles/platform.png");
    this.load.image("rock-raw", "/assets/obstacles/rock.png");
    this.load.image("knowledge-gate-raw", "/assets/structures/knowledge-gate.png");

    const levelItems = getItemsByLevel(this.levelId);
    levelItems.forEach((item) => {
      this.load.image(`item-raw-${item.id}`, item.imagePath);
    });
  }

  create(): void {
    this.createProceduralTextures();
    this.createTightCroppedTextures();
    this.createAnimations();

    const worldWidth = this.layout.totalTiles * TILE_SIZE;

    // 1. Background (depth 0)
    this.bgTile = this.add
      .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, "bg-level")
      .setScrollFactor(0)
      .setTileScale(GAME_HEIGHT / 1530)
      .setDepth(DEPTH_BG);

    // 2. Atmospheric Dimming Overlay (depth 1) - rgba(18, 28, 25, 0.35)
    this.add
      .rectangle(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 0x121c19, 0.35)
      .setScrollFactor(0)
      .setDepth(DEPTH_DIM_OVERLAY);

    // Disable bottom world-bound collision so falling into pits triggers respawn
    this.physics.world.setBounds(0, 0, worldWidth, GAME_HEIGHT + 240, true, true, true, false);
    this.cameras.main.setBounds(0, 0, worldWidth, GAME_HEIGHT);

    this.buildLevelGeometry();
    this.buildKnowledgeGate();
    this.buildCollectibles();
    this.buildPlayer();
    this.buildParticles();
    this.setupInputs();
    this.setupCollisions();
    this.registerEventBusListeners();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    this.emitHudUpdate("Jelajahi lintasan & kumpulkan 3 artefak sejarah!");

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanupEventBusListeners();
    });
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.cleanupEventBusListeners();
    });
  }

  /**
   * Crops transparent padding from 1080x1080 PNG assets so tiles, platforms,
   * rocks, gate, and collectibles render at exact intended pixel sizes and align cleanly.
   */
  private cropOpaqueTexture(
    sourceKey: string,
    targetKey: string,
    targetW: number,
    targetH: number,
    preserveAspect: boolean
  ): boolean {
    if (this.textures.exists(targetKey)) return true;
    if (!this.textures.exists(sourceKey)) return false;

    const sourceImg = this.textures.get(sourceKey).getSourceImage() as HTMLImageElement | null;
    if (!sourceImg || !sourceImg.width || !sourceImg.height) return false;

    const sw = sourceImg.width;
    const sh = sourceImg.height;

    const scanCanvas = document.createElement("canvas");
    scanCanvas.width = sw;
    scanCanvas.height = sh;
    const scanCtx = scanCanvas.getContext("2d");
    if (!scanCtx) return false;

    scanCtx.drawImage(sourceImg, 0, 0);
    const data = scanCtx.getImageData(0, 0, sw, sh).data;

    let minX = sw;
    let minY = sh;
    let maxX = -1;
    let maxY = -1;

    // Sample every 2 pixels for speed
    for (let y = 0; y < sh; y += 2) {
      for (let x = 0; x < sw; x += 2) {
        const alpha = data[(y * sw + x) * 4 + 3];
        if (alpha > 16) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) return false;

    const cropX = Math.max(0, minX - 2);
    const cropY = Math.max(0, minY - 2);
    const cropW = Math.min(sw - cropX, maxX - minX + 4);
    const cropH = Math.min(sh - cropY, maxY - minY + 4);

    const canvasTex = this.textures.createCanvas(targetKey, targetW, targetH);
    if (!canvasTex) return false;

    const ctx = canvasTex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, targetW, targetH);

    if (preserveAspect) {
      const scale = Math.min(targetW / cropW, targetH / cropH);
      const drawW = Math.round(cropW * scale);
      const drawH = Math.round(cropH * scale);
      const drawX = Math.round((targetW - drawW) / 2);
      const drawY = Math.round(targetH - drawH); // Align bottom edge
      ctx.drawImage(sourceImg, cropX, cropY, cropW, cropH, drawX, drawY, drawW, drawH);
    } else {
      ctx.drawImage(sourceImg, cropX, cropY, cropW, cropH, 0, 0, targetW, targetH);
    }

    canvasTex.refresh();
    return true;
  }

  private createTightCroppedTextures(): void {
    this.cropOpaqueTexture("ground-top-raw", "ground-top", TILE_SIZE, TILE_SIZE, false);
    this.cropOpaqueTexture("ground-fill-raw", "ground-fill", TILE_SIZE, TILE_SIZE, false);
    this.cropOpaqueTexture(
      "platform-raw",
      "platform",
      PLATFORM_WIDTH,
      PLATFORM_HEIGHT,
      false
    );
    this.cropOpaqueTexture("rock-raw", "rock", 64, 52, true);
    this.cropOpaqueTexture("knowledge-gate-raw", "knowledge-gate", 160, 192, true);

    const levelItems = getItemsByLevel(this.levelId);
    levelItems.forEach((item) => {
      this.cropOpaqueTexture(`item-raw-${item.id}`, `item-${item.id}`, 64, 64, true);
    });
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists("particle-dust")) {
      const gDust = this.make.graphics({ x: 0, y: 0 });
      gDust.fillStyle(0xe8d9b7, 1);
      gDust.fillRect(0, 0, 4, 4);
      gDust.generateTexture("particle-dust", 4, 4);
      gDust.destroy();
    }

    if (!this.textures.exists("particle-gold")) {
      const gGold = this.make.graphics({ x: 0, y: 0 });
      gGold.fillStyle(0xd5a64a, 1);
      gGold.fillRect(0, 0, 4, 4);
      gGold.generateTexture("particle-gold", 4, 4);
      gGold.destroy();
    }

    if (!this.textures.exists("glow-gold")) {
      const gGlow = this.make.graphics({ x: 0, y: 0 });
      gGlow.fillStyle(0xd5a64a, 0.16);
      gGlow.fillCircle(48, 48, 46);
      gGlow.fillStyle(0xd5a64a, 0.24);
      gGlow.fillCircle(48, 48, 32);
      gGlow.fillStyle(0xfff1c1, 0.22);
      gGlow.fillCircle(48, 48, 18);
      gGlow.generateTexture("glow-gold", 96, 96);
      gGlow.destroy();
    }

    if (!this.textures.exists("item-fallback")) {
      const gFallback = this.make.graphics({ x: 0, y: 0 });
      gFallback.fillStyle(0x123b32, 1);
      gFallback.fillRoundedRect(4, 4, 56, 56, 10);
      gFallback.lineStyle(4, 0xd5a64a, 1);
      gFallback.strokeRoundedRect(4, 4, 56, 56, 10);
      gFallback.fillStyle(0xd5a64a, 1);
      gFallback.fillRect(20, 20, 24, 24);
      gFallback.generateTexture("item-fallback", 64, 64);
      gFallback.destroy();
    }
  }

  private createAnimations(): void {
    if (!this.anims.exists("player-idle")) {
      this.anims.create({
        key: "player-idle",
        frames: this.anims.generateFrameNumbers("player", { start: 0, end: 1 }),
        frameRate: 4,
        repeat: -1,
      });
    }
    if (!this.anims.exists("player-run")) {
      this.anims.create({
        key: "player-run",
        frames: this.anims.generateFrameNumbers("player", { start: 2, end: 5 }),
        frameRate: 10,
        repeat: -1,
      });
    }
    if (!this.anims.exists("player-jump")) {
      this.anims.create({
        key: "player-jump",
        frames: [{ key: "player", frame: 6 }],
        frameRate: 1,
        repeat: 0,
      });
    }
  }

  private isGapTile(tileIndex: number): boolean {
    return this.layout.gaps.some(
      (gap) => tileIndex >= gap.startTile && tileIndex < gap.startTile + gap.lengthTiles
    );
  }

  private buildLevelGeometry(): void {
    this.groundGroup = this.physics.add.staticGroup();
    this.rockGroup = this.physics.add.staticGroup();

    // Ground tiles (64x64 at depth 5)
    for (let i = 0; i < this.layout.totalTiles; i++) {
      if (this.isGapTile(i)) continue;

      const centerX = i * TILE_SIZE + TILE_SIZE / 2;
      const topTile = this.groundGroup.create(
        centerX,
        GROUND_TOP_Y + TILE_SIZE / 2,
        "ground-top"
      ) as Phaser.Physics.Arcade.Sprite;
      topTile.setDepth(DEPTH_GROUND).setDisplaySize(TILE_SIZE, TILE_SIZE).refreshBody();

      this.add
        .image(centerX, GROUND_TOP_Y + TILE_SIZE + TILE_SIZE / 2, "ground-fill")
        .setDisplaySize(TILE_SIZE, TILE_SIZE)
        .setDepth(DEPTH_GROUND);
    }

    // Floating platforms (192x48 at depth 5)
    this.layout.platforms.forEach((plat) => {
      const tile = this.groundGroup.create(
        plat.x,
        plat.y,
        "platform"
      ) as Phaser.Physics.Arcade.Sprite;
      tile
        .setDepth(DEPTH_GROUND)
        .setDisplaySize(PLATFORM_WIDTH, PLATFORM_HEIGHT)
        .refreshBody();
    });

    // Rock obstacles (64x52, origin bottom-center resting flush on GROUND_TOP_Y, depth 6)
    this.layout.rocks.forEach((rockDef) => {
      const rock = this.rockGroup.create(
        rockDef.x,
        GROUND_TOP_Y,
        "rock"
      ) as Phaser.Physics.Arcade.Sprite;
      rock
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_OBSTACLE_GATE)
        .setDisplaySize(64, 52)
        .refreshBody();

      // Trim hitbox slightly smaller than visual rock so jumps feel fair
      const body = rock.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(42, 34, true);
      body.position.y += 9;
    });
  }

  private buildKnowledgeGate(): void {
    // Soft golden aura behind the Knowledge Gate
    const gateGlow = this.add
      .image(this.layout.gateX, GROUND_TOP_Y - 96, "glow-gold")
      .setScale(2.4)
      .setDepth(DEPTH_GATE_GLOW);

    this.tweens.add({
      targets: gateGlow,
      scale: { from: 2.2, to: 2.65 },
      alpha: { from: 0.65, to: 1 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    // Knowledge Gate (160x192, origin bottom-center flush on GROUND_TOP_Y, depth 6)
    this.gate = this.physics.add
      .sprite(this.layout.gateX, GROUND_TOP_Y, "knowledge-gate")
      .setOrigin(0.5, 1)
      .setDepth(DEPTH_OBSTACLE_GATE)
      .setDisplaySize(160, 192);

    const gateBody = this.gate.body as Phaser.Physics.Arcade.Body;
    gateBody.setAllowGravity(false);
    gateBody.setImmovable(true);
    gateBody.setSize(110, 170);
    gateBody.setOffset(25, 22);

    this.add
      .text(this.layout.gateX, GROUND_TOP_Y - 210, "KNOWLEDGE GATE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#D5A64A",
        backgroundColor: "#123B32",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH_PARTICLES_TEXT);
  }

  private buildCollectibles(): void {
    this.itemGroup = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    this.layout.items.forEach((placement, index) => {
      const requestedKey = `item-${placement.itemId}`;
      const textureKey = this.textures.exists(requestedKey)
        ? requestedKey
        : "item-fallback";

      // Soft golden glow circle behind item (depth 7)
      const glow = this.add
        .image(placement.x, placement.y, "glow-gold")
        .setDepth(DEPTH_ITEM_GLOW)
        .setScale(1.05);

      const itemSprite = this.itemGroup.create(
        placement.x,
        placement.y,
        textureKey
      ) as Phaser.Physics.Arcade.Sprite;

      itemSprite.setDepth(DEPTH_ITEM).setDisplaySize(64, 64);
      itemSprite.setData("itemId", placement.itemId);
      itemSprite.setData("glow", glow);

      const alreadySaved = this.initiallyCollectedIds.has(placement.itemId);
      if (alreadySaved) {
        itemSprite.setAlpha(0.75);
        glow.setAlpha(0.5);
        const badge = this.add
          .text(placement.x, placement.y - 46, "TERKUMPUL", {
            fontFamily: "Silkscreen, monospace",
            fontSize: "10px",
            color: "#D5A64A",
            backgroundColor: "#123B32",
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(DEPTH_PARTICLES_TEXT);
        itemSprite.setData("badge", badge);
      }

      // Floating tween for item & glow together
      this.tweens.add({
        targets: [itemSprite, glow],
        y: placement.y - 10,
        duration: 1100 + index * 120,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });
    });
  }

  private buildPlayer(): void {
    this.player = this.physics.add
      .sprite(120, GROUND_TOP_Y - 70, "player", 0)
      .setScale(PLAYER_SCALE)
      .setDepth(DEPTH_PLAYER)
      .setCollideWorldBounds(true);

    // In 256x256 frame, shoes touch y=222 (offset 38 + height 184 = 222)
    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(68, 184);
    body.setOffset(94, 38);
    body.setMaxVelocity(420, 940);

    this.player.play("player-idle");
  }

  private buildParticles(): void {
    this.dustEmitter = this.add.particles(0, 0, "particle-dust", {
      speed: { min: 25, max: 85 },
      angle: { min: 210, max: 330 },
      scale: { start: 1.4, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 340,
      gravityY: 200,
      emitting: false,
    });
    this.dustEmitter.setDepth(DEPTH_PARTICLES_TEXT);

    this.goldEmitter = this.add.particles(0, 0, "particle-gold", {
      speed: { min: 50, max: 160 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.8, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 550,
      gravityY: 160,
      emitting: false,
    });
    this.goldEmitter.setDepth(DEPTH_PARTICLES_TEXT);

    // Ambient gentle gold particles near Knowledge Gate
    const gateAmbient = this.add.particles(
      this.layout.gateX,
      GROUND_TOP_Y - 90,
      "particle-gold",
      {
        x: { min: -50, max: 50 },
        y: { min: -60, max: 60 },
        speedY: { min: -35, max: -12 },
        scale: { start: 1.3, end: 0 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 1400,
        frequency: 240,
      }
    );
    gateAmbient.setDepth(DEPTH_PARTICLES_TEXT);
  }

  private setupInputs(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    this.cursors = keyboard.createCursorKeys();
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEsc = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.groundGroup);

    this.physics.add.overlap(
      this.player,
      this.rockGroup,
      () => this.handlePlayerHitObstacle(),
      undefined,
      this
    );

    this.physics.add.overlap(
      this.player,
      this.itemGroup,
      (_player, itemObj) => {
        this.handleCollectItem(itemObj as Phaser.Physics.Arcade.Sprite);
      },
      undefined,
      this
    );

    this.physics.add.overlap(
      this.player,
      this.gate,
      () => this.handleReachGate(),
      undefined,
      this
    );
  }

  private registerEventBusListeners(): void {
    this.unsubscribers.push(
      gameEvents.on("RESUME_GAME", () => {
        if (this.isGameOver) return;
        this.isPausedByOverlay = false;
        this.physics.resume();
        this.player.anims.resume();
      }),
      gameEvents.on("PAUSE_GAME", () => {
        if (this.isGameOver) return;
        this.isPausedByOverlay = true;
        this.physics.pause();
        this.player.anims.pause();
      }),
      gameEvents.on("RESTART_LEVEL", () => {
        this.scene.restart({
          levelId: this.levelId,
          initialCollectedIds: Array.from(this.collectedItemIds),
        });
      }),
      gameEvents.on("TOUCH_INPUT", (input) => {
        this.touchInput = input;
      })
    );
  }

  private cleanupEventBusListeners(): void {
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
  }

  private handleCollectItem(itemSprite: Phaser.Physics.Arcade.Sprite): void {
    if (this.isPausedByOverlay || this.isGameOver) return;

    const itemId = itemSprite.getData("itemId") as string | undefined;
    if (!itemId) return;

    if (this.visitedItemIdsThisRun.has(itemId)) return;
    this.visitedItemIdsThisRun.add(itemId);

    const badge = itemSprite.getData("badge") as Phaser.GameObjects.Text | undefined;
    if (badge) badge.destroy();

    const glow = itemSprite.getData("glow") as Phaser.GameObjects.Image | undefined;
    if (glow) glow.destroy();

    this.goldEmitter.emitParticleAt(itemSprite.x, itemSprite.y, 18);
    playCollect();
    itemSprite.destroy();

    this.collectedItemIds.add(itemId);
    this.isPausedByOverlay = true;
    this.physics.pause();
    this.player.anims.pause();

    this.emitHudUpdate("Artefak sejarah ditemukan!");
    gameEvents.emit("ITEM_COLLECTED", {
      levelId: this.levelId,
      itemId,
    });
  }

  private handleReachGate(): void {
    if (this.gateTriggered || this.isPausedByOverlay || this.isGameOver) return;

    this.gateTriggered = true;
    this.isPausedByOverlay = true;
    this.physics.pause();
    this.player.anims.pause();
    this.goldEmitter.emitParticleAt(this.gate.x, this.gate.y - 96, 24);

    gameEvents.emit("GATE_REACHED", {
      levelId: this.levelId,
    });

    this.time.delayedCall(600, () => {
      this.gateTriggered = false;
    });
  }

  private handlePlayerHitObstacle(): void {
    if (this.isInvulnerable || this.isPausedByOverlay || this.isGameOver) return;
    this.loseLife("Terkena rintangan batu! Hati-hati saat melompat.");
  }

  private loseLife(reason: string): void {
    playHit();
    this.lives = Math.max(0, this.lives - 1);
    this.emitHudUpdate(reason);

    if (this.lives <= 0) {
      this.isGameOver = true;
      this.isPausedByOverlay = true;
      this.physics.pause();
      this.player.anims.pause();
      gameEvents.emit("GAME_OVER", { levelId: this.levelId });
      return;
    }

    this.respawnAtSafePosition();
  }

  private respawnAtSafePosition(): void {
    this.isInvulnerable = true;
    this.player.setPosition(this.lastSafeX, this.lastSafeY);
    this.player.setVelocity(0, 0);

    this.tweens.add({
      targets: this.player,
      alpha: { from: 0.3, to: 1 },
      duration: 140,
      repeat: 9,
      onComplete: () => {
        this.player.setAlpha(1);
        this.isInvulnerable = false;
      },
    });
  }

  private emitHudUpdate(statusMessage?: string): void {
    gameEvents.emit("HUD_UPDATE", {
      levelId: this.levelId,
      lives: this.lives,
      maxLives: MAX_LIVES,
      collectedItemIds: Array.from(this.collectedItemIds),
      totalItems: this.layout.items.length,
      statusMessage,
    });
  }

  update(_time: number, delta: number): void {
    if (this.keyEsc && Phaser.Input.Keyboard.JustDown(this.keyEsc)) {
      if (!this.isGameOver) {
        this.isPausedByOverlay = !this.isPausedByOverlay;
        if (this.isPausedByOverlay) {
          this.physics.pause();
          this.player.anims.pause();
        } else {
          this.physics.resume();
          this.player.anims.resume();
        }
        gameEvents.emit("PAUSE_TOGGLED", { paused: this.isPausedByOverlay });
      }
      return;
    }

    if (this.isPausedByOverlay || this.isGameOver) return;

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;

    if (onGround) {
      this.coyoteTimerMs = 110;
      const tileIndex = Math.floor(this.player.x / TILE_SIZE);
      if (!this.isGapTile(tileIndex) && !this.isGapTile(tileIndex - 1)) {
        this.lastSafeX = Phaser.Math.Clamp(this.player.x, 80, this.layout.gateX - 180);
        this.lastSafeY = Math.min(this.player.y, GROUND_TOP_Y - 70);
      }

      if (!this.wasOnGround) {
        this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 6);
      }
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - delta);
    }
    this.wasOnGround = onGround;

    const moveLeft =
      this.cursors?.left?.isDown || this.keyA?.isDown || this.touchInput.left;
    const moveRight =
      this.cursors?.right?.isDown || this.keyD?.isDown || this.touchInput.right;

    if (moveLeft && !moveRight) {
      body.setVelocityX(-PLAYER_SPEED);
      this.player.setFlipX(true);
    } else if (moveRight && !moveLeft) {
      body.setVelocityX(PLAYER_SPEED);
      this.player.setFlipX(false);
    } else {
      body.setVelocityX(0);
    }

    const touchJumpJustPressed = this.touchInput.jump && !this.prevTouchJump;
    this.prevTouchJump = this.touchInput.jump;

    const jumpPressed =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keyW) ||
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      touchJumpJustPressed;

    if (jumpPressed && this.coyoteTimerMs > 0) {
      body.setVelocityY(PLAYER_JUMP_VELOCITY);
      this.coyoteTimerMs = 0;
      playJump();
      this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 8);
    }

    if (!onGround) {
      this.player.play("player-jump", true);
    } else if (Math.abs(body.velocity.x) > 10) {
      this.player.play("player-run", true);
    } else {
      this.player.play("player-idle", true);
    }

    this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.28;

    if (this.player.y > GAME_HEIGHT + 60) {
      this.loseLife("Terjatuh ke celah! Kembali ke posisi aman.");
    }
  }
}
