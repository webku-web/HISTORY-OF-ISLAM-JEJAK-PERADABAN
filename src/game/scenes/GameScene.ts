import Phaser from "phaser";
import {
  getLevelCurriculum,
  type LevelCurriculumData,
  type NpcData,
} from "@/data/curriculum";
import { GAME_HEIGHT } from "@/game/config";
import {
  gameEvents,
  type NearbyInteractable,
  type TouchInputState,
} from "@/game/events";
import {
  getLevelLayout,
  GROUND_TOP_Y,
  PLATFORM_HEIGHT,
  PLATFORM_WIDTH,
  TILE_SIZE,
  type LevelLayout,
  type PropType,
} from "@/game/levelsLayout";
import {
  playCheckpoint,
  playCollect,
  playHit,
  playJump,
  playSwitch,
} from "@/lib/audio";

const PLAYER_SCALE = 0.5;
const PLAYER_SPEED = 310;
const PLAYER_JUMP_VELOCITY = -650;
const MAX_LIVES = 3;
const NPC_INTERACT_RADIUS = 95;
const GATE_INTERACT_RADIUS = 115;
const COYOTE_TIME_MS = 100;
const JUMP_BUFFER_MS = 120;
const CRUMBLE_SHAKE_MS = 750;
const CRUMBLE_RESPAWN_MS = 2500;
const SWITCH_DEFAULT_DURATION_MS = 6000;

// Explicit depth layers for clear figure-ground separation
const DEPTH_BG = 0;
const DEPTH_DIM_OVERLAY = 1;
const DEPTH_ATMO_BACK = 2.5;
const DEPTH_PROPS_SUPPORTS = 3;
const DEPTH_GROUND = 5;
const DEPTH_ROCK_SHADOW = 5.5;
const DEPTH_GATE_GLOW = 5.5;
const DEPTH_OBSTACLE_GATE = 6;
const DEPTH_NPC = 7;
const DEPTH_ITEM_GLOW = 7;
const DEPTH_ITEM = 8;
const DEPTH_ATMO_FRONT = 9;
const DEPTH_PLAYER = 10;
const DEPTH_PARTICLES_TEXT = 12;

export interface GameSceneInitData {
  levelId?: number;
  initialCollectedIds?: string[];
  initialTalkedNpcIds?: string[];
}

interface NpcEntity {
  data: NpcData;
  sprite: Phaser.GameObjects.Image;
  badge: Phaser.GameObjects.Text;
  prompt: Phaser.GameObjects.Text;
}

interface KineticPlatformEntity {
  sprite: Phaser.Physics.Arcade.Sprite;
  body: Phaser.Physics.Arcade.Body;
  startX: number;
  startY: number;
  rangeX: number;
  rangeY: number;
  angularSpeed: number;
  phase: number;
  dx: number;
  dy: number;
  ropeGraphics?: Phaser.GameObjects.Graphics;
  ropeTopY?: number;
}

interface CrumblingPlatformEntity {
  sprite: Phaser.Physics.Arcade.Sprite;
  crackOverlay: Phaser.GameObjects.Image;
  baseX: number;
  baseY: number;
  state: "idle" | "shaking" | "gone";
  timerMs: number;
}

interface SwitchBridgeEntity {
  switchSprite: Phaser.GameObjects.Image;
  switchX: number;
  durationMs: number;
  activeRemainingMs: number;
  bridgeTiles: Phaser.Physics.Arcade.Sprite[];
}

interface CheckpointEntity {
  x: number;
  sprite: Phaser.GameObjects.Image;
  glow?: Phaser.GameObjects.Image;
  activated: boolean;
}

export class GameScene extends Phaser.Scene {
  private levelId = 1;
  private levelData!: LevelCurriculumData;
  private layout!: LevelLayout;

  private bgTile!: Phaser.GameObjects.TileSprite;
  private dimOverlay!: Phaser.GameObjects.Rectangle;
  private player!: Phaser.Physics.Arcade.Sprite;
  private groundGroup!: Phaser.Physics.Arcade.StaticGroup;
  private rockGroup!: Phaser.Physics.Arcade.StaticGroup;
  private itemGroup!: Phaser.Physics.Arcade.Group;
  private gate!: Phaser.Physics.Arcade.Sprite;
  private gateGlow!: Phaser.GameObjects.Image;
  private gatePrompt!: Phaser.GameObjects.Text;
  private gateHintBadge?: Phaser.GameObjects.Text;

  private npcEntities: NpcEntity[] = [];
  private kineticPlatforms: KineticPlatformEntity[] = [];
  private ridingPlatform: KineticPlatformEntity | null = null;
  private ridingOffsetX = 0;
  private crumblingEntities: CrumblingPlatformEntity[] = [];
  private switchBridgeEntities: SwitchBridgeEntity[] = [];
  private checkpointEntities: CheckpointEntity[] = [];

  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private goldEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkleDustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private keyM!: Phaser.Input.Keyboard.Key;
  private keyEsc!: Phaser.Input.Keyboard.Key;

  private touchInput: TouchInputState = { left: false, right: false, jump: false };
  private prevTouchJump = false;

  private lives = MAX_LIVES;
  private collectedItemIds = new Set<string>();
  private initiallyCollectedIds = new Set<string>();
  private visitedItemIdsThisRun = new Set<string>();
  private talkedNpcIds = new Set<string>();

  private respawnX = 120;
  private respawnY = GROUND_TOP_Y - 62;
  private isInvulnerable = false;
  private isPausedByOverlay = false;
  private isGameOver = false;
  private isGateOpenVisual = false;
  private wasOnGround = false;
  private coyoteTimerMs = 0;
  private jumpBufferTimerMs = 0;
  private lastEmittedProgress = -1;
  private lastGateHintTime = 0;

  private currentNearby: NearbyInteractable | null = null;
  private unsubscribers: Array<() => void> = [];

  constructor() {
    super({ key: "GameScene" });
  }

  init(data?: GameSceneInitData): void {
    const registryLevel = this.game.registry.get("levelId") as number | undefined;
    const registryCollected = this.game.registry.get("initialCollectedIds") as
      | string[]
      | undefined;
    const registryTalked = this.game.registry.get("initialTalkedNpcIds") as
      | string[]
      | undefined;

    this.levelId = data?.levelId ?? registryLevel ?? 1;
    this.levelData = getLevelCurriculum(this.levelId);
    this.layout = getLevelLayout(this.levelId);

    const levelArtifactIds = new Set(this.levelData.artifacts.map((a) => a.id));
    const savedCollected = (data?.initialCollectedIds ?? registryCollected ?? []).filter(
      (id) => levelArtifactIds.has(id)
    );
    const levelNpcIds = new Set(this.levelData.npcs.map((n) => n.id));
    const savedTalked = (data?.initialTalkedNpcIds ?? registryTalked ?? []).filter((id) =>
      levelNpcIds.has(id)
    );

    this.collectedItemIds = new Set(savedCollected);
    this.initiallyCollectedIds = new Set(savedCollected);
    this.visitedItemIdsThisRun = new Set();
    this.talkedNpcIds = new Set(savedTalked);
    this.npcEntities = [];
    this.kineticPlatforms = [];
    this.ridingPlatform = null;
    this.ridingOffsetX = 0;
    this.crumblingEntities = [];
    this.switchBridgeEntities = [];
    this.checkpointEntities = [];

    this.lives = MAX_LIVES;
    this.respawnX = 120;
    this.respawnY = GROUND_TOP_Y - 62;
    this.isInvulnerable = false;
    this.isPausedByOverlay = false;
    this.isGameOver = false;
    this.isGateOpenVisual = false;
    this.wasOnGround = false;
    this.coyoteTimerMs = 0;
    this.jumpBufferTimerMs = 0;
    this.lastEmittedProgress = -1;
    this.lastGateHintTime = 0;
    this.currentNearby = null;
    this.touchInput = { left: false, right: false, jump: false };
    this.prevTouchJump = false;
  }

  preload(): void {
    gameEvents.emit("LOAD_PROGRESS", { percent: 10 });
    this.load.on("progress", (value: number) => {
      const percent = Math.min(95, Math.max(10, Math.round(value * 95)));
      gameEvents.emit("LOAD_PROGRESS", { percent });
    });

    const loadImgSafe = (key: string, path: string) => {
      if (!this.textures.exists(key)) {
        this.load.image(key, path);
      }
    };

    if (!this.textures.exists("player")) {
      this.load.spritesheet("player", "/assets/characters/player-sheet.png", {
        frameWidth: 256,
        frameHeight: 256,
      });
    }

    // Dynamic background for current level (1..5)
    loadImgSafe(this.levelData.backgroundKey, this.levelData.backgroundPath);

    // Core environment assets
    loadImgSafe("ground-top-raw", "/assets/tiles/ground-top.png");
    loadImgSafe("ground-fill-raw", "/assets/tiles/ground-fill.png");
    loadImgSafe("platform-raw", "/assets/tiles/platform.png");
    loadImgSafe("rock-raw", "/assets/obstacles/rock.png");
    loadImgSafe("knowledge-gate-raw", "/assets/structures/knowledge-gate.png");
    loadImgSafe(
      "knowledge-gate-open-raw",
      "/assets/structures/knowledge-gate-open.png"
    );

    // Decorative props
    loadImgSafe("prop-pillar-raw", "/assets/props/prop-pillar.png");
    loadImgSafe("prop-lantern-raw", "/assets/props/prop-lantern.png");
    loadImgSafe("prop-crate-raw", "/assets/props/prop-crate.png");
    loadImgSafe("prop-plant-raw", "/assets/props/prop-plant.png");

    // 3 Dynamic artifacts for current level
    this.levelData.artifacts.forEach((artifact) => {
      loadImgSafe(`item-raw-${artifact.assetKey}`, artifact.imagePath);
    });

    // 2 Dynamic NPC sprites for current level
    this.levelData.npcs.forEach((npc) => {
      loadImgSafe(`${npc.spriteKey}-raw`, npc.spritePath);
    });
  }

  create(): void {
    this.createProceduralTextures();
    this.createTightCroppedTextures();
    this.createAnimations();

    const worldWidth = this.layout.worldWidth;
    const viewWidth = this.scale.width;
    const bgImg = this.textures
      .get(this.levelData.backgroundKey)
      .getSourceImage() as HTMLImageElement | null;
    const texHeight = bgImg?.height || 1530;
    const bgScale = GAME_HEIGHT / texHeight;

    // 1. Dynamic Full-Width Parallax Background (depth 0)
    this.bgTile = this.add
      .tileSprite(0, 0, viewWidth, GAME_HEIGHT, this.levelData.backgroundKey)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setTileScale(bgScale, bgScale)
      .setDepth(DEPTH_BG);

    // 2. Dynamic Full-Width Atmospheric Dimming Overlay (depth 1)
    const dimAlpha = this.levelId === 3 ? 0.28 : 0.34;
    this.dimOverlay = this.add
      .rectangle(0, 0, viewWidth, GAME_HEIGHT, 0x121c19, dimAlpha)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH_DIM_OVERLAY);

    this.physics.world.setBounds(
      0,
      0,
      worldWidth,
      GAME_HEIGHT + 240,
      true,
      true,
      true,
      false
    );
    this.cameras.main.setBounds(0, 0, worldWidth, GAME_HEIGHT);

    this.buildProps();
    this.buildPlatformSupportPillars();
    this.buildLevelGeometry();
    this.buildMovingPlatforms();
    this.buildVerticalLifts();
    this.buildCrumblingPlatforms();
    this.buildSwitchBridges();
    this.buildCheckpoints();
    this.buildKnowledgeGate();
    this.buildNpcs();
    this.buildCollectibles();
    this.buildPlayer();
    this.buildParticles();
    this.buildAtmosphericParticles();
    this.buildGateHintBadge();
    this.setupInputs();
    this.setupCollisions();
    this.registerEventBusListeners();

    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.scale.on("resize", this.handleResize, this);

    // Unlock Knowledge Gate visually if 3/3 artifacts are already collected
    if (this.collectedItemIds.size >= this.levelData.artifacts.length) {
      this.openKnowledgeGateVisual(false);
    }

    this.emitHudUpdate(
      `Bab ${this.levelId}: Kumpulkan 3 artefak & temui 2 cendekiawan!`
    );

    // Sync initial pause state from registry & notify React after first visual frame renders
    const initialPaused = Boolean(this.game.registry.get("isPaused"));
    this.setModalPaused(initialPaused);
    gameEvents.emit("LOAD_PROGRESS", { percent: 100 });
    this.time.delayedCall(60, () => {
      gameEvents.emit("SCENE_READY", undefined);
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.scale.off("resize", this.handleResize, this);
      this.cleanupEventBusListeners();
    });
    this.events.once(Phaser.Scenes.Events.DESTROY, () => {
      this.scale.off("resize", this.handleResize, this);
      this.cleanupEventBusListeners();
    });
  }

  private handleResize = (gameSize: Phaser.Structs.Size): void => {
    const w = gameSize.width;
    if (this.bgTile) {
      this.bgTile.setSize(w, GAME_HEIGHT);
    }
    if (this.dimOverlay) {
      this.dimOverlay.setSize(w, GAME_HEIGHT);
    }
    if (this.gateHintBadge) {
      this.gateHintBadge.setX(w - 24);
    }
    if (this.cameras?.main) {
      this.cameras.main.setBounds(0, 0, this.layout.worldWidth, GAME_HEIGHT);
    }
  };

  private cropOpaqueTexture(
    sourceKey: string,
    targetKey: string,
    targetW: number,
    targetH: number,
    preserveAspect: boolean
  ): boolean {
    if (this.textures.exists(targetKey)) return true;
    if (!this.textures.exists(sourceKey)) return false;

    const sourceImg = this.textures
      .get(sourceKey)
      .getSourceImage() as HTMLImageElement | null;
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
      const drawY = Math.round(targetH - drawH);
      ctx.drawImage(
        sourceImg,
        cropX,
        cropY,
        cropW,
        cropH,
        drawX,
        drawY,
        drawW,
        drawH
      );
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
    this.cropOpaqueTexture(
      "knowledge-gate-open-raw",
      "knowledge-gate-open",
      160,
      192,
      true
    );

    this.cropOpaqueTexture("prop-pillar-raw", "prop-pillar", 64, 168, false);
    this.cropOpaqueTexture("prop-lantern-raw", "prop-lantern", 54, 152, true);
    this.cropOpaqueTexture("prop-crate-raw", "prop-crate", 60, 56, true);
    this.cropOpaqueTexture("prop-plant-raw", "prop-plant", 68, 82, true);

    this.levelData.artifacts.forEach((artifact) => {
      this.cropOpaqueTexture(
        `item-raw-${artifact.assetKey}`,
        `item-${artifact.assetKey}`,
        56,
        56,
        true
      );
    });

    this.levelData.npcs.forEach((npc) => {
      this.cropOpaqueTexture(
        `${npc.spriteKey}-raw`,
        npc.spriteKey,
        86,
        92,
        true
      );
    });
  }

  private createProceduralTextures(): void {
    const makeRectTex = (key: string, w: number, h: number, color: number) => {
      if (this.textures.exists(key)) return;
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(color, 1);
      g.fillRect(0, 0, w, h);
      g.generateTexture(key, w, h);
      g.destroy();
    };

    makeRectTex("particle-dust", 4, 4, 0xe8d9b7);
    makeRectTex("particle-gold", 4, 4, 0xd5a64a);
    makeRectTex("atmo-warm", 3, 3, 0xe8d9b7);
    makeRectTex("atmo-star", 3, 3, 0xfde68a);
    makeRectTex("atmo-blue", 3, 3, 0x93c5fd);
    makeRectTex("atmo-leaf", 4, 3, 0x6ee7b7);
    makeRectTex("atmo-dusk", 3, 3, 0xf59e0b);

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

    if (!this.textures.exists("glow-lantern")) {
      const gLantern = this.make.graphics({ x: 0, y: 0 });
      gLantern.fillStyle(0xfde68a, 0.12);
      gLantern.fillCircle(40, 40, 38);
      gLantern.fillStyle(0xfbbf24, 0.18);
      gLantern.fillCircle(40, 40, 22);
      gLantern.generateTexture("glow-lantern", 80, 80);
      gLantern.destroy();
    }

    if (!this.textures.exists("item-fallback")) {
      const gFallback = this.make.graphics({ x: 0, y: 0 });
      gFallback.fillStyle(0x123b32, 1);
      gFallback.fillRoundedRect(4, 4, 48, 48, 8);
      gFallback.lineStyle(3, 0xd5a64a, 1);
      gFallback.strokeRoundedRect(4, 4, 48, 48, 8);
      gFallback.fillStyle(0xd5a64a, 1);
      gFallback.fillRect(18, 18, 20, 20);
      gFallback.generateTexture("item-fallback", 56, 56);
      gFallback.destroy();
    }

    if (!this.textures.exists("switch-off")) {
      const gSwOff = this.make.graphics({ x: 0, y: 0 });
      gSwOff.fillStyle(0x704b35, 1);
      gSwOff.fillRect(0, 6, 48, 8);
      gSwOff.fillStyle(0xa88948, 1);
      gSwOff.fillRect(6, 2, 36, 5);
      gSwOff.lineStyle(2, 0x081915, 1);
      gSwOff.strokeRect(1, 6, 46, 7);
      gSwOff.generateTexture("switch-off", 48, 14);
      gSwOff.destroy();
    }

    if (!this.textures.exists("switch-on")) {
      const gSwOn = this.make.graphics({ x: 0, y: 0 });
      gSwOn.fillStyle(0x704b35, 1);
      gSwOn.fillRect(0, 7, 48, 7);
      gSwOn.fillStyle(0xf7dc88, 1);
      gSwOn.fillRect(6, 4, 36, 4);
      gSwOn.lineStyle(2, 0xd5a64a, 1);
      gSwOn.strokeRect(1, 7, 46, 6);
      gSwOn.generateTexture("switch-on", 48, 14);
      gSwOn.destroy();
    }

    if (!this.textures.exists("crumble-cracks")) {
      const gCracks = this.make.graphics({ x: 0, y: 0 });
      gCracks.lineStyle(2, 0x3b2618, 0.85);
      gCracks.beginPath();
      gCracks.moveTo(24, 4);
      gCracks.lineTo(34, 15);
      gCracks.lineTo(29, 28);
      gCracks.moveTo(64, 3);
      gCracks.lineTo(58, 16);
      gCracks.lineTo(70, 26);
      gCracks.lineTo(66, 34);
      gCracks.moveTo(98, 5);
      gCracks.lineTo(92, 18);
      gCracks.lineTo(102, 30);
      gCracks.strokePath();
      gCracks.generateTexture("crumble-cracks", 128, 38);
      gCracks.destroy();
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
      (gap) =>
        tileIndex >= gap.startTile && tileIndex < gap.startTile + gap.lengthTiles
    );
  }

  private buildProps(): void {
    const textureMap: Record<PropType, string> = {
      lantern: "prop-lantern",
      crate: "prop-crate",
      plant: "prop-plant",
    };

    const propTint = this.levelData.ambientTint;

    this.layout.props.forEach((prop, idx) => {
      const yPos = GROUND_TOP_Y + 2;
      const key = textureMap[prop.type];

      this.add
        .image(prop.x, yPos, key)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_PROPS_SUPPORTS)
        .setAlpha(0.75)
        .setTint(propTint);

      if (prop.type === "lantern") {
        const lanternGlow = this.add
          .image(prop.x, yPos - 126, "glow-lantern")
          .setDepth(DEPTH_PROPS_SUPPORTS)
          .setAlpha(0.55)
          .setScale(1.0);

        this.tweens.add({
          targets: lanternGlow,
          alpha: { from: 0.35, to: 0.65 },
          scale: { from: 0.92, to: 1.12 },
          duration: 1400 + (idx % 3) * 220,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });
      }
    });
  }

  private buildPlatformSupportPillars(): void {
    const pillarTint = this.levelData.ambientTint;

    this.layout.platforms.forEach((plat) => {
      const candidates = [plat.x, plat.x - 56, plat.x + 56];
      const supportX = candidates.find((cx) => {
        const tileIdx = Math.floor(cx / TILE_SIZE);
        const overPit = this.isGapTile(tileIdx);
        const nearRock = this.layout.rocks.some((r) => Math.abs(r.x - cx) < 58);
        return !overPit && !nearRock;
      });

      if (supportX === undefined) return;

      const platUndersideY = plat.y + PLATFORM_HEIGHT / 2;
      const pillarHeight = Math.max(48, GROUND_TOP_Y - platUndersideY + 10);

      this.add
        .image(supportX, GROUND_TOP_Y + 2, "prop-pillar")
        .setOrigin(0.5, 1)
        .setDisplaySize(54, pillarHeight)
        .setDepth(DEPTH_PROPS_SUPPORTS)
        .setAlpha(0.85)
        .setTint(pillarTint);
    });
  }

  private buildLevelGeometry(): void {
    this.groundGroup = this.physics.add.staticGroup();
    this.rockGroup = this.physics.add.staticGroup();

    // Subtle ground tint blended with ambientTint per level
    const tileTint =
      this.levelId === 3
        ? 0xb8c6db
        : this.levelId === 5
          ? 0xe8c9ba
          : 0xf4ece0;

    for (let i = 0; i < this.layout.totalTiles; i++) {
      if (this.isGapTile(i)) continue;

      const centerX = i * TILE_SIZE + TILE_SIZE / 2;
      const topTile = this.groundGroup.create(
        centerX,
        GROUND_TOP_Y + TILE_SIZE / 2,
        "ground-top"
      ) as Phaser.Physics.Arcade.Sprite;
      topTile
        .setDepth(DEPTH_GROUND)
        .setDisplaySize(TILE_SIZE, TILE_SIZE)
        .setTint(tileTint)
        .refreshBody();

      this.add
        .image(centerX, GROUND_TOP_Y + TILE_SIZE + TILE_SIZE / 2, "ground-fill")
        .setDisplaySize(TILE_SIZE, TILE_SIZE)
        .setTint(tileTint)
        .setDepth(DEPTH_GROUND);
    }

    this.layout.platforms.forEach((plat) => {
      const platW = plat.width ?? PLATFORM_WIDTH;
      const tile = this.groundGroup.create(
        plat.x,
        plat.y,
        "platform"
      ) as Phaser.Physics.Arcade.Sprite;
      tile
        .setDepth(DEPTH_GROUND)
        .setDisplaySize(platW, PLATFORM_HEIGHT)
        .setTint(tileTint)
        .refreshBody();
    });

    this.layout.rocks.forEach((rockDef) => {
      this.add
        .ellipse(rockDef.x, GROUND_TOP_Y + 2, 56, 12, 0x050d0b, 0.6)
        .setDepth(DEPTH_ROCK_SHADOW);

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

      const body = rock.body as Phaser.Physics.Arcade.StaticBody;
      body.setSize(42, 34, true);
      body.position.y += 9;
    });
  }

  private buildMovingPlatforms(): void {
    this.layout.movingPlatforms.forEach((def) => {
      const w = def.width ?? 152;
      const startX = (def.minX + def.maxX) / 2;
      const rangeX = Math.max(1, (def.maxX - def.minX) / 2);
      const angularSpeed = def.speed / rangeX;
      const clampedOffset = Phaser.Math.Clamp((def.x - startX) / rangeX, -1, 1);
      const basePhase = Math.asin(clampedOffset);
      const initialPhase = def.startDir === -1 ? Math.PI - basePhase : basePhase;

      const sprite = this.physics.add
        .sprite(def.x, def.y, "platform")
        .setDisplaySize(w, 40)
        .setTint(0xfff2cc)
        .setDepth(DEPTH_GROUND);

      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setFriction(0, 0);
      body.setVelocity(0, 0);
      body.moves = false;
      // One-way top collision so player can jump through from underneath cleanly
      body.checkCollision.up = true;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;

      this.kineticPlatforms.push({
        sprite,
        body,
        startX,
        startY: def.y,
        rangeX,
        rangeY: 0,
        angularSpeed,
        phase: initialPhase,
        dx: 0,
        dy: 0,
      });
    });
  }

  private buildVerticalLifts(): void {
    this.layout.verticalLifts.forEach((def) => {
      const w = def.width ?? 144;
      const startY = (def.minY + def.maxY) / 2;
      const rangeY = Math.max(1, (def.maxY - def.minY) / 2);
      const angularSpeed = def.speed / rangeY;
      const initialY = def.startY ?? def.maxY;
      const clampedOffset = Phaser.Math.Clamp((initialY - startY) / rangeY, -1, 1);
      // Start heading upward from initialY
      const initialPhase = Math.PI - Math.asin(clampedOffset);

      const ropeGraphics = this.add.graphics().setDepth(DEPTH_PROPS_SUPPORTS);
      const ropeTopY = def.minY - 60;

      // Decorative pulley top anchor
      this.add
        .rectangle(def.x, def.minY - 64, 24, 10, 0x704b35)
        .setStrokeStyle(2, 0xd5a64a)
        .setDepth(DEPTH_PROPS_SUPPORTS);

      const sprite = this.physics.add
        .sprite(def.x, initialY, "platform")
        .setDisplaySize(w, 40)
        .setTint(0xe8d9b7)
        .setDepth(DEPTH_GROUND);

      const body = sprite.body as Phaser.Physics.Arcade.Body;
      body.setAllowGravity(false);
      body.setImmovable(true);
      body.setFriction(0, 0);
      body.setVelocity(0, 0);
      body.moves = false;
      // One-way top collision so player never gets pinched under or beside lift
      body.checkCollision.up = true;
      body.checkCollision.down = false;
      body.checkCollision.left = false;
      body.checkCollision.right = false;

      const entity: KineticPlatformEntity = {
        sprite,
        body,
        startX: def.x,
        startY,
        rangeX: 0,
        rangeY,
        angularSpeed,
        phase: initialPhase,
        dx: 0,
        dy: 0,
        ropeGraphics,
        ropeTopY,
      };
      this.drawLiftRope(entity);
      this.kineticPlatforms.push(entity);
    });
  }

  private drawLiftRope(lift: KineticPlatformEntity): void {
    if (!lift.ropeGraphics || lift.ropeTopY === undefined) return;
    lift.ropeGraphics.clear();
    lift.ropeGraphics.lineStyle(3, 0x704b35, 0.85);
    lift.ropeGraphics.beginPath();
    lift.ropeGraphics.moveTo(lift.sprite.x, lift.ropeTopY);
    lift.ropeGraphics.lineTo(lift.sprite.x, lift.sprite.y - 18);
    lift.ropeGraphics.strokePath();
  }

  private buildCrumblingPlatforms(): void {
    this.crumblingEntities = [];
    this.layout.crumblingPlatforms.forEach((def) => {
      const w = def.width ?? 128;
      const sprite = this.physics.add
        .staticSprite(def.x, def.y, "platform")
        .setDisplaySize(w, 40)
        .setTint(0xc9b393)
        .setDepth(DEPTH_GROUND);
      sprite.refreshBody();

      const crackOverlay = this.add
        .image(def.x, def.y, "crumble-cracks")
        .setDisplaySize(w, 38)
        .setDepth(DEPTH_GROUND + 0.1)
        .setAlpha(0.85);

      this.crumblingEntities.push({
        sprite,
        crackOverlay,
        baseX: def.x,
        baseY: def.y,
        state: "idle",
        timerMs: 0,
      });
    });
  }

  private buildSwitchBridges(): void {
    this.switchBridgeEntities = [];
    this.layout.switchBridges.forEach((def) => {
      const switchSprite = this.add
        .image(def.switchX, GROUND_TOP_Y + 1, "switch-off")
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_OBSTACLE_GATE);

      const bridgeTiles = def.bridgeTiles.map((tileDef) => {
        const w = tileDef.width ?? 144;
        const tile = this.physics.add
          .staticSprite(tileDef.x, tileDef.y, "platform")
          .setDisplaySize(w, 36)
          .setTint(0xf7dc88)
          .setAlpha(0.18)
          .setDepth(DEPTH_GROUND);
        tile.refreshBody();
        const body = tile.body as Phaser.Physics.Arcade.StaticBody;
        body.enable = false;
        return tile;
      });

      this.switchBridgeEntities.push({
        switchSprite,
        switchX: def.switchX,
        durationMs: def.durationMs ?? SWITCH_DEFAULT_DURATION_MS,
        activeRemainingMs: 0,
        bridgeTiles,
      });
    });
  }

  private buildCheckpoints(): void {
    this.checkpointEntities = [];
    this.layout.checkpoints.forEach((cp) => {
      const sprite = this.add
        .image(cp.x, GROUND_TOP_Y + 2, "prop-lantern")
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_OBSTACLE_GATE - 0.2)
        .setAlpha(0.7)
        .setTint(0x8e8577);

      this.checkpointEntities.push({
        x: cp.x,
        sprite,
        activated: false,
      });
    });
  }

  private buildNpcs(): void {
    this.npcEntities = [];

    this.levelData.npcs.forEach((npc) => {
      const worldX = Math.round(this.layout.playableWidth * npc.worldXRatio);
      const yPos = GROUND_TOP_Y + 2;

      // Ground contact shadow
      this.add
        .ellipse(worldX, GROUND_TOP_Y + 2, 48, 10, 0x050d0b, 0.45)
        .setDepth(DEPTH_ROCK_SHADOW);

      const sprite = this.add
        .image(worldX, yPos, npc.spriteKey)
        .setOrigin(0.5, 1)
        .setDepth(DEPTH_NPC);

      // Gentle idle breathing animation
      this.tweens.add({
        targets: sprite,
        scaleY: { from: 1, to: 1.03 },
        duration: 1100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      const talked = this.talkedNpcIds.has(npc.id);
      const badge = this.add
        .text(worldX, yPos - 104, talked ? "✓" : "!", {
          fontFamily: "Silkscreen, monospace",
          fontSize: "13px",
          color: talked ? "#E8D9B7" : "#081915",
          backgroundColor: talked ? "#166534" : "#D5A64A",
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(DEPTH_PARTICLES_TEXT);

      this.tweens.add({
        targets: badge,
        y: yPos - 110,
        duration: 850,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut",
      });

      const prompt = this.add
        .text(worldX, yPos - 134, `[E] Bicara: ${npc.name}`, {
          fontFamily: "Silkscreen, monospace",
          fontSize: "10px",
          color: "#E8D9B7",
          backgroundColor: "#123B32",
          padding: { x: 7, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(DEPTH_PARTICLES_TEXT)
        .setVisible(false);

      this.npcEntities.push({ data: npc, sprite, badge, prompt });
    });
  }

  private buildKnowledgeGate(): void {
    this.gateGlow = this.add
      .image(this.layout.gateX, GROUND_TOP_Y - 96, "glow-gold")
      .setScale(2.2)
      .setAlpha(0.25)
      .setDepth(DEPTH_GATE_GLOW);

    this.gate = this.physics.add
      .sprite(this.layout.gateX, GROUND_TOP_Y, "knowledge-gate")
      .setOrigin(0.5, 1)
      .setAlpha(0.72)
      .setDepth(DEPTH_OBSTACLE_GATE)
      .setDisplaySize(160, 192);

    const gateBody = this.gate.body as Phaser.Physics.Arcade.Body;
    gateBody.setAllowGravity(false);
    gateBody.setImmovable(true);
    gateBody.setSize(110, 170);
    gateBody.setOffset(25, 22);

    this.add
      .text(this.layout.gateX, GROUND_TOP_Y - 208, "KNOWLEDGE GATE", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "11px",
        color: "#D5A64A",
        backgroundColor: "#123B32",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH_PARTICLES_TEXT);

    this.gatePrompt = this.add
      .text(this.layout.gateX, GROUND_TOP_Y - 236, "[E] Masuki Knowledge Gate", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "10px",
        color: "#081915",
        backgroundColor: "#D5A64A",
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH_PARTICLES_TEXT)
      .setVisible(false);
  }

  private openKnowledgeGateVisual(withEffect: boolean): void {
    if (this.isGateOpenVisual) return;
    this.isGateOpenVisual = true;

    this.gate.setAlpha(1);
    if (this.textures.exists("knowledge-gate-open")) {
      this.gate.setTexture("knowledge-gate-open");
      this.gate.setDisplaySize(160, 192);
    }

    this.tweens.add({
      targets: this.gateGlow,
      scale: { from: 2.15, to: 2.6 },
      alpha: { from: 0.65, to: 1 },
      duration: 1400,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

    if (withEffect) {
      this.goldEmitter.emitParticleAt(this.gate.x, this.gate.y - 96, 28);
      this.sparkleDustEmitter.emitParticleAt(this.gate.x, this.gate.y - 96, 14);
      this.cameras.main.flash(220, 213, 166, 74, false);
    }
  }

  private buildCollectibles(): void {
    this.itemGroup = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });

    this.layout.items.forEach((placement, index) => {
      const artifact = this.levelData.artifacts[placement.artifactIndex];
      if (!artifact) return;

      const requestedKey = `item-${artifact.assetKey}`;
      const textureKey = this.textures.exists(requestedKey)
        ? requestedKey
        : "item-fallback";

      const glow = this.add
        .image(placement.x, placement.y, "glow-gold")
        .setDepth(DEPTH_ITEM_GLOW)
        .setScale(0.95);

      const itemSprite = this.itemGroup.create(
        placement.x,
        placement.y,
        textureKey
      ) as Phaser.Physics.Arcade.Sprite;

      itemSprite.setDepth(DEPTH_ITEM).setDisplaySize(54, 54);
      itemSprite.setData("itemId", artifact.id);
      itemSprite.setData("glow", glow);

      const alreadySaved = this.initiallyCollectedIds.has(artifact.id);
      if (alreadySaved) {
        itemSprite.setAlpha(0.8);
        glow.setAlpha(0.55);
        const badge = this.add
          .text(placement.x, placement.y - 42, "TERKUMPUL", {
            fontFamily: "Silkscreen, monospace",
            fontSize: "9px",
            color: "#D5A64A",
            backgroundColor: "#123B32",
            padding: { x: 4, y: 2 },
          })
          .setOrigin(0.5)
          .setDepth(DEPTH_PARTICLES_TEXT);
        itemSprite.setData("badge", badge);
      }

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
    // At scale 0.50, 184px opaque height -> 92px visual height (matches 92px NPC height).
    // With origin (0.5, 0.5), offsetY=38 + height=184 = 222 (exact bottom of shoes in 256x256 frame).
    // Spawn just above GROUND_TOP_Y so player settles flush onto ground immediately.
    this.player = this.physics.add
      .sprite(120, GROUND_TOP_Y - 58, "player", 0)
      .setScale(PLAYER_SCALE)
      .setDepth(DEPTH_PLAYER)
      .setCollideWorldBounds(true);

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    body.setSize(68, 184);
    body.setOffset(94, 38);
    body.allowGravity = true;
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
      speed: { min: 55, max: 170 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.9, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 580,
      gravityY: 160,
      emitting: false,
    });
    this.goldEmitter.setDepth(DEPTH_PARTICLES_TEXT);

    this.sparkleDustEmitter = this.add.particles(0, 0, "particle-dust", {
      speed: { min: 45, max: 140 },
      angle: { min: 0, max: 360 },
      scale: { start: 1.6, end: 0 },
      alpha: { start: 0.95, end: 0 },
      lifespan: 520,
      gravityY: 120,
      emitting: false,
    });
    this.sparkleDustEmitter.setDepth(DEPTH_PARTICLES_TEXT);

    const gateAmbient = this.add.particles(
      this.layout.gateX,
      GROUND_TOP_Y - 90,
      "particle-gold",
      {
        x: { min: -55, max: 55 },
        y: { min: -70, max: 60 },
        speedY: { min: -38, max: -14 },
        scale: { start: 1.2, end: 0 },
        alpha: { start: 0.65, end: 0 },
        lifespan: 1450,
        frequency: 240,
      }
    );
    gateAmbient.setDepth(DEPTH_PARTICLES_TEXT);
  }

  private buildAtmosphericParticles(): void {
    const viewW = Math.max(this.scale.width, 1280);

    if (this.levelId === 1 || this.levelId === 4) {
      const sunDust = this.add.particles(0, 0, "atmo-warm", {
        x: { min: 0, max: viewW },
        y: { min: 20, max: GAME_HEIGHT - 140 },
        speedX: { min: 10, max: 26 },
        speedY: { min: 6, max: 16 },
        scale: { start: 1.3, end: 0.4 },
        alpha: { start: 0.45, end: 0 },
        lifespan: 4200,
        frequency: 190,
      });
      sunDust.setScrollFactor(0.35).setDepth(DEPTH_ATMO_BACK);
      return;
    }

    if (this.levelId === 2) {
      const leaves = this.add.particles(0, 0, "atmo-leaf", {
        x: { min: 60, max: viewW + 80 },
        y: { min: 20, max: GAME_HEIGHT - 180 },
        speedX: { min: -26, max: -10 },
        speedY: { min: 12, max: 28 },
        scale: { start: 1.4, end: 0.7 },
        alpha: { start: 0.55, end: 0 },
        lifespan: 3800,
        frequency: 220,
      });
      leaves.setScrollFactor(0.4).setDepth(DEPTH_ATMO_FRONT);
      return;
    }

    if (this.levelId === 3) {
      const nightGold = this.add.particles(0, 0, "atmo-star", {
        x: { min: 0, max: viewW },
        y: { min: 30, max: GAME_HEIGHT - 160 },
        speedX: { min: -10, max: 10 },
        speedY: { min: -12, max: 12 },
        scale: { start: 1.3, end: 0.2 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 2600,
        frequency: 200,
      });
      nightGold.setScrollFactor(0.3).setDepth(DEPTH_ATMO_BACK);

      const nightBlue = this.add.particles(0, 0, "atmo-blue", {
        x: { min: 0, max: viewW },
        y: { min: 20, max: GAME_HEIGHT - 220 },
        speedX: { min: -8, max: 8 },
        speedY: { min: -8, max: 8 },
        scale: { start: 1.1, end: 0.2 },
        alpha: { start: 0.65, end: 0 },
        lifespan: 3000,
        frequency: 260,
      });
      nightBlue.setScrollFactor(0.25).setDepth(DEPTH_ATMO_BACK);
      return;
    }

    // Level 5 (Senja Peradaban): warm amber dusk particles
    const duskEmbers = this.add.particles(0, 0, "atmo-dusk", {
      x: { min: 0, max: viewW },
      y: { min: 60, max: GAME_HEIGHT - 140 },
      speedX: { min: -18, max: 12 },
      speedY: { min: -14, max: 8 },
      scale: { start: 1.2, end: 0.2 },
      alpha: { start: 0.55, end: 0 },
      lifespan: 3600,
      frequency: 210,
    });
    duskEmbers.setScrollFactor(0.35).setDepth(DEPTH_ATMO_BACK);
  }

  private buildGateHintBadge(): void {
    this.gateHintBadge = this.add
      .text(this.scale.width - 24, GAME_HEIGHT / 2 - 40, "Menuju Knowledge Gate ->", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#081915",
        backgroundColor: "#D5A64A",
        padding: { x: 10, y: 6 },
      })
      .setOrigin(1, 0.5)
      .setScrollFactor(0)
      .setDepth(DEPTH_PARTICLES_TEXT)
      .setVisible(false);

    this.tweens.add({
      targets: this.gateHintBadge,
      alpha: { from: 0.55, to: 1 },
      duration: 750,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });
  }

  private playSquashStretch(scaleXMult: number, scaleYMult: number): void {
    this.tweens.add({
      targets: this.player,
      scaleX: PLAYER_SCALE * scaleXMult,
      scaleY: PLAYER_SCALE * scaleYMult,
      duration: 95,
      yoyo: true,
      ease: "Quad.easeOut",
      onComplete: () => {
        if (this.player?.active) {
          this.player.setScale(PLAYER_SCALE);
        }
      },
    });
  }

  private setupInputs(): void {
    const keyboard = this.input.keyboard;
    if (!keyboard) return;

    this.cursors = keyboard.createCursorKeys();
    this.keyA = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyE = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.keyEnter = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    this.keyM = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
    this.keyEsc = keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ESC);
  }

  private setupCollisions(): void {
    this.physics.add.collider(this.player, this.groundGroup);

    this.kineticPlatforms.forEach((plat) => {
      this.physics.add.collider(
        this.player,
        plat.sprite,
        () => {
          const pBody = this.player.body as Phaser.Physics.Arcade.Body;
          if (
            this.ridingPlatform !== plat &&
            pBody.velocity.y >= 0 &&
            pBody.bottom <= plat.body.top + 20 &&
            pBody.right > plat.body.left + 3 &&
            pBody.left < plat.body.right - 3
          ) {
            this.ridingPlatform = plat;
            this.ridingOffsetX = this.player.x - plat.sprite.x;
            pBody.allowGravity = false;
            pBody.setVelocity(0, 0);
          }
        },
        () => {
          // Skip redundant Arcade Physics separation/friction while locked to this platform
          if (this.ridingPlatform === plat) return false;
          const pBody = this.player.body as Phaser.Physics.Arcade.Body;
          return pBody.velocity.y >= 0 && pBody.bottom <= plat.body.top + 20;
        },
        this
      );
    });

    this.crumblingEntities.forEach((crumble) => {
      this.physics.add.collider(this.player, crumble.sprite, () => {
        if (crumble.state !== "idle") return;
        const pBody = this.player.body as Phaser.Physics.Arcade.Body;
        const cBody = crumble.sprite.body as Phaser.Physics.Arcade.StaticBody;
        if (pBody.bottom <= cBody.top + 12) {
          crumble.state = "shaking";
          crumble.timerMs = CRUMBLE_SHAKE_MS;
          this.dustEmitter.emitParticleAt(crumble.baseX, cBody.top, 6);
        }
      });
    });

    this.switchBridgeEntities.forEach((sb) => {
      sb.bridgeTiles.forEach((tile) => {
        this.physics.add.collider(this.player, tile);
      });
    });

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
  }

  private setModalPaused(paused: boolean): void {
    this.isPausedByOverlay = paused;

    if (paused) {
      if (this.player?.body) {
        this.player.setVelocity(0, 0);
      }
      if (this.physics?.world && !this.physics.world.isPaused) {
        this.physics.world.pause();
      }
      if (this.player?.anims) {
        this.player.anims.pause();
      }
      this.touchInput = { left: false, right: false, jump: false };
      this.prevTouchJump = false;
      if (this.input?.keyboard) {
        this.input.keyboard.resetKeys();
        this.input.keyboard.enabled = false;
      }
    } else {
      if (this.isGameOver) return;
      this.touchInput = { left: false, right: false, jump: false };
      this.prevTouchJump = false;
      if (this.input?.keyboard) {
        this.input.keyboard.enabled = true;
        this.input.keyboard.resetKeys();
      }
      if (this.player?.body) {
        (this.player.body as Phaser.Physics.Arcade.Body).allowGravity =
          this.ridingPlatform === null;
      }
      if (this.physics?.world?.isPaused) {
        this.physics.world.resume();
      }
      if (this.player?.anims) {
        this.player.anims.resume();
      }
    }
  }

  private registerEventBusListeners(): void {
    this.unsubscribers.push(
      gameEvents.on("SET_MODAL_PAUSED", ({ paused }) => {
        this.setModalPaused(paused);
      }),
      gameEvents.on("RESUME_GAME", () => {
        this.setModalPaused(false);
      }),
      gameEvents.on("PAUSE_GAME", () => {
        this.setModalPaused(true);
      }),
      gameEvents.on("RESTART_LEVEL", () => {
        this.scene.restart({
          levelId: this.levelId,
          initialCollectedIds: Array.from(this.collectedItemIds),
          initialTalkedNpcIds: Array.from(this.talkedNpcIds),
        });
      }),
      gameEvents.on("TOUCH_INPUT", (input) => {
        this.touchInput = input;
      }),
      gameEvents.on("TRIGGER_INTERACT", () => {
        if (!this.isPausedByOverlay && !this.isGameOver) {
          this.tryInteract();
        }
      }),
      gameEvents.on("NPC_TALKED_UPDATED", ({ npcId }) => {
        this.talkedNpcIds.add(npcId);
        const entity = this.npcEntities.find((e) => e.data.id === npcId);
        if (entity) {
          entity.badge.setText("✓");
          entity.badge.setColor("#E8D9B7");
          entity.badge.setBackgroundColor("#166534");
        }
        this.emitHudUpdate();
      })
    );
  }

  private cleanupEventBusListeners(): void {
    this.unsubscribers.forEach((unsub) => unsub());
    this.unsubscribers = [];
  }

  private tryInteract(): void {
    if (!this.currentNearby) return;

    if (this.currentNearby.type === "npc") {
      this.setModalPaused(true);
      gameEvents.emit("NPC_INTERACT", {
        levelId: this.levelId,
        npcId: this.currentNearby.id,
      });
      return;
    }

    if (this.currentNearby.type === "gate") {
      if (this.collectedItemIds.size < this.levelData.artifacts.length) {
        this.showGateLockedFeedback();
        return;
      }
      this.setModalPaused(true);
      this.goldEmitter.emitParticleAt(this.gate.x, this.gate.y - 96, 24);
      gameEvents.emit("GATE_REACHED", { levelId: this.levelId });
    }
  }

  private showGateLockedFeedback(): void {
    const now = this.time.now;
    if (now - this.lastGateHintTime < 1500) return;
    this.lastGateHintTime = now;

    const count = this.collectedItemIds.size;
    const total = this.levelData.artifacts.length;

    const toast = this.add
      .text(
        this.gate.x,
        GROUND_TOP_Y - 245,
        `Kumpulkan 3 Artefak (${count}/${total}) dahulu!`,
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: "10px",
          color: "#E8D9B7",
          backgroundColor: "#704B35",
          padding: { x: 8, y: 4 },
        }
      )
      .setOrigin(0.5)
      .setDepth(DEPTH_PARTICLES_TEXT);

    this.tweens.add({
      targets: toast,
      y: GROUND_TOP_Y - 275,
      alpha: 0,
      duration: 1400,
      ease: "Quad.easeOut",
      onComplete: () => toast.destroy(),
    });

    gameEvents.emit("GATE_LOCKED_HINT", {
      levelId: this.levelId,
      collectedCount: count,
      totalItems: total,
    });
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

    const collectX = itemSprite.x;
    const collectY = itemSprite.y;

    this.goldEmitter.emitParticleAt(collectX, collectY, 20);
    this.sparkleDustEmitter.emitParticleAt(collectX, collectY, 12);

    const floatLabel = this.add
      .text(collectX, collectY - 18, "+1 ARTEFAK", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#D5A64A",
        backgroundColor: "#081915",
        padding: { x: 6, y: 3 },
      })
      .setOrigin(0.5)
      .setDepth(DEPTH_PARTICLES_TEXT);

    this.tweens.add({
      targets: floatLabel,
      y: collectY - 58,
      alpha: 0,
      duration: 650,
      ease: "Quad.easeOut",
      onComplete: () => floatLabel.destroy(),
    });

    playCollect();
    itemSprite.destroy();

    this.collectedItemIds.add(itemId);
    if (this.collectedItemIds.size >= this.levelData.artifacts.length) {
      this.openKnowledgeGateVisual(true);
    }

    this.setModalPaused(true);

    this.emitHudUpdate("Artefak sejarah ditemukan!");
    gameEvents.emit("ITEM_COLLECTED", {
      levelId: this.levelId,
      itemId,
    });
  }

  private handlePlayerHitObstacle(): void {
    if (this.isInvulnerable || this.isPausedByOverlay || this.isGameOver) return;
    this.cameras.main.shake(150, 0.006);
    this.loseLife("Terkena rintangan batu! Hati-hati saat melompat.");
  }

  private loseLife(reason: string): void {
    playHit();
    this.player.setTint(0xff6b6b);
    this.time.delayedCall(260, () => {
      if (this.player?.active) {
        this.player.clearTint();
      }
    });

    this.lives = Math.max(0, this.lives - 1);
    this.emitHudUpdate(reason);

    if (this.lives <= 0) {
      this.isGameOver = true;
      this.setModalPaused(true);
      gameEvents.emit("GAME_OVER", { levelId: this.levelId });
      return;
    }

    this.respawnAtSafePosition();
  }

  private respawnAtSafePosition(): void {
    this.isInvulnerable = true;
    this.ridingPlatform = null;
    this.ridingOffsetX = 0;
    if (this.player?.body) {
      (this.player.body as Phaser.Physics.Arcade.Body).allowGravity = true;
    }
    this.player.setPosition(this.respawnX, this.respawnY);
    this.player.setVelocity(0, 0);

    // 1.5s invulnerability blink (10 cycles * 150ms)
    this.tweens.add({
      targets: this.player,
      alpha: { from: 0.3, to: 1 },
      duration: 150,
      repeat: 9,
      onComplete: () => {
        if (this.player?.active) {
          this.player.setAlpha(1);
        }
        this.isInvulnerable = false;
      },
    });
  }

  private updateKineticPlatforms(dtSec: number, moveDir: -1 | 0 | 1): void {
    for (const plat of this.kineticPlatforms) {
      const prevX = plat.sprite.x;
      const prevY = plat.sprite.y;

      plat.phase += dtSec * plat.angularSpeed;
      const nextX = plat.startX + Math.sin(plat.phase) * plat.rangeX;
      const nextY = plat.startY + Math.sin(plat.phase) * plat.rangeY;

      plat.dx = nextX - prevX;
      plat.dy = nextY - prevY;

      plat.sprite.setPosition(nextX, nextY);
      plat.body.position.set(
        nextX - plat.body.halfWidth,
        nextY - plat.body.halfHeight
      );
      plat.body.prev.copy(plat.body.position);
      plat.body.updateCenter();
      plat.body.setVelocity(0, 0);

      if (plat.ropeGraphics) {
        this.drawLiftRope(plat);
      }
    }

    // Apply deterministic Relative Anchor Lock (ridingOffsetX) when riding a platform
    const plat = this.ridingPlatform;
    if (!plat) return;

    const pBody = this.player.body as Phaser.Physics.Arcade.Body;

    // Advance relative anchor strictly by player's own left/right input (0 drift when idle!)
    if (moveDir !== 0) {
      this.ridingOffsetX += moveDir * PLAYER_SPEED * dtSec;
    }

    // Release lock cleanly if player walks past either horizontal edge of the platform
    const maxOffset = plat.body.halfWidth + pBody.halfWidth - 3;
    if (Math.abs(this.ridingOffsetX) > maxOffset) {
      this.ridingPlatform = null;
      pBody.allowGravity = true;
      pBody.setVelocityX(moveDir * PLAYER_SPEED);
      return;
    }

    // Compute exact locked world position from platform's current center + relative anchor
    const targetX = Phaser.Math.Clamp(
      plat.sprite.x + this.ridingOffsetX,
      20,
      this.layout.worldWidth - 20
    );
    const deltaX = targetX - this.player.x;
    const deltaY = plat.body.top - pBody.bottom;

    this.player.setPosition(this.player.x + deltaX, this.player.y + deltaY);
    pBody.position.x += deltaX;
    pBody.position.y += deltaY;
    pBody.prev.copy(pBody.position);
    pBody.updateCenter();
    pBody.allowGravity = false;
    pBody.setVelocity(0, 0);
  }

  private updateCrumblingPlatforms(deltaMs: number): void {
    for (const crumble of this.crumblingEntities) {
      if (crumble.state === "shaking") {
        crumble.timerMs -= deltaMs;
        const jitterX = (Math.random() - 0.5) * 4;
        crumble.sprite.x = crumble.baseX + jitterX;
        crumble.crackOverlay.x = crumble.baseX + jitterX;

        if (Math.random() < 0.22) {
          this.dustEmitter.emitParticleAt(
            crumble.baseX + (Math.random() - 0.5) * 60,
            crumble.baseY + 14,
            1
          );
        }

        if (crumble.timerMs <= 0) {
          crumble.state = "gone";
          crumble.timerMs = CRUMBLE_RESPAWN_MS;
          crumble.sprite.setPosition(crumble.baseX, crumble.baseY);
          crumble.crackOverlay.setPosition(crumble.baseX, crumble.baseY);
          crumble.sprite.setVisible(false).setAlpha(0);
          crumble.crackOverlay.setVisible(false).setAlpha(0);
          const body = crumble.sprite.body as Phaser.Physics.Arcade.StaticBody;
          body.enable = false;
          this.dustEmitter.emitParticleAt(crumble.baseX, crumble.baseY, 10);
        }
      } else if (crumble.state === "gone") {
        crumble.timerMs -= deltaMs;
        if (crumble.timerMs <= 0) {
          crumble.state = "idle";
          crumble.sprite.setVisible(true).setAlpha(0);
          crumble.crackOverlay.setVisible(true).setAlpha(0);
          const body = crumble.sprite.body as Phaser.Physics.Arcade.StaticBody;
          body.enable = true;
          this.tweens.add({
            targets: crumble.sprite,
            alpha: 1,
            duration: 240,
            ease: "Quad.easeOut",
          });
          this.tweens.add({
            targets: crumble.crackOverlay,
            alpha: 0.85,
            duration: 240,
            ease: "Quad.easeOut",
          });
        }
      }
    }
  }

  private updateSwitchBridges(deltaMs: number): void {
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;

    for (const sb of this.switchBridgeEntities) {
      // Trigger switch plate when player steps on it
      const onSwitch =
        Math.abs(this.player.x - sb.switchX) <= 32 &&
        Math.abs(pBody.bottom - GROUND_TOP_Y) <= 14;

      if (onSwitch && sb.activeRemainingMs <= 400) {
        const wasInactive = sb.activeRemainingMs <= 0;
        sb.activeRemainingMs = sb.durationMs;
        sb.switchSprite.setTexture("switch-on");

        sb.bridgeTiles.forEach((tile) => {
          tile.setAlpha(0.95);
          const body = tile.body as Phaser.Physics.Arcade.StaticBody;
          body.enable = true;
        });

        if (wasInactive) {
          playSwitch();
          this.goldEmitter.emitParticleAt(sb.switchX, GROUND_TOP_Y - 12, 14);
          const label = this.add
            .text(sb.switchX, GROUND_TOP_Y - 48, "JEMBATAN CAHAYA!", {
              fontFamily: "Silkscreen, monospace",
              fontSize: "10px",
              color: "#081915",
              backgroundColor: "#F7DC88",
              padding: { x: 6, y: 3 },
            })
            .setOrigin(0.5)
            .setDepth(DEPTH_PARTICLES_TEXT);

          this.tweens.add({
            targets: label,
            y: GROUND_TOP_Y - 82,
            alpha: 0,
            duration: 900,
            ease: "Quad.easeOut",
            onComplete: () => label.destroy(),
          });
        }
      }

      if (sb.activeRemainingMs > 0) {
        sb.activeRemainingMs -= deltaMs;

        if (sb.activeRemainingMs <= 0) {
          sb.activeRemainingMs = 0;
          sb.switchSprite.setTexture("switch-off");
          sb.bridgeTiles.forEach((tile) => {
            tile.setAlpha(0.18);
            const body = tile.body as Phaser.Physics.Arcade.StaticBody;
            body.enable = false;
          });
        } else if (sb.activeRemainingMs <= 1000) {
          // Clear warning blink in final 1 second before fading out
          const blink = Math.floor(sb.activeRemainingMs / 110) % 2 === 0;
          sb.bridgeTiles.forEach((tile) => {
            tile.setAlpha(blink ? 0.92 : 0.35);
          });
        }
      }
    }
  }

  private updateCheckpoints(): void {
    for (const cp of this.checkpointEntities) {
      if (cp.activated) continue;
      if (
        Math.abs(this.player.x - cp.x) <= 56 &&
        Math.abs(this.player.y - (GROUND_TOP_Y - 54)) <= 100
      ) {
        cp.activated = true;
        cp.sprite.setAlpha(1).clearTint();

        const glow = this.add
          .image(cp.x, GROUND_TOP_Y - 124, "glow-lantern")
          .setDepth(DEPTH_OBSTACLE_GATE - 0.3)
          .setAlpha(0.8)
          .setScale(1.15);
        cp.glow = glow;

        this.tweens.add({
          targets: glow,
          alpha: { from: 0.55, to: 0.95 },
          scale: { from: 1.0, to: 1.28 },
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut",
        });

        this.respawnX = cp.x;
        this.respawnY = GROUND_TOP_Y - 62;

        playCheckpoint();
        this.goldEmitter.emitParticleAt(cp.x, GROUND_TOP_Y - 110, 18);

        const cpText = this.add
          .text(cp.x, GROUND_TOP_Y - 160, "CHECKPOINT", {
            fontFamily: "Silkscreen, monospace",
            fontSize: "11px",
            color: "#081915",
            backgroundColor: "#D5A64A",
            padding: { x: 7, y: 3 },
          })
          .setOrigin(0.5)
          .setDepth(DEPTH_PARTICLES_TEXT);

        this.tweens.add({
          targets: cpText,
          y: GROUND_TOP_Y - 196,
          alpha: 0,
          duration: 1100,
          ease: "Quad.easeOut",
          onComplete: () => cpText.destroy(),
        });
      }
    }
  }

  private emitHudUpdate(statusMessage?: string): void {
    gameEvents.emit("HUD_UPDATE", {
      levelId: this.levelId,
      lives: this.lives,
      maxLives: MAX_LIVES,
      collectedItemIds: Array.from(this.collectedItemIds),
      totalItems: this.levelData.artifacts.length,
      talkedNpcIds: Array.from(this.talkedNpcIds),
      totalNpcs: this.levelData.npcs.length,
      statusMessage,
    });
  }

  private updateNearbyInteractables(): void {
    let nextNearby: NearbyInteractable | null = null;

    // 1. Check NPCs
    for (const entity of this.npcEntities) {
      const distX = Math.abs(this.player.x - entity.sprite.x);
      const distY = Math.abs(this.player.y - (entity.sprite.y - 46));

      if (distX < 240) {
        entity.sprite.setFlipX(this.player.x < entity.sprite.x);
      }

      const isClose = distX <= NPC_INTERACT_RADIUS && distY <= 90;
      entity.prompt.setVisible(isClose);

      if (isClose && !nextNearby) {
        nextNearby = {
          type: "npc",
          id: entity.data.id,
          label: `Bicara: ${entity.data.name}`,
        };
      }
    }

    // 2. Check Knowledge Gate
    const distGate = Math.abs(this.player.x - this.gate.x);
    const gateUnlocked =
      this.collectedItemIds.size >= this.levelData.artifacts.length;
    const isNearGate = distGate <= GATE_INTERACT_RADIUS;

    if (isNearGate && gateUnlocked) {
      this.gatePrompt.setText("[E] Masuki Knowledge Gate").setVisible(true);
      if (!nextNearby) {
        nextNearby = {
          type: "gate",
          id: "knowledge-gate",
          label: "Masuki Gerbang",
        };
      }
    } else if (isNearGate && !gateUnlocked) {
      this.gatePrompt
        .setText(
          `Tersegel: Artefak ${this.collectedItemIds.size}/${this.levelData.artifacts.length}`
        )
        .setVisible(true);
      if (!nextNearby) {
        nextNearby = {
          type: "gate",
          id: "knowledge-gate",
          label: `Artefak ${this.collectedItemIds.size}/${this.levelData.artifacts.length}`,
        };
      }
    } else {
      this.gatePrompt.setVisible(false);
    }

    // Emit only when changed
    const changed =
      this.currentNearby?.id !== nextNearby?.id ||
      this.currentNearby?.type !== nextNearby?.type ||
      this.currentNearby?.label !== nextNearby?.label;

    if (changed) {
      this.currentNearby = nextNearby;
      gameEvents.emit("NEARBY_INTERACTABLE", nextNearby);
    }
  }

  update(_time: number, delta: number): void {
    if (this.isPausedByOverlay || this.isGameOver) return;

    if (this.keyEsc && Phaser.Input.Keyboard.JustDown(this.keyEsc)) {
      this.setModalPaused(true);
      gameEvents.emit("PAUSE_TOGGLED", { paused: true });
      return;
    }

    if (this.keyM && Phaser.Input.Keyboard.JustDown(this.keyM)) {
      this.setModalPaused(true);
      gameEvents.emit("OPEN_STUDY_BOOK", undefined);
      return;
    }

    const clampedDelta = Math.min(delta, 50);
    const dtSec = clampedDelta / 1000;

    // Read directional input first so Relative Anchor Lock can advance cleanly
    const moveLeft =
      this.cursors?.left?.isDown || this.keyA?.isDown || this.touchInput.left;
    const moveRight =
      this.cursors?.right?.isDown || this.keyD?.isDown || this.touchInput.right;
    const moveDir: -1 | 0 | 1 =
      moveLeft && !moveRight ? -1 : moveRight && !moveLeft ? 1 : 0;

    if (moveDir === -1) {
      this.player.setFlipX(true);
    } else if (moveDir === 1) {
      this.player.setFlipX(false);
    }

    // Update dynamic level mechanics & checkpoints
    this.updateKineticPlatforms(dtSec, moveDir);
    this.updateCrumblingPlatforms(clampedDelta);
    this.updateSwitchBridges(clampedDelta);
    this.updateCheckpoints();

    const body = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround =
      body.blocked.down ||
      body.touching.down ||
      this.ridingPlatform !== null;

    if (onGround) {
      this.coyoteTimerMs = COYOTE_TIME_MS;

      if (!this.wasOnGround) {
        this.playSquashStretch(1.06, 0.94);
        this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 5);
      }
    } else {
      this.coyoteTimerMs = Math.max(0, this.coyoteTimerMs - clampedDelta);
    }
    this.wasOnGround = onGround;

    // Only drive horizontal velocity via Arcade Physics when NOT anchor-locked to a kinetic platform
    if (this.ridingPlatform === null) {
      body.setVelocityX(moveDir * PLAYER_SPEED);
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

    if (jumpPressed) {
      this.jumpBufferTimerMs = JUMP_BUFFER_MS;
    } else {
      this.jumpBufferTimerMs = Math.max(0, this.jumpBufferTimerMs - clampedDelta);
    }

    if (this.jumpBufferTimerMs > 0 && this.coyoteTimerMs > 0) {
      // Release Relative Anchor Lock cleanly before applying jump impulse
      this.ridingPlatform = null;
      body.allowGravity = true;
      body.setVelocityX(moveDir * PLAYER_SPEED);
      body.setVelocityY(PLAYER_JUMP_VELOCITY);
      this.coyoteTimerMs = 0;
      this.jumpBufferTimerMs = 0;
      playJump();
      this.playSquashStretch(0.94, 1.06);
      this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 7);
    }

    const isGroundedAnim = onGround && body.velocity.y >= -10;
    const isMovingHorizontally =
      this.ridingPlatform !== null
        ? moveDir !== 0
        : Math.abs(body.velocity.x) > 10;

    if (!isGroundedAnim) {
      this.player.play("player-jump", true);
    } else if (isMovingHorizontally) {
      this.player.play("player-run", true);
    } else {
      this.player.play("player-idle", true);
    }

    // Update NPC & Gate proximity prompts
    this.updateNearbyInteractables();

    // Interact via E or Enter
    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.keyE) ||
      Phaser.Input.Keyboard.JustDown(this.keyEnter);
    if (interactPressed && this.currentNearby) {
      this.tryInteract();
      return;
    }

    // Dynamic bidirectional Knowledge Gate direction indicator (auto-hides within 350px)
    const deltaGate = this.gate.x - this.player.x;
    if (this.gateHintBadge) {
      const allItemsFound =
        this.collectedItemIds.size >= this.levelData.artifacts.length;
      if (allItemsFound && Math.abs(deltaGate) >= 350) {
        if (deltaGate > 0) {
          this.gateHintBadge
            .setText("MENUJU KNOWLEDGE GATE ->")
            .setOrigin(1, 0.5)
            .setX(this.scale.width - 24)
            .setVisible(true);
        } else {
          this.gateHintBadge
            .setText("<- KEMBALI KE KNOWLEDGE GATE")
            .setOrigin(0, 0.5)
            .setX(24)
            .setVisible(true);
        }
      } else {
        this.gateHintBadge.setVisible(false);
      }
    }

    // Emit mini journey progress percentage (0..100) only when changed
    const span = Math.max(1, this.layout.gateX - 120);
    const pct = Phaser.Math.Clamp(
      Math.round(((this.player.x - 120) / span) * 100),
      0,
      100
    );
    if (pct !== this.lastEmittedProgress) {
      this.lastEmittedProgress = pct;
      gameEvents.emit("PROGRESS_UPDATE", { percent: pct });
    }

    this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.25;

    if (this.player.y > GAME_HEIGHT + 60) {
      this.loseLife("Terjatuh ke celah! Kembali ke checkpoint terakhir.");
    }
  }
}
