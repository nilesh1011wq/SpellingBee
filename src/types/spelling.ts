export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'expert';

export interface SpellingWord {
  id: string;
  word: string;
  difficulty: Difficulty;
  diacritic: string;
  pos: string;
  definition: string;
  etymology: string;
  originLanguage: string;
  exampleSentence: string;
  spellingTrap?: string;
  mnemonic?: string;
  categories: string[];
  custom?: boolean;
}

export interface UserWordProgress {
  wordId: string;
  attempts: number;
  correct: number;
  incorrect: number;
  isMastered: boolean;
  srsStage: number; // 0=new, 1=1d, 2=2d, 3=4d, 4=7d, 5=14d, 6=mastered
  nextReviewDate: string; // ISO date string
  lastAttemptDate?: string;
  history: {
    spelling: string;
    isCorrect: boolean;
    timestamp: string;
  }[];
}

export type FastTrackStrategyType =
  | 'unmastered-sprint' // 100% untouched words to cover all words quickly
  | 'custom-range' // Speller's choice of word range (#from to #to)
  | 'page-range' // Speller's choice of PDF page range (Page X to Y)
  | 'difficulty-focus' // Targeted difficulty level
  | 'traps-and-origins' // Tricky spellings (double letters, silent letters, French/Greek)
  | 'balanced-srs' // 70% new + 30% mistake review
  | 'tier-milestone' // Tier by tier (Beginner -> Intermediate -> Advanced -> Expert)
  | 'rapid-speedrun'; // High-pace audio drills with timer

export interface FastTrackSettings {
  targetExamDate: string; // YYYY-MM-DD
  dailyWordTarget: number; // e.g. 25
  wordsPerSession: number; // e.g. 15
  strategyType: FastTrackStrategyType;
  orderPreference: 'page-order' | 'random' | 'hardest-first' | 'weakest-first';
  autoPlayAudio: boolean;
  timerSecondsPerWord: number; // 0 for no timer, or 10, 15, 20, 30
  // Custom range options based on speller's selection
  customWordRange?: { startWord: number; endWord: number };
  customPageRange?: { startPage: number; endPage: number };
  customDifficulty?: Difficulty | 'all';
  includeMasteredInDrill?: boolean;
}

export interface UserProfile {
  name: string;
  spokenName?: string; // Optional phonetic "Sounds like" pronunciation hint for TTS
  announceNameInPractice?: boolean; // Whether Practice Arena addresses the speller by name
  preferredVoiceName?: string; // User-selected device TTS voice name
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  lastActiveDate: string;
  dailyChallengeCompletedDate?: string;
  soundEnabled: boolean;
  voiceGender: 'default' | 'natural' | 'female' | 'male';
  speechRate: number; // 0.8 to 1.1
  fastTrackSettings?: FastTrackSettings;
  todayCompletedCount?: number;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'streak' | 'mastery' | 'bee' | 'milestone';
  unlockedAt: string | null;
}

export interface PracticeSessionRecord {
  id: string;
  timestamp: string;
  mode: 'quick' | 'challenge' | 'bee' | 'mistake' | 'daily' | 'custom';
  modeTitle: string;
  totalWords: number;
  correctWords: number;
  accuracy: number;
  timeSpentSec: number;
  beeRoundReached?: number;
  wordsDetailed: {
    word: string;
    userSpelling: string;
    isCorrect: boolean;
    timeMs: number;
  }[];
}

export interface CompetitionSet {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  wordIds: string[];
  isCustom?: boolean;
}

export type BeeMode = 'practice' | 'competition' | 'survival' | 'timed';
