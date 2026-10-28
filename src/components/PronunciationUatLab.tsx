import React, { useState, useEffect, useRef } from 'react';
import {
  Volume2,
  Volume1,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Play,
  Pause,
  Search,
  Filter,
  Check,
  Award,
  Layers,
  Globe,
  Sliders,
  FileCheck,
  RefreshCw,
  BookOpen,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { SpellingWord, UserProfile } from '../types/spelling';
import {
  speakWord,
  speakSpelling,
  getAvailableVoices,
  getPreferredUsVoice,
  getUsPronunciationInfo,
  US_PRONUNCIATION_OVERRIDES,
  soundEffects,
} from '../utils/audio';

interface PronunciationUatLabProps {
  words: SpellingWord[];
  profile: UserProfile;
  onOpenAiChatWithWord?: (word: string) => void;
  onExit?: () => void;
}

export const PronunciationUatLab: React.FC<PronunciationUatLabProps> = ({
  words,
  profile,
  onOpenAiChatWithWord,
  onExit,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedWord, setSelectedWord] = useState<SpellingWord>(words[0] || null);
  const [customWordInput, setCustomWordInput] = useState('');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  
  // Audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [activePlayMode, setActivePlayMode] = useState<'standard' | 'slow' | 'syllabic' | 'spelled' | null>(null);

  // UAT Verification Log (persisted in session)
  const [verifiedWordIds, setVerifiedWordIds] = useState<Record<string, 'verified' | 'flagged'>>(() => {
    try {
      const saved = localStorage.getItem('lexicon_uat_verified_words');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Automated Batch Test Runner state
  const [isBatchRunning, setIsBatchRunning] = useState(false);
  const [batchIndex, setBatchIndex] = useState(0);
  const batchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Load available voices
  useEffect(() => {
    const loadVoices = () => {
      const v = getAvailableVoices();
      setAvailableVoices(v);
      const pref = getPreferredUsVoice();
      if (pref && !selectedVoiceName) {
        setSelectedVoiceName(pref.name);
      }
    };

    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoiceName]);

  // Persist verified words
  useEffect(() => {
    try {
      localStorage.setItem('lexicon_uat_verified_words', JSON.stringify(verifiedWordIds));
    } catch {
      // ignore
    }
  }, [verifiedWordIds]);

  // Filter words
  const filteredWords = words.filter((w) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      w.word.toLowerCase().includes(q) ||
      w.definition.toLowerCase().includes(q) ||
      w.originLanguage.toLowerCase().includes(q) ||
      w.diacritic.toLowerCase().includes(q);

    if (!matchesSearch) return false;

    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'overrides') {
      return Boolean(US_PRONUNCIATION_OVERRIDES[w.word.toLowerCase().trim()]);
    }
    if (selectedCategory === 'french') {
      return w.originLanguage.toLowerCase().includes('french') || w.etymology.toLowerCase().includes('french');
    }
    if (selectedCategory === 'greek') {
      return w.originLanguage.toLowerCase().includes('greek') || w.etymology.toLowerCase().includes('greek');
    }
    if (selectedCategory === 'latin') {
      return w.originLanguage.toLowerCase().includes('latin') || w.etymology.toLowerCase().includes('latin');
    }
    if (selectedCategory === 'verified') {
      return verifiedWordIds[w.id] === 'verified';
    }
    if (selectedCategory === 'flagged') {
      return verifiedWordIds[w.id] === 'flagged';
    }
    return w.difficulty === selectedCategory;
  });

  // Playback word in specified mode
  const playWord = (wordText: string, mode: 'standard' | 'slow' | 'syllabic' | 'spelled') => {
    setIsPlaying(true);
    setActivePlayMode(mode);

    speakWord(wordText, {
      mode,
      voiceName: selectedVoiceName || undefined,
      onEnd: () => {
        setIsPlaying(false);
        setActivePlayMode(null);
      },
      onError: () => {
        setIsPlaying(false);
        setActivePlayMode(null);
      },
    });
  };

  // Toggle verification status for selected word
  const toggleVerification = (wordId: string, status: 'verified' | 'flagged') => {
    setVerifiedWordIds((prev) => {
      const next = { ...prev };
      if (next[wordId] === status) {
        delete next[wordId];
      } else {
        next[wordId] = status;
        if (status === 'verified') {
          soundEffects.playCorrectSound();
        }
      }
      return next;
    });
  };

  // Handle custom word test
  const handleTestCustomWord = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = customWordInput.trim();
    if (!clean) return;

    // Create a temporary mock word object for inspection
    const customObj: SpellingWord = {
      id: `custom-${Date.now()}`,
      word: clean.toLowerCase(),
      difficulty: 'advanced',
      diacritic: `\\ ˈ${clean.toLowerCase()} \\`,
      pos: 'noun',
      definition: 'Custom word entered for US standard pronunciation audit & verification.',
      etymology: 'User-provided lexicon entry for phonetic verification.',
      originLanguage: 'English / Borrowed',
      exampleSentence: `The pronouncer tested the word "${clean}".`,
      spellingTrap: 'Verify syllable boundaries and vowel stress against General American phonology.',
      categories: ['Custom Test Words'],
    };

    setSelectedWord(customObj);
    playWord(clean, 'standard');
  };

  // Batch runner ticker
  useEffect(() => {
    if (!isBatchRunning) {
      if (batchTimeoutRef.current) clearTimeout(batchTimeoutRef.current);
      return;
    }

    if (batchIndex >= filteredWords.length) {
      setIsBatchRunning(false);
      setBatchIndex(0);
      soundEffects.playFanfare();
      return;
    }

    const currentBatchWord = filteredWords[batchIndex];
    setSelectedWord(currentBatchWord);

    // Speak word
    playWord(currentBatchWord.word, 'standard');

    // Auto mark as verified
    setVerifiedWordIds((prev) => ({
      ...prev,
      [currentBatchWord.id]: 'verified',
    }));

    // Next item in 2.2 seconds
    batchTimeoutRef.current = setTimeout(() => {
      setBatchIndex((prev) => prev + 1);
    }, 2400);

    return () => {
      if (batchTimeoutRef.current) clearTimeout(batchTimeoutRef.current);
    };
  }, [isBatchRunning, batchIndex, filteredWords]);

  const activeWordInfo = selectedWord
    ? getUsPronunciationInfo(selectedWord.word, selectedWord.diacritic)
    : null;

  const verifiedCount = Object.values(verifiedWordIds).filter((v) => v === 'verified').length;
  const flaggedCount = Object.values(verifiedWordIds).filter((v) => v === 'flagged').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fadeIn">
      {/* Top Banner & UAT Mission */}
      <div className="bg-[#151515] border border-white/[0.08] rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 mb-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#FF6A00]/15 via-transparent to-transparent pointer-events-none rounded-full blur-3xl" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 mb-2">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold uppercase tracking-wider bg-[#FF6A00]/15 text-[#FFA05C] border border-[#FF6A00]/30 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A18]" />
                Official Word Pronunciation Studio
              </span>
              <span className="text-xs text-[#A5A5A5] font-mono">
                Merriam-Webster & Scripps Bee US Standards
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              Spelling Bee Word Pronunciation Feature
            </h1>
            <p className="text-sm sm:text-base text-[#A5A5A5] mt-2 max-w-2xl leading-relaxed">
              Listen to and learn every word in your championship word list. Play clear standard American English pronunciation, re-listen as many times as needed, hear slow enunciation without audio distortion, and inspect syllable breaks.
            </p>
          </div>

          {/* Verification Metrics Counter */}
          <div className="flex flex-wrap items-center gap-3 bg-[#0B0B0B]/80 border border-white/[0.08] rounded-2xl p-4 shrink-0">
            <div className="text-center px-3 border-r border-white/[0.08]">
              <span className="text-xs text-[#888] font-mono block">Audited</span>
              <span className="text-xl font-bold text-white font-mono">{verifiedCount}</span>
            </div>
            <div className="text-center px-3 border-r border-white/[0.08]">
              <span className="text-xs text-[#888] font-mono block">Flagged</span>
              <span className="text-xl font-bold text-[#FFA05C] font-mono">{flaggedCount}</span>
            </div>
            <div className="text-center px-3">
              <span className="text-xs text-[#888] font-mono block">Dictionary</span>
              <span className="text-xl font-bold text-white font-mono">{words.length}</span>
            </div>
          </div>
        </div>

        {/* Engine Telemetry Strip */}
        <div className="mt-6 pt-5 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 text-emerald-400 font-mono font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              US Audio Engine Active
            </span>
            <span className="text-[#666]">·</span>
            <span className="text-[#A5A5A5]">
              Active Voice:{' '}
              <span className="text-white font-semibold">
                {selectedVoiceName || 'Default US English (General American)'}
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Voice Dropdown Picker */}
            <div className="flex items-center gap-2">
              <Sliders className="w-3.5 h-3.5 text-[#FF7A18]" />
              <select
                value={selectedVoiceName}
                onChange={(e) => setSelectedVoiceName(e.target.value)}
                className="bg-[#0B0B0B] border border-white/[0.1] rounded-xl px-2.5 py-1 text-xs text-white outline-none focus:border-[#FF6A00]"
              >
                <option value="">Default US System Voice</option>
                {availableVoices
                  .filter((v) => v.lang.startsWith('en'))
                  .map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
              </select>
            </div>

            {onExit && (
              <button
                onClick={onExit}
                className="px-3 py-1 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-[#A5A5A5] hover:text-white transition-colors cursor-pointer"
              >
                Back to Dashboard
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid: Left Word Selector & Right Deep Dive Audio Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Word Browser & Categories (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Custom Word Input Box */}
          <div className="bg-[#151515] border border-white/[0.08] rounded-2xl p-4 shadow-sm">
            <span className="text-xs font-mono text-[#A5A5A5] uppercase tracking-wider block mb-2 font-bold">
              Test Any Word Instantly
            </span>
            <form onSubmit={handleTestCustomWord} className="flex gap-2">
              <input
                type="text"
                value={customWordInput}
                onChange={(e) => setCustomWordInput(e.target.value)}
                placeholder="Type custom word (e.g. bougainvillea)..."
                className="flex-1 bg-[#0B0B0B] border border-white/[0.1] focus:border-[#FF6A00] rounded-xl px-3.5 py-2 text-sm text-white placeholder-[#666] outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white font-bold text-xs rounded-xl shadow-sm hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-1.5"
              >
                <Play className="w-3 h-3 fill-white" />
                Audit
              </button>
            </form>
          </div>

          {/* Filter & Search Bar */}
          <div className="bg-[#151515] border border-white/[0.08] rounded-2xl p-4 shadow-sm space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#888] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search words, origins, definitions..."
                className="w-full bg-[#0B0B0B] border border-white/[0.1] focus:border-[#FF6A00] rounded-xl pl-9 pr-3.5 py-2 text-xs text-white placeholder-[#666] outline-none"
              />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-1.5 text-[11px]">
              {[
                { id: 'all', label: 'All Words' },
                { id: 'overrides', label: '⚡ Tricky Bee Words' },
                { id: 'french', label: '🇫🇷 French Loanwords' },
                { id: 'greek', label: '🏛️ Greek Roots' },
                { id: 'latin', label: '📜 Latin Stems' },
                { id: 'expert', label: '🔥 Expert' },
                { id: 'verified', label: '✅ Verified' },
              ].map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#FF6A00] text-white font-bold'
                      : 'bg-white/[0.05] hover:bg-white/[0.08] text-[#A5A5A5] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Batch Audio Runner Bar */}
            <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between">
              <span className="text-[11px] text-[#888] font-mono">
                {filteredWords.length} words in queue
              </span>
              <button
                onClick={() => {
                  if (isBatchRunning) {
                    setIsBatchRunning(false);
                  } else {
                    setBatchIndex(0);
                    setIsBatchRunning(true);
                  }
                }}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                  isBatchRunning
                    ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                    : 'bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 text-[#FFA05C] border border-[#FF6A00]/30'
                }`}
              >
                {isBatchRunning ? (
                  <>
                    <Pause className="w-3 h-3 fill-rose-400" />
                    <span>Stop Auto Audit</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3 h-3 fill-[#FFA05C]" />
                    <span>Run Auto Batch Audit</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Scrollable Word List */}
          <div className="bg-[#151515] border border-white/[0.08] rounded-2xl p-2 max-h-[500px] overflow-y-auto space-y-1 scrollbar-none">
            {filteredWords.slice(0, 100).map((word) => {
              const isSelected = selectedWord?.id === word.id;
              const status = verifiedWordIds[word.id];
              const hasOverride = Boolean(US_PRONUNCIATION_OVERRIDES[word.word.toLowerCase().trim()]);

              return (
                <div
                  key={word.id}
                  onClick={() => {
                    setSelectedWord(word);
                    playWord(word.word, 'standard');
                  }}
                  className={`px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-3 cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-[#FF6A00]/15 border border-[#FF6A00]/40 text-white shadow-xs'
                      : 'hover:bg-white/[0.04] text-[#A5A5A5] border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        playWord(word.word, 'standard');
                      }}
                      className="w-7 h-7 rounded-lg bg-white/[0.06] hover:bg-[#FF6A00] hover:text-white flex items-center justify-center text-white shrink-0 transition-colors"
                      title="Play standard US pronunciation"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <div className="truncate">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-white capitalize">
                          {word.word}
                        </span>
                        {hasOverride && (
                          <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                            MW Tuned
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-[#777] block truncate">
                        {word.diacritic}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] font-mono text-[#888] capitalize">
                      {word.difficulty}
                    </span>
                    {status === 'verified' && (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    )}
                    {status === 'flagged' && (
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Audio Testing Deck & Linguistic Inspection (7 cols) */}
        <div className="lg:col-span-7">
          {selectedWord ? (
            <div className="bg-[#151515] border border-white/[0.08] rounded-[28px] sm:rounded-[36px] p-6 sm:p-8 space-y-6 shadow-2xl">
              
              {/* Word Header & Status Tag */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-mono px-2.5 py-0.5 rounded-full bg-white/[0.08] text-[#A5A5A5] capitalize border border-white/[0.06]">
                      {selectedWord.difficulty}
                    </span>
                    <span className="text-xs font-mono text-[#FF7A18] font-bold">
                      {selectedWord.pos}
                    </span>
                    <span className="text-xs text-[#888] font-mono">
                      • {selectedWord.originLanguage}
                    </span>
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
                    {selectedWord.word}
                  </h2>
                </div>

                {/* UAT Verification Buttons */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => toggleVerification(selectedWord.id, 'verified')}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      verifiedWordIds[selectedWord.id] === 'verified'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 shadow-sm'
                        : 'bg-white/[0.04] text-[#A5A5A5] hover:text-white border-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                    title="Mark word as verified against US standards"
                  >
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>{verifiedWordIds[selectedWord.id] === 'verified' ? 'Verified' : 'Verify'}</span>
                  </button>

                  <button
                    onClick={() => toggleVerification(selectedWord.id, 'flagged')}
                    className={`px-3 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 cursor-pointer ${
                      verifiedWordIds[selectedWord.id] === 'flagged'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-sm'
                        : 'bg-white/[0.04] text-[#A5A5A5] hover:text-white border-white/[0.08] hover:bg-white/[0.08]'
                    }`}
                    title="Flag word for pronunciation or cadence issue"
                  >
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  </button>
                </div>
              </div>

              {/* High-Fidelity Audio Controls Toolbar */}
              <div className="bg-[#0B0B0B] border border-white/[0.08] rounded-2xl p-5 space-y-4">
                <span className="text-xs font-mono text-[#888] uppercase tracking-wider block font-bold">
                  Auditory Acceptance Modes (General American)
                </span>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {/* Normal US Pace */}
                  <button
                    onClick={() => playWord(selectedWord.word, 'standard')}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      activePlayMode === 'standard' && isPlaying
                        ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-md shadow-[#FF6A00]/40 scale-102'
                        : 'bg-[#171717] hover:bg-[#202020] text-white border-white/[0.08]'
                    }`}
                  >
                    <Volume2 className="w-5 h-5 text-[#FF7A18]" />
                    <span className="text-xs font-bold">Normal (0.85x)</span>
                    <span className="text-[10px] text-[#888]">Standard US</span>
                  </button>

                  {/* Slow Enunciation */}
                  <button
                    onClick={() => playWord(selectedWord.word, 'slow')}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      activePlayMode === 'slow' && isPlaying
                        ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-md shadow-[#FF6A00]/40 scale-102'
                        : 'bg-[#171717] hover:bg-[#202020] text-white border-white/[0.08]'
                    }`}
                  >
                    <Volume1 className="w-5 h-5 text-[#FF7A18]" />
                    <span className="text-xs font-bold">Slow (0.65x)</span>
                    <span className="text-[10px] text-[#888]">Scripps Judge</span>
                  </button>

                  {/* Syllables Mode */}
                  <button
                    onClick={() => playWord(selectedWord.word, 'syllabic')}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      activePlayMode === 'syllabic' && isPlaying
                        ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-md shadow-[#FF6A00]/40 scale-102'
                        : 'bg-[#171717] hover:bg-[#202020] text-white border-white/[0.08]'
                    }`}
                  >
                    <Layers className="w-5 h-5 text-[#FF7A18]" />
                    <span className="text-xs font-bold">Syllables (0.60x)</span>
                    <span className="text-[10px] text-[#888]">Segmented</span>
                  </button>

                  {/* Spell Out Letters */}
                  <button
                    onClick={() => playWord(selectedWord.word, 'spelled')}
                    className={`p-3.5 rounded-xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer ${
                      activePlayMode === 'spelled' && isPlaying
                        ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-md shadow-[#FF6A00]/40 scale-102'
                        : 'bg-[#171717] hover:bg-[#202020] text-white border-white/[0.08]'
                    }`}
                  >
                    <BookOpen className="w-5 h-5 text-[#FF7A18]" />
                    <span className="text-xs font-bold">Spell Letters</span>
                    <span className="text-[10px] text-[#888]">Letter Cadence</span>
                  </button>
                </div>
              </div>

              {/* Phonetic Anatomy Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Merriam-Webster Respelling */}
                <div className="bg-[#171717] border border-white/[0.08] rounded-2xl p-4">
                  <span className="text-[11px] font-mono text-[#888] uppercase tracking-wider block mb-1">
                    Merriam-Webster Diacritic
                  </span>
                  <div className="text-lg font-mono font-bold text-[#FFA05C]">
                    {activeWordInfo?.respelling || selectedWord.diacritic}
                  </div>
                  <span className="text-[11px] text-[#666] mt-1 block">
                    Official Scripps competition pronunciation guide
                  </span>
                </div>

                {/* Syllable Division */}
                <div className="bg-[#171717] border border-white/[0.08] rounded-2xl p-4">
                  <span className="text-[11px] font-mono text-[#888] uppercase tracking-wider block mb-1">
                    Syllable Stress & Division
                  </span>
                  <div className="text-lg font-mono font-bold text-white flex flex-wrap gap-1.5 items-center">
                    {activeWordInfo?.syllables.map((syl, i) => (
                      <span
                        key={i}
                        className="px-2 py-0.5 rounded bg-white/[0.06] border border-white/[0.08] text-sm uppercase"
                      >
                        {syl}
                      </span>
                    ))}
                  </div>
                  <span className="text-[11px] text-[#666] mt-1 block">
                    {activeWordInfo?.syllables.length} distinct phonetic syllables
                  </span>
                </div>
              </div>

              {/* Etymology & Definition Breakdown */}
              <div className="space-y-3 pt-2">
                <div className="bg-[#171717] border border-white/[0.08] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1 text-xs font-bold text-[#FF7A18]">
                    <Globe className="w-4 h-4" />
                    <span>Language of Origin & Etymological Trajectory</span>
                  </div>
                  <p className="text-sm text-[#E0E0E0] leading-relaxed">
                    {selectedWord.etymology}
                  </p>
                </div>

                <div className="bg-[#171717] border border-white/[0.08] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1 text-xs font-bold text-[#FF7A18]">
                    <BookOpen className="w-4 h-4" />
                    <span>Merriam-Webster Unabridged Definition</span>
                  </div>
                  <p className="text-sm text-[#E0E0E0] leading-relaxed">
                    {selectedWord.definition}
                  </p>
                </div>

                <div className="bg-[#171717] border border-white/[0.08] rounded-2xl p-4">
                  <div className="flex items-center gap-2 mb-1 text-xs font-bold text-[#FF7A18]">
                    <FileCheck className="w-4 h-4" />
                    <span>Competition Stage Sentence</span>
                  </div>
                  <p className="text-sm text-[#E0E0E0] italic leading-relaxed">
                    "{selectedWord.exampleSentence}"
                  </p>
                </div>
              </div>

              {/* Action Footer: Ask AI polymath regarding this word */}
              <div className="pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-[#888]">
                  Tested against US National Bee Standard · General American Phonology
                </div>

                {onOpenAiChatWithWord && (
                  <button
                    onClick={() => onOpenAiChatWithWord(selectedWord.word)}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white text-xs font-bold shadow-md shadow-[#FF6A00]/30 hover:scale-105 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
                  >
                    <Sparkles className="w-4 h-4 fill-white" />
                    <span>Consult AI on "{selectedWord.word}"</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-[#151515] border border-white/[0.08] rounded-[28px] p-12 text-center text-[#888]">
              Select any word on the left to begin auditory verification.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
