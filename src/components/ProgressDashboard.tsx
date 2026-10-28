import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  Award,
  Sparkles,
  BarChart2,
  TrendingUp,
  Brain,
  Star,
  CheckCircle2,
  Clock,
  BookOpen,
  ChevronDown,
} from 'lucide-react';
import {
  UserProfile,
  SpellingWord,
  UserWordProgress,
  PracticeSessionRecord,
  Badge,
} from '../types/spelling';
import { calculateAdaptiveProfile } from '../utils/storage';

interface ProgressDashboardProps {
  profile: UserProfile;
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  sessions: PracticeSessionRecord[];
  badges: Badge[];
}

export const ProgressDashboard: React.FC<ProgressDashboardProps> = ({
  profile,
  words,
  progress,
  sessions,
  badges,
}) => {
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);

  const totalAttempts = Object.values(progress).reduce((acc, p) => acc + p.attempts, 0);
  const totalCorrect = Object.values(progress).reduce((acc, p) => acc + p.correct, 0);
  const totalIncorrect = Object.values(progress).reduce((acc, p) => acc + p.incorrect, 0);
  const accuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : 0;
  const masteredCount = Object.values(progress).filter((p) => p.isMastered).length;

  // Global Syllabus Progress Metrics
  const totalWordsCount = words.length;
  const attemptedWordsCount = Object.keys(progress).filter((id) => progress[id]?.attempts > 0).length;
  const unattemptedWordsCount = Math.max(0, totalWordsCount - attemptedWordsCount);
  const remainingToMasterCount = Math.max(0, totalWordsCount - masteredCount);
  const syllabusCompletionPercent = totalWordsCount > 0 ? Math.round((masteredCount / totalWordsCount) * 100) : 0;
  const attemptedPercent = totalWordsCount > 0 ? Math.round((attemptedWordsCount / totalWordsCount) * 100) : 0;

  const adaptive = calculateAdaptiveProfile(words, progress);

  // Top Missed Words
  const frequentlyMissedWords = Object.entries(progress)
    .filter(([_, p]) => p.incorrect > 0)
    .sort((a, b) => b[1].incorrect - a[1].incorrect)
    .slice(0, 5)
    .map(([id, p]) => {
      const w = words.find((item) => item.id === id);
      return { word: w?.word || id, incorrect: p.incorrect, attempts: p.attempts };
    });

  // Calculate XP needed for next level: level * 150
  const xpNeeded = profile.level * 150;
  const xpCurrentLevel = profile.xp % 150;
  const levelProgressPercent = Math.min(100, Math.round((xpCurrentLevel / 150) * 100));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header and Level Progress Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center text-3xl sm:text-4xl shadow-md shadow-amber-500/20 shrink-0">
            🐝
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
                {profile.name}'s Learning Profile
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold text-xs border border-amber-300">
                Level {profile.level} Speller
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Scripps Spelling Bee Aspirant · Continuous Adaptive Learning
            </p>
          </div>
        </div>

        {/* Level XP Bar */}
        <div className="min-w-[240px] md:text-right bg-amber-50/60 p-4 rounded-2xl border border-amber-200/80">
          <div className="flex items-center justify-between text-xs font-bold text-amber-900 mb-1">
            <span>Experience: {profile.xp} XP</span>
            <span>Next Level at {xpNeeded} XP</span>
          </div>
          <div className="w-full bg-amber-200/60 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-amber-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${levelProgressPercent}%` }}
            />
          </div>
          <span className="text-[10px] text-amber-700 mt-1 block">
            {150 - xpCurrentLevel} XP until Level {profile.level + 1}
          </span>
        </div>
      </div>

      {/* Complete Syllabus Coverage & Words Remaining Card */}
      <div className="bg-gradient-to-br from-[#171717] via-[#1a1a1a] to-[#222222] text-white rounded-3xl p-6 sm:p-8 border border-white/[0.1] shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#FF7A18]">
                Official Championship Syllabus Coverage
              </span>
              <span className="text-[10px] font-mono bg-white/[0.1] text-[#A5A5A5] px-2 py-0.5 rounded-full">
                Sheets 1–5 · Active
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Words Completed & Remaining Tracker
            </h2>
            <p className="text-xs sm:text-sm text-[#A5A5A5] mt-0.5">
              Live status across all {totalWordsCount} official competition vocabulary words in your database.
            </p>
          </div>

          <div className="sm:text-right bg-white/[0.05] p-3 rounded-2xl border border-white/[0.08]">
            <span className="text-[11px] font-mono text-[#A5A5A5] block">Syllabus Mastered</span>
            <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#FFA05C]">
              {syllabusCompletionPercent}%
            </span>
          </div>
        </div>

        {/* 4 Scoreboard KPI Blocks */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-white/[0.04] p-4 rounded-2xl border border-white/[0.08]">
            <span className="text-xs text-[#A5A5A5] block">Total Exam Words</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-white mt-1 block">
              {totalWordsCount}
            </span>
            <span className="text-[10px] text-[#888] font-mono mt-0.5 block">100% Dictionary</span>
          </div>

          <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/30">
            <span className="text-xs text-emerald-400 block font-bold">⭐ Mastered (Completed)</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-emerald-300 mt-1 block">
              {masteredCount}
            </span>
            <span className="text-[10px] text-emerald-400/80 font-mono mt-0.5 block">{syllabusCompletionPercent}% of full list</span>
          </div>

          <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/30">
            <span className="text-xs text-amber-400 block font-bold">🎯 Attempted in Practice</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-amber-300 mt-1 block">
              {attemptedWordsCount}
            </span>
            <span className="text-[10px] text-amber-400/80 font-mono mt-0.5 block">{attemptedPercent}% tested at least once</span>
          </div>

          <div className="bg-rose-500/10 p-4 rounded-2xl border border-rose-500/30">
            <span className="text-xs text-rose-400 block font-bold">⏳ Remaining to Master</span>
            <span className="text-2xl sm:text-3xl font-bold font-mono text-rose-300 mt-1 block">
              {remainingToMasterCount}
            </span>
            <span className="text-[10px] text-rose-400/80 font-mono mt-0.5 block">{unattemptedWordsCount} untouched words</span>
          </div>
        </div>

        {/* Visual Progress Bar */}
        <div className="space-y-1.5 pt-2 border-t border-white/[0.08]">
          <div className="flex items-center justify-between text-xs font-mono text-[#A5A5A5]">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Completed: {masteredCount} words ({syllabusCompletionPercent}%)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#FF7A18]" />
              Remaining: {remainingToMasterCount} words
            </span>
          </div>
          <div className="w-full bg-white/[0.08] h-3.5 rounded-full overflow-hidden p-0.5 border border-white/[0.1]">
            <div
              className="bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] h-full rounded-full transition-all duration-500"
              style={{ width: `${Math.max(2, syllabusCompletionPercent)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Primary KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Overall Accuracy</span>
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-slate-900">
            {accuracy}%
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            {totalCorrect} correct of {totalAttempts} attempts
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Consecutive Streak</span>
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center">
              <Flame className="w-4 h-4 fill-orange-500 text-orange-500" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-orange-600">
            {profile.streak} <span className="text-sm font-sans font-bold text-slate-500">words</span>
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Personal Best: {profile.bestStreak} words
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Words Mastered</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-emerald-600">
            {masteredCount}
          </div>
          <span className="text-xs text-slate-500 mt-1 block">
            Retained through 6-stage spaced repetition
          </span>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-500">Adaptive Score</span>
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <Brain className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-extrabold font-mono text-indigo-600">
            {adaptive.difficultyScore} / 100
          </div>
          <span className="text-xs text-slate-500 mt-1 block capitalize">
            Optimal: {adaptive.recommendedLevel} Tier
          </span>
        </div>
      </div>

      {/* Deep Analytics: Breakdown by Difficulty & Category Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Accuracy by Difficulty Tier */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <BarChart2 className="w-4 h-4 text-amber-500" />
            Accuracy by Competition Difficulty
          </h3>

          <div className="space-y-3.5 pt-2">
            {(['beginner', 'intermediate', 'advanced', 'expert'] as const).map((diff) => {
              const d = adaptive.accuracyByDifficulty[diff];
              return (
                <div key={diff} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="capitalize text-slate-700">{diff}</span>
                    <span className="font-mono text-slate-900">
                      {d.percentage}% ({d.correct}/{d.total})
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        diff === 'beginner'
                          ? 'bg-emerald-500'
                          : diff === 'intermediate'
                          ? 'bg-blue-500'
                          : diff === 'advanced'
                          ? 'bg-amber-500'
                          : 'bg-purple-500'
                      }`}
                      style={{ width: `${d.percentage || 0}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 bg-amber-50 rounded-xl text-xs text-amber-900 leading-relaxed border border-amber-200">
            <span className="font-bold">Coach Insight: </span>
            You perform best on intermediate words ({adaptive.accuracyByDifficulty.intermediate.percentage}%). Advanced words will sharpen your competition composure.
          </div>
        </div>

        {/* Pattern Analysis & Weak Points */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
            <Brain className="w-4 h-4 text-indigo-500" />
            Pattern Insights & Most Missed Words
          </h3>

          <div>
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
              Words Requiring Targeted Attention
            </span>
            {frequentlyMissedWords.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-4">No frequent misses yet!</p>
            ) : (
              <div className="space-y-2">
                {frequentlyMissedWords.map((item) => (
                  <div
                    key={item.word}
                    className="p-3 bg-slate-50 rounded-xl flex items-center justify-between text-xs"
                  >
                    <span className="font-bold text-slate-800 font-mono capitalize">
                      {item.word}
                    </span>
                    <span className="text-rose-600 font-semibold">
                      {item.incorrect} misses ({item.attempts} attempts)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {adaptive.weakCategories.length > 0 && (
            <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-100 text-xs text-indigo-900">
              <span className="font-bold">Focus Pattern: </span>
              Your practice misses most often involve{' '}
              <span className="font-bold underline">{adaptive.weakCategories.join(', ')}</span>.
            </div>
          )}
        </div>
      </div>

      {/* Badges & Achievements Showcase */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              Badges & Achievements
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {badges.filter((b) => b.unlockedAt).length} of {badges.length} Unlocked
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
          {badges.map((b) => {
            const isUnlocked = Boolean(b.unlockedAt);
            return (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border text-center transition-all ${
                  isUnlocked
                    ? 'bg-gradient-to-b from-amber-50/80 to-white border-amber-300 shadow-2xs'
                    : 'bg-slate-50 border-slate-200 opacity-60'
                }`}
              >
                <div
                  className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-2xl mb-2.5 ${
                    isUnlocked ? 'bg-amber-100 shadow-xs' : 'bg-slate-200 grayscale'
                  }`}
                >
                  {b.icon}
                </div>
                <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{b.title}</h4>
                <p className="text-[10px] text-slate-500 mt-1 line-clamp-2 leading-tight">
                  {b.description}
                </p>
                {isUnlocked && (
                  <span className="text-[9px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full mt-2 inline-block">
                    Earned {b.unlockedAt}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Practice Sessions Log */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Clock className="w-5 h-4 text-slate-400" />
          Recent Practice History
        </h3>

        {sessions.length === 0 ? (
          <p className="text-xs text-slate-400 italic py-6 text-center">
            No completed sessions recorded yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-400 font-semibold">
                <tr>
                  <th className="pb-3">Date & Time</th>
                  <th className="pb-3">Session Mode</th>
                  <th className="pb-3">Words</th>
                  <th className="pb-3">Accuracy</th>
                  <th className="pb-3">Duration</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sessions.slice(0, 15).map((s) => {
                  const isExpanded = expandedSessionId === s.id;
                  return (
                    <React.Fragment key={s.id}>
                      <tr
                        onClick={() => setExpandedSessionId(isExpanded ? null : s.id)}
                        className="hover:bg-slate-50 cursor-pointer transition-colors group"
                      >
                        <td className="py-3 text-slate-500 flex items-center gap-1.5 font-medium">
                          <ChevronDown
                            className={`w-3.5 h-3.5 text-slate-400 group-hover:text-amber-600 transition-transform ${
                              isExpanded ? 'rotate-180 text-amber-600' : ''
                            }`}
                          />
                          <span>
                            {new Date(s.timestamp).toLocaleDateString([], {
                              month: 'short',
                              day: 'numeric',
                            })}{' '}
                            {new Date(s.timestamp).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </td>
                        <td className="py-3 font-semibold text-slate-800">
                          <div className="flex items-center gap-1.5">
                            <span>{s.modeTitle}</span>
                            <span className="text-[10px] text-amber-700 bg-amber-50 px-1.5 py-0.2 rounded font-mono">
                              Click to view
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-slate-600 font-mono">
                          {s.correctWords} / {s.totalWords}
                        </td>
                        <td className="py-3">
                          <span
                            className={`font-mono font-bold ${
                              s.accuracy >= 80 ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                          >
                            {s.accuracy}%
                          </span>
                        </td>
                        <td className="py-3 text-slate-500 font-mono">{s.timeSpentSec}s</td>
                      </tr>

                      {/* Expandable Session Word History Breakdown */}
                      {isExpanded && s.wordsDetailed && s.wordsDetailed.length > 0 && (
                        <tr className="bg-amber-50/40">
                          <td colSpan={5} className="py-3 px-4">
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                                <span>Word Breakdown for this Session ({s.wordsDetailed.length} words):</span>
                                <span className="font-mono text-slate-500">
                                  {s.correctWords} correct · {s.totalWords - s.correctWords} missed
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {s.wordsDetailed.map((d, widx) => (
                                  <div
                                    key={widx}
                                    className={`px-2.5 py-1.5 rounded-xl border text-xs font-mono flex items-center gap-1.5 shadow-2xs ${
                                      d.isCorrect
                                        ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
                                        : 'bg-rose-50 text-rose-900 border-rose-200'
                                    }`}
                                  >
                                    <span className="font-bold">{d.isCorrect ? '✓' : '✗'}</span>
                                    <span className="font-bold uppercase tracking-wide">{d.word}</span>
                                    {!d.isCorrect && (
                                      <span className="text-[10px] text-rose-700 font-normal">
                                        (typed: "{d.userSpelling}")
                                      </span>
                                    )}
                                    <span className="text-[10px] text-slate-400 font-mono">
                                      {Math.round(d.timeMs / 1000)}s
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
