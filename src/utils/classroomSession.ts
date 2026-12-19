import { ALL_ARTIFACTS } from "@/data/curriculum";
import type { LevelProgress, PlayerProgress } from "@/types/game";
import {
  ALL_CLASSROOM_LEVEL_IDS,
  getFirstLevelForScope,
  getTargetLevelsForScope,
  type ClassroomStudent,
  type RoomScope,
} from "@/utils/classroomTypes";

const CLASSROOM_SESSION_KEY = "classroom_session_v1";
const TEACHER_PIN_CACHE_KEY = "classroom_teacher_pins_v1";
const DEFAULT_PASSING_SCORE = 60;
const VALID_ARTIFACT_IDS = new Set(ALL_ARTIFACTS.map((a) => a.id));

export interface ClassroomSessionState {
  roomId: string;
  roomName: string;
  teacherName: string;
  scope: RoomScope;
  studentId: string;
  studentName: string;
  joinedAt: number;
  finishedAt?: number;
  progress: PlayerProgress;
}

function isBrowser(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.sessionStorage !== "undefined"
  );
}

function createInitialLevelState(unlocked: boolean): LevelProgress {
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

function rebuildClassroomProgress(
  levels: Record<number, LevelProgress>,
  scope: RoomScope,
  rawCollectedArtifacts: string[],
  rawTalkedNpcs: string[]
): Pick<
  PlayerProgress,
  | "unlockedLevels"
  | "completedLevels"
  | "levelScores"
  | "collectedArtifacts"
  | "talkedNpcs"
  | "totalScore"
> {
  const targetLevels = getTargetLevelsForScope(scope);
  const targetSet = new Set(targetLevels);
  const unlockedLevels: number[] = [];
  const completedLevels: number[] = [];
  const levelScores: Record<number, number> = {};
  let totalScore = 0;

  if (scope === "all") {
    levels[1].unlocked = true;
  } else {
    for (const id of ALL_CLASSROOM_LEVEL_IDS) {
      levels[id].unlocked = id === scope;
    }
  }

  for (const id of ALL_CLASSROOM_LEVEL_IDS) {
    const lvl = levels[id];
    if (lvl.bestQuizScore >= DEFAULT_PASSING_SCORE) {
      lvl.quizPassed = true;
      lvl.completed = true;
    }
    if (scope === "all" && lvl.completed && id < 5) {
      levels[id + 1].unlocked = true;
    }
    if (lvl.unlocked && targetSet.has(id)) unlockedLevels.push(id);
    if (lvl.completed && targetSet.has(id)) completedLevels.push(id);
    levelScores[id] = lvl.bestQuizScore;
    if (targetSet.has(id)) {
      totalScore += lvl.bestQuizScore;
    }
  }

  const artifactSet = new Set<string>();
  rawCollectedArtifacts.forEach((id) => {
    if (VALID_ARTIFACT_IDS.has(id)) artifactSet.add(id);
  });
  for (const id of targetLevels) {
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

export function createClassroomProgress(scope: RoomScope): PlayerProgress {
  const firstLevel = getFirstLevelForScope(scope);
  const levels: Record<number, LevelProgress> = {
    1: createInitialLevelState(scope === "all" || scope === 1),
    2: createInitialLevelState(scope === 2),
    3: createInitialLevelState(scope === 3),
    4: createInitialLevelState(scope === 4),
    5: createInitialLevelState(scope === 5),
  };

  const derived = rebuildClassroomProgress(levels, scope, [], []);
  return {
    version: 2,
    levels,
    ...derived,
    lastPlayedLevel: firstLevel,
    updatedAt: "",
  };
}

export function getClassroomSession(): ClassroomSessionState | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(CLASSROOM_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ClassroomSessionState>;
    if (
      !parsed ||
      typeof parsed.roomId !== "string" ||
      typeof parsed.studentId !== "string" ||
      typeof parsed.studentName !== "string" ||
      !parsed.progress
    ) {
      return null;
    }

    const scope: RoomScope =
      parsed.scope === "all" ||
      parsed.scope === 1 ||
      parsed.scope === 2 ||
      parsed.scope === 3 ||
      parsed.scope === 4 ||
      parsed.scope === 5
        ? parsed.scope
        : "all";

    const baseProgress = createClassroomProgress(scope);
    const levels: Record<number, LevelProgress> = {};
    for (const id of ALL_CLASSROOM_LEVEL_IDS) {
      const incoming = parsed.progress.levels?.[id];
      levels[id] = {
        ...baseProgress.levels[id],
        ...incoming,
        collectedItemIds: Array.isArray(incoming?.collectedItemIds)
          ? incoming.collectedItemIds
          : [],
      };
    }

    const derived = rebuildClassroomProgress(
      levels,
      scope,
      Array.isArray(parsed.progress.collectedArtifacts)
        ? parsed.progress.collectedArtifacts
        : [],
      Array.isArray(parsed.progress.talkedNpcs)
        ? parsed.progress.talkedNpcs
        : []
    );

    return {
      roomId: parsed.roomId,
      roomName: parsed.roomName ?? parsed.roomId,
      teacherName: parsed.teacherName ?? "",
      scope,
      studentId: parsed.studentId,
      studentName: parsed.studentName,
      joinedAt:
        typeof parsed.joinedAt === "number" ? parsed.joinedAt : Date.now(),
      finishedAt:
        typeof parsed.finishedAt === "number" ? parsed.finishedAt : undefined,
      progress: {
        version: 2,
        levels,
        ...derived,
        lastPlayedLevel:
          typeof parsed.progress.lastPlayedLevel === "number"
            ? parsed.progress.lastPlayedLevel
            : getFirstLevelForScope(scope),
        updatedAt: parsed.progress.updatedAt ?? "",
      },
    };
  } catch {
    return null;
  }
}

export function saveClassroomSession(session: ClassroomSessionState): void {
  if (!isBrowser()) return;
  try {
    const derived = rebuildClassroomProgress(
      session.progress.levels,
      session.scope,
      session.progress.collectedArtifacts,
      session.progress.talkedNpcs
    );
    const payload: ClassroomSessionState = {
      ...session,
      progress: {
        ...session.progress,
        ...derived,
        updatedAt: new Date().toISOString(),
      },
    };
    window.sessionStorage.setItem(
      CLASSROOM_SESSION_KEY,
      JSON.stringify(payload)
    );
  } catch {
    // Ignore sessionStorage quota or private-mode errors safely.
  }
}

export function clearClassroomSession(): void {
  if (!isBrowser()) return;
  try {
    window.sessionStorage.removeItem(CLASSROOM_SESSION_KEY);
  } catch {
    // Ignore storage errors safely.
  }
}

export function hasFinishedClassroomScope(
  session: ClassroomSessionState
): boolean {
  const targets = getTargetLevelsForScope(session.scope);
  return targets.every((id) =>
    session.progress.completedLevels.includes(id)
  );
}

export function markClassroomItemCollected(
  levelId: number,
  itemId: string
): ClassroomSessionState | null {
  const session = getClassroomSession();
  if (!session) return null;

  const level = session.progress.levels[levelId];
  if (!level) return session;

  if (!level.collectedItemIds.includes(itemId)) {
    session.progress.levels[levelId] = {
      ...level,
      collectedItemIds: [...level.collectedItemIds, itemId],
    };
  }
  if (
    VALID_ARTIFACT_IDS.has(itemId) &&
    !session.progress.collectedArtifacts.includes(itemId)
  ) {
    session.progress.collectedArtifacts = [
      ...session.progress.collectedArtifacts,
      itemId,
    ];
  }
  session.progress.lastPlayedLevel = levelId;
  saveClassroomSession(session);
  return getClassroomSession();
}

export function markClassroomNpcTalked(
  npcId: string
): ClassroomSessionState | null {
  const session = getClassroomSession();
  if (!session) return null;

  if (!session.progress.talkedNpcs.includes(npcId)) {
    session.progress.talkedNpcs = [...session.progress.talkedNpcs, npcId];
    saveClassroomSession(session);
  }
  return getClassroomSession();
}

export function saveClassroomQuizResult(
  levelId: number,
  score: number,
  passingScore: number = DEFAULT_PASSING_SCORE
): ClassroomSessionState | null {
  const session = getClassroomSession();
  if (!session) return null;

  const level = session.progress.levels[levelId];
  if (!level) return session;

  const clampedScore = Math.max(0, Math.min(100, score));
  const passed = clampedScore >= passingScore;

  session.progress.levels[levelId] = {
    ...level,
    quizScore: clampedScore,
    bestQuizScore: Math.max(level.bestQuizScore, clampedScore),
    quizPassed: level.quizPassed || passed,
    completed: level.completed || passed,
    attempts: level.attempts + 1,
  };
  session.progress.lastPlayedLevel = levelId;

  if (
    session.scope === "all" &&
    passed &&
    levelId < 5 &&
    session.progress.levels[levelId + 1]
  ) {
    session.progress.levels[levelId + 1] = {
      ...session.progress.levels[levelId + 1],
      unlocked: true,
    };
  }

  saveClassroomSession(session);
  const updated = getClassroomSession();
  if (updated && hasFinishedClassroomScope(updated) && !updated.finishedAt) {
    updated.finishedAt = Date.now();
    saveClassroomSession(updated);
    return getClassroomSession();
  }
  return updated;
}

export function buildStudentSyncPayload(
  session: ClassroomSessionState,
  currentLevel?: number
): ClassroomStudent {
  const finished = hasFinishedClassroomScope(session);
  const now = Date.now();

  const levelScores: Record<number, number> = {};
  for (const id of ALL_CLASSROOM_LEVEL_IDS) {
    levelScores[id] = session.progress.levelScores[id] ?? 0;
  }

  const payload: ClassroomStudent = {
    studentId: session.studentId,
    name: session.studentName,
    joinedAt: session.joinedAt,
    lastUpdatedAt: now,
    status: finished ? "finished" : "playing",
    currentLevel: currentLevel ?? session.progress.lastPlayedLevel,
    completedLevels: [...session.progress.completedLevels],
    levelScores,
    totalScore: session.progress.totalScore,
    artifactsCount: session.progress.collectedArtifacts.length,
  };

  if (finished) {
    payload.finishedAt = session.finishedAt ?? now;
  }

  return payload;
}

/**
 * Remember verified Teacher PIN per room inside sessionStorage for smoother dashboard refresh.
 */
export function cacheTeacherPin(roomId: string, pin: string): void {
  if (!isBrowser()) return;
  try {
    const raw = window.sessionStorage.getItem(TEACHER_PIN_CACHE_KEY);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[roomId] = pin;
    window.sessionStorage.setItem(TEACHER_PIN_CACHE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors safely.
  }
}

export function getCachedTeacherPin(roomId: string): string | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.sessionStorage.getItem(TEACHER_PIN_CACHE_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return typeof map[roomId] === "string" ? map[roomId] : null;
  } catch {
    return null;
  }
}
