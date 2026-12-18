export interface TimelineItem {
  period: string;
  event: string;
  meaning?: string;
}

export interface ModuleSubChapter {
  id: string;
  tabLabel: string;
  title: string;
  paragraphs: string[];
  highlights?: {
    title: string;
    items: string[];
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
  keyTakeaway?: string;
}

export interface WasathiyahValue {
  term: string;
  title: string;
  description: string;
  studentApplication: string[];
}

export interface NpcDialogueTurn {
  speaker: "npc" | "player";
  text: string;
}

export interface NpcReflectionChoice {
  id: "A" | "B";
  label: string;
  npcResponse: string;
  isRecommended: boolean;
}

export interface NpcData {
  id: string;
  name: string;
  role: string;
  location: string;
  spriteKey: "npc-scholar" | "npc-artisan" | "npc-scientist" | "npc-traveler";
  spritePath: string;
  worldXRatio: number;
  dialogues: NpcDialogueTurn[];
  reflection?: {
    question: string;
    choices: NpcReflectionChoice[];
  };
  closingMessage: string;
}

export interface ArtifactData {
  id: string;
  levelId: number;
  name: string;
  assetKey: string;
  imagePath: string;
  category: string;
  period: string;
  summary: string;
  history: string;
  keyFigures: string[];
  keyFacts: string[];
  wasathiyahNote: string;
  references: string[];
}

export interface ArchiveDocument {
  artifactId: string;
  levelId: number;
  imagePath: string;
  title: string;
  periodLabel: string;
  caption: string;
  accuracyNote?: string;
  sourceCredit: string;
  license: string;
}

export interface QuizQuestionData {
  id: string;
  type: "multiple-choice" | "true-false" | "case-study";
  topicTag: string;
  indicator: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  reviewSubChapterId: string;
  reviewLabel: string;
}

export interface LevelCurriculumData {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  shortLabel: string;
  era: string;
  backgroundKey: string;
  backgroundPath: string;
  ambientTint: number;
  learningDirection: string;
  learningObjectives: string[];
  introText: string;
  timeline: TimelineItem[];
  timelineNote?: string;
  subChapters: ModuleSubChapter[];
  wasathiyahValues: WasathiyahValue[];
  wasathiyahClosingQuote: string;
  npcs: NpcData[];
  artifacts: ArtifactData[];
  preQuizScroll: {
    points: { title: string; summary: string }[];
    closingQuote: string;
  };
  quiz: QuizQuestionData[];
  scoreFeedback: {
    low: string;
    medium: string;
    perfect: string;
  };
  levelClosing: {
    summary: string;
    keyMessage: string;
  };
}
