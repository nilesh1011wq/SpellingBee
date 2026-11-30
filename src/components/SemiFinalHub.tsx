import React, { useState, useMemo } from 'react';
import {
  Award,
  Search,
  Trophy,
  Target,
  Play,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  BookOpen,
  Layers,
  Volume2,
  Volume1,
  Sparkles,
  X,
  ChevronRight,
  Filter,
  ListOrdered,
  Cloud,
  LogIn,
  Crown,
  Megaphone,
} from 'lucide-react';
import { SpellingWord, UserWordProgress, Difficulty } from '../types/spelling';
import { speakWord, speakSpelling, getUsPronunciationInfo } from '../utils/audio';
import { WordPronunciationButton } from './WordPronunciationButton';

interface SemiFinalHubProps {
  preliminaryWords: SpellingWord[];
  semiFinalExtraWords: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  onStartBatchPractice: (words: SpellingWord[], title: string) => void;
  onPracticeSingleWord: (word: SpellingWord) => void;
  onStartSemiFinalBee: (beePool: SpellingWord[], stageLabel: string) => void;
  cloudUserEmail?: string | null;
  isAdmin?: boolean;
  onSignInWithGoogle?: () => void;
  announcement?: string;
}

const PAGE_SIZE = 48;

export const SemiFinalHub: React.FC<SemiFinalHubProps> = ({
  preliminaryWords,
  semiFinalExtraWords,
  progress,
  onStartBatchPractice,
  onPracticeSingleWord,
  onStartSemiFinalBee,
  cloudUserEmail,
  isAdmin = false,
  onSignInWithGoogle,
  announcement,
}) => {
  // Explorer scope & filters
  const [scope, setScope] = useState<'extra' | 'all' | 'prelim'>('extra');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'mastered' | 'review' | 'unattempted'>('all');
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Range drill controls for the 1,000 new Semi-Final words
  const [rangeStart, setRangeStart] = useState<number>(1);
  const [rangeEnd, setRangeEnd] = useState<number>(50);
  const [sprintSize, setSprintSize] = useState<number>(20);

  // Word detail inspection modal
  const [inspectWord, setInspectWord] = useState<SpellingWord | null>(null);

  const combinedSemiFinalWords = useMemo(
    () => [...preliminaryWords, ...semiFinalExtraWords],
    [preliminaryWords, semiFinalExtraWords]
  );

  // Progress stats across Preliminary (2,499), Extra Semi-Final (1,000), and Combined (3,499)
  const stats = useMemo(() => {
    const compute = (list: SpellingWord[]) => {
      let mastered = 0;
      let attempted = 0;
      let needsReview = 0;
      for (const w of list) {
        const p = progress[w.id];
        if (p && p.attempts > 0) {
          attempted++;
          if (p.isMastered) mastered++;
          else if (p.incorrect > 0) needsReview++;
        }
      }
      const total = list.length;
      const remaining = total - mastered;
      const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
      return { total, mastered, attempted, needsReview, remaining, pct };
    };

    return {
      combined: compute(combinedSemiFinalWords),
      extra: compute(semiFinalExtraWords),
      prelim: compute(preliminaryWords),
    };
  }, [combinedSemiFinalWords, semiFinalExtraWords, preliminaryWords, progress]);

  // Active list based on scope toggle
  const scopedWords = useMemo(() => {
    if (scope === 'extra') return semiFinalExtraWords;
    if (scope === 'prelim') return preliminaryWords;
    return combinedSemiFinalWords;
  }, [scope, semiFinalExtraWords, preliminaryWords, combinedSemiFinalWords]);

  // Unique origin languages in current scope
  const allOrigins = useMemo(() => {
    const set = new Set<string>();
    scopedWords.forEach((w) => {
      if (w.originLanguage) set.add(w.originLanguage);
    });
    return Array.from(set).sort();
  }, [scopedWords]);

  // Filtered words for explorer
  const filteredWords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scopedWords.filter((w) => {
      if (q) {
        const numMatch = w.id.replace(/^(sf-|w-)/, '') === q.replace(/^#/, '');
        const wordMatch = w.word.toLowerCase().includes(q);
        const defMatch = w.definition.toLowerCase().includes(q);
        const etymMatch = w.etymology.toLowerCase().includes(q);
        if (!numMatch && !wordMatch && !defMatch && !etymMatch) return false;
      }

      if (selectedDifficulty !== 'all' && w.difficulty !== selectedDifficulty) {
        return false;
      }

      if (selectedOrigin !== 'all' && w.originLanguage !== selectedOrigin) {
        return false;
      }

      const p = progress[w.id];
      if (masteryFilter === 'mastered') {
        if (!p || !p.isMastered) return false;
      } else if (masteryFilter === 'review') {
        if (!p || p.incorrect === 0 || p.isMastered) return false;
      } else if (masteryFilter === 'unattempted') {
        if (p && p.attempts > 0) return false;
      }

      return true;
    });
  }, [scopedWords, searchQuery, selectedDifficulty, selectedOrigin, masteryFilter, progress]);

  const displayedWords = useMemo(
    () => filteredWords.slice(0, visibleCount),
    [filteredWords, visibleCount]
  );

  // Handlers for Semi-Final training modes
  const handleStartExtraSprint = () => {
    const unmastered = semiFinalExtraWords.filter((w) => !progress[w.id]?.isMastered);
    const pool = unmastered.length > 0 ? unmastered : semiFinalExtraWords;
    const batch = [...pool].sort(() => Math.random() - 0.5).slice(0, sprintSize);
    onStartBatchPractice(batch, `Semi-Final New Words Sprint (${batch.length} Words)`);
  };

  const handleStartCombinedSprint = () => {
    // Balanced 50/50 mix of unmastered Preliminary + Semi-Final Additional words
    const unmasteredExtra = semiFinalExtraWords.filter((w) => !progress[w.id]?.isMastered);
    const unmasteredPrelim = preliminaryWords.filter((w) => !progress[w.id]?.isMastered);
    const half = Math.ceil(sprintSize / 2);
    const extraPick = [...(unmasteredExtra.length > 0 ? unmasteredExtra : semiFinalExtraWords)]
      .sort(() => Math.random() - 0.5)
      .slice(0, half);
    const prelimPick = [...(unmasteredPrelim.length > 0 ? unmasteredPrelim : preliminaryWords)]
      .sort(() => Math.random() - 0.5)
      .slice(0, sprintSize - extraPick.length);
    const batch = [...extraPick, ...prelimPick].sort(() => Math.random() - 0.5);
    onStartBatchPractice(batch, `Semi-Final Full 3,499-Word Mixed Drill (${batch.length} Words)`);
  };

  const handleStartRangeDrill = () => {
    const safeStart = Math.max(1, Math.min(semiFinalExtraWords.length, rangeStart));
    const safeEnd = Math.max(safeStart, Math.min(semiFinalExtraWords.length, rangeEnd));
    const slice = semiFinalExtraWords.slice(safeStart - 1, safeEnd);
    if (slice.length === 0) return;
    onStartBatchPractice(
      slice,
      `Semi-Final Sequential Words #${safeStart}–#${safeEnd} (${slice.length} Words)`
    );
  };

  const handleStartMistakeDrill = () => {
    const weakWords = combinedSemiFinalWords.filter((w) => {
      const p = progress[w.id];
      return p && !p.isMastered && p.incorrect > 0;
    });
    if (weakWords.length === 0) {
      handleStartExtraSprint();
      return;
    }
    const batch = weakWords.slice(0, 25);
    onStartBatchPractice(batch, `Semi-Final Mistake Review (${batch.length} Words)`);
  };

  const handleScopeChange = (nextScope: 'extra' | 'all' | 'prelim') => {
    setScope(nextScope);
    setSelectedOrigin('all');
    setVisibleCount(PAGE_SIZE);
  };

  const getWordBadgeInfo = (w: SpellingWord) => {
    const isSemiFinalExtra = w.id.startsWith('sf-');
    const num = w.id.replace(/^(sf-|w-)/, '');
    return { isSemiFinalExtra, num };
  };

  const difficultyBadgeStyle = (d: Difficulty) => {
    switch (d) {
      case 'beginner':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'intermediate':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'advanced':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'expert':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      {/* Hero Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#171717] via-[#1C1410] to-[#23150B] border border-[#FF6A00]/30 p-6 sm:p-8 shadow-xl shadow-black/40">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#FF6A00]/15 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/20 border border-[#FF6A00]/40 text-[#FFA05C] text-xs font-bold tracking-wide uppercase">
              <Award className="w-3.5 h-3.5" />
              Semi-Final Championship Round · Complete Syllabus
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              Semi-Final Round Arena{' '}
              <span className="text-[#FF8A3D]">({stats.combined.total.toLocaleString()} Words)</span>
            </h1>
            <p className="text-sm sm:text-base text-[#C8C8C8] leading-relaxed">
              Covers all <strong className="text-white">{stats.prelim.total.toLocaleString()} Preliminary Round words</strong> plus{' '}
              <strong className="text-[#FFA05C]">{stats.extra.total.toLocaleString()} additional Semi-Final words</strong> with
              official Merriam-Webster US pronunciation, etymology, definitions, and stage simulation.
            </p>

            {/* Google Personalized Cloud Auto-Save Status */}
            <div className="pt-1 flex flex-wrap items-center gap-2.5">
              {cloudUserEmail ? (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold">
                  <Cloud className="w-3.5 h-3.5" />
                  <span>Auto-Saving Progress for {cloudUserEmail}</span>
                  {isAdmin && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FF6A00] text-white text-[10px] font-bold">
                      <Crown className="w-3 h-3" />
                      Admin Access
                    </span>
                  )}
                </div>
              ) : (
                onSignInWithGoogle && (
                  <button
                    type="button"
                    onClick={onSignInWithGoogle}
                    className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white hover:bg-amber-50 text-slate-900 text-xs font-bold shadow-sm transition-all cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>Sign in with Google for Personalized Cloud Auto-Save & Admin Access</span>
                  </button>
                )
              )}
            </div>

            {announcement && (
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs font-medium">
                <Megaphone className="w-4 h-4 text-[#FFA05C] shrink-0" />
                <span>{announcement}</span>
              </div>
            )}
          </div>

          {/* Primary Action Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              onClick={() =>
                onStartSemiFinalBee(
                  combinedSemiFinalWords,
                  `Semi-Final Championship Stage (${stats.combined.total.toLocaleString()} Words)`
                )
              }
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FF8A3D] to-[#D94A00] hover:from-[#FF9A52] hover:to-[#E85200] text-white font-bold text-sm shadow-lg shadow-[#FF6A00]/30 flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span>Launch Semi-Final Stage Simulator (3,499)</span>
            </button>
            <button
              onClick={() =>
                onStartSemiFinalBee(
                  semiFinalExtraWords,
                  `Semi-Final Additional Words Stage (${stats.extra.total.toLocaleString()} Words)`
                )
              }
              className="px-5 py-2.5 rounded-2xl bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/15 font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#FFA05C]" />
              <span>Stage Simulator: 1,000 New Words Only</span>
            </button>
          </div>
        </div>

        {/* 3-Column Coverage Scoreboard */}
        <div className="relative mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Combined 3,499 */}
          <div className="rounded-2xl bg-white/[0.05] border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FFA05C]">
                Total Semi-Final Syllabus
              </span>
              <span className="text-xs font-mono font-bold text-white bg-[#FF6A00]/30 px-2 py-0.5 rounded-full">
                {stats.combined.pct}%
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-white">
                {stats.combined.mastered.toLocaleString()}
              </span>
              <span className="text-xs text-[#A5A5A5]">
                / {stats.combined.total.toLocaleString()} mastered
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#FF8A3D] to-[#FF5500] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(stats.combined.pct, stats.combined.mastered > 0 ? 2 : 0)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#B5B5B5]">
              <span>Attempted: {stats.combined.attempted.toLocaleString()}</span>
              <span className="font-semibold text-white">
                Remaining: {stats.combined.remaining.toLocaleString()}
              </span>
            </div>
          </div>

          {/* 1,000 New Semi-Final */}
          <div className="rounded-2xl bg-[#FF6A00]/10 border border-[#FF6A00]/35 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#FFB37A]">
                New Semi-Final Words
              </span>
              <span className="text-xs font-mono font-bold text-[#FFB37A] bg-[#FF6A00]/25 px-2 py-0.5 rounded-full">
                +{stats.extra.total.toLocaleString()} Added
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-white">
                {stats.extra.mastered.toLocaleString()}
              </span>
              <span className="text-xs text-[#D5C5B8]">
                / {stats.extra.total.toLocaleString()} mastered
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-400 to-[#FF6A00] rounded-full transition-all duration-500"
                style={{ width: `${Math.max(stats.extra.pct, stats.extra.mastered > 0 ? 2 : 0)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#D5C5B8]">
              <span>Attempted: {stats.extra.attempted.toLocaleString()}</span>
              <span className="font-semibold text-white">
                Remaining: {stats.extra.remaining.toLocaleString()}
              </span>
            </div>
          </div>

          {/* 2,499 Preliminary Included */}
          <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Preliminary Round Included
              </span>
              <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                {stats.prelim.pct}%
              </span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold text-white">
                {stats.prelim.mastered.toLocaleString()}
              </span>
              <span className="text-xs text-[#A5A5A5]">
                / {stats.prelim.total.toLocaleString()} mastered
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
                style={{ width: `${Math.max(stats.prelim.pct, stats.prelim.mastered > 0 ? 2 : 0)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-[#B5B5B5]">
              <span>Attempted: {stats.prelim.attempted.toLocaleString()}</span>
              <span className="font-semibold text-white">
                Remaining: {stats.prelim.remaining.toLocaleString()}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Semi-Final Practice Launchpad */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Card 1: Adaptive Sprint */}
        <div className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#C83E00] bg-orange-50 px-2.5 py-1 rounded-full border border-orange-200">
                <Target className="w-3.5 h-3.5" />
                Adaptive Sprint
              </span>
              <div className="flex items-center gap-1 text-xs">
                {[15, 20, 30, 50].map((n) => (
                  <button
                    key={n}
                    onClick={() => setSprintSize(n)}
                    className={`px-2 py-0.5 rounded-lg font-bold transition-colors cursor-pointer ${
                      sprintSize === n
                        ? 'bg-[#FF6A00] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>
            <h2 className="text-lg font-extrabold text-slate-900">
              Practice Semi-Final Words
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Automatically prioritizes unmastered words with full US pronunciation, blind audio testing, and automatic progress saving.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={handleStartExtraSprint}
              className="px-3.5 py-2.5 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
            >
              <Play className="w-3.5 h-3.5 fill-white" />
              New 1,000 ({sprintSize})
            </button>
            <button
              onClick={handleStartCombinedSprint}
              className="px-3.5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              All 3,499 ({sprintSize})
            </button>
          </div>
        </div>

        {/* Card 2: Sequential Range Trainer (#1 to #1,000) */}
        <div className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
              <ListOrdered className="w-3.5 h-3.5" />
              Sequential Block Trainer (#1–#1,000)
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Drill Exact Word Range
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Work methodically through the 1,000 new Semi-Final words in PDF order without skipping a single word.
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  From #
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={rangeStart}
                  onChange={(e) => setRangeStart(Number(e.target.value) || 1)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
                />
              </div>
              <span className="text-slate-400 font-bold pt-4">–</span>
              <div className="flex-1">
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  To #
                </label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={rangeEnd}
                  onChange={(e) => setRangeEnd(Number(e.target.value) || 50)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
                />
              </div>
              <button
                onClick={handleStartRangeDrill}
                className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer shrink-0"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                Start
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                [1, 100],
                [101, 250],
                [251, 500],
                [501, 750],
                [751, 1000],
              ].map(([s, e]) => (
                <button
                  key={`${s}-${e}`}
                  onClick={() => {
                    setRangeStart(s);
                    setRangeEnd(e);
                  }}
                  className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-[11px] font-semibold text-slate-600 transition-colors cursor-pointer"
                >
                  #{s}–{e}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Card 3: Semi-Final Mistake Review */}
        <div className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-200">
              <RotateCcw className="w-3.5 h-3.5" />
              Weak Words Recovery
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Semi-Final Mistake Queue
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              {stats.combined.needsReview > 0 ? (
                <>
                  You currently have{' '}
                  <strong className="text-rose-600">
                    {stats.combined.needsReview} word{stats.combined.needsReview === 1 ? '' : 's'}
                  </strong>{' '}
                  missed across the 3,499-word Semi-Final pool ready for immediate re-testing.
                </>
              ) : (
                <>
                  Zero missed words in your Semi-Final queue right now! Start a sprint to discover tricky Greek, French, Italian, and Japanese roots.
                </>
              )}
            </p>
          </div>
          <button
            onClick={handleStartMistakeDrill}
            className="w-full px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {stats.combined.needsReview > 0
              ? `Review ${Math.min(25, stats.combined.needsReview)} Missed Semi-Final Words`
              : 'Start 20-Word Warmup Drill'}
          </button>
        </div>
      </div>

      {/* Semi-Final Word Explorer Panel */}
      <div className="bg-white text-slate-900 rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Scope Tabs & Search Bar */}
        <div className="p-5 sm:p-6 border-b border-slate-200 space-y-4 bg-slate-50/70">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#FF6A00]" />
                Semi-Final Word Explorer
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Listen to US standard or slow pronunciation, inspect etymology, or launch practice on any filtered list.
              </p>
            </div>

            {/* Scope Switcher */}
            <div className="inline-flex p-1 rounded-2xl bg-slate-200/80 border border-slate-300/60 self-start">
              <button
                onClick={() => handleScopeChange('extra')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  scope === 'extra'
                    ? 'bg-[#FF6A00] text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                New Semi-Final ({semiFinalExtraWords.length.toLocaleString()})
              </button>
              <button
                onClick={() => handleScopeChange('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  scope === 'all'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Full Pool ({combinedSemiFinalWords.length.toLocaleString()})
              </button>
              <button
                onClick={() => handleScopeChange('prelim')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  scope === 'prelim'
                    ? 'bg-emerald-700 text-white shadow-sm'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                Preliminary ({preliminaryWords.length.toLocaleString()})
              </button>
            </div>
          </div>

          {/* Search & Dropdown Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="relative sm:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
                placeholder="Search word, #number, definition, or etymology..."
                className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              value={selectedDifficulty}
              onChange={(e) => {
                setSelectedDifficulty(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>

            <select
              value={selectedOrigin}
              onChange={(e) => {
                setSelectedOrigin(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
            >
              <option value="all">All Origins ({allOrigins.length})</option>
              {allOrigins.map((origin) => (
                <option key={origin} value={origin}>
                  {origin}
                </option>
              ))}
            </select>

            <select
              value={masteryFilter}
              onChange={(e) => {
                setMasteryFilter(e.target.value as 'all' | 'mastered' | 'review' | 'unattempted');
                setVisibleCount(PAGE_SIZE);
              }}
              className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#FF6A00]"
            >
              <option value="all">All Statuses</option>
              <option value="unattempted">Remaining / Unattempted</option>
              <option value="mastered">Mastered</option>
              <option value="review">Needs Review</option>
            </select>
          </div>

          {/* Results Summary & Batch Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2 text-xs text-slate-600 font-medium">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>
                Showing <strong className="text-slate-900">{displayedWords.length.toLocaleString()}</strong> of{' '}
                <strong className="text-slate-900">{filteredWords.length.toLocaleString()}</strong> matching words
              </span>
            </div>

            {filteredWords.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() =>
                    onStartBatchPractice(
                      filteredWords.slice(0, 25),
                      `Semi-Final Filtered Practice (${Math.min(25, filteredWords.length)} Words)`
                    )
                  }
                  className="px-3.5 py-1.5 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Practice First {Math.min(25, filteredWords.length)} Filtered
                </button>
                {filteredWords.length > 25 && (
                  <button
                    onClick={() =>
                      onStartBatchPractice(
                        filteredWords.slice(0, 100),
                        `Semi-Final Extended Practice (${Math.min(100, filteredWords.length)} Words)`
                      )
                    }
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    Practice {Math.min(100, filteredWords.length)} Words
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Word Cards Grid */}
        <div className="p-5 sm:p-6">
          {filteredWords.length === 0 ? (
            <div className="text-center py-14 space-y-3">
              <p className="text-base font-bold text-slate-700">No words match your current filter.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedDifficulty('all');
                  setSelectedOrigin('all');
                  setMasteryFilter('all');
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {displayedWords.map((w) => {
                  const p = progress[w.id];
                  const { isSemiFinalExtra, num } = getWordBadgeInfo(w);
                  const pronInfo = getUsPronunciationInfo(w.word, w.diacritic);

                  return (
                    <div
                      key={w.id}
                      onClick={() => setInspectWord(w)}
                      className="group rounded-2xl border border-slate-200 hover:border-[#FF6A00]/60 bg-white hover:shadow-md transition-all p-4 flex flex-col justify-between gap-3 cursor-pointer"
                    >
                      <div className="space-y-2">
                        {/* Top metadata row */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                isSemiFinalExtra
                                  ? 'bg-orange-50 text-[#C83E00] border-orange-200'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              }`}
                            >
                              {isSemiFinalExtra ? `SF #${num}` : `Prelim #${num}`}
                            </span>
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${difficultyBadgeStyle(
                                w.difficulty
                              )}`}
                            >
                              {w.difficulty}
                            </span>
                            <span className="text-[10px] font-semibold text-slate-500">
                              {w.originLanguage}
                            </span>
                          </div>

                          {p?.isMastered ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3" />
                              Mastered
                            </span>
                          ) : p && p.incorrect > 0 ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                              <AlertCircle className="w-3 h-3" />
                              Review
                            </span>
                          ) : null}
                        </div>

                        {/* Word + POS + Diacritic */}
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-[#C83E00] transition-colors">
                            {w.word}
                          </h3>
                          <span className="text-[11px] italic text-slate-500 shrink-0">{w.pos}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-amber-800 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/70">
                            \{w.diacritic}\
                          </span>
                          {pronInfo.syllables.length > 1 && (
                            <span className="text-[11px] text-slate-500">
                              {pronInfo.syllables.join(' · ')}
                            </span>
                          )}
                        </div>

                        {/* Definition preview */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {w.definition}
                        </p>
                      </div>

                      {/* Bottom actions: Audio + Drill */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                        <WordPronunciationButton
                          word={w.word}
                          diacritic={w.diacritic}
                          size="sm"
                          showSlow={true}
                        />
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onPracticeSingleWord(w);
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-[#FF6A00] text-slate-700 hover:text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>Test</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Load More Pagination */}
              {visibleCount < filteredWords.length && (
                <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                    className="px-6 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    Load More ({Math.min(PAGE_SIZE, filteredWords.length - visibleCount)} more ·{' '}
                    {(filteredWords.length - visibleCount).toLocaleString()} remaining)
                  </button>
                  {filteredWords.length - visibleCount <= 250 && (
                    <button
                      onClick={() => setVisibleCount(filteredWords.length)}
                      className="px-4 py-2.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
                    >
                      Show All ({filteredWords.length.toLocaleString()})
                    </button>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Word Inspection Modal */}
      {inspectWord && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setInspectWord(null)}
        >
          <div
            className="bg-white text-slate-900 rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-gradient-to-r from-[#171717] to-[#26180F] text-white flex items-start justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FF6A00]/25 text-[#FFB37A] border border-[#FF6A00]/40">
                    {inspectWord.id.startsWith('sf-')
                      ? `Semi-Final Additional #${inspectWord.id.replace('sf-', '')}`
                      : `Preliminary Round #${inspectWord.id.replace('w-', '')}`}
                  </span>
                  <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
                    {inspectWord.difficulty} · {inspectWord.pos}
                  </span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                  {inspectWord.word}
                </h3>
                <p className="font-mono text-sm text-[#FFA05C]">\{inspectWord.diacritic}\</p>
              </div>
              <button
                onClick={() => setInspectWord(null)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
                aria-label="Close word details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              {/* Audio Controls */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => speakWord(inspectWord.word, { mode: 'standard' })}
                  className="px-4 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  Listen (US Standard)
                </button>
                <button
                  onClick={() => speakWord(inspectWord.word, { mode: 'slow' })}
                  className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume1 className="w-4 h-4" />
                  Slow (0.65×)
                </button>
                <button
                  onClick={() => speakSpelling(inspectWord.word)}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                  Spell Out Letters
                </button>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Definition (Merriam-Webster)
                </div>
                <p className="text-sm text-slate-800 leading-relaxed">{inspectWord.definition}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Language of Origin
                  </div>
                  <div className="text-sm font-bold text-slate-900">{inspectWord.originLanguage}</div>
                </div>
                <div className="rounded-xl bg-amber-50/60 border border-amber-200/70 p-3 space-y-1">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-amber-700">
                    Spelling Note
                  </div>
                  <div className="text-xs font-medium text-amber-900">
                    {inspectWord.spellingTrap || `Rooted in ${inspectWord.originLanguage}.`}
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Etymology (Merriam-Webster)
                </div>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200">
                  {inspectWord.etymology}
                </p>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Example Sentence
                </div>
                <p className="text-sm italic text-slate-700 bg-orange-50/60 p-3 rounded-xl border border-orange-200/70">
                  “{inspectWord.exampleSentence}”
                </p>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  onClick={() => setInspectWord(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    const target = inspectWord;
                    setInspectWord(null);
                    onPracticeSingleWord(target);
                  }}
                  className="px-5 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  Practice Spelling This Word
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
