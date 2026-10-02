import React from 'react';
import { Volume2, Sparkles, BookOpen, Layers } from 'lucide-react';
import { SpellingWord, UserWordProgress } from '../types/spelling';
import { speakWord } from '../utils/audio';

interface WordCardProps {
  word: SpellingWord;
  progress?: UserWordProgress;
  onPracticeWord?: (word: SpellingWord) => void;
  showSpelling?: boolean;
}

export const WordCard: React.FC<WordCardProps> = ({
  word,
  progress,
  onPracticeWord,
  showSpelling = true,
}) => {
  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'beginner':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'intermediate':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'advanced':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'expert':
        return 'text-purple-700 bg-purple-50 border-purple-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  const handleSpeak = (e: React.MouseEvent) => {
    e.stopPropagation();
    speakWord(word.word);
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
      <div>
        {/* Top metadata */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border capitalize ${getDifficultyBadge(
                word.difficulty
              )}`}
            >
              {word.difficulty}
            </span>
            <span className="text-xs text-slate-500 font-mono italic">
              {word.pos}
            </span>
          </div>

          {progress?.isMastered && (
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full flex items-center gap-1 border border-amber-200">
              <Sparkles className="w-3 h-3 fill-amber-500 text-amber-500" />
              Mastered
            </span>
          )}
        </div>

        {/* Word and Audio button */}
        <div className="flex items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight group-hover:text-amber-600 transition-colors">
              {showSpelling ? word.word : '••••••••'}
            </h3>
            <span className="text-xs font-mono text-slate-500">
              [{word.diacritic}]
            </span>
          </div>

          <button
            onClick={handleSpeak}
            className="w-9 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 flex items-center justify-center transition-colors shadow-xs"
            title="Listen to pronunciation"
          >
            <Volume2 className="w-4 h-4" />
          </button>
        </div>

        {/* Definition */}
        <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
          {word.definition}
        </p>

        {/* Etymology / Origin */}
        <div className="mt-3 pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="truncate">{word.etymology}</span>
        </div>
      </div>

      {/* Card Action footer */}
      <div className="mt-4 pt-3 flex items-center justify-between gap-2">
        <div className="text-[11px] text-slate-500">
          {progress ? (
            <span>
              {progress.correct}/{progress.attempts} correct (
              {progress.attempts > 0
                ? Math.round((progress.correct / progress.attempts) * 100)
                : 0}
              %)
            </span>
          ) : (
            <span className="text-slate-400">Not practiced yet</span>
          )}
        </div>

        {onPracticeWord && (
          <button
            onClick={() => onPracticeWord(word)}
            className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-xs flex items-center gap-1.5 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5" />
            Practice
          </button>
        )}
      </div>
    </div>
  );
};
