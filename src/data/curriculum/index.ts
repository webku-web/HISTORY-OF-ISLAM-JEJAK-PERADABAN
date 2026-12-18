import { level1Data } from "./level1";
import { level2Data } from "./level2";
import { level3Data } from "./level3";
import { level4Data } from "./level4";
import { level5Data } from "./level5";
import type { ArtifactData, LevelCurriculumData } from "./types";

export const ALL_LEVELS: LevelCurriculumData[] = [
  level1Data,
  level2Data,
  level3Data,
  level4Data,
  level5Data,
];

export const ALL_ARTIFACTS: ArtifactData[] = ALL_LEVELS.flatMap(
  (level) => level.artifacts
);

export function getLevelCurriculum(levelId: number): LevelCurriculumData {
  return ALL_LEVELS.find((level) => level.id === levelId) ?? level1Data;
}

export function getArtifactById(id: string): ArtifactData | undefined {
  return ALL_ARTIFACTS.find((artifact) => artifact.id === id);
}

export function getArtifactsByLevel(levelId: number): ArtifactData[] {
  return ALL_ARTIFACTS.filter((artifact) => artifact.levelId === levelId);
}

export * from "./types";
export * from "./references";
export * from "./archives";
export { level1Data, level2Data, level3Data, level4Data, level5Data };
