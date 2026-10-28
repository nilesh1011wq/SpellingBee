import React, { useState } from 'react';
import { Volume2, Volume1, Layers, Sparkles } from 'lucide-react';
import { speakWord, getUsPronunciationInfo } from '../utils/audio';

interface WordPronunciationButtonProps {
  word: string;
  diacritic?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showSlow?: boolean;
  showSyllables?: boolean;
  showCounter?: boolean;
  className?: string;
}

export const WordPronunciationButton: React.FC<WordPronunciationButtonProps> = ({
  word,
  diacritic,
  size = 'sm',
  showSlow = true,
  showSyllables = false,
  showCounter = false,
  className = '',
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeMode, setActiveMode] = useState<'standard' | 'slow' | 'syllabic' | null>(null);
  const [playCount, setPlayCount] = useState(0);

  const handlePlay = (mode: 'standard' | 'slow' | 'syllabic', e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPlaying(true);
    setActiveMode(mode);
    setPlayCount((prev) => prev + 1);

    speakWord(word, {
      mode,
      onEnd: () => {
        setIsPlaying(false);
        setActiveMode(null);
      },
      onError: () => {
        setIsPlaying(false);
        setActiveMode(null);
      },
    });
  };

  const getButtonPadding = () => {
    switch (size) {
      case 'xs':
        return 'p-1.5 rounded-lg text-xs';
      case 'md':
        return 'px-3 py-2 rounded-xl text-sm';
      case 'lg':
        return 'px-4 py-2.5 rounded-2xl text-base';
      case 'sm':
      default:
        return 'px-2.5 py-1.5 rounded-xl text-xs';
    }
  };

  const iconSize = size === 'xs' ? 'w-3.5 h-3.5' : size === 'lg' ? 'w-5 h-5' : 'w-4 h-4';

  return (
    <div className={`inline-flex items-center gap-1.5 ${className}`} onClick={(e) => e.stopPropagation()}>
      {/* Primary US Pronunciation Button */}
      <button
        type="button"
        onClick={(e) => handlePlay('standard', e)}
        className={`${getButtonPadding()} font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs ${
          activeMode === 'standard'
            ? 'bg-amber-500 text-white shadow-md shadow-amber-500/30 scale-105'
            : 'bg-amber-50 hover:bg-amber-100 text-amber-800 hover:text-amber-900 border border-amber-200/80 active:scale-95'
        }`}
        title={`Listen to standard US pronunciation for "${word}"`}
      >
        <Volume2 className={`${iconSize} ${activeMode === 'standard' ? 'animate-bounce' : ''}`} />
        <span className="font-medium">{size === 'xs' ? '' : 'Listen'}</span>
        {showCounter && playCount > 0 && (
          <span className="px-1 py-0.2 text-[10px] rounded-full bg-amber-200/80 text-amber-900 font-bold">
            {playCount}×
          </span>
        )}
      </button>

      {/* Slow Pronunciation Button (0.65x rate without pitch distortion) */}
      {showSlow && (
        <button
          type="button"
          onClick={(e) => handlePlay('slow', e)}
          className={`${getButtonPadding()} font-medium flex items-center gap-1 transition-all cursor-pointer ${
            activeMode === 'slow'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30 scale-105'
              : 'bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 border border-slate-200 active:scale-95'
          }`}
          title={`Slow enunciation (0.65x speed) for "${word}"`}
        >
          <Volume1 className={`${iconSize} ${activeMode === 'slow' ? 'animate-pulse text-white' : 'text-slate-500'}`} />
          {size !== 'xs' && <span className="text-[11px]">Slow</span>}
        </button>
      )}

      {/* Syllable Pause Button */}
      {showSyllables && (
        <button
          type="button"
          onClick={(e) => handlePlay('syllabic', e)}
          className={`${getButtonPadding()} font-medium flex items-center gap-1 transition-all cursor-pointer ${
            activeMode === 'syllabic'
              ? 'bg-amber-600 text-white shadow-md shadow-amber-600/30 scale-105'
              : 'bg-white hover:bg-amber-50 text-amber-900 border border-amber-200 active:scale-95'
          }`}
          title={`Pronounce with distinct syllable breaks for "${word}"`}
        >
          <Layers className={`${iconSize} ${activeMode === 'syllabic' ? 'animate-pulse text-white' : 'text-amber-600'}`} />
          {size !== 'xs' && <span className="text-[11px]">Syllables</span>}
        </button>
      )}
    </div>
  );
};
