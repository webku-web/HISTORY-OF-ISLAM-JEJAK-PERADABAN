import type { LevelId } from "@/types/game";

export const TILE_SIZE = 64;
export const GROUND_TOP_Y = 624; // 624..688 (ground-top), 688..752 (ground-fill)
export const PLATFORM_WIDTH = 192;
export const PLATFORM_HEIGHT = 48;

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
  itemId: string;
  x: number;
  y: number;
}

export interface LevelLayout {
  levelId: LevelId;
  totalTiles: number;
  gaps: GroundGap[];
  platforms: PlatformDef[];
  rocks: RockDef[];
  items: ItemPlacement[];
  gateX: number;
}

export const LEVEL_LAYOUTS: Record<LevelId, LevelLayout> = {
  1: {
    levelId: 1,
    totalTiles: 58, // 3712 px
    gaps: [
      { startTile: 16, lengthTiles: 2 },
      { startTile: 36, lengthTiles: 2 },
    ],
    platforms: [
      { x: 520, y: 500 },
      { x: 1088, y: 485 },
      { x: 1580, y: 495 },
      { x: 1860, y: 390 },
      { x: 2368, y: 485 },
      { x: 2820, y: 495 },
    ],
    rocks: [{ x: 760 }, { x: 1420 }, { x: 2620 }],
    items: [
      { itemId: "bayt-al-hikmah", x: 520, y: 428 },
      { itemId: "manuscript", x: 1860, y: 318 },
      { itemId: "writing-tools", x: 2820, y: 423 },
    ],
    gateX: 3480,
  },
  2: {
    levelId: 2,
    totalTiles: 62, // 3968 px
    gaps: [
      { startTile: 14, lengthTiles: 2 },
      { startTile: 30, lengthTiles: 3 },
      { startTile: 47, lengthTiles: 2 },
    ],
    platforms: [
      { x: 480, y: 500 },
      { x: 960, y: 490 },
      { x: 1380, y: 485 },
      { x: 1660, y: 380 },
      { x: 2016, y: 485 },
      { x: 2450, y: 495 },
      { x: 2740, y: 390 },
      { x: 3072, y: 485 },
    ],
    rocks: [{ x: 680 }, { x: 1220 }, { x: 2280 }, { x: 3340 }],
    items: [
      { itemId: "algebra", x: 960, y: 418 },
      { itemId: "astrolabe", x: 1660, y: 308 },
      { itemId: "scientific-work", x: 2740, y: 318 },
    ],
    gateX: 3740,
  },
  3: {
    levelId: 3,
    totalTiles: 66, // 4224 px
    gaps: [
      { startTile: 12, lengthTiles: 2 },
      { startTile: 24, lengthTiles: 3 },
      { startTile: 38, lengthTiles: 2 },
      { startTile: 51, lengthTiles: 3 },
    ],
    platforms: [
      { x: 460, y: 500 },
      { x: 832, y: 485 },
      { x: 1180, y: 480 },
      { x: 1632, y: 485 },
      { x: 1920, y: 380 },
      { x: 2260, y: 490 },
      { x: 2496, y: 485 },
      { x: 2860, y: 490 },
      { x: 3140, y: 380 },
      { x: 3360, y: 485 },
    ],
    rocks: [
      { x: 630 },
      { x: 1360 },
      { x: 2140 },
      { x: 2740 },
      { x: 3680 },
    ],
    items: [
      { itemId: "geometry", x: 832, y: 413 },
      { itemId: "star-map", x: 1920, y: 308 },
      { itemId: "legacy-of-knowledge", x: 3140, y: 308 },
    ],
    gateX: 3990,
  },
};
