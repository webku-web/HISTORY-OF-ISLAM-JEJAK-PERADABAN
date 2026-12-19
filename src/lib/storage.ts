import { ALL_ARTIFACTS, ALL_LEVELS } from "@/data/curriculum";
import type { LevelProgress, PlayerProgress } from "@/types/game";

const STORAGE_KEY = "history-of-islam-jejak-peradaban-progress-v1";
const CURRENT_VERSION = 2;
const DEFAULT_PASSING_SCORE = 60;
const LEVEL_IDS = [1, 2, 3, 4, 5] as const;

const VALID_ARTIFACT_IDS = new Set(ALL_ARTIFACTS.map((a) => a.id));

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

function buildDerivedFields(
  levels: Record<number, LevelProgress>,
  rawCollectedArtifacts: string[],
  rawTalkedNpcs: string[]
) {
  const unlockedLevels: number[] = [];
  const completedLevels: number[] = [];
  const levelScores: Record<number, number> = {};
  let totalScore = 0;

  // Ensure sequential unlocking consistency
  levels[1].unlocked = true;
  for (const id of LEVEL_IDS) {
    const lvl = levels[id];
    if (lvl.bestQuizScore >= DEFAULT_PASSING_SCORE) {
      lvl.quizPassed = true;
      lvl.completed = true;
    }
    if (lvl.completed && id < 5) {
      levels[id + 1].unlocked = true;
    }
    if (lvl.unlocked) unlockedLevels.push(id);
    if (lvl.completed) completedLevels.push(id);
    levelScores[id] = lvl.bestQuizScore;
    totalScore += lvl.bestQuizScore;
  }

  // Merge collectedArtifacts from top-level and per-level lists, sanitized to ALL_ARTIFACTS
  const artifactSet = new Set<string>();
  rawCollectedArtifacts.forEach((id) => {
    if (VALID_ARTIFACT_IDS.has(id)) artifactSet.add(id);
  });
  for (const id of LEVEL_IDS) {
    levels[id].collectedItemIds.forEach((itemId) => {
      if (VALID_ARTIFACT_IDS.has(itemId)) artifactSet.add(itemId);
    });
  }

  const talkedNpcs = Array.from(new Set(rawTalkedNpcs.filter(Boolean)));

  return {
    unlockedLevels,
    completedLevels,
    levelScores,
    collectedArtifacts: Array.from(artifactSet),
    talkedNpcs,
    totalScore,
  };
}

export function createDefaultProgress(): PlayerProgress {
  const levels: Record<number, LevelProgress> = {
    1: createInitialLevelProgress(true),
    2: createInitialLevelProgress(false),
    3: createInitialLevelProgress(false),
    4: createInitialLevelProgress(false),
    5: createInitialLevelProgress(false),
  };

  const derived = buildDerivedFields(levels, [], []);

  return {
    version: CURRENT_VERSION,
    levels,
    ...derived,
    lastPlayedLevel: 1,
    updatedAt: "",
  };
}

function isClient(): boolean {
  return (
    typeof window !== "undefined" && typeof window.localStorage !== "undefined"
  );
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
    if (!parsed || typeof parsed !== "object") {
      return createDefaultProgress();
    }

    const defaults = createDefaultProgress();
    const parsedLevels = parsed.levels ?? {};
    const levels: Record<number, LevelProgress> = {};

    for (const id of LEVEL_IDS) {
      const incoming = parsedLevels[id];
      const base = defaults.levels[id];
      const bestScore =
        typeof incoming?.bestQuizScore === "number"
          ? incoming.bestQuizScore
          : typeof parsed.levelScores?.[id] === "number"
            ? parsed.levelScores[id]
            : 0;

      levels[id] = {
        ...base,
        ...incoming,
        unlocked: id === 1 ? true : Boolean(incoming?.unlocked),
        bestQuizScore: Math.max(0, Math.min(100, bestScore)),
        collectedItemIds: Array.isArray(incoming?.collectedItemIds)
          ? incoming.collectedItemIds
          : [],
      };
    }

    const rawCollected = Array.isArray(parsed.collectedArtifacts)
      ? parsed.collectedArtifacts
      : [];
    const rawTalked = Array.isArray(parsed.talkedNpcs) ? parsed.talkedNpcs : [];
    const derived = buildDerivedFields(levels, rawCollected, rawTalked);

    const safeLastLevel =
      typeof parsed.lastPlayedLevel === "number" &&
      parsed.lastPlayedLevel >= 1 &&
      parsed.lastPlayedLevel <= ALL_LEVELS.length &&
      levels[parsed.lastPlayedLevel]?.unlocked
        ? parsed.lastPlayedLevel
        : derived.unlockedLevels[derived.unlockedLevels.length - 1] ?? 1;

    return {
      version: CURRENT_VERSION,
      levels,
      ...derived,
      lastPlayedLevel: safeLastLevel,
      updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (!isClient()) {
    return;
  }

  try {
    const derived = buildDerivedFields(
      progress.levels,
      progress.collectedArtifacts ?? [],
      progress.talkedNpcs ?? []
    );

    const payload: PlayerProgress = {
      ...progress,
      version: CURRENT_VERSION,
      ...derived,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}

export function unlockNextLevel(currentLevelId: number): PlayerProgress {
  const progress = getProgress();
  const nextLevelId = currentLevelId + 1;

  if (nextLevelId >= 2 && nextLevelId <= 5 && progress.levels[nextLevelId]) {
    progress.levels[nextLevelId] = {
      ...progress.levels[nextLevelId],
      unlocked: true,
    };
  }

  saveProgress(progress);
  return getProgress();
}

export function markItemCollected(
  levelId: number,
  itemId: string
): PlayerProgress {
  const progress = getProgress();
  const level = progress.levels[levelId];
  if (!level) return progress;

  let changed = false;

  if (!level.collectedItemIds.includes(itemId)) {
    progress.levels[levelId] = {
      ...level,
      collectedItemIds: [...level.collectedItemIds, itemId],
    };
    changed = true;
  }

  if (
    VALID_ARTIFACT_IDS.has(itemId) &&
    !progress.collectedArtifacts.includes(itemId)
  ) {
    progress.collectedArtifacts = [...progress.collectedArtifacts, itemId];
    changed = true;
  }

  if (changed) {
    progress.lastPlayedLevel = levelId;
    saveProgress(progress);
  }

  return getProgress();
}

export function markNpcTalked(npcId: string): PlayerProgress {
  const progress = getProgress();
  if (!progress.talkedNpcs.includes(npcId)) {
    progress.talkedNpcs = [...progress.talkedNpcs, npcId];
    saveProgress(progress);
  }
  return getProgress();
}

export function saveQuizResult(
  levelId: number,
  score: number,
  passingScore: number = DEFAULT_PASSING_SCORE
): PlayerProgress {
  const progress = getProgress();
  const level = progress.levels[levelId];
  if (!level) return progress;

  const clampedScore = Math.max(0, Math.min(100, score));
  const passed = clampedScore >= passingScore;

  progress.levels[levelId] = {
    ...level,
    quizScore: clampedScore,
    bestQuizScore: Math.max(level.bestQuizScore, clampedScore),
    quizPassed: level.quizPassed || passed,
    completed: level.completed || passed,
    attempts: level.attempts + 1,
  };
  progress.lastPlayedLevel = levelId;

  if (passed && levelId < 5 && progress.levels[levelId + 1]) {
    progress.levels[levelId + 1] = {
      ...progress.levels[levelId + 1],
      unlocked: true,
    };
  }

  saveProgress(progress);
  return getProgress();
}

const ALL_LEVEL_IDS = [1, 2, 3, 4, 5] as const;

export function hasCompletedAllLevels(completedLevels: number[]): boolean {
  return ALL_LEVEL_IDS.every((id) => completedLevels.includes(id));
}

export function hasUnlockedCompleteBook(progress?: PlayerProgress): boolean {
  const current = progress ?? getProgress();
  return hasCompletedAllLevels(current.completedLevels);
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
