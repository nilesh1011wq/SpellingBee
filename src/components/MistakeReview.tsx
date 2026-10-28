import React, { useState } from 'react';
import {
  RotateCcw,
  Sparkles,
  Calendar,
  AlertCircle,
  CheckCircle2,
  BookOpen,
  ArrowRight,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { SpellingWord, UserWordProgress } from '../types/spelling';
import { speakWord } from '../utils/audio';
import { WordPronunciationButton } from './WordPronunciationButton';

interface MistakeReviewProps {
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  onStartReviewSession: (wordsToReview: SpellingWord[]) => void;
  onPracticeSingleWord: (word: SpellingWord) => void;
}

export const MistakeReview: React.FC<MistakeReviewProps> = ({
  words,
  progress,
  onStartReviewSession,
  onPracticeSingleWord,
}) => {
  const [activeTab, setActiveTab] = useState<'due' | 'all-mistakes' | 'mastered'>('due');

  const now = new Date();

  // Words that were missed at least once and not yet mastered
  const mistakeWords = words.filter((w) => {
    const p = progress[w.id];
    return p && p.incorrect > 0 && !p.isMastered;
  });

  // Words due today or earlier in the SRS schedule
  const dueWords = words.filter((w) => {
    const p = progress[w.id];
    if (!p || p.isMastered) return false;
    return p.incorrect > 0 || new Date(p.nextReviewDate) <= now;
  });

  // Words that reached Mastered status
  const masteredWords = words.filter((w) => {
    const p = progress[w.id];
    return p && p.isMastered;
  });

  const getSrsLabel = (stage: number) => {
    switch (stage) {
      case 0:
        return 'Day 1 (Initial Drill)';
      case 1:
        return 'Day 2 (Follow-up)';
      case 2:
        return 'Day 4 (Retention)';
      case 3:
        return 'Day 7 (Reinforcement)';
      case 4:
        return 'Day 14 (Long-term Memory)';
      case 5:
        return 'Day 30 (Mastery Check)';
      default:
        return '⭐ Mastered';
    }
  };

  const getSrsProgressPercent = (stage: number) => {
    return Math.min(100, Math.round((stage / 6) * 100));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-50 via-orange-50 to-amber-50 rounded-3xl p-6 sm:p-8 border border-rose-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-rose-100 rounded-full text-xs font-bold text-rose-800 mb-2 border border-rose-200">
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Smart Spaced Repetition (SRS)</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-slate-900">
              Words to Master
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl">
              Turn mistakes into lifelong spelling reflexes. Words you miss are automatically scheduled on Day 1, 2, 4, 7, and 14 until they become permanent muscle memory.
            </p>
          </div>

          {dueWords.length > 0 && (
            <button
              onClick={() => onStartReviewSession(dueWords)}
              className="px-6 py-3.5 bg-rose-500 hover:bg-rose-600 text-white rounded-2xl font-bold text-sm shadow-md shadow-rose-500/25 flex items-center justify-center gap-2 shrink-0 transition-all cursor-pointer active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Review {dueWords.length} Due Words</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* SRS Interval Flow Graphic */}
        <div className="mt-6 pt-6 border-t border-rose-200/60 hidden sm:block">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block mb-2">
            The Spaced Repetition Mastery Pathway
          </span>
          <div className="grid grid-cols-6 gap-2 text-center text-xs">
            {['Day 1: Learn', 'Day 2: Test', 'Day 4: Lock In', 'Day 7: Recall', 'Day 14: Deepen', '⭐ Mastered'].map(
              (step, idx) => (
                <div
                  key={step}
                  className="bg-white/80 p-2.5 rounded-xl border border-rose-200/60 flex flex-col items-center justify-center"
                >
                  <span className="text-[10px] text-slate-400 font-mono">Stage {idx + 1}</span>
                  <span className="font-bold text-slate-800 mt-0.5">{step}</span>
                </div>
              )
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('due')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'due'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Due Today ({dueWords.length})
        </button>
        <button
          onClick={() => setActiveTab('all-mistakes')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'all-mistakes'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          All Learning Queue ({mistakeWords.length})
        </button>
        <button
          onClick={() => setActiveTab('mastered')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'mastered'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          ⭐ Mastered ({masteredWords.length})
        </button>
      </div>

      {/* List Section */}
      {activeTab === 'due' && (
        <div className="space-y-4">
          {dueWords.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 text-center border border-slate-200">
              <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-xl font-bold text-slate-900 font-display">
                All caught up for today! 🎉
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                No words currently due in your spaced repetition queue. Try a Quick Practice session or challenge yourself in the Spelling Bee Arena!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dueWords.map((word) => {
                const p = progress[word.id];
                const stage = p?.srsStage || 0;
                return (
                  <div
                    key={word.id}
                    className="bg-white p-5 rounded-2xl border border-rose-200/90 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[11px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                          {getSrsLabel(stage)}
                        </span>
                        <span className="text-xs text-slate-400 capitalize">
                          {word.difficulty}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <h3 className="text-2xl font-bold font-display text-slate-900">
                            {word.word}
                          </h3>
                          <span className="text-xs font-mono text-slate-500">
                            [{word.diacritic}] · {word.pos}
                          </span>
                        </div>
                        <WordPronunciationButton
                          word={word.word}
                          diacritic={word.diacritic}
                          size="xs"
                          showSlow={true}
                          showCounter={true}
                        />
                      </div>

                      <p className="text-xs text-slate-600 mt-2 line-clamp-2">
                        {word.definition}
                      </p>

                      {/* Common spelling trap or past mistake */}
                      {word.spellingTrap && (
                        <div className="mt-2 text-[11px] text-rose-700 bg-rose-50/70 p-2 rounded-lg border border-rose-100">
                          <span className="font-bold">Trap: </span>
                          {word.spellingTrap}
                        </div>
                      )}
                    </div>

                    {/* Progress Bar & Practice CTA */}
                    <div className="mt-4 pt-3 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span>Mastery Progress</span>
                        <span>{getSrsProgressPercent(stage)}%</span>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden mb-3">
                        <div
                          className="bg-rose-500 h-full rounded-full transition-all"
                          style={{ width: `${getSrsProgressPercent(stage)}%` }}
                        />
                      </div>

                      <button
                        onClick={() => onPracticeSingleWord(word)}
                        className="w-full py-2 bg-rose-500 hover:bg-rose-600 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        Practise Word
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* All Learning Queue */}
      {activeTab === 'all-mistakes' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {mistakeWords.length === 0 ? (
            <div className="col-span-2 bg-white rounded-3xl p-12 text-center border border-slate-200">
              <p className="text-sm text-slate-500">No active mistakes in your queue!</p>
            </div>
          ) : (
            mistakeWords.map((word) => {
              const p = progress[word.id];
              return (
                <div
                  key={word.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                      <span className="font-semibold text-rose-600">
                        {p.incorrect} misses / {p.attempts} attempts
                      </span>
                      <span>Next review: {new Date(p.nextReviewDate).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-1">
                      <h3 className="text-xl font-bold font-display text-slate-900">
                        {word.word}
                      </h3>
                      <WordPronunciationButton
                        word={word.word}
                        diacritic={word.diacritic}
                        size="xs"
                        showSlow={true}
                        showCounter={true}
                      />
                    </div>
                    <p className="text-xs text-slate-600 mt-1">{word.definition}</p>
                  </div>

                  <button
                    onClick={() => onPracticeSingleWord(word)}
                    className="mt-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
                  >
                    Drill Now
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Mastered Archive */}
      {activeTab === 'mastered' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {masteredWords.map((word) => (
            <div
              key={word.id}
              className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-2xs flex items-center justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  ⭐ Mastered
                </span>
                <h4 className="text-base font-bold text-slate-900 mt-1">{word.word}</h4>
                <span className="text-[11px] text-slate-500">[{word.diacritic}]</span>
              </div>
              <WordPronunciationButton
                word={word.word}
                diacritic={word.diacritic}
                size="xs"
                showSlow={true}
                showCounter={true}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
