export enum Difficulty {
  Easy = 'Easy',
  Medium = 'Medium',
  Hard = 'Hard',
  Mixed = 'Mixed'
}

export enum StudyMode {
  Standard = 'Standard',
  Flashcard = 'Flashcard',
  Learning = 'Learning',
  Mock = 'Mock',
  Adaptive = 'Adaptive'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number; // 0-based index
  explanation: string;
  topic: string;
  difficulty: Difficulty;
}

export interface QuizSet {
  id: string;
  name: string;
  createdAt: number;
  questions: Question[];
  settings: {
    difficulty: Difficulty;
    topicTags: boolean;
  };
  stats?: QuizStats;
}

export interface QuizStats {
  attempts: number;
  correctCount: number;
  incorrectCount: number;
  totalTimeSeconds: number;
  lastAttemptDate: number;
  weakTopics: string[];
}

export interface GenerationConfig {
  questionCount: number;
  difficulty: Difficulty;
  optionCount: number;
  includeMarks: boolean;
  pageRange?: string;
}
