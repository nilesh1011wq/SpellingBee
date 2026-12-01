import React, { useState, useEffect, useRef } from 'react';
import {
  Trophy,
  Volume2,
  HelpCircle,
  BookOpen,
  Globe,
  Mic,
  MicOff,
  Flame,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  Clock,
  Award,
  Sparkles,
  ArrowRight,
  Shield,
  Volume1,
  Cloud,
  LogIn,
  ShieldCheck,
} from 'lucide-react';
import { SpellingWord, UserProfile, BeeMode, Difficulty } from '../types/spelling';
import {
  speakWord,
  soundEffects,
  VoiceSpeller,
  isSpeechRecognitionSupported,
  maskWordInText,
  getSpokenSpellerName,
  formatPersonalizedWordPrompt,
} from '../utils/audio';

interface SpellingBeeSimulatorProps {
  allWords: SpellingWord[];
  profile: UserProfile;
  stageLabel?: string;
  defaultTimerSeconds?: number;
  cloudUserEmail?: string | null;
  isAdmin?: boolean;
  onSignInWithGoogle?: () => void;
  onWordAttempted?: (attempt: {
    word: SpellingWord;
    userSpelling: string;
    isCorrect: boolean;
    timeMs: number;
  }) => void;
  onFinishBee: (record: {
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
  }) => void;
  onExit: () => void;
}

export const SpellingBeeSimulator: React.FC<SpellingBeeSimulatorProps> = ({
  allWords,
  profile,
  stageLabel,
  defaultTimerSeconds = 45,
  cloudUserEmail,
  isAdmin = false,
  onSignInWithGoogle,
  onWordAttempted,
  onFinishBee,
  onExit,
}) => {
  // Configuration state
  const [beeMode, setBeeMode] = useState<BeeMode>('competition');
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty | 'all'>(
    stageLabel ? 'all' : 'advanced'
  );
  const [stageWordCount, setStageWordCount] = useState<number>(stageLabel ? 25 : 15);
  const [timerDuration, setTimerDuration] = useState<number>(defaultTimerSeconds); // seconds
  const [isConfiguring, setIsConfiguring] = useState(true);

  // Active Bee state
  const [roundNumber, setRoundNumber] = useState(1);
  const [activeBeeWords, setActiveBeeWords] = useState<SpellingWord[]>([]);
  const [wordIndex, setWordIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isEliminated, setIsEliminated] = useState(false);
  const [isVictory, setIsVictory] = useState(false);

  // Timer
  const [timeLeft, setTimeLeft] = useState<number>(45);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Official Inquiries (Host questions)
  const [hostDialogue, setHostDialogue] = useState<string>('');
  const [showDefinition, setShowDefinition] = useState(false);
  const [showSentence, setShowSentence] = useState(false);
  const [showOrigin, setShowOrigin] = useState(false);
  const [showPos, setShowPos] = useState(false);

  // Voice Mode
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const voiceSpellerRef = useRef<VoiceSpeller | null>(null);

  // Session results
  const [results, setResults] = useState<
    {
      word: string;
      userSpelling: string;
      isCorrect: boolean;
      timeMs: number;
    }[]
  >([]);

  const sessionStartTime = useRef<number>(Date.now());
  const wordStartTime = useRef<number>(Date.now());
  const inputRef = useRef<HTMLInputElement>(null);
  const currentWord = activeBeeWords[wordIndex];

  // Setup Voice Speller
  useEffect(() => {
    if (isSpeechRecognitionSupported()) {
      voiceSpellerRef.current = new VoiceSpeller();
    }
    return () => {
      voiceSpellerRef.current?.stop();
    };
  }, []);

  // Timer handler for Timed Bee
  useEffect(() => {
    if (isConfiguring || isSubmitted || isEliminated || isVictory) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    if (beeMode === 'timed') {
      setTimeLeft(timerDuration);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimeExpired();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [wordIndex, isConfiguring, isSubmitted, isEliminated, isVictory, beeMode]);

  const handleTimeExpired = () => {
    if (!currentWord || isSubmitted) return;
    soundEffects.playBeeBell();
    const timeSpent = timerDuration * 1000;
    const record = {
      word: currentWord.word,
      userSpelling: '[timeout]',
      isCorrect: false,
      timeMs: timeSpent,
    };
    setResults((prev) => [...prev, record]);
    onWordAttempted?.({
      word: currentWord,
      userSpelling: '[timeout]',
      isCorrect: false,
      timeMs: timeSpent,
    });
    setIsSubmitted(true);
    setIsEliminated(true);
    setHostDialogue(`Time is up! The correct spelling was ${currentWord.word.toUpperCase()}.`);
    if (profile.soundEnabled) {
      speakWord(`Time is up. The word was ${currentWord.word}.`);
    }
  };

  const startBee = () => {
    // Filter words according to configuration
    let pool =
      selectedDifficulty === 'all'
        ? allWords
        : allWords.filter((w) => w.difficulty === selectedDifficulty);
    if (pool.length < Math.min(15, stageWordCount)) {
      pool = allWords;
    }
    // Shuffle pool
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, stageWordCount);
    setActiveBeeWords(shuffled);
    setWordIndex(0);
    setRoundNumber(1);
    setResults([]);
    setIsConfiguring(false);
    setIsEliminated(false);
    setIsVictory(false);
    sessionStartTime.current = Date.now();
  };

  // Announce word when it changes
  useEffect(() => {
    if (isConfiguring || !currentWord) return;
    setUserInput('');
    setIsSubmitted(false);
    setShowDefinition(false);
    setShowSentence(false);
    setShowOrigin(false);
    setShowPos(false);
    wordStartTime.current = Date.now();

    const spellerName = profile.name || 'Speller';
    const announcement = formatPersonalizedWordPrompt(profile, currentWord.word);
    setHostDialogue(`"${spellerName}, please listen carefully and spell your word."`);

    const timer = setTimeout(() => {
      if (profile.soundEnabled) {
        speakWord(announcement, { rate: profile.speechRate });
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [wordIndex, isConfiguring, currentWord, profile.name, profile.spokenName, profile.soundEnabled, profile.speechRate]);

  // Host inquiry buttons (US Standard Merriam-Webster)
  const askRepeat = () => {
    if (!currentWord) return;
    setHostDialogue(`"The pronouncer repeats the word according to General American US standard. Listen carefully."`);
    speakWord(currentWord.word, { mode: 'standard', rate: profile.speechRate });
  };

  const askSlowPronunciation = () => {
    if (!currentWord) return;
    setHostDialogue(`"The pronouncer enunciates slowly at 0.65x speed. Listen carefully."`);
    speakWord(currentWord.word, { mode: 'slow' });
  };

  const askSyllables = () => {
    if (!currentWord) return;
    setHostDialogue(`"The pronouncer segments each syllable clearly. Listen carefully."`);
    speakWord(currentWord.word, { mode: 'syllabic' });
  };

  const askDefinition = () => {
    if (!currentWord) return;
    setShowDefinition(true);
    setHostDialogue(`Definition: "${maskWordInText(currentWord.definition, currentWord.word)}"`);
    speakWord(`The definition is: ${currentWord.definition}`);
  };

  const askSentence = () => {
    if (!currentWord) return;
    setShowSentence(true);
    setHostDialogue(`Sentence: "${maskWordInText(currentWord.exampleSentence, currentWord.word)}"`);
    speakWord(`Sentence: ${currentWord.exampleSentence}`);
  };

  const askOrigin = () => {
    if (!currentWord) return;
    setShowOrigin(true);
    setHostDialogue(`Language of origin: "${maskWordInText(currentWord.etymology, currentWord.word)}"`);
    speakWord(`This word comes from: ${currentWord.etymology}`);
  };

  const askPos = () => {
    if (!currentWord) return;
    setShowPos(true);
    setHostDialogue(`Part of speech: "${currentWord.pos}"`);
    speakWord(`The part of speech is: ${currentWord.pos}`);
  };

  const toggleVoiceMode = () => {
    if (!voiceSpellerRef.current) return;
    if (isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    } else {
      setIsVoiceActive(true);
      voiceSpellerRef.current.start((letters) => {
        setUserInput(letters);
      });
    }
  };

  const handleSkipWord = () => {
    if (isSubmitted) {
      handleNextWordOrFinish();
      return;
    }
    if (!currentWord) return;
    if (voiceSpellerRef.current && isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
    }
    const cleanInput = userInput.trim() ? userInput.trim().toLowerCase() : '[passed]';
    setIsSubmitted(true);
    setResults((prev) => [
      ...prev,
      {
        word: currentWord.word,
        userSpelling: cleanInput,
        isCorrect: false,
        timeMs: Date.now() - wordStartTime.current,
      },
    ]);
    if (profile.soundEnabled) soundEffects.playBeeBell();
    setHostDialogue(`"Word passed. The correct spelling was ${currentWord.word.toUpperCase()}."`);
    if (beeMode === 'competition' || beeMode === 'survival') {
      setIsEliminated(true);
    }
  };

  // Keyboard navigation & shortcuts handler for mouse-free contest participation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isConfiguring) return;

      // 1. Toggle voice vs type mode: Alt+V, Alt+M, or F2
      if ((e.altKey && (e.key === 'v' || e.key === 'V' || e.key === 'm' || e.key === 'M')) || e.key === 'F2') {
        e.preventDefault();
        toggleVoiceMode();
        return;
      }

      // 2. Advance to next word when submitted
      if (isSubmitted) {
        if (e.key === 'Enter' || e.code === 'Space' || e.key === 'ArrowRight') {
          e.preventDefault();
          handleNextWordOrFinish();
          return;
        }
      }

      // 3. Skip word when unsubmitted: Tab or Escape
      if (!isSubmitted) {
        if (e.key === 'Tab' || e.key === 'Escape') {
          e.preventDefault();
          handleSkipWord();
          return;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isConfiguring, isSubmitted, isVoiceActive, currentWord, isEliminated, wordIndex, activeBeeWords, userInput]);

  // Focus input automatically on every new word
  useEffect(() => {
    if (!isConfiguring && !isSubmitted) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [wordIndex, isConfiguring, isSubmitted]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSubmitted || !userInput.trim() || !currentWord) return;

    if (voiceSpellerRef.current && isVoiceActive) {
      voiceSpellerRef.current.stop();
      setIsVoiceActive(false);
    }

    const cleanInput = userInput.trim().toLowerCase();
    const correct = cleanInput === currentWord.word.toLowerCase();
    const timeSpent = Date.now() - wordStartTime.current;

    setIsSubmitted(true);

    const record = {
      word: currentWord.word,
      userSpelling: cleanInput,
      isCorrect: correct,
      timeMs: timeSpent,
    };
    setResults((prev) => [...prev, record]);
    onWordAttempted?.({
      word: currentWord,
      userSpelling: cleanInput,
      isCorrect: correct,
      timeMs: timeSpent,
    });

    if (correct) {
      if (profile.soundEnabled) {
        soundEffects.playCorrectSound();
        const spokenName = getSpokenSpellerName(profile);
        setTimeout(() => {
          speakWord(`That is correct, ${spokenName}!`, { rate: profile.speechRate });
        }, 350);
      }
      const spellerName = profile.name || 'Speller';
      setHostDialogue(`"That is correct, ${spellerName}! ${currentWord.word.toUpperCase()}!"`);
    } else {
      if (profile.soundEnabled) {
        soundEffects.playBeeBell(); // Authentic Scripps elimination bell!
      }
      setHostDialogue(
        `"That is incorrect. The correct spelling of ${currentWord.word.toUpperCase()} is ${currentWord.word
          .toUpperCase()
          .split('')
          .join('-')}."`
      );

      // In Competition & Survival Bee, a mistake eliminates the speller!
      if (beeMode === 'competition' || beeMode === 'survival') {
        setIsEliminated(true);
      }
    }
  };

  const handleNextWordOrFinish = () => {
    if (isEliminated) {
      finishAndSave();
      return;
    }

    if (wordIndex + 1 < activeBeeWords.length) {
      // Check if moving to next round
      if ((wordIndex + 1) % 5 === 0) {
        setRoundNumber((r) => r + 1);
      }
      setWordIndex((i) => i + 1);
    } else {
      // Speller won the bee!
      setIsVictory(true);
      soundEffects.playFanfare();
    }
  };

  const finishAndSave = () => {
    const totalTimeSec = Math.round((Date.now() - sessionStartTime.current) / 1000);
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = results.length > 0 ? Math.round((correctCount / results.length) * 100) : 0;

    onFinishBee({
      mode: 'bee',
      totalWords: results.length,
      correctWords: correctCount,
      accuracy,
      timeSpentSec: totalTimeSec,
      beeRoundReached: roundNumber,
      details: results,
    });
  };

  // CONFIGURATION SCREEN
  if (isConfiguring) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto bg-amber-500 text-white rounded-3xl flex items-center justify-center shadow-lg shadow-amber-500/30 mb-3">
            <Trophy className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white">
            {stageLabel || 'Official Spelling Bee Simulator'}
          </h1>
          <p className="text-sm text-[#B5B5B5] mt-1 max-w-md mx-auto">
            {stageLabel
              ? `Active Word Pool: ${allWords.length.toLocaleString()} official words. Step up to the microphone, ask the pronouncer questions, and spell under official bee conditions.`
              : 'Experience the real Scripps stage atmosphere! Step up to the microphone, ask the pronouncer questions, and spell under official bee conditions.'}
          </p>
          {/* Auto-Save & Personalized Account Pill */}
          <div className="mt-4 inline-flex flex-wrap items-center justify-center gap-2">
            {cloudUserEmail ? (
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs font-semibold">
                {isAdmin ? (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#FFA05C]" />
                ) : (
                  <Cloud className="w-3.5 h-3.5" />
                )}
                <span>
                  Auto-Saving to Cloud · {cloudUserEmail}
                  {isAdmin ? ' (Admin)' : ' (Personal)'}
                </span>
              </span>
            ) : (
              onSignInWithGoogle && (
                <button
                  type="button"
                  onClick={onSignInWithGoogle}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white text-slate-900 hover:bg-amber-50 text-xs font-bold shadow-sm transition-all cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Sign in with Google for Personal Cloud Auto-Save</span>
                </button>
              )
            )}
          </div>
        </div>

        <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-md space-y-6">
          {/* Select Mode */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              1. Competition Format
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setBeeMode('competition')}
                className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                  beeMode === 'competition'
                    ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 text-sm">Competition Bee</span>
                  <Trophy className="w-4 h-4 text-amber-500" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Real bee rules. One mistake rings the bell and eliminates the speller.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBeeMode('practice')}
                className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                  beeMode === 'practice'
                    ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 text-sm">Practice Bee</span>
                  <Shield className="w-4 h-4 text-emerald-500" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  No elimination. Complete all rounds with host guidance and learning notes.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBeeMode('survival')}
                className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                  beeMode === 'survival'
                    ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 text-sm">Survival Gauntlet</span>
                  <Flame className="w-4 h-4 text-orange-500" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Continuous sudden death. How many consecutive words can you master?
                </p>
              </button>

              <button
                type="button"
                onClick={() => setBeeMode('timed')}
                className={`p-4 rounded-2xl text-left border-2 transition-all cursor-pointer ${
                  beeMode === 'timed'
                    ? 'border-amber-500 bg-amber-50/70 shadow-xs'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-slate-900 text-sm">Timed Pressure Bee</span>
                  <Clock className="w-4 h-4 text-indigo-500" />
                </div>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Strict countdown timer (30s-60s) per word to practice composure under pressure.
                </p>
              </button>
            </div>
          </div>

          {/* Difficulty Tier */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              2. Round Difficulty Tier
            </label>
            <div className="grid grid-cols-5 gap-2">
              {(['all', 'beginner', 'intermediate', 'advanced', 'expert'] as const).map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setSelectedDifficulty(d)}
                  className={`py-2.5 px-2 rounded-xl text-xs font-bold capitalize border-2 transition-all cursor-pointer ${
                    selectedDifficulty === d
                      ? 'border-amber-500 bg-amber-500 text-white shadow-xs'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  {d === 'all' ? 'All Tiers' : d}
                </button>
              ))}
            </div>
          </div>

          {/* Stage Word Count */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              3. Stage Round Length
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[15, 25, 50, 100].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setStageWordCount(count)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                    stageWordCount === count
                      ? 'border-amber-500 bg-amber-50 text-amber-800'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700'
                  }`}
                >
                  {count} Words
                </button>
              ))}
            </div>
          </div>

          {/* Timed duration if timed bee */}
          {beeMode === 'timed' && (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                Time Limit per Word: <span className="text-amber-700">{timerDuration} seconds</span>
              </label>
              <input
                type="range"
                min="15"
                max="60"
                step="5"
                value={timerDuration}
                onChange={(e) => setTimerDuration(Number(e.target.value))}
                className="w-full accent-amber-500"
              />
            </div>
          )}

          {/* Action buttons */}
          <div className="pt-4 flex items-center justify-between gap-3">
            <button
              onClick={onExit}
              className="px-5 py-3 rounded-xl border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              onClick={startBee}
              className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-white font-bold text-base rounded-2xl shadow-lg shadow-amber-500/30 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Trophy className="w-5 h-5" />
              <span>Step Up to the Podium</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // VICTORY SCREEN
  if (isVictory) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center animate-in zoom-in-95 duration-500">
        <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-amber-400 to-yellow-300 rounded-3xl flex items-center justify-center text-5xl shadow-xl shadow-amber-500/40 mb-6">
          🏆
        </div>
        <span className="text-xs font-bold tracking-widest text-amber-400 uppercase">
          Scripps Simulator Champion
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-white mt-1">
          Incredible Victory, {profile.name || 'Champion'}! 🎉
        </h1>
        <p className="text-base text-[#B5B5B5] mt-2 max-w-lg mx-auto">
          You mastered all {activeBeeWords.length} competition words without elimination and took home the championship trophy!
        </p>

        {/* Certificate Card */}
        <div className="my-8 p-6 bg-gradient-to-b from-amber-50 to-white rounded-3xl border-2 border-amber-300 shadow-md max-w-md mx-auto text-center">
          <Award className="w-10 h-10 text-amber-500 mx-auto mb-2" />
          <h3 className="font-display font-bold text-xl text-amber-900">Spelling Bee Champion</h3>
          <p className="text-xs text-amber-700 mt-0.5">Awarded to</p>
          <div className="text-2xl font-extrabold text-slate-900 my-2 font-display">
            {profile.name || 'Champion Speller'}
          </div>
          <p className="text-xs text-slate-600">
            For outstanding vocabulary, poise under pressure, and spelling accuracy.
          </p>
          <div className="mt-4 pt-3 border-t border-amber-200 flex justify-around text-xs font-semibold text-slate-700">
            <div>
              <span className="text-slate-400 block text-[10px]">Words</span>
              {activeBeeWords.length} / {activeBeeWords.length}
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Accuracy</span>
              100%
            </div>
            <div>
              <span className="text-slate-400 block text-[10px]">Difficulty</span>
              <span className="capitalize">{selectedDifficulty}</span>
            </div>
          </div>
        </div>

        <button
          onClick={finishAndSave}
          className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl shadow-lg shadow-amber-500/30 transition-all cursor-pointer"
        >
          Collect XP & Save Record
        </button>
      </div>
    );
  }

  // ELIMINATION SCREEN
  if (isEliminated) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center animate-in fade-in duration-300">
        <div className="w-20 h-20 mx-auto bg-amber-100 rounded-3xl flex items-center justify-center text-4xl mb-4 border border-amber-300">
          🔔
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
          The Bell Has Rung!
        </h2>
        <p className="text-sm text-[#B5B5B5] mt-2">
          "That was a great round, {profile.name || 'Champion'}! Even the greatest national champions miss words when they stretch their skills."
        </p>

        <div className="my-6 p-5 bg-white rounded-2xl border border-slate-200 text-left shadow-xs">
          <div className="text-xs font-semibold text-slate-500 mb-1">Target Word:</div>
          <div className="text-2xl font-bold font-mono text-amber-800 uppercase tracking-wider mb-2">
            {currentWord?.word}
          </div>
          <div className="text-xs text-slate-600 italic mb-2">
            [{currentWord?.diacritic}] · {currentWord?.pos}
          </div>
          <p className="text-xs text-slate-700 mb-2">{currentWord?.definition}</p>
          <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900">
            <span className="font-bold">Coach Note: </span>
            {currentWord?.spellingTrap || 'Added to your "Words to Master" review queue!'}
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <button
            onClick={startBee}
            className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-xl text-sm transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={finishAndSave}
            className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-sm shadow-md shadow-amber-500/25 transition-all"
          >
            Review Performance
          </button>
        </div>
      </div>
    );
  }

  // ACTIVE BEE STAGE
  return (
    <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8">
      {/* Contest Banner & Podium Header */}
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center font-bold text-sm shadow-xs">
            R{roundNumber}
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Round {roundNumber} · Word {wordIndex + 1} of {activeBeeWords.length}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#A5A5A5] capitalize">
              <span>{beeMode.replace('-', ' ')} Bee ({selectedDifficulty === 'all' ? 'All Tiers' : selectedDifficulty})</span>
              {cloudUserEmail ? (
                <span className="normal-case inline-flex items-center gap-1 text-emerald-400 font-semibold">
                  · <Cloud className="w-3 h-3" /> Auto-Saving ({cloudUserEmail})
                </span>
              ) : (
                <span className="normal-case text-amber-400">· Local Auto-Save</span>
              )}
            </div>
          </div>
        </div>

        {/* Timed Bee Countdown */}
        {beeMode === 'timed' && (
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold text-sm border ${
              timeLeft <= 10
                ? 'bg-rose-50 border-rose-300 text-rose-700 animate-pulse'
                : 'bg-indigo-50 border-indigo-200 text-indigo-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            <span>{timeLeft}s</span>
          </div>
        )}

        <button
          onClick={onExit}
          className="text-xs font-semibold text-white/80 hover:text-white px-3 py-1.5 rounded-lg border border-white/15 hover:bg-white/10 cursor-pointer"
        >
          Exit Bee
        </button>
      </div>

      {/* Host Stage Card */}
      <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-md">
        
        {/* Host Avatar & Spoken Dialogue */}
        <div className="flex items-start gap-4 mb-6 p-4 bg-amber-50/70 rounded-2xl border border-amber-200/80">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-2xl shadow-xs shrink-0">
            🎙️
          </div>
          <div className="flex-1">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wide">
              Official Pronouncer
            </span>
            <p className="text-base sm:text-lg font-semibold text-slate-900 mt-0.5 leading-snug">
              {hostDialogue || `"${profile.name || 'Speller'}, please listen carefully and spell your word."`}
            </p>
          </div>
        </div>

        {/* Pronounce Again Prominent */}
        <div className="flex flex-wrap items-center justify-center gap-3 my-4">
          <button
            onClick={askRepeat}
            className="px-5 py-3 bg-amber-500 hover:bg-amber-600 active:scale-95 text-white font-bold rounded-2xl shadow-md shadow-amber-500/25 flex items-center gap-2 transition-all cursor-pointer text-xs sm:text-sm"
          >
            <Volume2 className="w-5 h-5 animate-pulse" />
            <span>Pronounce (US Standard)</span>
          </button>
          <button
            onClick={askSlowPronunciation}
            className="px-4 py-3 bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold rounded-2xl flex items-center gap-1.5 transition-colors text-xs sm:text-sm cursor-pointer"
          >
            <Volume1 className="w-4 h-4 text-amber-700" />
            <span>Slowly</span>
          </button>
          <button
            onClick={askSyllables}
            className="px-4 py-3 bg-amber-100 hover:bg-amber-200 text-amber-900 font-semibold rounded-2xl flex items-center gap-1.5 transition-colors text-xs sm:text-sm cursor-pointer"
          >
            <Volume2 className="w-4 h-4 text-amber-700" />
            <span>Syllables</span>
          </button>
        </div>

        {/* Official Speller Inquiries Toolbar */}
        <div className="my-6 pt-4 border-t border-slate-100">
          <p className="text-xs font-semibold text-slate-500 mb-2 text-center">
            Official Questions to the Pronouncer
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={askDefinition}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showDefinition
                  ? 'bg-blue-50 border-blue-300 text-blue-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 text-blue-500" />
              "What is the definition?"
            </button>

            <button
              onClick={askSentence}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showSentence
                  ? 'bg-purple-50 border-purple-300 text-purple-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-purple-500" />
              "Can you use it in a sentence?"
            </button>

            <button
              onClick={askOrigin}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showOrigin
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              "What is the language of origin?"
            </button>

            <button
              onClick={askPos}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                showPos
                  ? 'bg-amber-50 border-amber-300 text-amber-800'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <span className="font-mono font-bold text-amber-600">POS</span>
              "What is the part of speech?"
            </button>
          </div>
        </div>

        {/* Official Spelling Submission Podium */}
        {!isSubmitted ? (
          <div>
            <form onSubmit={handleSubmit} className="mt-4 flex flex-col sm:flex-row gap-3">
              <input
                ref={inputRef}
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value.toLowerCase())}
                onKeyDown={(e) => {
                  if (e.key === 'Tab' || e.key === 'Escape') {
                    e.preventDefault();
                    handleSkipWord();
                  }
                }}
                placeholder="Spell the word here..."
                autoFocus
                autoComplete="off"
                spellCheck="false"
                className="flex-1 px-4 py-3.5 text-lg font-bold font-mono text-slate-900 bg-slate-50 border-2 border-slate-300 rounded-2xl focus:border-amber-500 focus:bg-white focus:outline-hidden transition-all"
              />

              {isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={toggleVoiceMode}
                  className={`px-4 py-3.5 rounded-2xl font-semibold flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                    isVoiceActive
                      ? 'bg-rose-500 text-white border-rose-600 animate-pulse'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border-slate-300'
                  }`}
                  title="Switch between Voice and Type (Shortcut: Alt+V or F2)"
                >
                  {isVoiceActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-amber-600" />}
                  <span className="text-xs hidden sm:inline">{isVoiceActive ? 'Listening...' : 'Voice Spell'}</span>
                  <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/70 border border-slate-300 text-slate-600 font-bold">
                    Alt+V
                  </kbd>
                </button>
              )}

              <button
                type="button"
                onClick={handleSkipWord}
                className="px-4 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-2xl border border-slate-300 flex items-center justify-center gap-1.5 transition-all text-sm cursor-pointer"
                title="Pass this word (Shortcut: Tab or Esc)"
              >
                <span>Pass</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold bg-white border border-slate-300 rounded text-slate-500">
                  Tab
                </kbd>
              </button>

              <button
                type="submit"
                disabled={!userInput.trim()}
                className="px-8 py-3.5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 disabled:opacity-50 text-white font-bold rounded-2xl shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer"
                title="Submit spelling (Shortcut: Enter)"
              >
                <span>Submit Spelling</span>
                <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono font-bold bg-black/20 rounded text-white">
                  Enter ↵
                </kbd>
              </button>
            </form>
          </div>
        ) : (
          /* Submission Feedback */
          <div className="mt-4 pt-4 border-t border-slate-100 text-center animate-in fade-in duration-300">
            {userInput.trim().toLowerCase() === currentWord.word.toLowerCase() ? (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-900 mb-4">
                <div className="flex items-center justify-center gap-2 text-xl font-bold text-emerald-700">
                  <CheckCircle2 className="w-6 h-6" />
                  <span>Correct! Advances to Next Round!</span>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-rose-50 rounded-2xl border border-rose-200 text-rose-900 mb-4">
                <div className="flex items-center justify-center gap-2 text-xl font-bold text-rose-700">
                  <AlertTriangle className="w-6 h-6" />
                  <span>Incorrect Spelling</span>
                </div>
                <p className="text-sm mt-1">
                  Correct: <span className="font-mono font-bold uppercase">{currentWord.word}</span>
                </p>
              </div>
            )}

            <button
              onClick={handleNextWordOrFinish}
              className="px-8 py-3.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl shadow-md shadow-amber-500/25 flex items-center gap-2 mx-auto transition-all cursor-pointer"
              title="Continue to next round (Shortcut: Enter)"
            >
              <span>Continue Contest</span>
              <kbd className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-black/20 rounded text-white">
                Enter ↵
              </kbd>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Keyboard Shortcuts Helper */}
      <div className="mt-4 text-center text-xs text-slate-500">
        Keyboard: <kbd className="px-1.5 py-0.5 bg-slate-200 rounded font-mono text-[11px] font-bold text-slate-700">Enter</kbd> to submit/continue · <kbd className="px-1.5 py-0.5 bg-slate-200 rounded font-mono text-[11px] font-bold text-slate-700">Tab</kbd> / <kbd className="px-1.5 py-0.5 bg-slate-200 rounded font-mono text-[11px] font-bold text-slate-700">Esc</kbd> to pass · <kbd className="px-1.5 py-0.5 bg-slate-200 rounded font-mono text-[11px] font-bold text-slate-700">Alt+V</kbd> to toggle voice
      </div>
    </div>
  );
};
