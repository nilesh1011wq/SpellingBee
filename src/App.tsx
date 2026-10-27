import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { PracticeArena } from './components/PracticeArena';
import { SpellingBeeSimulator } from './components/SpellingBeeSimulator';
import { MistakeReview } from './components/MistakeReview';
import { WordLibrary } from './components/WordLibrary';
import { ProgressDashboard } from './components/ProgressDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { BadgeModal } from './components/BadgeModal';
import { FastTrackModal } from './components/FastTrackModal';
import { LandingPage } from './components/landing/LandingPage';
import { AiChatSupportModal } from './components/AiChatSupportModal';
import { FloatingAiChatTrigger } from './components/FloatingAiChatTrigger';
import { PronunciationUatLab } from './components/PronunciationUatLab';

import {
  SpellingWord,
  UserProfile,
  UserWordProgress,
  PracticeSessionRecord,
  CompetitionSet,
  Badge,
  FastTrackSettings,
} from './types/spelling';

import {
  loadUserProfile,
  saveUserProfile,
  loadWords,
  saveWords,
  loadProgress,
  saveProgress,
  loadCompetitionSets,
  saveCompetitionSets,
  loadSessions,
  recordSession,
  loadBadges,
  updateWordAttempt,
  evaluateBadges,
  DEFAULT_FAST_TRACK,
  getFastTrackSession,
} from './utils/storage';
import { soundEffects } from './utils/audio';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadUserProfile);
  const [words, setWords] = useState<SpellingWord[]>(loadWords);
  const [progress, setProgress] = useState<Record<string, UserWordProgress>>(loadProgress);
  const [competitionSets, setCompetitionSets] = useState<CompetitionSet[]>(loadCompetitionSets);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>(loadSessions);
  const [badges, setBadges] = useState<Badge[]>(loadBadges);

  // Active view mode: 'landing' (showcase website) vs 'app' (interactive workspace)
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');

  // Active view state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isParentMode, setIsParentMode] = useState<boolean>(false);
  const [isFastTrackModalOpen, setIsFastTrackModalOpen] = useState<boolean>(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);
  const [aiChatContextWord, setAiChatContextWord] = useState<string | undefined>(undefined);

  // Active Practice state
  const [activePracticeWords, setActivePracticeWords] = useState<SpellingWord[] | null>(null);
  const [practiceTitle, setPracticeTitle] = useState<string>('Practice Session');
  const [practiceMode, setPracticeMode] = useState<'quick' | 'challenge' | 'mistake' | 'daily' | 'custom'>('quick');

  // Badge notification
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<Badge | null>(null);

  // Keep state synced to localStorage
  useEffect(() => {
    saveUserProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveWords(words);
  }, [words]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveCompetitionSets(competitionSets);
  }, [competitionSets]);

  const updateProfileFields = (fields: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...fields }));
  };

  // Launch Quick Practice (10 adaptive words)
  const handleStartQuickPractice = () => {
    // Pick 10 words mixed from beginner and intermediate
    const unmastered = words.filter((w) => !progress[w.id]?.isMastered);
    const pool = unmastered.length >= 10 ? unmastered : words;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);

    setActivePracticeWords(shuffled);
    setPracticeTitle('Quick 10-Word Practice');
    setPracticeMode('quick');
    setCurrentTab('practice-arena');
  };

  // Launch Challenge Mode (Difficult words: Advanced & Expert)
  const handleStartChallenge = () => {
    const hardWords = words.filter(
      (w) => w.difficulty === 'advanced' || w.difficulty === 'expert'
    );
    const shuffled = [...hardWords].sort(() => Math.random() - 0.5).slice(0, 10);

    setActivePracticeWords(shuffled);
    setPracticeTitle('🔥 Competition Challenge Mode');
    setPracticeMode('challenge');
    setCurrentTab('practice-arena');
  };

  // Launch Mistake Review Session
  const handleStartMistakeReview = (wordsToReview?: SpellingWord[]) => {
    const now = new Date();
    const reviewPool =
      wordsToReview ||
      words.filter((w) => {
        const p = progress[w.id];
        return p && !p.isMastered && (p.incorrect > 0 || new Date(p.nextReviewDate) <= now);
      });

    const targetList = reviewPool.length > 0 ? reviewPool.slice(0, 10) : words.slice(0, 5);
    setActivePracticeWords(targetList);
    setPracticeTitle('❌ Words to Master (Spaced Repetition)');
    setPracticeMode('mistake');
    setCurrentTab('practice-arena');
  };

  // Launch Daily Challenge (15 words)
  const handleStartDailyChallenge = () => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    // Deterministic selection for today
    const dailyList: SpellingWord[] = [];
    for (let i = 0; i < 15; i++) {
      dailyList.push(words[(dayOfYear * 7 + i) % words.length]);
    }

    setActivePracticeWords(dailyList);
    setPracticeTitle('⚡ Daily 15-Word Competition Challenge');
    setPracticeMode('daily');
    setCurrentTab('practice-arena');
  };

  // Launch Recommended Practice (from Coach)
  const handleStartRecommendedPractice = (recWords: SpellingWord[]) => {
    setActivePracticeWords(recWords);
    setPracticeTitle('🧠 Grandmaster AI Adaptive Workout');
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Single Word Practice
  const handlePracticeSingleWord = (word: SpellingWord) => {
    setActivePracticeWords([word]);
    setPracticeTitle(`Drill: ${word.word.toUpperCase()}`);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Batch Word Practice (e.g. from user-provided list or filter)
  const handleStartBatchPractice = (batchWords: SpellingWord[], title: string = 'Custom Word Practice') => {
    if (batchWords.length === 0) return;
    setActivePracticeWords(batchWords);
    setPracticeTitle(title);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Competition Set Practice
  const handleStartSetPractice = (set: CompetitionSet) => {
    const setWords = words.filter((w) => set.wordIds.includes(w.id));
    setActivePracticeWords(setWords.length > 0 ? setWords : words.slice(0, 10));
    setPracticeTitle(`🏆 Set: ${set.title}`);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Fast Track Practice Session
  const handleStartFastTrackSession = (
    sessionWords: SpellingWord[],
    title: string,
    customSettings?: FastTrackSettings
  ) => {
    if (customSettings) {
      updateProfileFields({ fastTrackSettings: customSettings });
    }
    setActivePracticeWords(sessionWords);
    setPracticeTitle(title || '⚡ Fast Track Practice');
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
    setIsFastTrackModalOpen(false);
  };

  const handleSaveFastTrackSettings = (newSettings: FastTrackSettings) => {
    updateProfileFields({ fastTrackSettings: newSettings });
  };

  // Complete a Practice Session
  const handleFinishPracticeSession = (
    results: {
      word: SpellingWord;
      userSpelling: string;
      isCorrect: boolean;
      timeMs: number;
    }[]
  ) => {
    const totalWords = results.length;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = totalWords > 0 ? Math.round((correctCount / totalWords) * 100) : 0;
    const totalTimeSec = Math.round(
      results.reduce((acc, r) => acc + r.timeMs, 0) / 1000
    );

    // Update each word attempt in storage
    const updatedProgress = { ...progress };
    let newlyMasteredAny = false;

    results.forEach((r) => {
      const { progress: p, newlyMastered } = updateWordAttempt(
        r.word.id,
        r.userSpelling,
        r.isCorrect
      );
      updatedProgress[r.word.id] = p;
      if (newlyMastered) newlyMasteredAny = true;
    });

    setProgress(updatedProgress);

    // Calculate XP & Streak
    let xpGained = correctCount * 20;
    if (accuracy === 100) xpGained += 50; // perfect round bonus
    if (practiceMode === 'daily') xpGained += 50;

    let newStreak = profile.streak;
    let newBestStreak = profile.bestStreak;

    if (accuracy >= 80) {
      newStreak += correctCount;
      if (newStreak > newBestStreak) {
        newBestStreak = newStreak;
      }
    } else {
      newStreak = Math.max(0, newStreak - 2);
    }

    const newTotalXp = profile.xp + xpGained;
    const newLevel = Math.max(1, Math.floor(newTotalXp / 150) + 1);

    const updatedProfile: UserProfile = {
      ...profile,
      xp: newTotalXp,
      level: newLevel,
      streak: newStreak,
      bestStreak: newBestStreak,
      lastActiveDate: new Date().toISOString().split('T')[0],
    };

    setProfile(updatedProfile);

    // Record session
    const sessionRecord: PracticeSessionRecord = {
      id: `session-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: practiceMode,
      modeTitle: practiceTitle,
      totalWords,
      correctWords: correctCount,
      accuracy,
      timeSpentSec: totalTimeSec,
      wordsDetailed: results.map((r) => ({
        word: r.word.word,
        userSpelling: r.userSpelling,
        isCorrect: r.isCorrect,
        timeMs: r.timeMs,
      })),
    };

    recordSession(sessionRecord);
    setSessions(loadSessions());

    // Evaluate Badges
    const { updatedBadges, newlyUnlocked } = evaluateBadges(
      updatedProfile,
      updatedProgress,
      sessionRecord
    );
    setBadges(updatedBadges);

    if (newlyUnlocked.length > 0) {
      setNewlyUnlockedBadge(newlyUnlocked[0]);
      if (profile.soundEnabled) soundEffects.playFanfare();
    }

    // Return to dashboard
    setCurrentTab('dashboard');
  };

  // Complete a Spelling Bee Simulation
  const handleFinishBee = (record: {
    mode: 'bee';
    totalWords: number;
    correctWords: number;
    accuracy: number;
    timeSpentSec: number;
    beeRoundReached: number;
    details: {
      word: string;
      userSpelling: string;
      isCorrect: boolean;
      timeMs: number;
    }[];
  }) => {
    // Record word progress for each bee word
    const updatedProgress = { ...progress };
    record.details.forEach((d) => {
      const match = words.find((w) => w.word.toLowerCase() === d.word.toLowerCase());
      if (match) {
        const { progress: p } = updateWordAttempt(match.id, d.userSpelling, d.isCorrect);
        updatedProgress[match.id] = p;
      }
    });
    setProgress(updatedProgress);

    const xpGained = record.correctWords * 25 + record.beeRoundReached * 30;
    const newTotalXp = profile.xp + xpGained;
    const newLevel = Math.max(1, Math.floor(newTotalXp / 150) + 1);

    const updatedProfile: UserProfile = {
      ...profile,
      xp: newTotalXp,
      level: newLevel,
      streak: record.accuracy >= 80 ? profile.streak + record.correctWords : 0,
      bestStreak: Math.max(profile.bestStreak, profile.streak + record.correctWords),
    };
    setProfile(updatedProfile);

    const sessionRecord: PracticeSessionRecord = {
      id: `bee-session-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: 'bee',
      modeTitle: `Spelling Bee (Round ${record.beeRoundReached})`,
      totalWords: record.totalWords,
      correctWords: record.correctWords,
      accuracy: record.accuracy,
      timeSpentSec: record.timeSpentSec,
      beeRoundReached: record.beeRoundReached,
      wordsDetailed: record.details,
    };

    recordSession(sessionRecord);
    setSessions(loadSessions());

    const { updatedBadges, newlyUnlocked } = evaluateBadges(
      updatedProfile,
      updatedProgress,
      sessionRecord
    );
    setBadges(updatedBadges);

    if (newlyUnlocked.length > 0) {
      setNewlyUnlockedBadge(newlyUnlocked[0]);
    }

    setCurrentTab('dashboard');
  };

  // Parent handlers
  const handleAddWord = (word: SpellingWord) => {
    setWords((prev) => [word, ...prev]);
  };

  const handleAddMultipleWords = (newWords: SpellingWord[]) => {
    setWords((prev) => [...newWords, ...prev]);
  };

  const handleDeleteWord = (wordId: string) => {
    setWords((prev) => prev.filter((w) => w.id !== wordId));
  };

  const handleCreateCompetitionSet = (newSet: CompetitionSet) => {
    setCompetitionSets((prev) => [newSet, ...prev]);
  };

  if (viewMode === 'landing') {
    return (
      <>
        <LandingPage
          onLaunchApp={() => setViewMode('app')}
          onOpenAiChat={() => {
            setAiChatContextWord(undefined);
            setIsAiChatOpen(true);
          }}
        />
        <FloatingAiChatTrigger onOpen={() => setIsAiChatOpen(true)} />
        <AiChatSupportModal
          isOpen={isAiChatOpen}
          onClose={() => {
            setIsAiChatOpen(false);
            setAiChatContextWord(undefined);
          }}
          initialWord={aiChatContextWord}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0B] text-[#F5F5F5] font-sans selection:bg-[#FF6A00]/30 selection:text-white">
      
      {/* Global Navigation with Exit to Landing */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        profile={profile}
        onUpdateProfile={updateProfileFields}
        onOpenParent={() => setCurrentTab('parent')}
        isParentMode={currentTab === 'parent'}
        onOpenFastTrack={() => setIsFastTrackModalOpen(true)}
        onExitToLanding={() => setViewMode('landing')}
        onOpenAiChat={() => {
          setAiChatContextWord(undefined);
          setIsAiChatOpen(true);
        }}
      />

      {/* Main Content Router */}
      <main className="flex-1 pb-16">
        {currentTab === 'dashboard' && (
          <Dashboard
            profile={profile}
            words={words}
            progress={progress}
            recentSessions={sessions}
            onStartQuickPractice={handleStartQuickPractice}
            onStartChallenge={handleStartChallenge}
            onStartBee={() => setCurrentTab('bee')}
            onStartMistakeReview={() => setCurrentTab('review')}
            onStartDailyChallenge={handleStartDailyChallenge}
            onStartRecommendedPractice={handleStartRecommendedPractice}
            onNavigateTab={setCurrentTab}
            onPracticeSingleWord={handlePracticeSingleWord}
            onStartFastTrackSession={handleStartFastTrackSession}
            onOpenFastTrackSettings={() => setIsFastTrackModalOpen(true)}
            onUpdateFastTrackSettings={handleSaveFastTrackSettings}
            onOpenAiChat={() => {
              setAiChatContextWord(undefined);
              setIsAiChatOpen(true);
            }}
          />
        )}

        {currentTab === 'practice-arena' && activePracticeWords && (
          <PracticeArena
            words={activePracticeWords}
            title={practiceTitle}
            mode={practiceMode}
            profile={profile}
            onFinishSession={handleFinishPracticeSession}
            onExit={() => setCurrentTab('dashboard')}
          />
        )}

        {currentTab === 'bee' && (
          <SpellingBeeSimulator
            allWords={words}
            profile={profile}
            onFinishBee={handleFinishBee}
            onExit={() => setCurrentTab('dashboard')}
          />
        )}

        {currentTab === 'review' && (
          <MistakeReview
            words={words}
            progress={progress}
            onStartReviewSession={handleStartMistakeReview}
            onPracticeSingleWord={handlePracticeSingleWord}
          />
        )}

        {currentTab === 'library' && (
          <WordLibrary
            words={words}
            progress={progress}
            onPracticeWord={handlePracticeSingleWord}
            onStartBatchPractice={handleStartBatchPractice}
            onAddMultipleWords={handleAddMultipleWords}
            onAddWord={handleAddWord}
          />
        )}

        {currentTab === 'progress' && (
          <ProgressDashboard
            profile={profile}
            words={words}
            progress={progress}
            sessions={sessions}
            badges={badges}
          />
        )}

        {currentTab === 'parent' && (
          <ParentDashboard
            words={words}
            progress={progress}
            profile={profile}
            competitionSets={competitionSets}
            onAddWord={handleAddWord}
            onAddMultipleWords={handleAddMultipleWords}
            onDeleteWord={handleDeleteWord}
            onCreateCompetitionSet={handleCreateCompetitionSet}
            onClose={() => setCurrentTab('dashboard')}
            onStartSetPractice={handleStartSetPractice}
          />
        )}

        {currentTab === 'uat-lab' && (
          <PronunciationUatLab
            words={words}
            profile={profile}
            onOpenAiChatWithWord={(word) => {
              setAiChatContextWord(word);
              setIsAiChatOpen(true);
            }}
            onExit={() => setCurrentTab('dashboard')}
          />
        )}
      </main>

      {/* Unlocked Badge Modal */}
      <BadgeModal
        badge={newlyUnlockedBadge}
        onClose={() => setNewlyUnlockedBadge(null)}
      />

      {/* Fast Track Control Center Modal */}
      {isFastTrackModalOpen && (
        <FastTrackModal
          settings={profile.fastTrackSettings || DEFAULT_FAST_TRACK}
          words={words}
          progress={progress}
          onSave={handleSaveFastTrackSettings}
          onClose={() => setIsFastTrackModalOpen(false)}
          onStartSessionNow={(cfg) => {
            const result = getFastTrackSession(words, progress, cfg);
            handleStartFastTrackSession(result.sessionWords, result.title, cfg);
          }}
        />
      )}

      {/* Floating AI Chat Support Widget */}
      <FloatingAiChatTrigger
        onOpen={() => {
          setAiChatContextWord(undefined);
          setIsAiChatOpen(true);
        }}
      />

      {/* Gemini AI Chat Support Modal */}
      <AiChatSupportModal
        isOpen={isAiChatOpen}
        onClose={() => {
          setIsAiChatOpen(false);
          setAiChatContextWord(undefined);
        }}
        initialWord={aiChatContextWord}
      />

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0B] py-6 text-center text-xs text-[#A5A5A5]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">LEXICON ARENA</span>
            <span>·</span>
            <span>National Spelling Bee Championship Platform · Public Open Access</span>
          </div>
          <div className="flex items-center gap-3 text-[#A5A5A5]">
            <button
              onClick={() => setViewMode('landing')}
              className="text-[#FF7A18] hover:text-[#FFA05C] font-semibold transition-colors cursor-pointer"
            >
              ← Back to Overview / Showcase
            </button>
            <span>·</span>
            <span>2,499 Official Scripps Words Active (Sheets 1–5)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
