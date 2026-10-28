import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  Target,
  RotateCcw,
  Sparkles,
  BookOpen,
  Calendar,
  Zap,
  ArrowRight,
  TrendingUp,
  Brain,
  Volume2,
  CheckCircle,
  Clock,
  ChevronRight,
  Star,
} from 'lucide-react';
import {
  SpellingWord,
  UserProfile,
  UserWordProgress,
  PracticeSessionRecord,
  FastTrackSettings,
} from '../types/spelling';
import {
  getRecommendedPracticeWords,
  calculateAdaptiveProfile,
  getFastTrackSession,
  DEFAULT_FAST_TRACK,
} from '../utils/storage';
import { speakWord } from '../utils/audio';
import { WordPronunciationButton } from './WordPronunciationButton';

interface DashboardProps {
  profile: UserProfile;
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  recentSessions: PracticeSessionRecord[];
  onStartQuickPractice: () => void;
  onStartChallenge: () => void;
  onStartBee: () => void;
  onStartMistakeReview: () => void;
  onStartDailyChallenge: () => void;
  onStartRecommendedPractice: (recWords: SpellingWord[]) => void;
  onNavigateTab: (tab: string) => void;
  onPracticeSingleWord: (word: SpellingWord) => void;
  onStartFastTrackSession: (words: SpellingWord[], title: string) => void;
  onOpenFastTrackSettings: () => void;
  onUpdateFastTrackSettings?: (settings: FastTrackSettings) => void;
  onOpenAiChat?: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  profile,
  words,
  progress,
  recentSessions,
  onStartQuickPractice,
  onStartChallenge,
  onStartBee,
  onStartMistakeReview,
  onStartDailyChallenge,
  onStartRecommendedPractice,
  onNavigateTab,
  onPracticeSingleWord,
  onStartFastTrackSession,
  onOpenFastTrackSettings,
  onUpdateFastTrackSettings,
  onOpenAiChat,
}) => {
  // Compute analytics
  const totalAttempts = Object.values(progress).reduce((acc, p) => acc + p.attempts, 0);
  const totalCorrect = Object.values(progress).reduce((acc, p) => acc + p.correct, 0);
  const totalIncorrect = Object.values(progress).reduce((acc, p) => acc + p.incorrect, 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 88;
  const masteredCount = Object.values(progress).filter((p) => p.isMastered).length;

  const adaptive = calculateAdaptiveProfile(words, progress);
  const { recommendedWords, strategyNote } = getRecommendedPracticeWords(words, progress);
  const fastTrack = getFastTrackSession(words, progress, profile.fastTrackSettings || DEFAULT_FAST_TRACK);

  // Due for review count
  const now = new Date();
  const dueForReviewCount = Object.values(progress).filter(
    (p) => !p.isMastered && (p.incorrect > 0 || new Date(p.nextReviewDate) <= now)
  ).length;

  // Word of the Day (deterministic based on today's day of year)
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const wordOfTheDay = words[dayOfYear % words.length] || words[0];

  const todayCompleted = profile.todayCompletedCount || 0;
  const todayGoal = profile.fastTrackSettings?.dailyWordTarget || 25;
  const todayPct = Math.min(100, Math.round((todayCompleted / Math.max(1, todayGoal)) * 100));

  const spellerName = profile.name || 'Champion Speller';

  // Dynamic encouraging headline
  const getEncouragingMessage = () => {
    if (profile.streak >= 7) {
      return `Phenomenal work, ${spellerName}! You're on an incredible ${profile.streak}-word streak! 🔥`;
    }
    if (profile.streak > 0) {
      return `Great job, ${spellerName}! You're on a ${profile.streak}-word streak. Let's beat your best of ${profile.bestStreak}!`;
    }
    if (dueForReviewCount > 0) {
      return `Welcome back, ${spellerName}! You have ${dueForReviewCount} words ready in your review queue. Let's master them!`;
    }
    return `Welcome back, ${spellerName}! Ready to conquer today's spelling bee challenges?`;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-amber-400 to-yellow-400 p-6 sm:p-10 shadow-lg shadow-amber-500/20 text-white">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold mb-3 border border-white/25">
            <Sparkles className="w-3.5 h-3.5 text-yellow-100" />
            <span>National Championship Headquarters · Public Edition</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight leading-tight">
            {getEncouragingMessage()}
          </h1>

          <p className="text-sm sm:text-base text-amber-50/90 mt-3 leading-relaxed">
            Your personalized coach is tracking your mastery, patterns, and competition readiness. Step into the arena, ask Gemini AI, or take a quick 10-word drill!
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={onStartQuickPractice}
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Target className="w-4 h-4 text-amber-400" />
              <span>Quick Practice (10 Words)</span>
              <ArrowRight className="w-4 h-4 text-white/70" />
            </button>

            {onOpenAiChat && (
              <button
                onClick={onOpenAiChat}
                className="px-5 py-3.5 bg-white/25 hover:bg-white/35 backdrop-blur-md text-white rounded-2xl font-bold text-sm border border-white/30 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-yellow-200" />
                <span>Ask Gemini AI Coach</span>
              </button>
            )}

            <button
              onClick={onStartBee}
              className="px-6 py-3.5 bg-white/90 hover:bg-white text-amber-900 rounded-2xl font-bold text-sm shadow-sm transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Trophy className="w-4 h-4 text-amber-600" />
              <span>Spelling Bee Arena</span>
            </button>
          </div>
        </div>

        {/* Decorative Floating Mascot */}
        <div className="hidden lg:block absolute -right-4 -bottom-6 w-56 h-56 select-none opacity-90 transform rotate-6">
          <div className="text-9xl animate-bee">🐝</div>
        </div>
      </div>

      {/* FAST TRACK STRATEGY CENTER CARD */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border-2 border-amber-300 shadow-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-100/50 rounded-full blur-2xl -mr-20 -mt-20 pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-amber-500 text-white text-xs font-extrabold rounded-full flex items-center gap-1 shadow-xs">
                <Zap className="w-3.5 h-3.5 fill-white text-white" />
                NATIONAL FAST TRACK STRATEGY
              </span>
              <span className="px-3 py-1 bg-slate-100 text-slate-800 text-xs font-bold rounded-full border border-slate-200">
                Mode: {fastTrack.strategyLabel}
              </span>
              <span className="px-3 py-1 bg-blue-50 text-blue-800 text-xs font-bold rounded-full border border-blue-200">
                🎯 Exam: {profile.fastTrackSettings?.targetExamDate || 'June 2026'} ({fastTrack.daysUntilExam}d left)
              </span>
              <span className="px-3 py-1 bg-emerald-50 text-emerald-800 text-xs font-bold rounded-full border border-emerald-200">
                ⭐ Pool: {fastTrack.poolMasteredCount}/{fastTrack.poolTotalCount} Mastered
              </span>
            </div>

            <div>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-slate-900">
                {fastTrack.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
                {fastTrack.subtitle}. At your pace of <strong>{todayGoal} words/day</strong>, you'll complete all {fastTrack.poolUnmasteredCount} unmastered words in this plan in <strong>{fastTrack.projectedDaysToComplete} days</strong>!
              </p>
            </div>

            {/* Quick Strategy Switcher Pills */}
            <div className="pt-1">
              <span className="text-[11px] font-bold text-slate-400 block mb-1.5 uppercase tracking-wider">
                Rapid Exam Switch Plan:
              </span>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                {[
                  {
                    label: '⚡ 100% Sprint',
                    cfg: { strategyType: 'unmastered-sprint' as const },
                  },
                  {
                    label: '🎯 Words #1–#25',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 1, endWord: 25 },
                    },
                  },
                  {
                    label: '🎯 Words #26–#50',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 26, endWord: 50 },
                    },
                  },
                  {
                    label: '🎯 Words #51–#100',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 51, endWord: 100 },
                    },
                  },
                  {
                    label: '📄 Pages 1–10',
                    cfg: {
                      strategyType: 'page-range' as const,
                      customPageRange: { startPage: 1, endPage: 10 },
                    },
                  },
                  {
                    label: '🔍 Traps & Roots',
                    cfg: { strategyType: 'traps-and-origins' as const },
                  },
                  {
                    label: '🧠 70/30 Retention',
                    cfg: { strategyType: 'balanced-srs' as const },
                  },
                ].map((item) => {
                  const isActive =
                    profile.fastTrackSettings?.strategyType === item.cfg.strategyType &&
                    (!item.cfg.customWordRange ||
                      (profile.fastTrackSettings?.customWordRange?.startWord === item.cfg.customWordRange.startWord &&
                        profile.fastTrackSettings?.customWordRange?.endWord === item.cfg.customWordRange.endWord));
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        if (onUpdateFastTrackSettings) {
                          onUpdateFastTrackSettings({
                            ...(profile.fastTrackSettings || DEFAULT_FAST_TRACK),
                            ...item.cfg,
                          });
                        } else {
                          onOpenFastTrackSettings();
                        }
                      }}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-amber-50 hover:text-amber-900 hover:border-amber-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onOpenFastTrackSettings}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white text-amber-700 border border-amber-300 hover:bg-amber-100/60 transition-colors cursor-pointer"
                >
                  ⚙️ More Options...
                </button>
              </div>
            </div>

            {/* Daily Goal Progress Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-slate-700 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-amber-600" />
                  Today's Word Completion Goal:
                </span>
                <span className="text-amber-800 font-mono">
                  {todayCompleted} / {todayGoal} words ({todayPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-3.5 overflow-hidden border border-slate-200 p-0.5">
                <div
                  className="bg-gradient-to-r from-amber-500 to-yellow-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${todayPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              onClick={() => onStartFastTrackSession(fastTrack.sessionWords, fastTrack.title)}
              className="px-6 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-2xl font-extrabold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Zap className="w-4 h-4 fill-white text-white" />
              <span>Launch Fast Track Drill ({fastTrack.sessionWords.length} Words)</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenFastTrackSettings}
              className="px-5 py-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-300 rounded-2xl font-bold text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>⚙️ Customize Strategy &amp; Goals</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Words Practiced</span>
          <div className="text-2xl font-bold font-mono text-slate-900 mt-1">{totalAttempts}</div>
          <span className="text-[11px] text-emerald-600 flex items-center gap-1 mt-0.5">
            <TrendingUp className="w-3 h-3" /> All sessions
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Accuracy %</span>
          <div className="text-2xl font-bold font-mono text-amber-600 mt-1">{overallAccuracy}%</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            {totalCorrect} correct
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Current Streak</span>
          <div className="text-2xl font-bold font-mono text-orange-600 mt-1 flex items-center gap-1.5">
            <Flame className="w-5 h-5 fill-orange-500 text-orange-500" />
            {profile.streak}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Best: {profile.bestStreak} words
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Words Mastered</span>
          <div className="text-2xl font-bold font-mono text-emerald-600 mt-1 flex items-center gap-1">
            <Star className="w-5 h-5 fill-emerald-500 text-emerald-500" />
            {masteredCount}
          </div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            <strong className="text-slate-700">{words.length - masteredCount}</strong> remaining of {words.length}
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Review Due</span>
          <div className="text-2xl font-bold font-mono text-rose-600 mt-1">{dueForReviewCount}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            Needs practice
          </span>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 block">Speller Level</span>
          <div className="text-2xl font-bold font-mono text-indigo-600 mt-1">Lv.{profile.level}</div>
          <span className="text-[11px] text-slate-500 mt-0.5 block">
            {profile.xp} total XP
          </span>
        </div>
      </div>

      {/* Main Grid: Modes + Word of the Day + Adaptive Recommendation */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        
        {/* Left 2 Cols: Main Game & Practice Modes */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Target className="w-5 h-5 text-amber-500" />
            Practice Modes & Challenges
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Quick Practice */}
            <div
              onClick={onStartQuickPractice}
              className="bg-white p-6 rounded-3xl border border-amber-200/70 hover:border-amber-400 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  🎯
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-amber-600 transition-colors">
                  Quick Practice
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  10-word adaptive drill. Hear the word pronounced, ask for hints, type the spelling, and receive instant feedback.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs font-bold text-amber-600">
                <span>Start 10 Words</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Spelling Bee Simulator */}
            <div
              onClick={onStartBee}
              className="bg-gradient-to-br from-amber-500 to-yellow-500 p-6 rounded-3xl text-white shadow-md shadow-amber-500/25 hover:shadow-lg transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-white/20 text-white flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  🏆
                </div>
                <h3 className="text-lg font-bold">
                  Spelling Bee Arena
                </h3>
                <p className="text-xs text-amber-100 mt-1 leading-relaxed">
                  Simulate the actual stage! Host introduces words, single-elimination rules, competition questions, and podium trophies.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs font-bold text-white">
                <span>Step Up to the Bee</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Mistake Review (Words to Master) */}
            <div
              onClick={onStartMistakeReview}
              className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-rose-300 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
                    ❌
                  </div>
                  {dueForReviewCount > 0 && (
                    <span className="px-2.5 py-1 bg-rose-50 text-rose-700 font-bold text-xs rounded-full border border-rose-200">
                      {dueForReviewCount} Due Now
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-rose-600 transition-colors">
                  Mistake Review (SRS)
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Spaced repetition queue. Every missed word is systematically re-tested on Day 1, 2, 4, 7, and 14 until 100% mastered.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs font-bold text-rose-600">
                <span>Review Words to Master</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>

            {/* Challenge Mode */}
            <div
              onClick={onStartChallenge}
              className="bg-white p-6 rounded-3xl border border-slate-200 hover:border-orange-300 shadow-xs hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div>
                <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center text-xl mb-4 group-hover:scale-105 transition-transform">
                  🔥
                </div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-orange-600 transition-colors">
                  Challenge Mode
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  High-difficulty competition & expert vocabulary designed to push your limits and prepare for championship tiebreakers.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between text-xs font-bold text-orange-600">
                <span>Accept Expert Challenge</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          </div>

          {/* Today's Adaptive Practice Recommendation Card */}
          <div className="bg-gradient-to-r from-amber-50 to-orange-50/50 p-6 rounded-3xl border border-amber-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Brain className="w-5 h-5 text-amber-600" />
                  <span className="text-xs font-bold text-amber-800 uppercase tracking-wider">
                    Coach's Adaptive Recommendation
                  </span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">
                  Today's Targeted 10-Word Workout
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {strategyNote}
                </p>
                
                {adaptive.weakCategories.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span className="text-[11px] font-semibold text-slate-500">Focus Areas:</span>
                    {adaptive.weakCategories.map((c) => (
                      <span key={c} className="text-[11px] bg-white text-slate-700 px-2 py-0.5 rounded-md border border-amber-200 font-medium">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={() => onStartRecommendedPractice(recommendedWords)}
                className="px-5 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl font-bold text-xs sm:text-sm shadow-sm flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
              >
                <span>Practise Now</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* US Pronunciation Standards & UAT Acceptance Lab Card */}
          <div className="bg-[#151515] text-white p-6 rounded-3xl border border-white/[0.1] shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] flex items-center justify-center text-white shrink-0 shadow-md shadow-[#FF6A00]/30">
                <Volume2 className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF7A18]">
                    US Standard Verification
                  </span>
                  <span className="text-[10px] font-mono bg-white/[0.1] text-[#A5A5A5] px-2 py-0.5 rounded-full">
                    Merriam-Webster
                  </span>
                </div>
                <h4 className="text-lg font-bold text-white tracking-tight">
                  Dedicated Word Pronunciation Studio
                </h4>
                <p className="text-xs text-[#A5A5A5] max-w-xl">
                  Audited for championship preparation. Hear and learn every single word in the existing database with standard US speed, 0.65x slow enunciation, and syllable breakdowns.
                </p>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('uat-lab')}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] text-white font-bold text-xs shadow-md shadow-[#FF6A00]/30 hover:scale-105 active:scale-95 transition-all shrink-0 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Open Pronunciation Studio</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Col: Word of the Day + Quick Library + Daily Challenge */}
        <div className="space-y-6">
          
          {/* Word of the Day Card */}
          <div className="bg-white rounded-3xl p-6 border border-amber-200/90 shadow-xs relative overflow-hidden">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700 flex items-center gap-1">
                ⭐ Word of the Day
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 capitalize">
                {wordOfTheDay.difficulty}
              </span>
            </div>

            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-2xl font-display font-bold text-slate-900">
                  {wordOfTheDay.word}
                </h3>
                <span className="text-xs font-mono text-slate-500">
                  [{wordOfTheDay.diacritic}] · {wordOfTheDay.pos}
                </span>
              </div>
              <WordPronunciationButton
                word={wordOfTheDay.word}
                diacritic={wordOfTheDay.diacritic}
                size="sm"
                showSlow={true}
                showCounter={true}
              />
            </div>

            <p className="text-xs text-slate-600 mt-3 line-clamp-2 leading-relaxed">
              {wordOfTheDay.definition}
            </p>

            <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-500 italic">
              "{wordOfTheDay.exampleSentence}"
            </div>

            <button
              onClick={() => onPracticeSingleWord(wordOfTheDay)}
              className="mt-4 w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs shadow-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Spell It!</span>
              <Zap className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Daily Challenge Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-yellow-100 rounded-xl text-amber-700">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">Daily Challenge</h4>
                    <span className="text-[11px] text-slate-500">15 curated words</span>
                  </div>
                </div>
                <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-200">
                  +50 XP
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Test your skills with today's competition selection. Complete daily to keep your spelling streak burning!
              </p>
            </div>

            <button
              onClick={onStartDailyChallenge}
              className="mt-5 w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Daily Challenge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Recent Activity Mini-List */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-slate-400" />
                Recent Sessions
              </h4>
              <button
                onClick={() => onNavigateTab('progress')}
                className="text-xs font-semibold text-amber-600 hover:text-amber-700"
              >
                View all
              </button>
            </div>

            {recentSessions.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-3 text-center">
                No sessions yet. Let's spell some words!
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentSessions.slice(0, 3).map((s) => (
                  <div
                    key={s.id}
                    className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-semibold text-slate-800">{s.modeTitle}</div>
                      <span className="text-[10px] text-slate-400">
                        {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-right">
                      <span
                        className={`font-bold font-mono ${
                          s.accuracy >= 80 ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {s.accuracy}%
                      </span>
                      <span className="block text-[10px] text-slate-400">
                        {s.correctWords}/{s.totalWords} words
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
