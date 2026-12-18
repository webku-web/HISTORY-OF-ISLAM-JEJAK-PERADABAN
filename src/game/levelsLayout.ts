export const TILE_SIZE = 64;
export const GROUND_TOP_Y = 624; // 624..688 (ground-top), 688..752 (ground-fill)
export const PLATFORM_WIDTH = 192;
export const PLATFORM_HEIGHT = 48;

export type PropType = "lantern" | "crate" | "plant";

export interface PropDef {
  type: PropType;
  /** Center X in world pixels */
  x: number;
}

export interface GroundGap {
  /** Tile index (0-based) where the pit starts */
  startTile: number;
  /** Number of missing tiles */
  lengthTiles: number;
}

export interface PlatformDef {
  /** Center X in world pixels */
  x: number;
  /** Center Y in world pixels (top surface is y - 24) */
  y: number;
  /** Optional custom display width (defaults to PLATFORM_WIDTH) */
  width?: number;
}

export interface MovingPlatformDef {
  x: number;
  y: number;
  minX: number;
  maxX: number;
  /** Pixels per second */
  speed: number;
  width?: number;
  startDir?: 1 | -1;
}

export interface VerticalLiftDef {
  x: number;
  minY: number;
  maxY: number;
  /** Pixels per second */
  speed: number;
  width?: number;
  startY?: number;
}

export interface CrumblingPlatformDef {
  x: number;
  y: number;
  width?: number;
}

export interface LightBridgeTileDef {
  x: number;
  y: number;
  width?: number;
}

export interface SwitchBridgeDef {
  /** Center X of the pressure switch plate on solid ground */
  switchX: number;
  /** Duration in ms that the golden bridge stays solid (default 6000ms) */
  durationMs?: number;
  bridgeTiles: LightBridgeTileDef[];
}

export interface CheckpointDef {
  /** Center X of the checkpoint lantern on solid flat ground */
  x: number;
}

export interface RockDef {
  /** Center X in world pixels */
  x: number;
}

export interface ItemPlacement {
  /** Index into levelData.artifacts (0, 1, 2) */
  artifactIndex: number;
  x: number;
  y: number;
}

export interface LevelLayout {
  levelId: number;
  /** Exact progressive world width (3400..5000px) */
  worldWidth: number;
  /** Playable reference width used for NPC placement */
  playableWidth: number;
  /** Number of 64px ground tiles spanning worldWidth cleanly */
  totalTiles: number;
  gaps: GroundGap[];
  platforms: PlatformDef[];
  movingPlatforms: MovingPlatformDef[];
  verticalLifts: VerticalLiftDef[];
  crumblingPlatforms: CrumblingPlatformDef[];
  switchBridges: SwitchBridgeDef[];
  checkpoints: CheckpointDef[];
  rocks: RockDef[];
  props: PropDef[];
  items: ItemPlacement[];
  /** Standardized far-right Knowledge Gate X (worldWidth - 220) */
  gateX: number;
}

export const LEVEL_LAYOUTS: Record<number, LevelLayout> = {
  // =========================================================================
  // BAB 1 — BAGHDAD (3400 px)
  // Signature: Friendly canals, stepped stone terraces & low ruins
  // NPCs at 28% (952) & 68% (2312) | Gate at 3180 (plaza 2944..3400)
  // =========================================================================
  1: {
    levelId: 1,
    worldWidth: 3400,
    playableWidth: 3400,
    totalTiles: 54, // 3456px
    gaps: [
      { startTile: 11, lengthTiles: 2 }, // 704..832 (128px)
      { startTile: 23, lengthTiles: 2 }, // 1472..1600 (128px)
      { startTile: 39, lengthTiles: 3 }, // 2496..2688 (192px)
    ],
    platforms: [
      { x: 520, y: 524 }, // Zona Awal -> Artifact 0
      { x: 1320, y: 524 },
      { x: 1536, y: 428 }, // upper optional path over Gap 2
      { x: 1960, y: 518 },
      { x: 2140, y: 416 }, // Zona Tengah -> Artifact 1
      { x: 2592, y: 514 }, // stepping bridge over Gap 3
      { x: 2790, y: 424 }, // Zona Akhir -> Artifact 2
    ],
    movingPlatforms: [],
    verticalLifts: [],
    crumblingPlatforms: [],
    switchBridges: [],
    checkpoints: [{ x: 1760 }],
    rocks: [{ x: 340 }, { x: 1140 }, { x: 1970 }, { x: 2870 }],
    props: [
      { type: "plant", x: 210 },
      { type: "crate", x: 275 },
      { type: "plant", x: 1050 },
      { type: "crate", x: 1860 },
      { type: "plant", x: 2420 },
      { type: "lantern", x: 3045 },
      { type: "lantern", x: 3315 },
    ],
    items: [
      { artifactIndex: 0, x: 520, y: 454 },
      { artifactIndex: 1, x: 2140, y: 346 },
      { artifactIndex: 2, x: 2790, y: 354 },
    ],
    gateX: 3180,
  },

  // =========================================================================
  // BAB 2 — BAYT AL-HIKMAH (3800 px)
  // Signature: Horizontal Moving Balconies + 2-story Library Hall
  // NPCs at 28% (1064) & 68% (2584) | Gate at 3580 (plaza 3328..3800)
  // =========================================================================
  2: {
    levelId: 2,
    worldWidth: 3800,
    playableWidth: 3800,
    totalTiles: 60, // 3840px
    gaps: [
      { startTile: 11, lengthTiles: 4 }, // 704..960 (256px)
      { startTile: 25, lengthTiles: 4 }, // 1600..1856 (256px)
      { startTile: 44, lengthTiles: 4 }, // 2816..3072 (256px)
    ],
    platforms: [
      { x: 460, y: 524 },
      { x: 615, y: 418 }, // Zona Awal upper shelf -> Artifact 0
      { x: 1380, y: 518 },
      { x: 2050, y: 522 }, // launch to 2nd-story library moving balcony
      { x: 2460, y: 416 }, // 2nd-story library balcony -> Artifact 1
      { x: 3200, y: 432 }, // Zona Akhir -> Artifact 2
    ],
    movingPlatforms: [
      { x: 832, y: 524, minX: 748, maxX: 916, speed: 92, width: 152, startDir: 1 },
      { x: 1728, y: 516, minX: 1644, maxX: 1812, speed: 100, width: 152, startDir: -1 },
      { x: 2255, y: 424, minX: 2150, maxX: 2350, speed: 95, width: 150, startDir: 1 },
      { x: 2944, y: 514, minX: 2860, maxX: 3032, speed: 108, width: 152, startDir: 1 },
    ],
    verticalLifts: [],
    crumblingPlatforms: [],
    switchBridges: [],
    checkpoints: [{ x: 1940 }],
    rocks: [{ x: 340 }, { x: 1260 }, { x: 2260 }, { x: 2720 }],
    props: [
      { type: "plant", x: 210 },
      { type: "lantern", x: 270 },
      { type: "plant", x: 1180 },
      { type: "crate", x: 1520 },
      { type: "plant", x: 2430 },
      { type: "lantern", x: 3445 },
      { type: "lantern", x: 3715 },
    ],
    items: [
      { artifactIndex: 0, x: 615, y: 348 },
      { artifactIndex: 1, x: 2460, y: 346 },
      { artifactIndex: 2, x: 3200, y: 362 },
    ],
    gateX: 3580,
  },

  // =========================================================================
  // BAB 3 — SAINS & MEDIS (4200 px)
  // Signature: Vertical Pulley Lifts + Crumbling Stone Platforms
  // NPCs at 28% (1176) & 68% (2856) | Gate at 3980 (plaza 3712..4200)
  // =========================================================================
  3: {
    levelId: 3,
    worldWidth: 4200,
    playableWidth: 4200,
    totalTiles: 66, // 4224px
    gaps: [
      { startTile: 12, lengthTiles: 4 }, // 768..1024 (256px)
      { startTile: 33, lengthTiles: 5 }, // 2112..2432 (320px)
      { startTile: 51, lengthTiles: 5 }, // 3264..3584 (320px)
    ],
    platforms: [
      { x: 675, y: 368, width: 168 }, // Zona Awal observatory deck -> Artifact 0
      { x: 1540, y: 520 },
      { x: 2530, y: 362, width: 168 }, // Zona Tengah star deck -> Artifact 1
      { x: 3680, y: 382, width: 168 }, // Zona Akhir dome shelf -> Artifact 2
    ],
    movingPlatforms: [],
    verticalLifts: [
      { x: 490, minY: 372, maxY: 545, speed: 92, width: 144, startY: 530 },
      { x: 2705, minY: 365, maxY: 545, speed: 102, width: 144, startY: 520 },
      { x: 3525, minY: 385, maxY: 545, speed: 106, width: 144, startY: 530 },
    ],
    crumblingPlatforms: [
      { x: 836, y: 550, width: 128 },
      { x: 964, y: 532, width: 128 },
      { x: 2195, y: 552, width: 128 },
      { x: 2350, y: 534, width: 128 },
      { x: 3340, y: 550, width: 128 },
    ],
    switchBridges: [],
    checkpoints: [{ x: 1960 }, { x: 3110 }],
    rocks: [{ x: 330 }, { x: 1400 }, { x: 1740 }, { x: 2990 }],
    props: [
      { type: "lantern", x: 210 },
      { type: "crate", x: 275 },
      { type: "lantern", x: 1085 },
      { type: "lantern", x: 2490 },
      { type: "crate", x: 3200 },
      { type: "lantern", x: 3845 },
      { type: "lantern", x: 4115 },
    ],
    items: [
      { artifactIndex: 0, x: 675, y: 298 },
      { artifactIndex: 1, x: 2530, y: 292 },
      { artifactIndex: 2, x: 3680, y: 312 },
    ],
    gateX: 3980,
  },

  // =========================================================================
  // BAB 4 — ILMU AGAMA (4600 px)
  // Signature: Lantern Pressure Switches & Golden Light Bridges
  // NPCs at 28% (1288) & 68% (3128) | Gate at 4380 (plaza 4096..4600)
  // =========================================================================
  4: {
    levelId: 4,
    worldWidth: 4600,
    playableWidth: 4600,
    totalTiles: 72, // 4608px
    gaps: [
      { startTile: 13, lengthTiles: 5 }, // 832..1152 (320px)
      { startTile: 37, lengthTiles: 5 }, // 2368..2688 (320px)
      { startTile: 56, lengthTiles: 5 }, // 3584..3904 (320px)
    ],
    platforms: [
      { x: 510, y: 522 }, // Zona Awal warm-up terrace
      { x: 1680, y: 518 },
      { x: 1890, y: 422 }, // branching upper madrasah walkway
      { x: 2945, y: 418, width: 176 }, // Zona Tengah serambi -> Artifact 1
    ],
    movingPlatforms: [],
    verticalLifts: [],
    crumblingPlatforms: [],
    switchBridges: [
      {
        switchX: 750,
        durationMs: 6000,
        bridgeTiles: [
          { x: 920, y: 542, width: 144 },
          { x: 1075, y: 542, width: 144 },
          { x: 840, y: 432, width: 144 }, // leads straight to Artifact 0
        ],
      },
      {
        switchX: 2290,
        durationMs: 6000,
        bridgeTiles: [
          { x: 2450, y: 545, width: 144 },
          { x: 2608, y: 524, width: 144 },
          { x: 2775, y: 426, width: 148 }, // leads to Artifact 1 terrace
        ],
      },
      {
        switchX: 3500,
        durationMs: 6000,
        bridgeTiles: [
          { x: 3665, y: 545, width: 144 },
          { x: 3825, y: 465, width: 144 },
          { x: 3985, y: 396, width: 152 }, // Zona Akhir -> Artifact 2
        ],
      },
    ],
    checkpoints: [{ x: 2150 }, { x: 3360 }],
    rocks: [{ x: 340 }, { x: 1500 }, { x: 1980 }, { x: 3250 }],
    props: [
      { type: "plant", x: 205 },
      { type: "lantern", x: 270 },
      { type: "crate", x: 1205 },
      { type: "plant", x: 2060 },
      { type: "plant", x: 2780 },
      { type: "lantern", x: 4245 },
      { type: "lantern", x: 4515 },
    ],
    items: [
      { artifactIndex: 0, x: 840, y: 362 },
      { artifactIndex: 1, x: 2945, y: 348 },
      { artifactIndex: 2, x: 3985, y: 326 },
    ],
    gateX: 4380,
  },

  // =========================================================================
  // BAB 5 — WARISAN DUNIA (5000 px)
  // Signature Climax: Moving Docks + Vertical Lift + Crumbling Stones + Light Bridge
  // NPCs at 28% (1400) & 68% (3400) | Gate at 4780 (plaza 4544..5000)
  // =========================================================================
  5: {
    levelId: 5,
    worldWidth: 5000,
    playableWidth: 5000,
    totalTiles: 79, // 5056px
    gaps: [
      { startTile: 13, lengthTiles: 5 }, // 832..1152 (320px -> Moving Dock 1)
      { startTile: 31, lengthTiles: 5 }, // 1984..2304 (320px -> Crumbling Stones)
      { startTile: 61, lengthTiles: 6 }, // 3904..4288 (384px -> Light Bridge + Moving Dock 2)
    ],
    platforms: [
      { x: 590, y: 522 },
      { x: 755, y: 418, width: 168 }, // Zona Awal -> Artifact 0
      { x: 1680, y: 518 },
      { x: 2945, y: 362, width: 176 }, // Zona Tengah star gallery -> Artifact 1
      { x: 4445, y: 416, width: 168 }, // Zona Akhir harbor tower -> Artifact 2
    ],
    movingPlatforms: [
      { x: 992, y: 528, minX: 892, maxX: 1092, speed: 102, width: 156, startDir: 1 },
      { x: 4255, y: 458, minX: 4170, maxX: 4330, speed: 105, width: 148, startDir: -1 },
    ],
    verticalLifts: [
      { x: 2750, minY: 365, maxY: 545, speed: 104, width: 144, startY: 525 },
    ],
    crumblingPlatforms: [
      { x: 2065, y: 550, width: 128 },
      { x: 2225, y: 532, width: 128 },
      { x: 3735, y: 515, width: 132 },
    ],
    switchBridges: [
      {
        switchX: 3825,
        durationMs: 6000,
        bridgeTiles: [
          { x: 3985, y: 546, width: 144 },
          { x: 4145, y: 534, width: 144 },
        ],
      },
    ],
    checkpoints: [{ x: 2480 }, { x: 3600 }],
    rocks: [{ x: 350 }, { x: 1560 }, { x: 1840 }, { x: 3170 }],
    props: [
      { type: "lantern", x: 205 },
      { type: "crate", x: 275 },
      { type: "plant", x: 1240 },
      { type: "lantern", x: 2380 },
      { type: "crate", x: 3280 },
      { type: "lantern", x: 4645 },
      { type: "lantern", x: 4915 },
    ],
    items: [
      { artifactIndex: 0, x: 755, y: 348 },
      { artifactIndex: 1, x: 2945, y: 292 },
      { artifactIndex: 2, x: 4445, y: 346 },
    ],
    gateX: 4780,
  },
};

export function getLevelLayout(levelId: number): LevelLayout {
  return LEVEL_LAYOUTS[levelId] ?? LEVEL_LAYOUTS[1];
}
