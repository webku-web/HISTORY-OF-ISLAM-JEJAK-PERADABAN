"use client";

import { getLevelCurriculum } from "@/data/curriculum";

const preloadedImageUrls = new Set<string>();
let phaserPreloadStarted = false;

const CORE_GAME_ASSETS = [
  "/assets/characters/player-sheet.png",
  "/assets/tiles/ground-top.png",
  "/assets/tiles/ground-fill.png",
  "/assets/tiles/platform.png",
  "/assets/obstacles/rock.png",
  "/assets/structures/knowledge-gate.png",
  "/assets/structures/knowledge-gate-open.png",
  "/assets/props/prop-pillar.png",
  "/assets/props/prop-lantern.png",
  "/assets/props/prop-crate.png",
  "/assets/props/prop-plant.png",
];

function prefetchImage(url: string): void {
  if (typeof window === "undefined" || !url || preloadedImageUrls.has(url)) {
    return;
  }
  preloadedImageUrls.add(url);
  const img = new window.Image();
  img.decoding = "async";
  img.src = url;
}

/**
 * Silently preloads Phaser JS chunk (once) and all image assets needed
 * for the selected level while the player is browsing the World Map.
 */
export function preloadLevelAssets(levelId: number): void {
  if (typeof window === "undefined") return;

  if (!phaserPreloadStarted) {
    phaserPreloadStarted = true;
    void import("phaser").catch(() => {
      phaserPreloadStarted = false;
    });
  }

  CORE_GAME_ASSETS.forEach(prefetchImage);

  const levelData = getLevelCurriculum(levelId);
  prefetchImage(levelData.backgroundPath);
  levelData.npcs.forEach((npc) => prefetchImage(npc.spritePath));
  levelData.artifacts.forEach((artifact) => prefetchImage(artifact.imagePath));
}
