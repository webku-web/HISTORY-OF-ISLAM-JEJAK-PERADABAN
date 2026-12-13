import type { LevelId } from "@/types/game";

export interface TouchInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface HudUpdatePayload {
  levelId: LevelId;
  lives: number;
  maxLives: number;
  collectedItemIds: string[];
  totalItems: number;
  statusMessage?: string;
}

export type GameEventMap = {
  // Phaser -> React
  ITEM_COLLECTED: { levelId: LevelId; itemId: string };
  GATE_REACHED: { levelId: LevelId };
  HUD_UPDATE: HudUpdatePayload;
  GAME_OVER: { levelId: LevelId };
  PAUSE_TOGGLED: { paused: boolean };

  // React -> Phaser
  RESUME_GAME: void;
  PAUSE_GAME: void;
  RESTART_LEVEL: void;
  TOUCH_INPUT: TouchInputState;
};

type Listener<T> = (payload: T) => void;

class GameEventBus {
  private listeners = new Map<keyof GameEventMap, Set<Listener<never>>>();

  on<K extends keyof GameEventMap>(
    event: K,
    listener: Listener<GameEventMap[K]>
  ): () => void {
    const existing = this.listeners.get(event) ?? new Set();
    existing.add(listener as Listener<never>);
    this.listeners.set(event, existing);

    return () => {
      existing.delete(listener as Listener<never>);
    };
  }

  emit<K extends keyof GameEventMap>(event: K, payload: GameEventMap[K]): void {
    const existing = this.listeners.get(event);
    if (!existing) return;

    existing.forEach((listener) => {
      (listener as Listener<GameEventMap[K]>)(payload);
    });
  }
}

export const gameEvents = new GameEventBus();
