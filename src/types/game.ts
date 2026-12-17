export type LevelId = 1 | 2 | 3;
export type CurriculumLevelId = 1 | 2 | 3 | 4 | 5;

export type ModerateValueKey =
  | "tasamuh"
  | "tawazun"
  | "itidal"
  | "berpikir-kritis"
  | "rahmatan-lil-alamin";

export interface ModerateValueInfo {
  key: ModerateValueKey;
  label: string;
  explanation: string;
}

export interface HistoricalItem {
  id: string;
  levelId: LevelId;
  category: string;
  title: string;
  subtitle: string;
  era: string;
  imagePath: string;
  description: string;
  keyFigures: string[];
  keyFacts: string[];
  moderateValue: ModerateValueInfo;
  sources: string[];
}

export type QuestionType = "multiple-choice" | "true-false" | "moderate-value";

export interface QuizQuestion {
  id: string;
  levelId: LevelId;
  type: QuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  moderateValueTag?: ModerateValueKey;
}

export interface LevelConfig {
  id: LevelId;
  slug: string;
  title: string;
  subtitle: string;
  era: string;
  description: string;
  summaryText: string;
  backgroundPath: string;
  itemIds: string[];
  passingScore: number;
  maxScore: number;
}

export interface LevelProgress {
  unlocked: boolean;
  completed: boolean;
  collectedItemIds: string[];
  quizScore: number | null;
  bestQuizScore: number;
  quizPassed: boolean;
  attempts: number;
}

export interface PlayerProgress {
  version: number;
  levels: Record<number, LevelProgress>;
  unlockedLevels: number[];
  completedLevels: number[];
  levelScores: Record<number, number>;
  collectedArtifacts: string[];
  talkedNpcs: string[];
  totalScore: number;
  lastPlayedLevel: number;
  updatedAt: string;
}
