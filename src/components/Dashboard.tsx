import React from 'react';
import {
  Trophy,
  Flame,
  Target,
  RotateCcw,
  Sparkles,
  Calendar,
  Zap,
  ArrowRight,
  TrendingUp,
  Brain,
  Volume2,
  Clock,
  ChevronRight,
  Star,
  SlidersHorizontal,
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
  onOpenProfileSettings?: () => void;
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
  onOpenProfileSettings,
}) => {
  // Compute analytics
  const totalAttempts = Object.values(progress).reduce((acc, p) => acc + p.attempts, 0);
  const totalCorrect = Object.values(progress).reduce((acc, p) => acc + p.correct, 0);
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
  const masteryPct = words.length > 0 ? Math.round((masteredCount / words.length) * 100) : 0;

  const spellerName = profile.name || 'Champion Speller';

  const getEncouragingMessage = () => {
    if (profile.streak >= 7) {
      return `Unstoppable momentum, ${spellerName} — ${profile.streak}-word streak!`;
    }
    if (profile.streak > 0) {
      return `Strong focus, ${spellerName}. ${profile.streak} in a row — beat your best of ${profile.bestStreak}.`;
    }
    if (dueForReviewCount > 0) {
      return `Welcome back, ${spellerName}. ${dueForReviewCount} words are ready for review.`;
    }
    return `Welcome back, ${spellerName}. Ready to conquer today's championship stage?`;
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 pb-24 md:pb-10 space-y-5 sm:space-y-6">
      {/* FULL-WIDTH HERO COMMAND BANNER */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C1510] via-[#151314] to-[#111114] border border-white/[0.1] p-5 sm:p-7 lg:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
        {/* Warm ambient corner spotlight */}
        <div className="pointer-events-none absolute -top-24 -right-24 w-80 h-80 rounded-full bg-[#FF6A00]/20 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-amber-500/10 blur-[90px]" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8 space-y-3.5">
            <p className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#FFA05C]">
              National Championship Headquarters · Level {profile.level}
            </p>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-[-0.025em] leading-[1.12] text-white">
              {getEncouragingMessage()}
            </h1>

            <p className="text-xs sm:text-sm lg:text-[15px] text-[#B4B4BE] max-w-2xl leading-relaxed">
              Your adaptive coach tracks word mastery, etymology patterns, and podium readiness across all {words.length.toLocaleString()} syllabus words.
            </p>

            <div className="pt-1 flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={onStartQuickPractice}
                className="px-5 py-3 bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] hover:brightness-110 text-white rounded-xl font-bold text-sm shadow-lg shadow-[#FF6A00]/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <Target className="w-4 h-4 shrink-0" />
                <span>Quick Practice (10 Words)</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onStartBee}
                className="px-5 py-3 bg-white hover:bg-amber-50 text-slate-950 rounded-xl font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <Trophy className="w-4 h-4 text-[#FF6A00] shrink-0" />
                <span>Spelling Bee Arena</span>
              </button>

              {onOpenAiChat && (
                <button
                  type="button"
                  onClick={onOpenAiChat}
                  className="px-4 py-3 bg-white/[0.06] hover:bg-white/[0.12] text-[#FFA05C] rounded-xl font-bold text-sm border border-[#FF6A00]/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>Ask Gemini AI Coach</span>
                </button>
              )}

              {onOpenProfileSettings && (
                <button
                  type="button"
                  onClick={onOpenProfileSettings}
                  className="px-4 py-3 bg-white/[0.05] hover:bg-white/[0.11] text-[#E5E5EC] hover:text-white rounded-xl font-bold text-sm border border-white/[0.1] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  title="Customize how the pronouncer says your unique name"
                >
                  <Volume2 className="w-4 h-4 text-[#FFA05C] shrink-0" />
                  <span>My Voice Name: {spellerName}</span>
                </button>
              )}
            </div>
          </div>

          {/* Right Live Readiness Snapshot Panel */}
          <div className="lg:col-span-4 rounded-2xl bg-[#0D0D10]/85 border border-white/[0.08] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#9E9EA8]">
                Daily Readiness
              </span>
              <span className="text-xs font-mono font-bold text-[#FFA05C]">
                {todayCompleted} / {todayGoal} words
              </span>
            </div>

            <div className="w-full bg-white/[0.06] rounded-full h-2.5 overflow-hidden">
              <div
                className="bg-gradient-to-r from-[#FF8A3D] to-[#FF6A00] h-full rounded-full transition-all duration-500"
                style={{ width: `${todayPct}%` }}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] py-2 px-1">
                <div className="text-sm sm:text-base font-extrabold font-mono text-white">
                  {todayPct}%
                </div>
                <div className="text-[10px] text-[#8F8F9B]">Daily Goal</div>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] py-2 px-1">
                <div className="text-sm sm:text-base font-extrabold font-mono text-emerald-400">
                  {masteryPct}%
                </div>
                <div className="text-[10px] text-[#8F8F9B]">Syllabus</div>
              </div>
              <div className="rounded-xl bg-white/[0.03] border border-white/[0.06] py-2 px-1">
                <div className="text-sm sm:text-base font-extrabold font-mono text-amber-300">
                  {fastTrack.daysUntilExam}d
                </div>
                <div className="text-[10px] text-[#8F8F9B]">To Exam</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FULL-WIDTH 6-KPI TELEMETRY STRIP */}
      <section aria-label="Key metrics" className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Words Practiced
          </span>
          <div className="text-2xl font-extrabold font-mono text-white mt-1.5">
            {totalAttempts.toLocaleString()}
          </div>
          <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1">
            <TrendingUp className="w-3 h-3" /> All sessions
          </span>
        </div>

        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Accuracy
          </span>
          <div className="text-2xl font-extrabold font-mono text-[#FFA05C] mt-1.5">
            {overallAccuracy}%
          </div>
          <span className="text-[11px] text-[#9E9EA8] mt-1 block">
            {totalCorrect.toLocaleString()} correct
          </span>
        </div>

        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Current Streak
          </span>
          <div className="text-2xl font-extrabold font-mono text-[#FF7A18] mt-1.5 flex items-center gap-1.5">
            <Flame className="w-5 h-5 fill-[#FF6A00] text-[#FF6A00]" />
            {profile.streak}
          </div>
          <span className="text-[11px] text-[#9E9EA8] mt-1 block">
            Best: {profile.bestStreak} words
          </span>
        </div>

        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Mastered
          </span>
          <div className="text-2xl font-extrabold font-mono text-emerald-400 mt-1.5 flex items-center gap-1.5">
            <Star className="w-4 h-4 fill-emerald-400 text-emerald-400" />
            {masteredCount.toLocaleString()}
          </div>
          <span className="text-[11px] text-[#9E9EA8] mt-1 block">
            {(words.length - masteredCount).toLocaleString()} remaining
          </span>
        </div>

        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Review Due
          </span>
          <div className="text-2xl font-extrabold font-mono text-rose-400 mt-1.5">
            {dueForReviewCount}
          </div>
          <span className="text-[11px] text-[#9E9EA8] mt-1 block">
            Spaced queue
          </span>
        </div>

        <div className="surface-card p-4 rounded-2xl">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-[#8F8F9B] block">
            Speller Level
          </span>
          <div className="text-2xl font-extrabold font-mono text-amber-300 mt-1.5">
            Lv.{profile.level}
          </div>
          <span className="text-[11px] text-[#9E9EA8] mt-1 block">
            {profile.xp.toLocaleString()} total XP
          </span>
        </div>
      </section>

      {/* FAST TRACK STRATEGY COMMAND CENTER */}
      <section className="surface-card rounded-3xl p-5 sm:p-6 lg:p-7 relative overflow-hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-5">
          <div className="space-y-3.5 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 bg-[#FF6A00] text-white text-[11px] font-extrabold rounded-lg flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 fill-white" />
                FAST TRACK STRATEGY
              </span>
              <span className="px-2.5 py-1 bg-white/[0.06] text-[#E5E5EC] text-[11px] font-semibold rounded-lg border border-white/[0.08]">
                {fastTrack.strategyLabel}
              </span>
              <span className="px-2.5 py-1 bg-amber-500/10 text-amber-300 text-[11px] font-semibold rounded-lg border border-amber-400/20">
                Exam: {profile.fastTrackSettings?.targetExamDate || 'June 2026'} ({fastTrack.daysUntilExam}d left)
              </span>
              <span className="px-2.5 py-1 bg-emerald-500/10 text-emerald-300 text-[11px] font-semibold rounded-lg border border-emerald-400/20">
                Pool: {fastTrack.poolMasteredCount}/{fastTrack.poolTotalCount} Mastered
              </span>
            </div>

            <div>
              <h2 className="text-lg sm:text-xl lg:text-2xl font-extrabold text-white tracking-tight">
                {fastTrack.title}
              </h2>
              <p className="text-xs sm:text-sm text-[#A8A8B3] mt-1 leading-relaxed max-w-3xl">
                {fastTrack.subtitle}. At <strong className="text-white">{todayGoal} words/day</strong>, you will complete all{' '}
                <strong className="text-[#FFA05C]">{fastTrack.poolUnmasteredCount}</strong> remaining words in{' '}
                <strong className="text-emerald-400">{fastTrack.projectedDaysToComplete} days</strong>.
              </p>
            </div>

            {/* Quick Strategy Switcher Pills (horizontal scroll on mobile, wrap on tablet/PC) */}
            <div className="pt-0.5">
              <span className="text-[10px] font-mono font-bold text-[#7F7F8B] block mb-2 uppercase tracking-wider">
                Quick Switch Exam Plan
              </span>
              <div className="flex sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
                {[
                  {
                    label: '100% Sprint',
                    cfg: { strategyType: 'unmastered-sprint' as const },
                  },
                  {
                    label: 'Words #1–#25',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 1, endWord: 25 },
                    },
                  },
                  {
                    label: 'Words #26–#50',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 26, endWord: 50 },
                    },
                  },
                  {
                    label: 'Words #51–#100',
                    cfg: {
                      strategyType: 'custom-range' as const,
                      customWordRange: { startWord: 51, endWord: 100 },
                    },
                  },
                  {
                    label: 'Pages 1–10',
                    cfg: {
                      strategyType: 'page-range' as const,
                      customPageRange: { startPage: 1, endPage: 10 },
                    },
                  },
                  {
                    label: 'Traps & Roots',
                    cfg: { strategyType: 'traps-and-origins' as const },
                  },
                  {
                    label: '70/30 Retention',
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
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer shrink-0 whitespace-nowrap ${
                        isActive
                          ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm'
                          : 'bg-white/[0.04] text-[#B4B4BE] border-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={onOpenFastTrackSettings}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#FF6A00]/12 text-[#FFA05C] border border-[#FF6A00]/25 hover:bg-[#FF6A00]/20 transition-colors cursor-pointer shrink-0 whitespace-nowrap flex items-center gap-1"
                >
                  <SlidersHorizontal className="w-3 h-3" />
                  <span>More...</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row xl:flex-col gap-2.5 shrink-0 xl:w-72">
            <button
              type="button"
              onClick={() => onStartFastTrackSession(fastTrack.sessionWords, fastTrack.title)}
              className="flex-1 xl:flex-none px-5 py-3.5 bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] hover:brightness-110 text-white rounded-xl font-extrabold text-sm shadow-lg shadow-[#FF6A00]/25 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98]"
            >
              <Zap className="w-4 h-4 fill-white shrink-0" />
              <span>Launch Drill ({fastTrack.sessionWords.length} Words)</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>

            <button
              type="button"
              onClick={onOpenFastTrackSettings}
              className="px-4 py-3 bg-white/[0.05] hover:bg-white/[0.1] text-[#D4D4DC] hover:text-white border border-white/[0.1] rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#FFA05C]" />
              <span>Customize Strategy &amp; Goals</span>
            </button>
          </div>
        </div>
      </section>

      {/* MAIN CONTENT GRID: 8-Col Practice Modes + 4-Col Right Rail */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left 8 Cols: Practice Modes & Studio */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
              <Target className="w-5 h-5 text-[#FF7A18]" />
              <span>Practice Modes &amp; Challenges</span>
            </h2>
            <span className="text-xs font-mono text-[#7F7F8B] hidden sm:inline">
              Select a mode to begin
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Quick Practice */}
            <button
              type="button"
              onClick={onStartQuickPractice}
              className="surface-card text-left p-5 sm:p-6 rounded-2xl hover:border-[#FF6A00]/40 hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between gap-5"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-[#FF6A00]/15 border border-[#FF6A00]/25 text-[#FFA05C] flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Target className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-[#FFA05C] transition-colors">
                  Quick Practice
                </h3>
                <p className="text-xs sm:text-[13px] text-[#9E9EA8] mt-1.5 leading-relaxed">
                  10-word adaptive drill. Hear official pronunciation, request hints, type or speak your spelling, and get instant feedback.
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-[#FFA05C] pt-2 border-t border-white/[0.06]">
                <span>Start 10 Words</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Spelling Bee Simulator */}
            <button
              type="button"
              onClick={onStartBee}
              className="text-left p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#FF8A3D] via-[#E85B00] to-[#B53700] text-white shadow-lg shadow-[#FF6A00]/20 hover:brightness-105 hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between gap-5"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-white/20 text-white flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Trophy className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-extrabold text-white">
                  Spelling Bee Arena
                </h3>
                <p className="text-xs sm:text-[13px] text-amber-50/90 mt-1.5 leading-relaxed">
                  Simulate the real championship podium with pronouncer cues, single-elimination rounds, competition questions, and trophies.
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-extrabold text-white pt-2 border-t border-white/20">
                <span>Step Up to the Stage</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Mistake Review (SRS) */}
            <button
              type="button"
              onClick={onStartMistakeReview}
              className="surface-card text-left p-5 sm:p-6 rounded-2xl hover:border-rose-400/40 hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-400/25 text-rose-400 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  {dueForReviewCount > 0 && (
                    <span className="px-2.5 py-1 bg-rose-500/15 text-rose-300 font-bold text-[11px] rounded-lg border border-rose-400/25">
                      {dueForReviewCount} Due Now
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-rose-300 transition-colors">
                  Mistake Review (SRS)
                </h3>
                <p className="text-xs sm:text-[13px] text-[#9E9EA8] mt-1.5 leading-relaxed">
                  Spaced-repetition queue. Every missed word is re-tested on Day 1, 2, 4, 7, and 14 until permanently mastered.
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-rose-400 pt-2 border-t border-white/[0.06]">
                <span>Review Words to Master</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            {/* Challenge Mode */}
            <button
              type="button"
              onClick={onStartChallenge}
              className="surface-card text-left p-5 sm:p-6 rounded-2xl hover:border-amber-400/40 hover:-translate-y-0.5 transition-all cursor-pointer group flex flex-col justify-between gap-5"
            >
              <div>
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-400/25 text-amber-300 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Flame className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                  Challenge Mode
                </h3>
                <p className="text-xs sm:text-[13px] text-[#9E9EA8] mt-1.5 leading-relaxed">
                  High-difficulty competition &amp; expert vocabulary built to push your limits and prepare for championship tiebreakers.
                </p>
              </div>
              <div className="flex items-center justify-between text-xs font-bold text-amber-300 pt-2 border-t border-white/[0.06]">
                <span>Accept Expert Challenge</span>
                <ChevronRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </div>

          {/* Coach's Adaptive Recommendation */}
          <div className="surface-card p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#FFA05C] shrink-0" />
                <span className="text-[11px] font-mono font-bold text-[#FFA05C] uppercase tracking-wider">
                  Coach's Adaptive Recommendation
                </span>
              </div>
              <h3 className="text-lg font-bold text-white tracking-tight">
                Today's Targeted 10-Word Workout
              </h3>
              <p className="text-xs sm:text-[13px] text-[#A8A8B3] leading-relaxed">
                {strategyNote}
              </p>

              {adaptive.weakCategories.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[11px] font-semibold text-[#8F8F9B]">Focus Areas:</span>
                  {adaptive.weakCategories.map((c) => (
                    <span
                      key={c}
                      className="text-[11px] bg-white/[0.05] text-[#E5E5EC] px-2.5 py-0.5 rounded-md border border-white/[0.08] font-medium"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onStartRecommendedPractice(recommendedWords)}
              className="px-5 py-3 bg-[#FF6A00] hover:bg-[#E55E00] text-white rounded-xl font-bold text-xs sm:text-sm shadow-md shadow-[#FF6A00]/20 flex items-center justify-center gap-2 shrink-0 transition-colors cursor-pointer"
            >
              <span>Practice Now</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* US Pronunciation Studio Card */}
          <div className="surface-card p-5 sm:p-6 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] flex items-center justify-center text-white shrink-0 shadow-md shadow-[#FF6A00]/25">
                <Volume2 className="w-6 h-6" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-0.5">
                  <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FFA05C]">
                    US Standard Audio
                  </span>
                  <span className="text-[10px] font-mono bg-white/[0.07] text-[#A8A8B3] px-2 py-0.5 rounded-md">
                    Merriam-Webster
                  </span>
                </div>
                <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Dedicated Word Pronunciation Studio
                </h4>
                <p className="text-xs text-[#9E9EA8] mt-0.5 leading-relaxed">
                  Hear every word in the database at standard US stage speed, 0.65x slow enunciation, and syllable breakdowns.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateTab('uat-lab')}
              className="px-5 py-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/[0.1] font-bold text-xs transition-all shrink-0 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Open Studio</span>
              <ArrowRight className="w-4 h-4 text-[#FFA05C]" />
            </button>
          </div>
        </div>

        {/* Right 4 Cols: 2-Col on Tablet, 1-Col on Mobile & PC */}
        <div className="lg:col-span-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-5">
          {/* Word of the Day Card */}
          <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#FFA05C] flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 fill-[#FFA05C] text-[#FFA05C]" />
                  Word of the Day
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-lg bg-[#FF6A00]/15 text-[#FFA05C] border border-[#FF6A00]/25 capitalize">
                  {wordOfTheDay.difficulty}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-2xl font-extrabold text-white tracking-tight break-words">
                    {wordOfTheDay.word}
                  </h3>
                  <span className="text-xs font-mono text-[#9E9EA8] block mt-0.5">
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

              <p className="text-xs sm:text-[13px] text-[#CCCCCC] mt-3 line-clamp-3 leading-relaxed">
                {wordOfTheDay.definition}
              </p>

              <div className="mt-3 pt-3 border-t border-white/[0.07] text-xs text-[#9E9EA8] italic">
                &ldquo;{wordOfTheDay.exampleSentence}&rdquo;
              </div>
            </div>

            <button
              type="button"
              onClick={() => onPracticeSingleWord(wordOfTheDay)}
              className="w-full py-3 bg-[#FF6A00] hover:bg-[#E55E00] text-white rounded-xl font-bold text-xs shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Spell It Now</span>
              <Zap className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Daily Challenge Card */}
          <div className="surface-card rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2.5 bg-amber-500/15 border border-amber-400/25 rounded-xl text-amber-300">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-white text-sm">Daily Challenge</h4>
                    <span className="text-[11px] text-[#9E9EA8]">15 curated competition words</span>
                  </div>
                </div>
                <span className="text-xs font-mono font-bold text-[#FFA05C] bg-[#FF6A00]/15 px-2.5 py-1 rounded-lg border border-[#FF6A00]/25">
                  +50 XP
                </span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#A8A8B3] leading-relaxed">
                Test your stage readiness with today's curated selection. Complete daily to extend your spelling streak.
              </p>
            </div>

            <button
              type="button"
              onClick={onStartDailyChallenge}
              className="w-full py-3 bg-white hover:bg-amber-50 text-slate-950 rounded-xl font-bold text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Start Daily Challenge</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#FF6A00]" />
            </button>
          </div>

          {/* Recent Sessions Mini-List */}
          <div className="surface-card rounded-2xl p-5 sm:p-6 md:col-span-2 lg:col-span-1">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-white text-sm flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#9E9EA8]" />
                <span>Recent Sessions</span>
              </h4>
              <button
                type="button"
                onClick={() => onNavigateTab('progress')}
                className="text-xs font-semibold text-[#FFA05C] hover:text-white transition-colors cursor-pointer"
              >
                View all
              </button>
            </div>

            {recentSessions.length === 0 ? (
              <p className="text-xs text-[#8F8F9B] italic py-4 text-center bg-white/[0.02] rounded-xl border border-white/[0.05]">
                No sessions yet. Launch a quick drill to record your first run!
              </p>
            ) : (
              <div className="space-y-2.5">
                {recentSessions.slice(0, 4).map((s) => (
                  <div
                    key={s.id}
                    className="p-3 bg-white/[0.03] border border-white/[0.06] rounded-xl flex items-center justify-between gap-3 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-white truncate">{s.modeTitle}</div>
                      <span className="text-[10px] text-[#8F8F9B]">
                        {new Date(s.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-bold font-mono ${
                          s.accuracy >= 80 ? 'text-emerald-400' : 'text-[#FFA05C]'
                        }`}
                      >
                        {s.accuracy}%
                      </span>
                      <span className="block text-[10px] text-[#8F8F9B]">
                        {s.correctWords}/{s.totalWords} words
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
