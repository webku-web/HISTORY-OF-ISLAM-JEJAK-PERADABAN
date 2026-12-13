import type { LevelId, LevelProgress, PlayerProgress } from "@/types/game";

const STORAGE_KEY = "history-of-islam-jejak-peradaban-progress-v1";
const CURRENT_VERSION = 1;
const DEFAULT_PASSING_SCORE = 60;

function createInitialLevelProgress(unlocked: boolean): LevelProgress {
  return {
    unlocked,
    completed: false,
    collectedItemIds: [],
    quizScore: null,
    bestQuizScore: 0,
    quizPassed: false,
    attempts: 0,
  };
}

export function createDefaultProgress(): PlayerProgress {
  return {
    version: CURRENT_VERSION,
    levels: {
      1: createInitialLevelProgress(true),
      2: createInitialLevelProgress(false),
      3: createInitialLevelProgress(false),
    },
    totalScore: 0,
    lastPlayedLevel: 1,
    updatedAt: "",
  };
}

function recalculateTotalScore(levels: Record<LevelId, LevelProgress>): number {
  return (
    levels[1].bestQuizScore +
    levels[2].bestQuizScore +
    levels[3].bestQuizScore
  );
}

function isClient(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function getProgress(): PlayerProgress {
  if (!isClient()) {
    return createDefaultProgress();
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createDefaultProgress();
    }

    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    if (!parsed || parsed.version !== CURRENT_VERSION || !parsed.levels) {
      return createDefaultProgress();
    }

    const defaults = createDefaultProgress();
    const merged: PlayerProgress = {
      version: CURRENT_VERSION,
      levels: {
        1: { ...defaults.levels[1], ...parsed.levels[1], unlocked: true },
        2: { ...defaults.levels[2], ...parsed.levels[2] },
        3: { ...defaults.levels[3], ...parsed.levels[3] },
      },
      totalScore: 0,
      lastPlayedLevel: parsed.lastPlayedLevel ?? 1,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
    merged.totalScore = recalculateTotalScore(merged.levels);
    return merged;
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (!isClient()) {
    return;
  }

  try {
    const payload: PlayerProgress = {
      ...progress,
      totalScore: recalculateTotalScore(progress.levels),
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}

export function unlockNextLevel(currentLevelId: LevelId): PlayerProgress {
  const progress = getProgress();
  const nextLevelId = (currentLevelId + 1) as LevelId;

  if (nextLevelId === 2 || nextLevelId === 3) {
    progress.levels[nextLevelId] = {
      ...progress.levels[nextLevelId],
      unlocked: true,
    };
  }

  saveProgress(progress);
  return progress;
}

export function markItemCollected(
  levelId: LevelId,
  itemId: string
): PlayerProgress {
  const progress = getProgress();
  const level = progress.levels[levelId];

  if (!level.collectedItemIds.includes(itemId)) {
    progress.levels[levelId] = {
      ...level,
      collectedItemIds: [...level.collectedItemIds, itemId],
    };
    progress.lastPlayedLevel = levelId;
    saveProgress(progress);
  }

  return progress;
}

export function saveQuizResult(
  levelId: LevelId,
  score: number,
  passingScore: number = DEFAULT_PASSING_SCORE
): PlayerProgress {
  const progress = getProgress();
  const level = progress.levels[levelId];
  const passed = score >= passingScore;

  progress.levels[levelId] = {
    ...level,
    quizScore: score,
    bestQuizScore: Math.max(level.bestQuizScore, score),
    quizPassed: level.quizPassed || passed,
    completed: level.completed || passed,
    attempts: level.attempts + 1,
  };
  progress.lastPlayedLevel = levelId;

  if (passed && levelId < 3) {
    const nextLevelId = (levelId + 1) as LevelId;
    progress.levels[nextLevelId] = {
      ...progress.levels[nextLevelId],
      unlocked: true,
    };
  }

  progress.totalScore = recalculateTotalScore(progress.levels);
  saveProgress(progress);
  return progress;
}

export function resetProgress(): PlayerProgress {
  const fresh = createDefaultProgress();
  if (isClient()) {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors safely.
    }
  }
  saveProgress(fresh);
  return fresh;
}
