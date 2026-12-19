import { getLevelCurriculum } from "@/data/curriculum";

export type RoomScope = "all" | 1 | 2 | 3 | 4 | 5;

export interface ClassroomRoom {
  roomId: string;
  roomName: string;
  teacherName: string;
  teacherPin: string;
  scope: RoomScope;
  status: "active" | "ended";
  createdAt: number;
  endedAt?: number;
  students?: Record<string, ClassroomStudent>;
}

export interface ClassroomStudent {
  studentId: string;
  name: string;
  joinedAt: number;
  lastUpdatedAt: number;
  finishedAt?: number;
  status: "playing" | "finished";
  currentLevel: number;
  completedLevels: number[];
  levelScores: Record<number, number>;
  totalScore: number;
  artifactsCount: number;
}

export const ALL_CLASSROOM_LEVEL_IDS = [1, 2, 3, 4, 5] as const;

export function normalizeRoomId(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/\s+/g, "-")
    .replace(/[^A-Z0-9-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 20);
}

export function validateRoomId(raw: string): string | null {
  const normalized = normalizeRoomId(raw);
  if (normalized.length < 3) {
    return "Kode Room minimal 3 karakter (huruf, angka, atau tanda hubung).";
  }
  if (normalized.length > 20) {
    return "Kode Room maksimal 20 karakter.";
  }
  if (!/^[A-Z0-9][A-Z0-9-]*[A-Z0-9]$/.test(normalized)) {
    return "Kode Room harus diawali dan diakhiri huruf atau angka.";
  }
  return null;
}

export function getTargetLevelsForScope(scope: RoomScope): number[] {
  if (scope === "all") {
    return [...ALL_CLASSROOM_LEVEL_IDS];
  }
  return [scope];
}

export function getFirstLevelForScope(scope: RoomScope): number {
  return scope === "all" ? 1 : scope;
}

export function getMaxScoreForScope(scope: RoomScope): number {
  return scope === "all" ? 500 : 100;
}

export function getMaxArtifactsForScope(scope: RoomScope): number {
  return scope === "all" ? 15 : 3;
}

export function getScopeLabel(scope: RoomScope): string {
  if (scope === "all") {
    return "Semua Bab (Bab 1–5)";
  }
  const lvl = getLevelCurriculum(scope);
  return `Bab ${scope} — ${lvl.shortLabel}`;
}

export function parseScopeValue(raw: string): RoomScope {
  if (raw === "all") return "all";
  const n = Number.parseInt(raw, 10);
  if (n === 1 || n === 2 || n === 3 || n === 4 || n === 5) {
    return n;
  }
  return "all";
}
