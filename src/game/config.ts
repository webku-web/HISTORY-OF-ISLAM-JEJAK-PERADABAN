import type Phaser from "phaser";

export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;

export const GAME_COLORS = {
  deepGreen: "#123B32",
  gold: "#D5A64A",
  parchment: "#E8D9B7",
  brown: "#704B35",
  navy: "#27364C",
} as const;

export function createPhaserConfig(
  phaserLib: typeof Phaser,
  parent: string | HTMLElement,
  scenes: Phaser.Types.Scenes.SceneType[] = []
): Phaser.Types.Core.GameConfig {
  return {
    type: phaserLib.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: GAME_COLORS.deepGreen,
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: phaserLib.Scale.EXPAND,
      autoCenter: phaserLib.Scale.CENTER_BOTH,
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 1200 },
        debug: false,
      },
    },
    scene: scenes,
  };
}
