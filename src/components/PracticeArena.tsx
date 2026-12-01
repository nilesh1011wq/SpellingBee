import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  HelpCircle,
  BookOpen,
  Globe,
  Sparkles,
  ArrowRight,
  RotateCcw,
  Mic,
  MicOff,
  CheckCircle2,
  XCircle,
  Trophy,
  Flame,
  Lightbulb,
  CornerDownLeft,
  Volume1,
  Clock,
  Zap,
  SkipForward,
  Keyboard,
  Layers,
} from 'lucide-react';
import { SpellingWord, UserProfile } from '../types/spelling';
import {
  speakWord,
  speakSpelling,
  soundEffects,
  VoiceSpeller,
  isSpeechRecognitionSupported,
  getUsPronunciationInfo,
  maskWordInText,
  formatPersonalizedWordPrompt,
} from '../utils/audio';

interface PracticeArenaProps {
  words: SpellingWord[];
  title: string;
  mode: 'quick' | 'challenge' | 'mistake' | 'daily' | 'custom';
  profile: UserProfile;
  onWordAttempted?: (result: {
    word: SpellingWord;
    userSpelling: string;
    isCorrect: boolean;
    timeMs: number;
  }) => void;
  onFinishSession: (results: {
    word: SpellingWord;
    userSpelling: string;
    isCorrect: boolean;
    timeMs: number;
  }[]) => void;
  onExit: () => void;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  words,
  title,
  mode,
  profile,
  onWordAttempted,
  onFinishSession,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [sessionResults, setSessionResults] = useState<
    {
      word: SpellingWord;
      userSpelling: string;
      isCorrect: boolean;
      timeMs: number;
    }[]
  >([]);

  // Requests made by speller
  const [showDefinition, setShowDefinition] = useState(false);
  const [showSentence, setShowSentence] = useState(false);
  const [showOrigin, setShowOrigin] = useState(false);
  const [showPos, setShowPos] = useState(false);

  // AI Coach Tip
  const [aiCoachTip, setAiCoachTip] = useState<string | null>(null);
  const [loadingCoachTip, setLoadingCoachTip] = useState(false);

  // Voice Mode
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const voiceSpellerRef = useRef<VoiceSpeller | null>(null);

  // Time tracking
  const [wordStartTime, setWordStartTime] = useState<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);

  // Timer support for competition drills
  const timerLimit = profile.fastTrackSettings?.timerSecondsPerWord || 0;
  const [secondsRemaining, setSecondsRemaining] = useState<number>(timerLimit);

  const currentWord = words[currentIndex];
  const progressPercent = Math.round(((currentIndex) / words.length) * 100);

  // Auto pronounce whenever current word changes
  useEffect(() => {
    if (!currentWord) return;
    setUserInput('');
    setIsSubmitted(false);
    setIsCorrect(false);
    setShowDefinition(false);
    setShowSentence(false);
    setShowOrigin(false);
    setShowPos(false);
    setAiCoachTip(null);
    setWordStartTime(Date.now());
    if (timerLimit > 0) setSecondsRemaining(timerLimit);

    // Play pronunciation after small delay
    const timer = setTimeout(() => {
      if (profile.soundEnabled) {
        const spokenPrompt =
          profile.announceNameInPractice !== false
            ? formatPersonalizedWordPrompt(profile, currentWord.word)
            : currentWord.word;
        speakWord(spokenPrompt, { rate: profile.speechRate });
      }
    }, 450);

    // Focus input
    setTimeout(() => {
      inputRef.current?.focus();
    }, 200);

    return () => clearTimeout(timer);
  }, [currentIndex, currentWord]);

  // Countdown timer ticker
  useEffect(() => {
    if (timerLimit <= 0 || isSubmitted || !currentWord) return;
    setSecondsRemaining(timerLimit);

    const interval = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentIndex, isSubmitted, timerLimit, currentWord]);

  // Auto-submit when countdown timer reaches 0
  useEffect(() => {
    if (timerLimit > 0 && secondsRemaining === 0 && !isSubmitted && currentWord) {
      const cleanInput = (userInput.trim() || '').toLowerCase();
      const correct = cleanInput === currentWord.word.toLowerCase();
      const timeSpent = timerLimit * 1000;
      setIsCorrect(correct);
      setIsSubmitted(true);
      if (correct) {
        if (profile.soundEnabled) soundEffects.playCorrectSound();
      } else {
        if (profile.soundEnabled) soundEffects.playEncouragingSound();
      }
      const result = {
        word: currentWord,
        userSpelling: cleanInput,
        isCorrect: correct,
        timeMs: timeSpent,
      };
      onWordAttempted?.(result);
      setSessionResults((prev) => {
        const copy = [...prev];
        copy[currentIndex] = result;
        return copy;
      });
    }
  }, [secondsRemaining, timerLimit, isSubmitted, currentWord, userInput, profile.soundEnabled]);

  // Voice Speller setup
  useEffect(() => {
    if (isSpeechRecognitionSupported()) {
      voiceSpellerRef.current = new VoiceSpeller();
    }
    return () => {
      voiceSpellerRef.current?.stop();
    };
  }, []);

  const toggleVoiceMode = () => {
    if (!voiceSpellerRef.current) {
      console.warn('Speech recognition is not supported in this browser.');
      return;
    }

    if (isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
      // Auto-focus input when switching back to typing mode
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setIsVoiceActive(true);
      setVoiceTranscript('Listening... spell letter-by-letter!');
      voiceSpellerRef.current.start(
        (transcript) => {
          setVoiceTranscript(transcript.toUpperCase().split('').join(' '));
          setUserInput(transcript);
        },
        (err) => {
          console.warn('Voice error:', err);
          setIsVoiceActive(false);
          setTimeout(() => {
            inputRef.current?.focus();
          }, 50);
        }
      );
    }
  };

  const handleSpeakWord = (mode: 'standard' | 'slow' | 'syllabic' = 'standard') => {
    if (!currentWord) return;
    speakWord(currentWord.word, {
      mode,
      rate: mode === 'slow' ? 0.65 : mode === 'syllabic' ? 0.60 : profile.speechRate,
    });
  };

  const handleSkipWord = () => {
    if (isSubmitted) {
      handleNextWord();
      return;
    }
    if (!currentWord) return;

    if (voiceSpellerRef.current && isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
    }

    const timeSpent = Math.max(500, Date.now() - wordStartTime);
    const skippedSpelling = userInput.trim() ? userInput.trim().toLowerCase() : '[skipped]';

    const result = {
      word: currentWord,
      userSpelling: skippedSpelling,
      isCorrect: false,
      timeMs: timeSpent,
    };

    setSessionResults((prev) => {
      const copy = [...prev];
      copy[currentIndex] = result;
      return copy;
    });

    onWordAttempted?.(result);

    if (currentIndex + 1 < words.length) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      onFinishSession([...sessionResults, result]);
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitted || !userInput.trim() || !currentWord) return;

    if (voiceSpellerRef.current && isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
    }

    const cleanInput = userInput.trim().toLowerCase();
    const correct = cleanInput === currentWord.word.toLowerCase();
    const timeSpent = Math.max(500, Date.now() - wordStartTime);

    setIsCorrect(correct);
    setIsSubmitted(true);

    if (correct) {
      if (profile.soundEnabled) soundEffects.playCorrectSound();
    } else {
      if (profile.soundEnabled) soundEffects.playEncouragingSound();
    }

    const result = {
      word: currentWord,
      userSpelling: cleanInput,
      isCorrect: correct,
      timeMs: timeSpent,
    };

    onWordAttempted?.(result);

    setSessionResults((prev) => {
      const copy = [...prev];
      copy[currentIndex] = result;
      return copy;
    });
  };

  const handleFetchCoachTip = async () => {
    if (!currentWord || aiCoachTip || loadingCoachTip) return;
    setLoadingCoachTip(true);
    try {
      const res = await fetch('/api/ai/coach-tip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          word: currentWord.word,
          userSpelling: userInput,
          definition: currentWord.definition,
          etymology: currentWord.etymology,
        }),
      });
      const data = await res.json();
      if (data.coachingTip) {
        setAiCoachTip(data.coachingTip);
      }
    } catch {
      setAiCoachTip(
        `Focus on the root: "${currentWord.word}" comes from ${currentWord.etymology}. Notice the spelling trap: ${currentWord.spellingTrap || 'practice writing it 3 times!'}`
      );
    } finally {
      setLoadingCoachTip(false);
    }
  };

  const handleNextWord = () => {
    if (currentIndex + 1 < words.length) {
      setCurrentIndex(currentIndex + 1);
    } else {
      // Finished all words
      onFinishSession(sessionResults);
    }
  };

  const handleTryAgain = () => {
    setUserInput('');
    setIsSubmitted(false);
    setWordStartTime(Date.now());
    setTimeout(() => {
      inputRef.current?.focus();
      handleSpeakWord();
    }, 100);
  };

  // Keyboard navigation & shortcuts handler for 100% mouse-free practicing
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // 1. Selection key between Voice and Type mode: Alt+V, Alt+M, or F2
      if ((e.altKey && (e.key === 'v' || e.key === 'V' || e.key === 'm' || e.key === 'M')) || e.key === 'F2') {
        e.preventDefault();
        toggleVoiceMode();
        return;
      }

      // 2. Audio replay shortcut: Ctrl+Space or Alt+P
      if ((e.ctrlKey && e.code === 'Space') || (e.altKey && (e.key === 'p' || e.key === 'P'))) {
        e.preventDefault();
        handleSpeakWord('standard');
        return;
      }

      // 3. During word input (unsubmitted):
      if (!isSubmitted) {
        // Shortcut to skip to next word: Tab, Escape, or Alt+S / Alt+N
        if (
          e.key === 'Tab' ||
          e.key === 'Escape' ||
          (e.altKey && (e.key === 's' || e.key === 'S' || e.key === 'n' || e.key === 'N'))
        ) {
          e.preventDefault();
          handleSkipWord();
          return;
        }

        // Contest inquiries shortcuts:
        if (e.altKey && (e.key === 'd' || e.key === 'D')) {
          e.preventDefault();
          setShowDefinition(true);
          if (profile.soundEnabled && currentWord) speakWord(`Definition: ${currentWord.definition}`);
          return;
        }
        if (e.altKey && (e.key === 'e' || e.key === 'E')) {
          e.preventDefault();
          setShowSentence(true);
          if (profile.soundEnabled && currentWord) speakWord(`Sentence: ${currentWord.exampleSentence}`);
          return;
        }
        if (e.altKey && (e.key === 'o' || e.key === 'O')) {
          e.preventDefault();
          setShowOrigin(true);
          if (profile.soundEnabled && currentWord) speakWord(`Language of origin: ${currentWord.etymology}`);
          return;
        }
      }

      // 4. After submission (feedback visible):
      if (isSubmitted) {
        // Enter, Space, ArrowRight, or Tab advances to the next word immediately!
        if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight' || e.key === 'Tab') {
          e.preventDefault();
          handleNextWord();
          return;
        }
        // Try again with Alt+R or 'r'
        if ((e.altKey && (e.key === 'r' || e.key === 'R')) || (!isCorrect && (e.key === 'r' || e.key === 'R'))) {
          e.preventDefault();
          handleTryAgain();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isSubmitted,
    isCorrect,
    currentIndex,
    words,
    currentWord,
    isVoiceActive,
    userInput,
    wordStartTime,
    sessionResults,
    profile.soundEnabled,
  ]);

  // Keyboard button click handler
  const handleVirtualKey = (letter: string) => {
    if (isSubmitted) return;
    setUserInput((prev) => prev + letter.toLowerCase());
  };

  const handleBackspace = () => {
    if (isSubmitted) return;
    setUserInput((prev) => prev.slice(0, -1));
  };

  // Letter diff visualizer for mistakes
  const renderSpellingDiff = (target: string, attempt: string) => {
    const targetArr = target.split('');
    const attemptArr = attempt.split('');

    return (
      <div className="flex flex-col gap-2 my-2 p-3 bg-slate-50 rounded-xl border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 w-24">You spelled:</span>
          <div className="flex flex-wrap gap-1 font-mono text-lg font-bold">
            {attemptArr.map((char, idx) => {
              const matches = targetArr[idx] === char;
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded ${
                    matches
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-800 underline decoration-rose-500 decoration-2'
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 w-24">Correct spelling:</span>
          <div className="flex flex-wrap gap-1 font-mono text-lg font-bold">
            {targetArr.map((char, idx) => {
              const matched = attemptArr[idx] === char;
              return (
                <span
                  key={idx}
                  className={`px-1.5 py-0.5 rounded ${
                    matched ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-200 text-amber-900 border border-amber-400'
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  if (!currentWord) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center">
        <h2 className="text-2xl font-bold text-slate-900">No words available</h2>
        <button
          onClick={onExit}
          className="mt-4 px-6 py-2.5 bg-amber-500 text-white rounded-xl font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      {/* Session Progress Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700">
              {title}
            </span>
            {timerLimit > 0 && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                {timerLimit}s Timer
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-slate-900">
            Word {currentIndex + 1} of {words.length}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {timerLimit > 0 && !isSubmitted && (
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-mono text-xs font-bold border transition-colors ${
                secondsRemaining <= 5
                  ? 'bg-rose-100 text-rose-700 border-rose-300 animate-pulse'
                  : 'bg-amber-100 text-amber-800 border-amber-300'
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{secondsRemaining}s</span>
            </div>
          )}

          <div className="text-right">
            <span className="text-xs font-semibold text-slate-500">Session Score</span>
            <div className="text-sm font-bold text-slate-800">
              {sessionResults.filter((r) => r.isCorrect).length} / {sessionResults.length}
            </div>
          </div>
          <button
            onClick={onExit}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 cursor-pointer"
          >
            Exit
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden mb-8">
        <div
          className="bg-gradient-to-r from-amber-400 to-amber-500 h-full transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Spelling Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-md">
        
        {/* Audio Center Stage */}
        <div className="text-center py-4">
          <div className="inline-flex flex-wrap items-center justify-center gap-2 p-2.5 bg-amber-50 rounded-2xl border border-amber-200 mb-3">
            <button
              onClick={() => handleSpeakWord('standard')}
              className="px-5 py-3 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white rounded-xl font-bold shadow-md shadow-amber-500/25 flex items-center gap-2.5 transition-all text-sm sm:text-base cursor-pointer"
            >
              <Volume2 className="w-5 h-5 animate-pulse" />
              Listen (US Standard)
            </button>
            <button
              onClick={() => handleSpeakWord('slow')}
              className="px-3.5 py-3 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl font-semibold flex items-center gap-1.5 transition-colors text-sm cursor-pointer"
              title="Scripps Bee official slow enunciation"
            >
              <Volume1 className="w-4 h-4 text-amber-700" />
              Slow Enunciation
            </button>
            <button
              onClick={() => handleSpeakWord('syllabic')}
              className="px-3.5 py-3 bg-white hover:bg-amber-100 text-amber-900 border border-amber-200 rounded-xl font-semibold flex items-center gap-1.5 transition-colors text-sm cursor-pointer"
              title="Pronounce with distinct syllable pauses"
            >
              <Layers className="w-4 h-4 text-amber-700" />
              Syllables
            </button>
          </div>

          {/* US Phonetic Guide pill - STRICTLY hidden before submission so answers are never spoiled */}
          {isSubmitted ? (
            <div className="flex flex-wrap items-center justify-center gap-2 mb-2 text-xs font-mono text-slate-500 animate-in fade-in duration-300">
              <span className="text-amber-800 font-bold">MW Diacritic:</span>
              <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-semibold border border-slate-200">
                {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).respelling}
              </span>
              <span className="text-slate-400">•</span>
              <span className="text-slate-600">
                {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).syllablesJoined}
              </span>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 mb-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 text-amber-900 border border-amber-300/60 font-medium">
                <Volume2 className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
                Listen carefully to pronounce · Spell below
              </span>
            </div>
          )}

          {/* Hidden Word Display (Letter Placeholder Bubbles) */}
          <div className="flex flex-wrap items-center justify-center gap-2 my-4 min-h-[48px]">
            {currentWord.word.split('').map((char, idx) => {
              const enteredChar = userInput[idx];
              return (
                <div
                  key={idx}
                  className={`w-9 h-11 sm:w-11 sm:h-13 rounded-xl flex items-center justify-center text-xl sm:text-2xl font-bold font-mono border-2 transition-all ${
                    isSubmitted
                      ? isCorrect
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                        : 'bg-rose-50 border-rose-500 text-rose-700'
                      : enteredChar
                      ? 'bg-amber-50 border-amber-400 text-slate-900 shadow-xs'
                      : 'bg-slate-50/70 border-slate-200 text-slate-400'
                  }`}
                >
                  {isSubmitted ? currentWord.word[idx] : enteredChar ? enteredChar.toUpperCase() : ''}
                </div>
              );
            })}
          </div>

          <p className="text-xs text-slate-500 mt-1">
            {currentWord.word.length} letters · Difficulty: <span className="font-semibold capitalize text-amber-800">{currentWord.difficulty}</span>
          </p>
        </div>

        {/* Official Contest Inquiries / Hints Toolbar */}
        <div className="my-6 pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2.5 text-center">
            Competition Inquiries (Ask the Host)
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => {
                setShowDefinition(true);
                if (profile.soundEnabled) speakWord(`Definition: ${currentWord.definition}`);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showDefinition
                  ? 'bg-blue-50 border-blue-300 text-blue-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
              Definition
            </button>

            <button
              onClick={() => {
                setShowSentence(true);
                if (profile.soundEnabled) speakWord(`Sentence: ${currentWord.exampleSentence}`);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showSentence
                  ? 'bg-purple-50 border-purple-300 text-purple-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-500" />
              Sentence
            </button>

            <button
              onClick={() => {
                setShowOrigin(true);
                if (profile.soundEnabled) speakWord(`Language of origin: ${currentWord.etymology}`);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showOrigin
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              Origin & Root
            </button>

            <button
              onClick={() => {
                setShowPos(true);
                if (profile.soundEnabled) speakWord(`Part of speech: ${currentWord.pos}`);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showPos
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <span className="font-mono font-bold text-amber-600">POS</span>
              Part of Speech
            </button>
          </div>

          {/* Requested Information Panels */}
          {(showDefinition || showSentence || showOrigin || showPos) && (
            <div className="mt-4 p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80 text-left space-y-2 text-xs sm:text-sm">
              {showDefinition && (
                <div>
                  <span className="font-bold text-slate-700">Definition: </span>
                  <span className="text-slate-800">
                    {isSubmitted ? currentWord.definition : maskWordInText(currentWord.definition, currentWord.word)}
                  </span>
                </div>
              )}
              {showSentence && (
                <div>
                  <span className="font-bold text-slate-700">Sentence: </span>
                  <span className="text-slate-800 italic">
                    "{isSubmitted ? currentWord.exampleSentence : maskWordInText(currentWord.exampleSentence, currentWord.word)}"
                  </span>
                </div>
              )}
              {showOrigin && (
                <div>
                  <span className="font-bold text-slate-700">Etymology: </span>
                  <span className="text-slate-800">
                    {isSubmitted ? currentWord.etymology : maskWordInText(currentWord.etymology, currentWord.word)}
                  </span>
                </div>
              )}
              {showPos && (
                <div>
                  <span className="font-bold text-slate-700">Part of Speech: </span>
                  <span className="text-slate-800 capitalize font-mono">{currentWord.pos}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Input & Form */}
        {!isSubmitted ? (
          <div>
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <input
                  ref={inputRef}
                  type="text"
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value.toLowerCase())}
                  onKeyDown={(e) => {
                    // Direct key interception in the text input for instantaneous skip
                    if (e.key === 'Tab' || e.key === 'Escape') {
                      e.preventDefault();
                      handleSkipWord();
                    }
                  }}
                  placeholder="Type or spell the word here..."
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck="false"
                  className="w-full px-4 py-3.5 text-lg font-bold font-mono text-slate-900 bg-slate-50 border-2 border-slate-300 rounded-2xl focus:border-amber-500 focus:bg-white focus:outline-hidden transition-all placeholder:text-slate-400 placeholder:font-sans placeholder:font-normal"
                />
                {userInput && (
                  <button
                    type="button"
                    onClick={() => setUserInput('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 hover:text-slate-600 bg-slate-200/70 rounded-full w-5 h-5 flex items-center justify-center"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Voice / Type mode selection button with Alt+V shortcut key */}
              {isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={toggleVoiceMode}
                  className={`px-4 py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    isVoiceActive
                      ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                  title="Switch between Voice and Type mode (Shortcut: Alt+V or F2)"
                >
                  {isVoiceActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-amber-600" />}
                  <span className="text-xs hidden sm:inline">
                    {isVoiceActive ? 'Voice Active' : 'Voice Mode'}
                  </span>
                  <kbd
                    className={`hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded font-bold ${
                      isVoiceActive
                        ? 'bg-rose-700 text-white'
                        : 'bg-white border border-slate-300 text-slate-600'
                    }`}
                  >
                    Alt+V
                  </kbd>
                </button>
              )}

              {/* Skip to Next Word button with Tab shortcut key */}
              <button
                type="button"
                onClick={handleSkipWord}
                className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold rounded-2xl border border-slate-300 flex items-center justify-center gap-1.5 transition-all text-sm cursor-pointer shadow-2xs"
                title="Skip to next word (Shortcut: Tab or Esc)"
              >
                <SkipForward className="w-4 h-4 text-slate-500" />
                <span>Skip</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-300 rounded text-slate-600">
                  Tab
                </kbd>
              </button>

              {/* Submit with Enter key */}
              <button
                type="submit"
                disabled={!userInput.trim()}
                className="px-6 sm:px-7 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                title="Submit spelling (Shortcut: Enter)"
              >
                <span>Submit</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold bg-black/20 rounded text-white">
                  Enter ↵
                </kbd>
                <CornerDownLeft className="w-4 h-4 sm:hidden" />
              </button>
            </form>

            {isVoiceActive && (
              <div className="mt-3 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                <span>Speaking transcript: </span>
                <span className="font-mono font-bold text-sm tracking-widest text-slate-900">
                  {voiceTranscript || 'Say the letters clearly...'}
                </span>
                <span className="ml-auto text-[11px] text-slate-500">
                  Press <kbd className="px-1 bg-white border border-slate-200 rounded font-mono font-semibold">Alt+V</kbd> to return to Type
                </span>
              </div>
            )}

            {/* Virtual On-screen Keyboard (Great for touchscreen and young spellers) */}
            <div className="mt-6 pt-4 border-t border-slate-100 hidden sm:block">
              <div className="flex flex-wrap justify-center gap-1.5 max-w-xl mx-auto">
                {alphabet.map((letter) => (
                  <button
                    key={letter}
                    type="button"
                    onClick={() => handleVirtualKey(letter)}
                    className="w-8 h-9 sm:w-9 sm:h-10 rounded-lg bg-slate-100 hover:bg-amber-100 active:bg-amber-200 text-slate-800 font-mono font-bold text-sm sm:text-base border border-slate-200 transition-colors shadow-2xs"
                  >
                    {letter}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={handleBackspace}
                  className="px-3 h-9 sm:h-10 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-xs border border-slate-300"
                >
                  Del
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Result Feedback Card */
          <div className="mt-4 pt-4 border-t border-slate-100 text-center animate-in fade-in duration-300">
            {isCorrect ? (
              <div className="p-5 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900">
                <div className="flex items-center justify-center gap-2 text-2xl font-display font-bold text-emerald-700 mb-2">
                  <CheckCircle2 className="w-7 h-7 text-emerald-600 fill-emerald-100" />
                  <span>Correct! 🎉 Excellent work, {profile.name || 'Champion'}!</span>
                </div>
                <p className="text-sm text-emerald-800">
                  You nailed <span className="font-mono font-bold uppercase">{currentWord.word}</span>! +20 XP
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-xs font-mono text-emerald-800">
                  <span className="px-2 py-0.5 rounded bg-emerald-100/80 border border-emerald-300 font-bold">
                    MW Diacritic: {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).respelling}
                  </span>
                  <span>•</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-100/80 border border-emerald-300 font-bold">
                    Syllables: {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).syllablesJoined}
                  </span>
                  <span>•</span>
                  <span>{currentWord.etymology}</span>
                </div>
              </div>
            ) : (
              <div className="p-5 bg-rose-50/70 rounded-2xl border border-rose-200 text-left">
                <div className="flex items-center gap-2 text-lg sm:text-xl font-display font-bold text-rose-800 mb-2">
                  <XCircle className="w-6 h-6 text-rose-500 fill-rose-100 shrink-0" />
                  <span>Not quite. Let's learn it together!</span>
                </div>
                
                {renderSpellingDiff(currentWord.word, userInput)}

                {/* Official US Pronunciation & Syllables reveal for post-test analysis */}
                <div className="mt-3 p-3 bg-white rounded-xl border border-rose-200 text-xs">
                  <div className="flex flex-wrap items-center gap-2 font-mono">
                    <span className="font-bold text-slate-700">MW Diacritic:</span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200 font-semibold">
                      {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).respelling}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="font-bold text-slate-700">Syllables:</span>
                    <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200 font-semibold">
                      {getUsPronunciationInfo(currentWord.word, currentWord.diacritic).syllablesJoined}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3 text-xs text-slate-700">
                  <div className="bg-white p-3 rounded-xl border border-rose-100">
                    <span className="font-bold text-rose-800">Spelling Trap:</span>
                    <p className="mt-1">{currentWord.spellingTrap || 'Watch out for silent letters and vowel pairs.'}</p>
                  </div>
                  {currentWord.mnemonic && (
                    <div className="bg-white p-3 rounded-xl border border-rose-100">
                      <span className="font-bold text-amber-800">Memory Mnemonic:</span>
                      <p className="mt-1">{currentWord.mnemonic}</p>
                    </div>
                  )}
                </div>

                {/* AI Coach breakdown button */}
                <div className="mt-3 flex items-center justify-between gap-2">
                  {!aiCoachTip && (
                    <button
                      onClick={handleFetchCoachTip}
                      disabled={loadingCoachTip}
                      className="px-3 py-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                      {loadingCoachTip ? 'Asking Coach...' : 'Why is it spelled this way?'}
                    </button>
                  )}
                  <button
                    onClick={() => speakSpelling(currentWord.word)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-slate-600" />
                    Spell Letters Aloud
                  </button>
                </div>

                {aiCoachTip && (
                  <div className="mt-3 p-3 bg-white rounded-xl border border-amber-300 text-xs text-slate-800 leading-relaxed shadow-2xs">
                    <div className="flex items-center gap-1.5 font-bold text-amber-800 mb-1">
                      <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Scripps AI Coach Insight:
                    </div>
                    {aiCoachTip}
                  </div>
                )}
              </div>
            )}

            {/* Navigation buttons with keyboard shortcut badges */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              {!isCorrect && (
                <button
                  onClick={handleTryAgain}
                  className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm flex items-center gap-2 transition-colors cursor-pointer"
                  title="Try this word again (Shortcut: Alt+R or R)"
                >
                  <RotateCcw className="w-4 h-4 text-slate-600" />
                  <span>Try Again</span>
                  <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-300 rounded text-slate-600">
                    Alt+R
                  </kbd>
                </button>
              )}

              <button
                onClick={handleNextWord}
                className="px-7 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md shadow-amber-500/25 flex items-center gap-2 transition-all cursor-pointer"
                title="Advance to next word (Shortcut: Enter or Space)"
              >
                <span>{currentIndex + 1 < words.length ? 'Next Word' : 'View Results'}</span>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-black/20 rounded text-white">
                  Enter ↵
                </kbd>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Keyboard Controls Bar (Complete Mouse-Free Practice) */}
      <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-2xl shadow-2xs">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-slate-600">
          <span className="font-bold text-slate-700 flex items-center gap-1">
            <Keyboard className="w-3.5 h-3.5 text-amber-600" /> Keyboard Shortcuts:
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">Enter</kbd>
            <span>Submit / Next Word</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">Tab</kbd>
            <span className="text-slate-400">or</span>
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">Esc</kbd>
            <span>Skip to Next Word</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">Alt+V</kbd>
            <span className="text-slate-400">or</span>
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">F2</kbd>
            <span>Toggle Voice / Type</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-white border border-slate-300 rounded font-mono text-[11px] font-bold text-slate-800 shadow-2xs">Ctrl+Space</kbd>
            <span>Hear Word Again</span>
          </span>
        </div>
      </div>
    </div>
  );
};
