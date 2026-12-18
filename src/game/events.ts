export interface TouchInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface NearbyInteractable {
  type: "npc" | "gate";
  id: string;
  label: string;
}

export interface HudUpdatePayload {
  levelId: number;
  lives: number;
  maxLives: number;
  collectedItemIds: string[];
  totalItems: number;
  talkedNpcIds: string[];
  totalNpcs: number;
  statusMessage?: string;
}

export type GameEventMap = {
  // Phaser -> React
  ITEM_COLLECTED: { levelId: number; itemId: string };
  NPC_INTERACT: { levelId: number; npcId: string };
  GATE_REACHED: { levelId: number };
  GATE_LOCKED_HINT: {
    levelId: number;
    collectedCount: number;
    totalItems: number;
  };
  NEARBY_INTERACTABLE: NearbyInteractable | null;
  HUD_UPDATE: HudUpdatePayload;
  PROGRESS_UPDATE: { percent: number };
  GAME_OVER: { levelId: number };
  PAUSE_TOGGLED: { paused: boolean };
  OPEN_STUDY_BOOK: void;
  LOAD_PROGRESS: { percent: number };
  SCENE_READY: void;

  // React -> Phaser
  SET_MODAL_PAUSED: { paused: boolean };
  RESUME_GAME: void;
  PAUSE_GAME: void;
  RESTART_LEVEL: void;
  TOUCH_INPUT: TouchInputState;
  TRIGGER_INTERACT: void;
  NPC_TALKED_UPDATED: { npcId: string };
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
