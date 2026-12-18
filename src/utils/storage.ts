import {
  SpellingWord,
  UserWordProgress,
  UserProfile,
  Badge,
  PracticeSessionRecord,
  CompetitionSet,
  Difficulty,
  FastTrackSettings,
  FastTrackStrategyType,
} from '../types/spelling';
import { INITIAL_WORDS, INITIAL_COMPETITION_SETS, INITIAL_BADGES } from '../data/initialWords';

const STORAGE_KEYS = {
  PROFILE: 'vihaan_spelling_profile',
  WORDS: 'vihaan_spelling_words_v2',
  WORDS_LEGACY: 'vihaan_spelling_words',
  PROGRESS: 'vihaan_spelling_progress_v2',
  SETS: 'vihaan_spelling_sets_v2',
  SESSIONS: 'vihaan_spelling_sessions',
  BADGES: 'vihaan_spelling_badges_v2',
};

export const DEFAULT_FAST_TRACK: FastTrackSettings = {
  targetExamDate: '2026-06-15',
  dailyWordTarget: 25,
  wordsPerSession: 15,
  strategyType: 'unmastered-sprint',
  orderPreference: 'page-order',
  autoPlayAudio: true,
  timerSecondsPerWord: 0,
  customWordRange: { startWord: 1, endWord: 2499 },
  customPageRange: { startPage: 1, endPage: 5 },
  customDifficulty: 'all',
  includeMasteredInDrill: false,
};

// Initial Profile for Public Contestant / Speller
const DEFAULT_PROFILE: UserProfile = {
  name: 'Champion Speller',
  spokenName: '',
  announceNameInPractice: true,
  xp: 0,
  level: 1,
  streak: 0,
  bestStreak: 0,
  lastActiveDate: new Date().toISOString().split('T')[0],
  soundEnabled: true,
  voiceGender: 'natural',
  speechRate: 0.9,
  fastTrackSettings: DEFAULT_FAST_TRACK,
  todayCompletedCount: 0,
};

export interface UserVoicePersonalization {
  spokenName?: string;
  announceNameInPractice?: boolean;
  preferredVoiceName?: string;
}

export function loadUserVoicePrefs(uid: string): UserVoicePersonalization {
  try {
    const raw = localStorage.getItem(`lexicon_voice_prefs_${uid}`);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as UserVoicePersonalization;
    return {
      spokenName: typeof parsed.spokenName === 'string' ? parsed.spokenName : undefined,
      announceNameInPractice:
        typeof parsed.announceNameInPractice === 'boolean'
          ? parsed.announceNameInPractice
          : undefined,
      preferredVoiceName:
        typeof parsed.preferredVoiceName === 'string' ? parsed.preferredVoiceName : undefined,
    };
  } catch {
    return {};
  }
}

export function saveUserVoicePrefs(uid: string, prefs: UserVoicePersonalization): void {
  try {
    const existing = loadUserVoicePrefs(uid);
    const merged: UserVoicePersonalization = {
      ...existing,
      ...(prefs.spokenName !== undefined ? { spokenName: prefs.spokenName } : {}),
      ...(prefs.announceNameInPractice !== undefined
        ? { announceNameInPractice: prefs.announceNameInPractice }
        : {}),
      ...(prefs.preferredVoiceName !== undefined
        ? { preferredVoiceName: prefs.preferredVoiceName }
        : {}),
    };
    localStorage.setItem(`lexicon_voice_prefs_${uid}`, JSON.stringify(merged));
  } catch {
    // ignore storage quota errors
  }
}

// Default seed progress for demoing the app with realistic state
function getSeedProgress(): Record<string, UserWordProgress> {
  const seed: Record<string, UserWordProgress> = {};
  const today = new Date().toISOString();

  // A few mastered words from the official list
  ['w-1', 'w-16', 'w-37', 'w-50'].forEach((id) => {
    seed[id] = {
      wordId: id,
      attempts: 4,
      correct: 4,
      incorrect: 0,
      isMastered: true,
      srsStage: 6,
      nextReviewDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      lastAttemptDate: today,
      history: [{ spelling: 'correct', isCorrect: true, timestamp: today }],
    };
  });

  // A couple in need of review (Mistake Review showcase)
  seed['w-76'] = {
    // awkward
    wordId: 'w-76',
    attempts: 2,
    correct: 1,
    incorrect: 1,
    isMastered: false,
    srsStage: 2,
    nextReviewDate: new Date().toISOString(),
    lastAttemptDate: today,
    history: [{ spelling: 'akward', isCorrect: false, timestamp: today }],
  };

  seed['w-155'] = {
    // contretemps
    wordId: 'w-155',
    attempts: 2,
    correct: 0,
    incorrect: 2,
    isMastered: false,
    srsStage: 0,
    nextReviewDate: new Date().toISOString(), // due today!
    lastAttemptDate: today,
    history: [{ spelling: 'contretemp', isCorrect: false, timestamp: today }],
  };

  return seed;
}

export const loadUserProfile = (): UserProfile => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROFILE);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw);
    const profile = { ...DEFAULT_PROFILE, ...parsed };
    // Automatically migrate legacy personalized default name to public standard
    if (profile.name === 'Vihaan') {
      profile.name = 'Champion Speller';
    }
    return profile;
  } catch {
    return DEFAULT_PROFILE;
  }
};

export const saveUserProfile = (profile: UserProfile) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
  } catch {
    // ignore
  }
};

export const loadWords = (): SpellingWord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORDS);
    if (!raw) {
      // Migrate any user custom uploaded words from legacy storage
      try {
        const legacyRaw = localStorage.getItem(STORAGE_KEYS.WORDS_LEGACY);
        if (legacyRaw) {
          const legacyParsed: SpellingWord[] = JSON.parse(legacyRaw);
          if (Array.isArray(legacyParsed)) {
            const customOnly = legacyParsed.filter((w) => w.custom);
            if (customOnly.length > 0) {
              localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(customOnly));
              return [...INITIAL_WORDS, ...customOnly];
            }
          }
          localStorage.removeItem(STORAGE_KEYS.WORDS_LEGACY);
        }
      } catch {
        // ignore
      }
      return INITIAL_WORDS;
    }
    const parsed: SpellingWord[] = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_WORDS;

    // Preserve only custom words added by user, avoiding duplicating 2,499 INITIAL_WORDS in localStorage
    const customWords = parsed.filter((w) => w.custom);
    if (customWords.length === 0) {
      // Clean up legacy full-syllabus blob to reclaim ~1.5MB of localStorage
      if (parsed.length > 100) {
        try {
          localStorage.removeItem(STORAGE_KEYS.WORDS);
        } catch {
          // ignore
        }
      }
      return INITIAL_WORDS;
    }
    const initialIds = new Set(INITIAL_WORDS.map((w) => w.id));
    const uniqueCustom = customWords.filter((w) => !initialIds.has(w.id));
    return [...INITIAL_WORDS, ...uniqueCustom];
  } catch {
    return INITIAL_WORDS;
  }
};

export const saveWords = (words: SpellingWord[]) => {
  try {
    const customOnly = words.filter((w) => w.custom);
    if (customOnly.length === 0) {
      localStorage.removeItem(STORAGE_KEYS.WORDS);
    } else {
      localStorage.setItem(STORAGE_KEYS.WORDS, JSON.stringify(customOnly));
    }
  } catch {
    // ignore
  }
};

export const loadProgress = (): Record<string, UserWordProgress> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROGRESS);
    if (!raw) return getSeedProgress();
    return JSON.parse(raw);
  } catch {
    return getSeedProgress();
  }
};

export const saveProgress = (progress: Record<string, UserWordProgress>) => {
  try {
    localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progress));
  } catch {
    // ignore
  }
};

export const loadCompetitionSets = (): CompetitionSet[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SETS);
    if (!raw) return INITIAL_COMPETITION_SETS;
    const parsed: CompetitionSet[] = JSON.parse(raw);
    
    // Check if old sets format exists or sets need sync with full syllabus
    const isOutOfSync = parsed.length !== INITIAL_COMPETITION_SETS.length || !parsed.some((s) => s.id === 'set-pdf-1');
    if (isOutOfSync) {
      const customSets = parsed.filter((s) => s.isCustom);
      const combined = [...INITIAL_COMPETITION_SETS, ...customSets];
      localStorage.setItem(STORAGE_KEYS.SETS, JSON.stringify(combined));
      return combined;
    }

    const existingIds = new Set(parsed.map((s) => s.id));
    const merged = [...parsed];
    INITIAL_COMPETITION_SETS.forEach((s) => {
      if (!existingIds.has(s.id)) {
        merged.push(s);
      }
    });
    return merged;
  } catch {
    return INITIAL_COMPETITION_SETS;
  }
};

export const saveCompetitionSets = (sets: CompetitionSet[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.SETS, JSON.stringify(sets));
  } catch {
    // ignore
  }
};

export const loadSessions = (): PracticeSessionRecord[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SESSIONS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
};

export const recordSession = (session: PracticeSessionRecord) => {
  try {
    const all = loadSessions();
    all.unshift(session);
    // keep last 50
    localStorage.setItem(STORAGE_KEYS.SESSIONS, JSON.stringify(all.slice(0, 50)));
  } catch {
    // ignore
  }
};

export const loadBadges = (): Badge[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.BADGES);
    if (!raw) return INITIAL_BADGES;
    const parsed: Badge[] = JSON.parse(raw);
    const existingIds = new Set(parsed.map((b) => b.id));
    const merged = [...parsed];
    INITIAL_BADGES.forEach((b) => {
      if (!existingIds.has(b.id)) {
        merged.push(b);
      }
    });
    return merged;
  } catch {
    return INITIAL_BADGES;
  }
};

export const saveBadges = (badges: Badge[]) => {
  try {
    localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
  } catch {
    // ignore
  }
};

// SRS Interval Schedule in Days:
// Stage 0 -> 1 day
// Stage 1 -> 2 days
// Stage 2 -> 4 days
// Stage 3 -> 7 days
// Stage 4 -> 14 days
// Stage 5 -> 30 days -> Mastered!
const SRS_INTERVAL_DAYS = [1, 2, 4, 7, 14, 30];

export const updateWordAttempt = (
  wordId: string,
  userSpelling: string,
  isCorrect: boolean
): { progress: UserWordProgress; newlyMastered: boolean } => {
  const allProgress = loadProgress();
  const current = allProgress[wordId] || {
    wordId,
    attempts: 0,
    correct: 0,
    incorrect: 0,
    isMastered: false,
    srsStage: 0,
    nextReviewDate: new Date().toISOString(),
    history: [],
  };

  const now = new Date();
  let newlyMastered = false;

  current.attempts += 1;
  if (isCorrect) {
    current.correct += 1;
    const nextStage = current.srsStage + 1;
    if (nextStage >= SRS_INTERVAL_DAYS.length) {
      if (!current.isMastered) newlyMastered = true;
      current.isMastered = true;
      current.srsStage = SRS_INTERVAL_DAYS.length;
      // Mastered words get long interval
      const nextDate = new Date(now.getTime() + 60 * 86400000);
      current.nextReviewDate = nextDate.toISOString();
    } else {
      current.srsStage = nextStage;
      const days = SRS_INTERVAL_DAYS[current.srsStage];
      const nextDate = new Date(now.getTime() + days * 86400000);
      current.nextReviewDate = nextDate.toISOString();
    }
  } else {
    current.incorrect += 1;
    // Step back in SRS
    current.srsStage = Math.max(0, current.srsStage - 2);
    current.isMastered = false;
    // Due right away / tomorrow
    const nextDate = new Date(now.getTime() + 1 * 86400000);
    current.nextReviewDate = nextDate.toISOString();
  }

  current.lastAttemptDate = now.toISOString();
  current.history.push({
    spelling: userSpelling,
    isCorrect,
    timestamp: now.toISOString(),
  });

  allProgress[wordId] = current;
  saveProgress(allProgress);

  return { progress: current, newlyMastered };
};

// Adaptive Difficulty Calculator
// Determines the speller's current optimal difficulty based on historical performance
export const calculateAdaptiveProfile = (
  words: SpellingWord[],
  progress: Record<string, UserWordProgress>
): {
  difficultyScore: number; // 0 - 100
  recommendedLevel: Difficulty;
  accuracyOverall: number;
  accuracyByDifficulty: Record<Difficulty, { correct: number; total: number; percentage: number }>;
  weakCategories: string[];
} => {
  const stats: Record<Difficulty, { correct: number; total: number; percentage: number }> = {
    beginner: { correct: 0, total: 0, percentage: 0 },
    intermediate: { correct: 0, total: 0, percentage: 0 },
    advanced: { correct: 0, total: 0, percentage: 0 },
    expert: { correct: 0, total: 0, percentage: 0 },
  };

  const categoryMisses: Record<string, number> = {};

  let totalAttempts = 0;
  let totalCorrect = 0;

  words.forEach((w) => {
    const p = progress[w.id];
    if (p && p.attempts > 0) {
      stats[w.difficulty].total += p.attempts;
      stats[w.difficulty].correct += p.correct;
      totalAttempts += p.attempts;
      totalCorrect += p.correct;

      if (p.incorrect > 0) {
        w.categories.forEach((cat) => {
          categoryMisses[cat] = (categoryMisses[cat] || 0) + p.incorrect;
        });
      }
    }
  });

  // Calculate percentages
  (['beginner', 'intermediate', 'advanced', 'expert'] as Difficulty[]).forEach((diff) => {
    if (stats[diff].total > 0) {
      stats[diff].percentage = Math.round((stats[diff].correct / stats[diff].total) * 100);
    }
  });

  const accuracyOverall = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 85;

  // Determine recommended level
  let recommendedLevel: Difficulty = 'intermediate';
  let difficultyScore = 50;

  if (stats.advanced.total >= 8 && stats.advanced.percentage >= 80) {
    recommendedLevel = 'expert';
    difficultyScore = 90;
  } else if (stats.intermediate.total >= 8 && stats.intermediate.percentage >= 75) {
    recommendedLevel = 'advanced';
    difficultyScore = 75;
  } else if (stats.beginner.total >= 5 && stats.beginner.percentage < 65) {
    recommendedLevel = 'beginner';
    difficultyScore = 30;
  } else {
    recommendedLevel = 'intermediate';
    difficultyScore = 55;
  }

  // Top weak categories
  const sortedWeakCats = Object.entries(categoryMisses)
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat)
    .slice(0, 3);

  return {
    difficultyScore,
    recommendedLevel,
    accuracyOverall,
    accuracyByDifficulty: stats,
    weakCategories: sortedWeakCats,
  };
};

// Generates Smart Recommendation 10-Word Practice List
export const getRecommendedPracticeWords = (
  words: SpellingWord[],
  progress: Record<string, UserWordProgress>
): {
  recommendedWords: SpellingWord[];
  strategyNote: string;
} => {
  const adaptive = calculateAdaptiveProfile(words, progress);
  const now = new Date();

  // 1. Due for review (unmastered words or SRS due)
  const missedOrDue = words.filter((w) => {
    const p = progress[w.id];
    if (!p) return false;
    if (p.incorrect > 0 && !p.isMastered) return true;
    if (new Date(p.nextReviewDate) <= now && !p.isMastered) return true;
    return false;
  });

  // Pick up to 4 missed/due words
  const selectedMissed = missedOrDue.slice(0, 4);

  // 2. Weak categories words (words sharing tags with frequent errors)
  const weakCatWords = words.filter((w) => {
    if (selectedMissed.some((s) => s.id === w.id)) return false;
    return w.categories.some((cat) => adaptive.weakCategories.includes(cat));
  });
  const selectedCategoryWords = weakCatWords.slice(0, 3);

  // 3. New words at current recommended level
  const levelWords = words.filter((w) => {
    if (selectedMissed.some((s) => s.id === w.id)) return false;
    if (selectedCategoryWords.some((s) => s.id === w.id)) return false;
    return w.difficulty === adaptive.recommendedLevel && !progress[w.id]?.isMastered;
  });
  const selectedLevelWords = levelWords.slice(0, 2);

  // 4. One Challenge Word (from the next higher difficulty)
  const nextDiffMap: Record<Difficulty, Difficulty> = {
    beginner: 'intermediate',
    intermediate: 'advanced',
    advanced: 'expert',
    expert: 'expert',
  };
  const challengeDiff = nextDiffMap[adaptive.recommendedLevel];
  const challengeCandidates = words.filter(
    (w) =>
      w.difficulty === challengeDiff &&
      !selectedMissed.some((s) => s.id === w.id) &&
      !selectedCategoryWords.some((s) => s.id === w.id) &&
      !selectedLevelWords.some((s) => s.id === w.id)
  );
  const selectedChallenge = challengeCandidates.slice(0, 1);

  // Combine and backfill if necessary to make 10
  let combined = [
    ...selectedMissed,
    ...selectedCategoryWords,
    ...selectedLevelWords,
    ...selectedChallenge,
  ];

  if (combined.length < 10) {
    const remaining = words.filter((w) => !combined.some((c) => c.id === w.id));
    combined = [...combined, ...remaining.slice(0, 10 - combined.length)];
  }

  let strategyNote = `Personalized for you: ${selectedMissed.length} review words + ${selectedCategoryWords.length} pattern drills + challenge word!`;
  if (selectedMissed.length === 0) {
    strategyNote = `Fresh adaptive challenge tuned to your ${adaptive.recommendedLevel} performance!`;
  }

  return {
    recommendedWords: combined.slice(0, 10),
    strategyNote,
  };
};

// Check and award badges
export const evaluateBadges = (
  profile: UserProfile,
  progress: Record<string, UserWordProgress>,
  session?: PracticeSessionRecord
): { updatedBadges: Badge[]; newlyUnlocked: Badge[] } => {
  const badges = loadBadges();
  const newlyUnlocked: Badge[] = [];
  const now = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

  const totalMastered = Object.values(progress).filter((p) => p.isMastered).length;
  const expertWordsCorrect = Object.entries(progress).filter(([id, p]) => {
    const w = INITIAL_WORDS.find((word) => word.id === id);
    return w?.difficulty === 'expert' && p.correct > 0;
  }).length;

  badges.forEach((b) => {
    if (b.unlockedAt) return; // already earned

    let shouldUnlock = false;

    if (b.id === 'badge-first-word' && profile.xp > 0) {
      shouldUnlock = true;
    } else if (b.id === 'badge-10-streak' && (profile.streak >= 10 || profile.bestStreak >= 10)) {
      shouldUnlock = true;
    } else if (b.id === 'badge-25-streak' && (profile.streak >= 25 || profile.bestStreak >= 25)) {
      shouldUnlock = true;
    } else if (b.id === 'badge-perfect-round' && session && session.accuracy === 100 && session.totalWords >= 5) {
      shouldUnlock = true;
    } else if (b.id === 'badge-25-mastered' && totalMastered >= 25) {
      shouldUnlock = true;
    } else if (b.id === 'badge-100-mastered' && totalMastered >= 100) {
      shouldUnlock = true;
    } else if (b.id === 'badge-bee-champ' && session && session.mode === 'bee' && session.accuracy >= 90) {
      shouldUnlock = true;
    } else if (b.id === 'badge-expert-speller' && expertWordsCorrect >= 5) {
      shouldUnlock = true;
    }

    if (shouldUnlock) {
      b.unlockedAt = now;
      newlyUnlocked.push(b);
    }
  });

  if (newlyUnlocked.length > 0) {
    saveBadges(badges);
  }

  return { updatedBadges: badges, newlyUnlocked };
};

export interface FastTrackSessionResult {
  sessionWords: SpellingWord[];
  title: string;
  subtitle: string;
  strategyLabel: string;
  remainingUnmasteredCount: number;
  totalWordsCount: number;
  poolTotalCount: number;
  poolMasteredCount: number;
  poolUnmasteredCount: number;
  projectedDaysToComplete: number;
  daysUntilExam: number;
  requiredDailyPace: number;
  customDetails?: string;
}

export const getWordNumber = (word: SpellingWord): number => {
  return parseInt(word.id.replace('w-', ''), 10) || 0;
};

export const getWordPageNumber = (word: SpellingWord): number => {
  const pdfCategory = word.categories?.find((c) => c.startsWith('PDF '));
  if (pdfCategory) {
    const match = pdfCategory.match(/PDF\s+(\d+)/);
    if (match) return parseInt(match[1], 10);
  }
  const num = getWordNumber(word);
  return Math.max(1, Math.min(5, Math.ceil(num / 500)));
};

export const getFastTrackSession = (
  words: SpellingWord[],
  progress: Record<string, UserWordProgress>,
  settings: FastTrackSettings = DEFAULT_FAST_TRACK
): FastTrackSessionResult => {
  const sessionSize = settings.wordsPerSession || 15;
  const unmastered = words.filter((w) => !progress[w.id]?.isMastered);
  const unattempted = words.filter((w) => !progress[w.id] || progress[w.id].attempts === 0);
  const dueOrMistakes = words.filter((w) => {
    const p = progress[w.id];
    return p && !p.isMastered && (p.incorrect > 0 || new Date(p.nextReviewDate) <= new Date());
  });

  let selected: SpellingWord[] = [];
  let strategyLabel = 'Unmastered Sprint';
  let title = '⚡ Fast Track Sprint';
  let subtitle = 'Targeting unmastered competition words';
  let customDetails = '';

  // Pool tracking for stats
  let strategyPool: SpellingWord[] = words;

  if (settings.strategyType === 'custom-range') {
    const startNum = settings.customWordRange?.startWord || 1;
    const endNum = settings.customWordRange?.endWord || 25;
    strategyPool = words.filter((w) => {
      const num = getWordNumber(w);
      return num >= startNum && num <= endNum;
    });

    strategyLabel = `Words #${startNum}–#${endNum}`;
    title = `🎯 Fast Track: Words #${startNum} to #${endNum}`;
    customDetails = `Custom range of ${strategyPool.length} words`;

    const unmasteredInRange = strategyPool.filter((w) => !progress[w.id]?.isMastered);
    if (!settings.includeMasteredInDrill && unmasteredInRange.length > 0) {
      subtitle = `${unmasteredInRange.length} unmastered words remaining in range #${startNum}–#${endNum}`;
      selected = [...unmasteredInRange];
    } else {
      subtitle = `Drilling all ${strategyPool.length} words in range #${startNum}–#${endNum}`;
      selected = [...strategyPool];
    }
  } else if (settings.strategyType === 'page-range') {
    const startPg = settings.customPageRange?.startPage || 1;
    const endPg = settings.customPageRange?.endPage || 10;
    strategyPool = words.filter((w) => {
      const page = getWordPageNumber(w);
      return page >= startPg && page <= endPg;
    });

    strategyLabel = `Pages ${startPg}–${endPg}`;
    title = `📄 Fast Track: PDF Pages ${startPg} to ${endPg}`;
    customDetails = `Targeted section: Pages ${startPg} through ${endPg} (${strategyPool.length} words)`;

    const unmasteredInPages = strategyPool.filter((w) => !progress[w.id]?.isMastered);
    if (!settings.includeMasteredInDrill && unmasteredInPages.length > 0) {
      subtitle = `${unmasteredInPages.length} unmastered words remaining across Pages ${startPg}–${endPg}`;
      selected = [...unmasteredInPages];
    } else {
      subtitle = `Drilling all ${strategyPool.length} words across Pages ${startPg}–${endPg}`;
      selected = [...strategyPool];
    }
  } else if (settings.strategyType === 'difficulty-focus') {
    const diff = settings.customDifficulty || 'intermediate';
    strategyPool = diff === 'all' ? words : words.filter((w) => w.difficulty === diff);
    const diffName = diff.charAt(0).toUpperCase() + diff.slice(1);

    strategyLabel = `${diffName} Focus`;
    title = `🏅 Fast Track: ${diffName} Difficulty`;
    customDetails = `Focused drill on ${strategyPool.length} ${diffName} words`;

    const unmasteredInDiff = strategyPool.filter((w) => !progress[w.id]?.isMastered);
    if (!settings.includeMasteredInDrill && unmasteredInDiff.length > 0) {
      subtitle = `${unmasteredInDiff.length} unmastered ${diffName} words to conquer`;
      selected = [...unmasteredInDiff];
    } else {
      subtitle = `Drilling all ${strategyPool.length} ${diffName} words`;
      selected = [...strategyPool];
    }
  } else if (settings.strategyType === 'unmastered-sprint') {
    strategyLabel = '100% Coverage Sprint';
    title = '⚡ Fast Track: Complete Coverage Sprint';
    subtitle = `Rapid drill on untouched words (${unattempted.length} remaining to see once)`;
    strategyPool = words;
    const pool = unattempted.length > 0 ? unattempted : unmastered;
    selected = pool.length > 0 ? [...pool] : [...words];
    customDetails = 'Prioritizing untouched words so zero words are missed on the exam';
  } else if (settings.strategyType === 'balanced-srs') {
    strategyLabel = '70/30 Balanced Drill';
    title = '⚡ Fast Track: 70/30 Balanced Retention';
    subtitle = '70% fresh competition words + 30% spaced review drills';
    strategyPool = words;
    const countReview = Math.min(Math.round(sessionSize * 0.3), dueOrMistakes.length);
    const countNew = sessionSize - countReview;
    const freshPool = unattempted.length > 0 ? unattempted : unmastered;
    selected = [
      ...dueOrMistakes.slice(0, countReview),
      ...(freshPool.length > 0 ? freshPool : words).slice(0, countNew),
    ];
    customDetails = 'Locks in memory by alternating fresh words with recent mistakes';
  } else if (settings.strategyType === 'traps-and-origins') {
    strategyLabel = 'Traps & Roots Focus';
    title = '⚡ Fast Track: Traps & Etymology Roots';
    subtitle = 'Zeroing in on silent letters, double consonants, and foreign roots';
    const trapWords = words.filter(
      (w) =>
        w.spellingTrap ||
        w.categories.some((c) =>
          ['Double letters', 'Silent letters', 'Greek-origin words', 'French-origin words', 'Latin-origin words'].includes(c)
        )
    );
    strategyPool = trapWords.length > 0 ? trapWords : words;
    const unmasteredTraps = strategyPool.filter((w) => !progress[w.id]?.isMastered);
    selected = unmasteredTraps.length > 0 ? unmasteredTraps : strategyPool;
    customDetails = `${strategyPool.length} competition words with tricky phonetics and classical origins`;
  } else if (settings.strategyType === 'tier-milestone') {
    strategyLabel = 'Tier Milestone Climb';
    title = '⚡ Fast Track: Tier Milestone Climb';
    const tiers: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
    let activeTier: Difficulty = 'beginner';
    for (const t of tiers) {
      const remainingInTier = words.filter((w) => w.difficulty === t && !progress[w.id]?.isMastered);
      if (remainingInTier.length > 0) {
        activeTier = t;
        break;
      }
    }
    strategyPool = words.filter((w) => w.difficulty === activeTier);
    subtitle = `Mastering ${activeTier.toUpperCase()} tier words before advancing`;
    const tierPool = strategyPool.filter((w) => !progress[w.id]?.isMastered);
    selected = tierPool.length > 0 ? tierPool : strategyPool;
    customDetails = `Step-by-step ladder: currently on ${activeTier.toUpperCase()} tier`;
  } else if (settings.strategyType === 'rapid-speedrun') {
    strategyLabel = 'Audio Speedrun Drill';
    title = '⚡ Fast Track: Lightning Reflex Speedrun';
    subtitle = 'High-speed audio recognition & fast-typing reflexes';
    strategyPool = words;
    selected = unmastered.length > 0 ? unmastered : words;
    customDetails = 'Timed audio drills designed for stage competition readiness';
  } else {
    strategyPool = words;
    selected = unmastered.length > 0 ? unmastered : words;
  }

  // Apply ordering preference
  if (settings.orderPreference === 'random') {
    selected.sort(() => Math.random() - 0.5);
  } else if (settings.orderPreference === 'hardest-first') {
    const diffWeight: Record<Difficulty, number> = { expert: 4, advanced: 3, intermediate: 2, beginner: 1 };
    selected.sort((a, b) => (diffWeight[b.difficulty] || 0) - (diffWeight[a.difficulty] || 0));
  } else if (settings.orderPreference === 'weakest-first') {
    selected.sort((a, b) => {
      const pA = progress[a.id];
      const pB = progress[b.id];
      const failRateA = pA ? pA.incorrect / Math.max(1, pA.attempts) : 0;
      const failRateB = pB ? pB.incorrect / Math.max(1, pB.attempts) : 0;
      return failRateB - failRateA;
    });
  } else {
    // page-order / numeric ID order (#1 to #188)
    selected.sort((a, b) => getWordNumber(a) - getWordNumber(b));
  }

  // If pool has fewer words than session size, loop back or fill with strategyPool
  if (selected.length === 0) {
    selected = strategyPool.length > 0 ? [...strategyPool] : [...words];
  }

  if (selected.length < sessionSize && strategyPool.length > selected.length) {
    const extra = strategyPool.filter((w) => !selected.some((s) => s.id === w.id));
    selected = [...selected, ...extra.slice(0, sessionSize - selected.length)];
  }

  const finalWords = selected.slice(0, sessionSize);

  // Pool statistics
  const poolTotalCount = strategyPool.length;
  const poolMasteredCount = strategyPool.filter((w) => progress[w.id]?.isMastered).length;
  const poolUnmasteredCount = poolTotalCount - poolMasteredCount;

  // Global & Pacing calculations
  const remainingUnmasteredCount = unmastered.length;
  const totalWordsCount = words.length;
  const examDate = new Date(settings.targetExamDate || '2026-06-15');
  const now = new Date();
  const diffTime = Math.max(0, examDate.getTime() - now.getTime());
  const daysUntilExam = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const dailyPace = settings.dailyWordTarget || 25;
  const projectedDaysToComplete = Math.ceil(poolUnmasteredCount / Math.max(1, dailyPace));
  const requiredDailyPace = Math.ceil(poolUnmasteredCount / daysUntilExam);

  return {
    sessionWords: finalWords,
    title,
    subtitle,
    strategyLabel,
    remainingUnmasteredCount,
    totalWordsCount,
    poolTotalCount,
    poolMasteredCount,
    poolUnmasteredCount,
    projectedDaysToComplete,
    daysUntilExam,
    requiredDailyPace,
    customDetails,
  };
};
