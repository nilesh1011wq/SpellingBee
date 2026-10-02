import React, { useState, useMemo } from 'react';
import {
  Zap,
  Calendar,
  Sliders,
  Target,
  Clock,
  Sparkles,
  CheckCircle2,
  X,
  Compass,
  Shuffle,
  BarChart2,
  ArrowRight,
  BookOpen,
  Layers,
  Award,
  Filter,
  Flame,
  Check,
} from 'lucide-react';
import {
  FastTrackSettings,
  FastTrackStrategyType,
  SpellingWord,
  UserWordProgress,
  Difficulty,
} from '../types/spelling';
import { getWordNumber, getWordPageNumber } from '../utils/storage';

interface FastTrackModalProps {
  settings: FastTrackSettings;
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  onSave: (newSettings: FastTrackSettings) => void;
  onClose: () => void;
  onStartSessionNow: (newSettings: FastTrackSettings) => void;
}

export const FastTrackModal: React.FC<FastTrackModalProps> = ({
  settings,
  words,
  progress,
  onSave,
  onClose,
  onStartSessionNow,
}) => {
  const [strategy, setStrategy] = useState<FastTrackStrategyType>(
    settings.strategyType || 'unmastered-sprint'
  );
  const [targetDate, setTargetDate] = useState<string>(
    settings.targetExamDate || '2026-06-15'
  );
  const [dailyTarget, setDailyTarget] = useState<number>(
    settings.dailyWordTarget || 25
  );
  const [sessionSize, setSessionSize] = useState<number>(
    settings.wordsPerSession || 15
  );
  const [order, setOrder] = useState<'page-order' | 'random' | 'hardest-first' | 'weakest-first'>(
    settings.orderPreference || 'page-order'
  );
  const [timerSeconds, setTimerSeconds] = useState<number>(
    settings.timerSecondsPerWord || 0
  );

  // Custom range controls
  const [customStartWord, setCustomStartWord] = useState<number>(
    settings.customWordRange?.startWord || 1
  );
  const [customEndWord, setCustomEndWord] = useState<number>(
    settings.customWordRange?.endWord || 25
  );

  // Custom page controls
  const [customStartPage, setCustomStartPage] = useState<number>(
    settings.customPageRange?.startPage || 1
  );
  const [customEndPage, setCustomEndPage] = useState<number>(
    settings.customPageRange?.endPage || 5
  );

  // Custom difficulty
  const [customDifficulty, setCustomDifficulty] = useState<Difficulty | 'all'>(
    settings.customDifficulty || 'all'
  );

  // Revision toggle
  const [includeMastered, setIncludeMastered] = useState<boolean>(
    settings.includeMasteredInDrill || false
  );

  // Compute selected strategy word pool dynamically
  const activePool = useMemo(() => {
    let pool: SpellingWord[] = [];

    if (strategy === 'custom-range') {
      const minW = Math.min(customStartWord, customEndWord);
      const maxW = Math.max(customStartWord, customEndWord);
      pool = words.filter((w) => {
        const num = getWordNumber(w);
        return num >= minW && num <= maxW;
      });
    } else if (strategy === 'page-range') {
      const minP = Math.min(customStartPage, customEndPage);
      const maxP = Math.max(customStartPage, customEndPage);
      pool = words.filter((w) => {
        const page = getWordPageNumber(w);
        return page >= minP && page <= maxP;
      });
    } else if (strategy === 'difficulty-focus') {
      pool = customDifficulty === 'all'
        ? words
        : words.filter((w) => w.difficulty === customDifficulty);
    } else if (strategy === 'traps-and-origins') {
      pool = words.filter(
        (w) =>
          w.spellingTrap ||
          w.categories.some((c) =>
            [
              'Double letters',
              'Silent letters',
              'Greek-origin words',
              'French-origin words',
              'Latin-origin words',
            ].includes(c)
          )
      );
    } else if (strategy === 'tier-milestone') {
      const tiers: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert'];
      let activeTier: Difficulty = 'beginner';
      for (const t of tiers) {
        const remaining = words.filter(
          (w) => w.difficulty === t && !progress[w.id]?.isMastered
        );
        if (remaining.length > 0) {
          activeTier = t;
          break;
        }
      }
      pool = words.filter((w) => w.difficulty === activeTier);
    } else {
      pool = words;
    }

    return pool;
  }, [
    strategy,
    words,
    customStartWord,
    customEndWord,
    customStartPage,
    customEndPage,
    customDifficulty,
    progress,
  ]);

  // Pool stats
  const poolTotal = activePool.length;
  const poolMastered = activePool.filter((w) => progress[w.id]?.isMastered).length;
  const poolUnmastered = poolTotal - poolMastered;

  // Global stats
  const totalExamWords = words.length;
  const globalMastered = Object.values(progress).filter((p) => p.isMastered).length;
  const globalUnmastered = totalExamWords - globalMastered;

  const difficultyCounts = useMemo(() => ({
    all: words.length,
    beginner: words.filter((w) => w.difficulty === 'beginner').length,
    intermediate: words.filter((w) => w.difficulty === 'intermediate').length,
    advanced: words.filter((w) => w.difficulty === 'advanced').length,
    expert: words.filter((w) => w.difficulty === 'expert').length,
  }), [words]);

  // Pacing calculations
  const now = new Date();
  const exam = new Date(targetDate);
  const diffTime = Math.max(0, exam.getTime() - now.getTime());
  const daysLeft = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const daysToFinishPool = Math.ceil(
    Math.max(1, poolUnmastered) / Math.max(1, dailyTarget)
  );
  const neededDailyPace = Math.ceil(poolUnmastered / daysLeft);
  const isAheadOfPace = dailyTarget >= neededDailyPace;

  const handleApplyPresetDays = (days: number) => {
    const future = new Date(Date.now() + days * 86400000);
    setTargetDate(future.toISOString().split('T')[0]);
  };

  const handleSelectWordChunk = (start: number, end: number) => {
    setStrategy('custom-range');
    setCustomStartWord(start);
    setCustomEndWord(end);
  };

  const handleSelectPageChunk = (start: number, end: number) => {
    setStrategy('page-range');
    setCustomStartPage(start);
    setCustomEndPage(end);
  };

  const currentConfig: FastTrackSettings = {
    targetExamDate: targetDate,
    dailyWordTarget: dailyTarget,
    wordsPerSession: sessionSize,
    strategyType: strategy,
    orderPreference: order,
    autoPlayAudio: true,
    timerSecondsPerWord: timerSeconds,
    customWordRange: {
      startWord: Math.min(customStartWord, customEndWord),
      endWord: Math.max(customStartWord, customEndWord),
    },
    customPageRange: {
      startPage: Math.min(customStartPage, customEndPage),
      endPage: Math.max(customStartPage, customEndPage),
    },
    customDifficulty: customDifficulty,
    includeMasteredInDrill: includeMastered,
  };

  const handleSave = () => {
    onSave(currentConfig);
    onClose();
  };

  const handleStartNow = () => {
    onSave(currentConfig);
    onStartSessionNow(currentConfig);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full border border-slate-200 shadow-2xl overflow-hidden my-6 animate-scale-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 p-6 sm:p-7 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-white/20 hover:bg-white/30 text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-extrabold mb-2 border border-white/25">
            <Zap className="w-3.5 h-3.5 fill-yellow-200 text-yellow-200" />
            <span>Vihaan's Fast Track Control Center</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-extrabold tracking-tight">
            Customize Fast Track Strategy
          </h2>
          <p className="text-xs sm:text-sm text-amber-50/95 mt-1 max-w-xl leading-relaxed">
            Choose your custom learning attack mode, pick specific word ranges or sheet sections, and set your daily pace to complete all {totalExamWords} Competition Official exam words!
          </p>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Target Status Scoreboard */}
          <div className="bg-gradient-to-br from-slate-50 to-amber-50/40 border border-slate-200 rounded-2xl p-4 sm:p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="block text-[11px] font-semibold text-slate-500">Selected Pool</span>
              <span className="text-xl font-bold font-display text-slate-900">
                {poolTotal} words
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                of {totalExamWords} total
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="block text-[11px] font-semibold text-slate-500">Unmastered in Pool</span>
              <span className="text-xl font-bold font-display text-amber-600">
                {poolUnmastered} words
              </span>
              <span className="text-[10px] text-emerald-600 font-semibold block mt-0.5">
                {poolMastered} mastered
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="block text-[11px] font-semibold text-slate-500">Days to Exam</span>
              <span className="text-xl font-bold font-display text-blue-600">
                {daysLeft} days
              </span>
              <span className="text-[10px] text-slate-400 block mt-0.5">
                {targetDate}
              </span>
            </div>

            <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
              <span className="block text-[11px] font-semibold text-slate-500">Est. Completion</span>
              <span className={`text-xl font-bold font-display ${isAheadOfPace ? 'text-emerald-600' : 'text-orange-600'}`}>
                {daysToFinishPool} days
              </span>
              <span className={`text-[10px] font-bold block mt-0.5 ${isAheadOfPace ? 'text-emerald-600' : 'text-orange-600'}`}>
                {isAheadOfPace ? '✓ Ahead of pace' : `Need ${neededDailyPace}/day`}
              </span>
            </div>
          </div>

          {/* 1. Vihaan's Learning Attack Mode */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-amber-600" />
                <span>1. Choose Vihaan's Learning Attack Mode</span>
              </label>
              <span className="text-xs text-slate-500">Click any strategy to configure</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
              {[
                {
                  id: 'unmastered-sprint' as FastTrackStrategyType,
                  title: '⚡ 100% Coverage Sprint',
                  desc: 'Focus on untouched words first so zero competition words are missed on the exam.',
                  badge: 'Recommended for Exam',
                  color: 'amber',
                },
                {
                  id: 'custom-range' as FastTrackStrategyType,
                  title: `🎯 Custom Word Range (#1 to #${totalExamWords})`,
                  desc: `Vihaan's choice: pick exact starting and ending word numbers (e.g. #1 to #50 or #1 to #${totalExamWords}).`,
                  badge: "Vihaan's Choice",
                  color: 'indigo',
                },
                {
                  id: 'page-range' as FastTrackStrategyType,
                  title: '📄 Official PDF Page Range',
                  desc: 'Study page-by-page from the official Prelims booklet (Pages 1 to 40).',
                  badge: 'PDF Book Order',
                  color: 'blue',
                },
                {
                  id: 'difficulty-focus' as FastTrackStrategyType,
                  title: '🏅 Difficulty Focus Ladder',
                  desc: `Target Beginner (${difficultyCounts.beginner}), Intermediate (${difficultyCounts.intermediate}), Advanced (${difficultyCounts.advanced}), or Expert (${difficultyCounts.expert}) words.`,
                  badge: 'Skill Based',
                  color: 'emerald',
                },
                {
                  id: 'traps-and-origins' as FastTrackStrategyType,
                  title: '🔍 Spelling Traps & Foreign Roots',
                  desc: 'Drill silent letters, double consonants, and French, Greek, or Latin words.',
                  badge: 'Tricky Words',
                  color: 'purple',
                },
                {
                  id: 'balanced-srs' as FastTrackStrategyType,
                  title: '🧠 70/30 High Retention Drill',
                  desc: '70% fresh competition words + 30% spaced review of past mistakes.',
                  badge: 'High Memory',
                  color: 'teal',
                },
                {
                  id: 'tier-milestone' as FastTrackStrategyType,
                  title: '🏆 Tier Milestone Climb',
                  desc: 'Master Beginner tier first, then unlock Intermediate, Advanced, and Expert.',
                  badge: 'Gamified Climb',
                  color: 'rose',
                },
                {
                  id: 'rapid-speedrun' as FastTrackStrategyType,
                  title: '⏱️ Rapid Audio Speedrun',
                  desc: 'High-speed audio recognition drills designed for fast on-stage reflexes.',
                  badge: 'Reflex Speed',
                  color: 'sky',
                },
              ].map((opt) => (
                <div
                  key={opt.id}
                  onClick={() => setStrategy(opt.id)}
                  className={`p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                    strategy === opt.id
                      ? 'border-amber-500 bg-amber-50/80 shadow-xs ring-2 ring-amber-400/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span className="font-bold text-xs text-slate-900">{opt.title}</span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                        {opt.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 leading-relaxed">{opt.desc}</p>
                  </div>
                  {strategy === opt.id && (
                    <div className="mt-2 text-right flex items-center justify-end gap-1 text-[11px] font-bold text-amber-700">
                      <span>Active Selection</span>
                      <CheckCircle2 className="w-4 h-4 text-amber-600 inline" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 1B. SUB-CONTROLS FOR VIHAAN'S CHOICE */}
          {strategy === 'custom-range' && (
            <div className="p-4 bg-indigo-50/70 border-2 border-indigo-200 rounded-2xl space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-indigo-600" />
                  Customize Word Number Range (#1 to #{totalExamWords})
                </span>
                <span className="text-xs font-bold text-indigo-700 font-mono">
                  {poolTotal} words selected ({poolUnmastered} to master)
                </span>
              </div>

              {/* Quick Range Chips */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="text-[11px] text-slate-500 self-center mr-1">Quick Stages:</span>
                {[
                  { label: '#1 – #160 (Sheet 1 / Pg 1)', start: 1, end: 160 },
                  { label: '#161 – #325 (Sheet 2 / Pg 2-3)', start: 161, end: 325 },
                  { label: '#1 – #250 (Stage 1)', start: 1, end: 250 },
                  { label: '#251 – #500 (Stage 2)', start: 251, end: 500 },
                  { label: '#501 – #850 (Stage 3)', start: 501, end: 850 },
                  { label: '#851 – #1250 (Stage 4)', start: 851, end: 1250 },
                  { label: '#1251 – #1650 (Stage 5)', start: 1251, end: 1650 },
                  { label: `#1651 – #${totalExamWords} (Stage 6)`, start: 1651, end: totalExamWords },
                  { label: `All #1 – #${totalExamWords}`, start: 1, end: totalExamWords },
                ].map((chunk) => (
                  <button
                    key={chunk.label}
                    type="button"
                    onClick={() => handleSelectWordChunk(chunk.start, chunk.end)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      customStartWord === chunk.start && customEndWord === chunk.end
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-xs'
                        : 'bg-white text-indigo-800 border-indigo-200 hover:bg-indigo-100/60'
                    }`}
                  >
                    {chunk.label}
                  </button>
                ))}
              </div>

              {/* Exact Range Inputs */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Start Word Number:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={totalExamWords}
                    value={customStartWord}
                    onChange={(e) => setCustomStartWord(Math.max(1, Math.min(totalExamWords, parseInt(e.target.value) || 1)))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    End Word Number:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={totalExamWords}
                    value={customEndWord}
                    onChange={(e) => setCustomEndWord(Math.max(1, Math.min(totalExamWords, parseInt(e.target.value) || totalExamWords)))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {strategy === 'page-range' && (
            <div className="p-4 bg-blue-50/70 border-2 border-blue-200 rounded-2xl space-y-3 animate-fade-in">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-blue-600" />
                  Customize PDF Page Range (Pages 1 to 13)
                </span>
                <span className="text-xs font-bold text-blue-700 font-mono">
                  {poolTotal} words across Pages {customStartPage}–{customEndPage}
                </span>
              </div>

              {/* Quick Page Chips */}
              <div className="flex flex-wrap gap-1.5 text-xs">
                <span className="text-[11px] text-slate-500 self-center mr-1">PDF Volume Sections:</span>
                {[
                  { label: 'PDF 1 (1–500)', start: 1, end: 1 },
                  { label: 'PDF 2 (501–1000)', start: 2, end: 2 },
                  { label: 'PDF 3 (1001–1500)', start: 3, end: 3 },
                  { label: 'PDF 4 (1501–2000)', start: 4, end: 4 },
                  { label: 'PDF 5 (2001–2499)', start: 5, end: 5 },
                  { label: 'All 5 PDFs (1–2499)', start: 1, end: 5 },
                ].map((chunk) => (
                  <button
                    key={chunk.label}
                    type="button"
                    onClick={() => handleSelectPageChunk(chunk.start, chunk.end)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      customStartPage === chunk.start && customEndPage === chunk.end
                        ? 'bg-blue-600 text-white border-blue-700 shadow-xs'
                        : 'bg-white text-blue-800 border-blue-200 hover:bg-blue-100/60'
                    }`}
                  >
                    {chunk.label}
                  </button>
                ))}
              </div>

              {/* Exact Page Inputs */}
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Start PDF:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={customStartPage}
                    onChange={(e) => setCustomStartPage(Math.max(1, Math.min(5, parseInt(e.target.value) || 1)))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    End PDF:
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    value={customEndPage}
                    onChange={(e) => setCustomEndPage(Math.max(1, Math.min(5, parseInt(e.target.value) || 5)))}
                    className="w-full px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:border-blue-500 focus:outline-hidden"
                  />
                </div>
              </div>
            </div>
          )}

          {strategy === 'difficulty-focus' && (
            <div className="p-4 bg-emerald-50/70 border-2 border-emerald-200 rounded-2xl space-y-3 animate-fade-in">
              <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-emerald-600" />
                Select Difficulty Level:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  { id: 'all' as const, label: `All Levels (${difficultyCounts.all})`, badge: 'Full Mix' },
                  { id: 'beginner' as const, label: `Beginner (${difficultyCounts.beginner})`, badge: 'Level 1' },
                  { id: 'intermediate' as const, label: `Intermediate (${difficultyCounts.intermediate})`, badge: 'Level 2' },
                  { id: 'advanced' as const, label: `Advanced (${difficultyCounts.advanced})`, badge: 'Level 3' },
                  { id: 'expert' as const, label: `Expert (${difficultyCounts.expert})`, badge: 'Championship' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => setCustomDifficulty(tier.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                      customDifficulty === tier.id
                        ? 'bg-emerald-600 text-white border-emerald-700 shadow-xs'
                        : 'bg-white text-slate-800 border-emerald-200 hover:bg-emerald-100/50'
                    }`}
                  >
                    <span className="block text-xs font-bold">{tier.label}</span>
                    <span className={`text-[10px] ${customDifficulty === tier.id ? 'text-emerald-100' : 'text-slate-400'}`}>
                      {tier.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Revision toggle checkbox */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3 text-xs">
            <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700">
              <input
                type="checkbox"
                checked={includeMastered}
                onChange={(e) => setIncludeMastered(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded border-slate-300 focus:ring-amber-400 cursor-pointer"
              />
              <span>
                Include already mastered words in drill (Useful for full revision before exam day)
              </span>
            </label>
            <span className="text-[11px] font-semibold text-slate-400 shrink-0">
              {includeMastered ? 'Full Revision' : 'Unmastered Only'}
            </span>
          </div>

          {/* 2. Target Exam Date & Countdown */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-600" />
                <span>2. Target Exam / Competition Date</span>
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            {/* Quick Countdown Presets */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-400 font-semibold text-[11px]">Quick presets:</span>
              {[
                { label: 'In 3 Days', days: 3 },
                { label: 'In 7 Days', days: 7 },
                { label: 'In 14 Days', days: 14 },
                { label: 'In 30 Days', days: 30 },
                { label: 'June 2026 Finals', days: 75 },
              ].map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => handleApplyPresetDays(p.days)}
                  className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded-lg border border-slate-200 text-[11px] font-medium transition-colors cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
            </div>

            {/* Dynamic pacing message */}
            <div className="text-[11px] text-slate-600 flex items-center gap-2 pt-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>
                To complete all {poolUnmastered} unmastered words in your selected plan over {daysLeft} days, Vihaan should learn{' '}
                <strong className="text-amber-800 font-bold">{neededDailyPace} words/day</strong>.
              </span>
            </div>
          </div>

          {/* 3. Daily Target & Practice Batch Size */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Daily Target */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
              <label className="block text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Daily Word Goal:</span>
                <span className="text-amber-700 font-mono text-sm font-extrabold">{dailyTarget} words/day</span>
              </label>
              <div className="flex items-center gap-2">
                {[10, 20, 25, 40, 60].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setDailyTarget(count)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      dailyTarget === count
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>

            {/* Session Size */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
              <label className="block text-xs font-bold text-slate-800 flex items-center justify-between">
                <span>Words Per Practice Batch:</span>
                <span className="text-amber-700 font-mono text-sm font-extrabold">{sessionSize} words</span>
              </label>
              <div className="flex items-center gap-2">
                {[5, 10, 15, 20, 25, 30].map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSessionSize(size)}
                    className={`flex-1 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      sessionSize === size
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 4. Ordering & Speed Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Word Order */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Shuffle className="w-3.5 h-3.5 text-slate-500" />
                <span>Word Presentation Order</span>
              </label>
              <select
                value={order}
                onChange={(e) => setOrder(e.target.value as any)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
              >
                <option value="page-order">📄 Sequential by PDF Number (#1 to #{totalExamWords})</option>
                <option value="hardest-first">🔥 Hardest Words First (Expert &gt; Advanced)</option>
                <option value="weakest-first">📉 Needs Practice First (Lowest Accuracy)</option>
                <option value="random">🎲 Random Shuffle Drill</option>
              </select>
            </div>

            {/* Answer Timer */}
            <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2">
              <label className="block text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                <span>Per-Word Answer Timer</span>
              </label>
              <select
                value={timerSeconds}
                onChange={(e) => setTimerSeconds(Number(e.target.value))}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-hidden cursor-pointer"
              >
                <option value={0}>⏳ Untimed (Relaxed &amp; Thoughtful)</option>
                <option value={10}>⚡ 10 Seconds (Competition Speed)</option>
                <option value={15}>⏱️ 15 Seconds (Standard Bee Timer)</option>
                <option value={20}>⌛ 20 Seconds (Gentle Pace)</option>
                <option value={30}>🕒 30 Seconds (Extended Time)</option>
              </select>
            </div>
          </div>

          {/* 5. Live Word Queue Preview */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Live Preview of Next Drill Batch ({Math.min(sessionSize, activePool.length)} words):
              </span>
              <span className="text-[11px] text-slate-500">
                Total available in pool: {activePool.length}
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1 max-h-24 overflow-y-auto">
              {activePool.slice(0, Math.min(sessionSize, 20)).map((w) => {
                const isMast = progress[w.id]?.isMastered;
                return (
                  <span
                    key={w.id}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                      isMast
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                        : 'bg-white text-slate-800 border-slate-200 shadow-2xs'
                    }`}
                  >
                    <span className="text-[9px] font-mono opacity-60">#{w.id.replace('w-', '')}</span>
                    <span>{w.word}</span>
                    {isMast && <Check className="w-3 h-3 text-emerald-600 inline" />}
                  </span>
                );
              })}
              {activePool.length > Math.min(sessionSize, 20) && (
                <span className="px-2 py-1 text-[11px] text-slate-400 font-medium self-center">
                  +{activePool.length - Math.min(sessionSize, 20)} more words...
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-50 p-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSave}
            className="w-full sm:w-auto px-5 py-2.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-xl font-bold text-xs transition-colors cursor-pointer"
          >
            Save Vihaan's Strategy
          </button>

          <button
            type="button"
            onClick={handleStartNow}
            className="w-full sm:w-auto px-6 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white rounded-xl font-bold text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95"
          >
            <span>Launch Fast Track Drill ({Math.min(sessionSize, activePool.length)} Words)</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
