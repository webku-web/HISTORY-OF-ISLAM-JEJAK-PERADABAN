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
  /** Playable track width up to right side of Knowledge Gate */
  playableWidth: number;
  /** Total ground tiles (includes +512px extension past gate for wide screens) */
  totalTiles: number;
  gaps: GroundGap[];
  platforms: PlatformDef[];
  rocks: RockDef[];
  props: PropDef[];
  items: ItemPlacement[];
  gateX: number;
}

export const LEVEL_LAYOUTS: Record<number, LevelLayout> = {
  // Level 1: Baghdad Pagi (3400px playable, totalTiles 62 = 3968px)
  // NPCs at ~28% (952px) & ~68% (2312px) — both verified on flat solid ground away from gaps & rocks
  1: {
    levelId: 1,
    playableWidth: 3400,
    totalTiles: 62,
    gaps: [
      { startTile: 19, lengthTiles: 2 }, // 1216..1344
      { startTile: 40, lengthTiles: 2 }, // 2560..2688
    ],
    platforms: [
      { x: 680, y: 500 }, // ~20% artifact 0
      { x: 1280, y: 485 }, // bridge over gap 1
      { x: 1760, y: 490 }, // ~52% artifact 1
      { x: 2624, y: 485 }, // bridge over gap 2
      { x: 2800, y: 495 }, // ~82% artifact 2
    ],
    rocks: [{ x: 480 }, { x: 1520 }, { x: 2040 }],
    props: [
      { type: "plant", x: 240 },
      { type: "crate", x: 330 },
      { type: "plant", x: 1120 },
      { type: "crate", x: 2180 },
      { type: "plant", x: 2980 },
      { type: "crate", x: 3310 },
    ],
    items: [
      { artifactIndex: 0, x: 680, y: 428 },
      { artifactIndex: 1, x: 1760, y: 418 },
      { artifactIndex: 2, x: 2800, y: 423 },
    ],
    gateX: 3160,
  },

  // Level 2: Bayt al-Hikmah & Taman Perpustakaan (3450px playable, totalTiles 63 = 4032px)
  // NPCs at ~28% (966px) & ~68% (2346px) — both verified on flat solid ground
  2: {
    levelId: 2,
    playableWidth: 3450,
    totalTiles: 63,
    gaps: [
      { startTile: 20, lengthTiles: 2 }, // 1280..1408
      { startTile: 41, lengthTiles: 2 }, // 2624..2752
    ],
    platforms: [
      { x: 690, y: 495 }, // ~20% artifact 0
      { x: 1344, y: 485 }, // over gap 1
      { x: 1580, y: 495 },
      { x: 1800, y: 395 }, // ~52% artifact 1 (stepped from 1580)
      { x: 2688, y: 485 }, // over gap 2
      { x: 2840, y: 490 }, // ~82% artifact 2
    ],
    rocks: [{ x: 470 }, { x: 1140 }, { x: 2080 }],
    props: [
      { type: "plant", x: 230 },
      { type: "lantern", x: 320 },
      { type: "plant", x: 1100 },
      { type: "lantern", x: 2210 },
      { type: "plant", x: 3020 },
      { type: "lantern", x: 3360 },
    ],
    items: [
      { artifactIndex: 0, x: 690, y: 423 },
      { artifactIndex: 1, x: 1800, y: 323 },
      { artifactIndex: 2, x: 2840, y: 418 },
    ],
    gateX: 3210,
  },

  // Level 3: Observatorium Malam & Sains (3500px playable, totalTiles 64 = 4096px)
  // NPCs at ~28% (980px) & ~68% (2380px) — both verified on flat solid ground
  3: {
    levelId: 3,
    playableWidth: 3500,
    totalTiles: 64,
    gaps: [
      { startTile: 19, lengthTiles: 2 }, // 1216..1344
      { startTile: 32, lengthTiles: 2 }, // 2048..2176
      { startTile: 41, lengthTiles: 2 }, // 2624..2752
    ],
    platforms: [
      { x: 700, y: 495 }, // ~20% artifact 0
      { x: 1280, y: 485 }, // over gap 1
      { x: 1600, y: 495 },
      { x: 1820, y: 395 }, // ~52% artifact 1
      { x: 2112, y: 485 }, // over gap 2
      { x: 2688, y: 485 }, // over gap 3
      { x: 2870, y: 490 }, // ~82% artifact 2
    ],
    rocks: [{ x: 480 }, { x: 1460 }, { x: 2520 }],
    props: [
      { type: "lantern", x: 220 },
      { type: "crate", x: 310 },
      { type: "lantern", x: 1120 },
      { type: "lantern", x: 2250 },
      { type: "lantern", x: 3060 },
      { type: "lantern", x: 3410 },
    ],
    items: [
      { artifactIndex: 0, x: 700, y: 423 },
      { artifactIndex: 1, x: 1820, y: 323 },
      { artifactIndex: 2, x: 2870, y: 418 },
    ],
    gateX: 3260,
  },

  // Level 4: Serambi Madrasah & Ilmu Agama (3550px playable, totalTiles 65 = 4160px)
  // NPCs at ~28% (994px) & ~68% (2414px) — both verified on flat solid ground
  4: {
    levelId: 4,
    playableWidth: 3550,
    totalTiles: 65,
    gaps: [
      { startTile: 20, lengthTiles: 2 }, // 1280..1408
      { startTile: 33, lengthTiles: 2 }, // 2112..2240
      { startTile: 42, lengthTiles: 2 }, // 2688..2816
    ],
    platforms: [
      { x: 520, y: 500 },
      { x: 710, y: 405 }, // ~20% artifact 0
      { x: 1344, y: 485 }, // over gap 1
      { x: 1850, y: 490 }, // ~52% artifact 1
      { x: 2176, y: 485 }, // over gap 2
      { x: 2752, y: 485 }, // over gap 3
      { x: 2920, y: 490 }, // ~82% artifact 2
    ],
    rocks: [{ x: 410 }, { x: 1580 }, { x: 2560 }],
    props: [
      { type: "plant", x: 220 },
      { type: "lantern", x: 300 },
      { type: "crate", x: 1150 },
      { type: "plant", x: 2300 },
      { type: "lantern", x: 3100 },
      { type: "plant", x: 3460 },
    ],
    items: [
      { artifactIndex: 0, x: 710, y: 333 },
      { artifactIndex: 1, x: 1850, y: 418 },
      { artifactIndex: 2, x: 2920, y: 418 },
    ],
    gateX: 3300,
  },

  // Level 5: Senja Peradaban & Warisan Dunia (3600px playable, totalTiles 66 = 4224px)
  // NPCs at ~28% (1008px) & ~68% (2448px) — both verified on flat solid ground
  5: {
    levelId: 5,
    playableWidth: 3600,
    totalTiles: 66,
    gaps: [
      { startTile: 19, lengthTiles: 2 }, // 1216..1344
      { startTile: 33, lengthTiles: 3 }, // 2112..2304
      { startTile: 43, lengthTiles: 2 }, // 2752..2880
    ],
    platforms: [
      { x: 720, y: 495 }, // ~20% artifact 0
      { x: 1280, y: 485 }, // over gap 1
      { x: 1640, y: 495 },
      { x: 1872, y: 395 }, // ~52% artifact 1
      { x: 2208, y: 485 }, // over gap 2
      { x: 2816, y: 485 }, // over gap 3
      { x: 2952, y: 490 }, // ~82% artifact 2
    ],
    rocks: [{ x: 490 }, { x: 1470 }, { x: 2600 }, { x: 3140 }],
    props: [
      { type: "lantern", x: 230 },
      { type: "crate", x: 320 },
      { type: "plant", x: 1140 },
      { type: "lantern", x: 2350 },
      { type: "crate", x: 3060 },
      { type: "lantern", x: 3500 },
    ],
    items: [
      { artifactIndex: 0, x: 720, y: 423 },
      { artifactIndex: 1, x: 1872, y: 323 },
      { artifactIndex: 2, x: 2952, y: 418 },
    ],
    gateX: 3350,
  },
};

export function getLevelLayout(levelId: number): LevelLayout {
  return LEVEL_LAYOUTS[levelId] ?? LEVEL_LAYOUTS[1];
}
