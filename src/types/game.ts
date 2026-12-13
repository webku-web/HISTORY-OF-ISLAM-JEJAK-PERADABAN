export type QuestionType = "multiple_choice" | "true_false" | "comprehension";

export type LevelInfo = {
  id: string;
  order: number;
  title: string;
  subtitle: string;
  theme: string;
  era: string;
  introText: string;
  learningObjective: string;
  summaryText: string;
  backgroundAsset: string;
};

export type HistoricalItem = {
  id: string;
  levelId: string;
  name: string;
  category: string;
  period: string;
  quickInfo: string;
  description: string;
  keyFigures: string[];
  keyFacts: string[];
  moderateValue: string;
  image: string;
  sources: string[];
};

export type QuizQuestion = {
  id: string;
  levelId: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
};

export type QuizResult = {
  levelId: string;
  correctAnswers: number;
  totalQuestions: number;
  score: number;
};

export type PlayerProgress = {
  unlockedLevels: string[];
  completedLevels: string[];
  collectedItems: string[];
  quizResults: QuizResult[];
  totalScore: number;
};