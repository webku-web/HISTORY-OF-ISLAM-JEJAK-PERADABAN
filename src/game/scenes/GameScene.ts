import Phaser from "phaser";
import { getItemsByLevel } from "@/data/items";
import { getLevelById } from "@/data/levels";
import { GAME_HEIGHT } from "@/game/config";
import { gameEvents, type TouchInputState } from "@/game/events";
import {
  GROUND_TOP_Y,
  LEVEL_LAYOUTS,
  PLATFORM_HEIGHT,
  PLATFORM_WIDTH,
  TILE_SIZE,
  type LevelLayout,
  type PropType,
} from "@/game/levelsLayout";
import { playCollect, playHit, playJump } from "@/lib/audio";
import type { LevelId } from "@/types/game";

const PLAYER_SCALE = 0.45;
const PLAYER_SPEED = 310;
const PLAYER_JUMP_VELOCITY = -650;
const MAX_LIVES = 3;

// Explicit depth layers for clear figure-ground separation
const DEPTH_BG = 0;
const DEPTH_DIM_OVERLAY = 1;
const DEPTH_ATMO_BACK = 2.5;
const DEPTH_PROPS_SUPPORTS = 3;
const DEPTH_GROUND = 5;
const DEPTH_ROCK_SHADOW = 5.5;
const DEPTH_GATE_GLOW = 5.5;
const DEPTH_OBSTACLE_GATE = 6;
const DEPTH_ITEM_GLOW = 7;
const DEPTH_ITEM = 8;
const DEPTH_ATMO_FRONT = 9;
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
  private dimOverlay!: Phaser.GameObjects.Rectangle;
  private player!: Phaser.Physics.Arcade.Sprite;
  private groundGroup!: Phaser.Physics.Arcade.StaticGroup;
  private rockGroup!: Phaser.Physics.Arcade.StaticGroup;
  private itemGroup!: Phaser.Physics.Arcade.Group;
  private gate!: Phaser.Physics.Arcade.Sprite;
  private gateGlow!: Phaser.GameObjects.Image;
  private gateHintBadge?: Phaser.GameObjects.Text;

  private dustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private goldEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkleDustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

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
  private isGateOpenVisual = false;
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
    this.isGateOpenVisual = false;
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
    this.load.image(
      "knowledge-gate-open-raw",
      "/assets/structures/knowledge-gate-open.png"
    );

    this.load.image("prop-pillar-raw", "/assets/props/prop-pillar.png");
    this.load.image("prop-lantern-raw", "/assets/props/prop-lantern.png");
    this.load.image("prop-crate-raw", "/assets/props/prop-crate.png");
    this.load.image("prop-plant-raw", "/assets/props/prop-plant.png");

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
    const viewWidth = this.scale.width;
    const bgImg = this.textures.get("bg-level").getSourceImage() as HTMLImageElement | null;
    const texHeight = bgImg?.height || 1530;
    const bgScale = GAME_HEIGHT / texHeight;

    // 1. Dynamic Full-Width Parallax Background (depth 0)
    this.bgTile = this.add
      .tileSprite(0, 0, viewWidth, GAME_HEIGHT, "bg-level")
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setTileScale(bgScale, bgScale)
      .setDepth(DEPTH_BG);

    // 2. Dynamic Full-Width Atmospheric Dimming Overlay (depth 1)
    this.dimOverlay = this.add
      .rectangle(0, 0, viewWidth, GAME_HEIGHT, 0x121c19, 0.35)
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(DEPTH_DIM_OVERLAY);

    this.physics.world.setBounds(0, 0, worldWidth, GAME_HEIGHT + 240, true, true, true, false);
    this.cameras.main.setBounds(0, 0, worldWidth, GAME_HEIGHT);

    this.buildProps();
    this.buildPlatformSupportPillars();
    this.buildLevelGeometry();
    this.buildKnowledgeGate();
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

    if (this.collectedItemIds.size >= this.layout.items.length) {
      this.openKnowledgeGateVisual(false);
    }

    this.emitHudUpdate("Jelajahi lintasan & kumpulkan 3 artefak sejarah!");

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
      const worldWidth = this.layout.totalTiles * TILE_SIZE;
      this.cameras.main.setBounds(0, 0, worldWidth, GAME_HEIGHT);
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

    if (!this.textures.exists("atmo-warm")) {
      const gWarm = this.make.graphics({ x: 0, y: 0 });
      gWarm.fillStyle(0xe8d9b7, 1);
      gWarm.fillRect(0, 0, 3, 3);
      gWarm.generateTexture("atmo-warm", 3, 3);
      gWarm.destroy();
    }

    if (!this.textures.exists("atmo-star")) {
      const gStar = this.make.graphics({ x: 0, y: 0 });
      gStar.fillStyle(0xfde68a, 1);
      gStar.fillRect(0, 0, 3, 3);
      gStar.generateTexture("atmo-star", 3, 3);
      gStar.destroy();
    }

    if (!this.textures.exists("atmo-blue")) {
      const gBlue = this.make.graphics({ x: 0, y: 0 });
      gBlue.fillStyle(0x93c5fd, 1);
      gBlue.fillRect(0, 0, 3, 3);
      gBlue.generateTexture("atmo-blue", 3, 3);
      gBlue.destroy();
    }

    if (!this.textures.exists("atmo-leaf")) {
      const gLeaf = this.make.graphics({ x: 0, y: 0 });
      gLeaf.fillStyle(0x6ee7b7, 1);
      gLeaf.fillRect(0, 0, 4, 3);
      gLeaf.generateTexture("atmo-leaf", 4, 3);
      gLeaf.destroy();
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

  /**
   * Decorative props (crate, plant, lantern) pushed visually into the background
   * (depth 3, alpha 0.75, muted tint) for clear figure-ground separation from rocks.
   */
  private buildProps(): void {
    const textureMap: Record<PropType, string> = {
      lantern: "prop-lantern",
      crate: "prop-crate",
      plant: "prop-plant",
    };

    const tintMap: Record<LevelId, number> = {
      1: 0xc9b99b,
      2: 0x8e9eb8,
      3: 0xb8c7b2,
    };
    const propTint = tintMap[this.levelId];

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

  /**
   * Pillars (prop-pillar) used exclusively as architectural supports beneath floating platforms
   * whenever solid ground exists below (never over pits or colliding with rocks).
   */
  private buildPlatformSupportPillars(): void {
    const pillarTint = this.levelId === 2 ? 0x7a8ba3 : 0xb8a890;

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

    // Rock obstacles (depth 6, full alpha, grounded with dark contact shadow ellipse)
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

  private buildKnowledgeGate(): void {
    this.gateGlow = this.add
      .image(this.layout.gateX, GROUND_TOP_Y - 96, "glow-gold")
      .setScale(2.3)
      .setDepth(DEPTH_GATE_GLOW);

    this.tweens.add({
      targets: this.gateGlow,
      scale: { from: 2.15, to: 2.55 },
      alpha: { from: 0.6, to: 0.95 },
      duration: 1500,
      yoyo: true,
      repeat: -1,
      ease: "Sine.easeInOut",
    });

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

  private openKnowledgeGateVisual(withEffect: boolean): void {
    if (this.isGateOpenVisual) return;
    this.isGateOpenVisual = true;

    if (this.textures.exists("knowledge-gate-open")) {
      this.gate.setTexture("knowledge-gate-open");
      this.gate.setDisplaySize(160, 192);
    }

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
      const requestedKey = `item-${placement.itemId}`;
      const textureKey = this.textures.exists(requestedKey)
        ? requestedKey
        : "item-fallback";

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
        scale: { start: 1.3, end: 0 },
        alpha: { start: 0.75, end: 0 },
        lifespan: 1450,
        frequency: 220,
      }
    );
    gateAmbient.setDepth(DEPTH_PARTICLES_TEXT);
  }

  private buildAtmosphericParticles(): void {
    const viewW = Math.max(this.scale.width, 1280);

    if (this.levelId === 1) {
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

    const warmPollen = this.add.particles(0, 0, "particle-gold", {
      x: { min: 0, max: viewW },
      y: { min: 60, max: GAME_HEIGHT - 140 },
      speedX: { min: -14, max: 10 },
      speedY: { min: -10, max: 12 },
      scale: { start: 0.9, end: 0 },
      alpha: { start: 0.45, end: 0 },
      lifespan: 3400,
      frequency: 280,
    });
    warmPollen.setScrollFactor(0.35).setDepth(DEPTH_ATMO_BACK);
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

  private pauseGameplay(): void {
    this.isPausedByOverlay = true;
    this.player.setVelocity(0, 0);
    this.physics.world.pause();
    this.player.anims.pause();
  }

  private resumeGameplay(): void {
    this.isPausedByOverlay = false;
    this.touchInput = { left: false, right: false, jump: false };
    this.prevTouchJump = false;
    this.input.keyboard?.resetKeys();
    this.physics.world.resume();
    this.player.anims.resume();
  }

  private registerEventBusListeners(): void {
    this.unsubscribers.push(
      gameEvents.on("RESUME_GAME", () => {
        if (this.isGameOver) return;
        this.resumeGameplay();
      }),
      gameEvents.on("PAUSE_GAME", () => {
        if (this.isGameOver) return;
        this.pauseGameplay();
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
    if (this.collectedItemIds.size >= this.layout.items.length) {
      this.openKnowledgeGateVisual(true);
    }

    this.pauseGameplay();

    this.emitHudUpdate("Artefak sejarah ditemukan!");
    gameEvents.emit("ITEM_COLLECTED", {
      levelId: this.levelId,
      itemId,
    });
  }

  private handleReachGate(): void {
    if (this.gateTriggered || this.isPausedByOverlay || this.isGameOver) return;

    this.gateTriggered = true;
    this.openKnowledgeGateVisual(false);
    this.pauseGameplay();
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
      this.pauseGameplay();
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
        if (!this.isPausedByOverlay) {
          this.pauseGameplay();
        } else {
          this.resumeGameplay();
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
        this.playSquashStretch(1.06, 0.94);
        this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 5);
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
      this.playSquashStretch(0.94, 1.06);
      this.dustEmitter.emitParticleAt(this.player.x, body.bottom, 7);
    }

    if (!onGround) {
      this.player.play("player-jump", true);
    } else if (Math.abs(body.velocity.x) > 10) {
      this.player.play("player-run", true);
    } else {
      this.player.play("player-idle", true);
    }

    const distToGate = Math.abs(this.player.x - this.gate.x);
    if (!this.isGateOpenVisual && distToGate < 260) {
      this.openKnowledgeGateVisual(true);
    }

    if (this.gateHintBadge) {
      const allItemsFound = this.collectedItemIds.size >= this.layout.items.length;
      this.gateHintBadge.setVisible(allItemsFound && distToGate >= 320);
    }

    this.bgTile.tilePositionX = this.cameras.main.scrollX * 0.28;

    if (this.player.y > GAME_HEIGHT + 60) {
      this.loseLife("Terjatuh ke celah! Kembali ke posisi aman.");
    }
  }
}
