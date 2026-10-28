import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Volume2,
  BookOpen,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  X,
  Volume1,
  Upload,
  Plus,
  FileText,
  Check,
} from 'lucide-react';
import { SpellingWord, UserWordProgress, Difficulty } from '../types/spelling';
import { speakWord, speakSpelling, getUsPronunciationInfo } from '../utils/audio';
import { WordPronunciationButton } from './WordPronunciationButton';

interface WordLibraryProps {
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  onPracticeWord: (word: SpellingWord) => void;
  onStartBatchPractice?: (words: SpellingWord[], title?: string) => void;
  onAddMultipleWords?: (words: SpellingWord[]) => void;
  onAddWord?: (word: SpellingWord) => void;
}

export const WordLibrary: React.FC<WordLibraryProps> = ({
  words,
  progress,
  onPracticeWord,
  onStartBatchPractice,
  onAddMultipleWords,
  onAddWord,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOrigin, setSelectedOrigin] = useState<string>('all');
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'mastered' | 'review' | 'unattempted' | 'custom'>('all');

  // Modal for inspecting single word
  const [inspectWord, setInspectWord] = useState<SpellingWord | null>(null);

  // Modal for importing word list
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [importDifficulty, setImportDifficulty] = useState<Difficulty>('advanced');
  const [importCategory, setImportCategory] = useState('User Word List');
  const [importSuccessMsg, setImportSuccessMsg] = useState<string | null>(null);

  // Extract all categories & origin languages
  const allCategories = useMemo(() => {
    const set = new Set<string>();
    words.forEach((w) => w.categories?.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [words]);

  const allOrigins = useMemo(() => {
    const set = new Set<string>();
    words.forEach((w) => {
      if (w.originLanguage) set.add(w.originLanguage);
    });
    return Array.from(set).sort();
  }, [words]);

  // Filtered words
  const filteredWords = useMemo(() => {
    return words.filter((w) => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesWord = w.word.toLowerCase().includes(q);
        const matchesDef = w.definition.toLowerCase().includes(q);
        const matchesEtym = w.etymology.toLowerCase().includes(q);
        if (!matchesWord && !matchesDef && !matchesEtym) return false;
      }

      // Difficulty
      if (selectedDifficulty !== 'all' && w.difficulty !== selectedDifficulty) {
        return false;
      }

      // Category
      if (selectedCategory !== 'all' && !w.categories?.includes(selectedCategory)) {
        return false;
      }

      // Origin
      if (selectedOrigin !== 'all' && w.originLanguage !== selectedOrigin) {
        return false;
      }

      // Mastery
      const p = progress[w.id];
      if (masteryFilter === 'mastered') {
        if (!p || !p.isMastered) return false;
      } else if (masteryFilter === 'review') {
        if (!p || p.incorrect === 0 || p.isMastered) return false;
      } else if (masteryFilter === 'unattempted') {
        if (p && p.attempts > 0) return false;
      } else if (masteryFilter === 'custom') {
        if (!w.custom) return false;
      }

      return true;
    });
  }, [words, progress, searchQuery, selectedDifficulty, selectedCategory, selectedOrigin, masteryFilter]);

  const handlePerformImport = () => {
    if (!importText.trim()) return;
    const lines = importText.split('\n').filter((l) => l.trim().length > 0);
    const addedList: SpellingWord[] = [];

    lines.forEach((line, idx) => {
      const parts = line.split(',').map((p) => p.trim());
      const w = parts[0]?.toLowerCase();
      if (!w) return;

      addedList.push({
        id: `user-${Date.now()}-${idx}`,
        word: w,
        difficulty: importDifficulty,
        diacritic: `/${w}/`,
        pos: parts[1] || 'noun',
        definition: parts[2] || `User-provided competition word: ${w}`,
        etymology: parts[3] || 'Competition vocabulary',
        originLanguage: parts[3] || 'Competition vocabulary',
        exampleSentence: parts[4] || `Please spell the word: ${w}.`,
        categories: [importCategory.trim() || 'User Uploaded'],
        custom: true,
      });
    });

    if (addedList.length > 0 && onAddMultipleWords) {
      onAddMultipleWords(addedList);
      setImportSuccessMsg(`Added ${addedList.length} words to your library!`);
      setTimeout(() => {
        setImportSuccessMsg(null);
        setIsImportModalOpen(false);
        setImportText('');
      }, 1200);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        setImportText(content);
      }
    };
    reader.readAsText(file);
  };

  const getDifficultyBadge = (diff: Difficulty) => {
    switch (diff) {
      case 'beginner':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'intermediate':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      case 'advanced':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'expert':
        return 'text-purple-700 bg-purple-50 border-purple-200';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
            Competition Word Library
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Browse {words.length} verified competition words with dictionary definitions, roots, and audio pronunciations.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onAddMultipleWords && (
            <button
              onClick={() => setIsImportModalOpen(true)}
              className="px-3.5 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Import Word List</span>
            </button>
          )}

          <div className="text-xs font-semibold text-slate-600 bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>
              {Object.values(progress).filter((p) => p.isMastered).length} of {words.length} Words Mastered
            </span>
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        
        {/* Main Search Input */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search words by name, definition, or origin (e.g. 'accommodation', 'Latin', 'Greek')..."
            className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-medium text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-hidden transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-600 p-1"
            >
              Clear
            </button>
          )}
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          
          {/* Difficulty Dropdown */}
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Difficulty</label>
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 capitalize focus:outline-hidden"
            >
              <option value="all">All Difficulties</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          {/* Language Origin Dropdown */}
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Language Origin</label>
            <select
              value={selectedOrigin}
              onChange={(e) => setSelectedOrigin(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="all">All Origins</option>
              {allOrigins.map((origin) => (
                <option key={origin} value={origin}>
                  {origin}
                </option>
              ))}
            </select>
          </div>

          {/* Spelling Pattern / Category */}
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Spelling Pattern</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="all">All Patterns</option>
              {allCategories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Mastery Status */}
          <div>
            <label className="block text-slate-400 font-semibold mb-1">Mastery Status</label>
            <select
              value={masteryFilter}
              onChange={(e) => setMasteryFilter(e.target.value as any)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800 focus:outline-hidden"
            >
              <option value="all">All Words</option>
              <option value="custom">📝 My Uploaded Words</option>
              <option value="mastered">⭐ Mastered</option>
              <option value="review">❌ Needs Review</option>
              <option value="unattempted">⚪ Not Attempted</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span>Showing {filteredWords.length} words</span>
        <div className="flex items-center gap-3">
          {onStartBatchPractice && filteredWords.length > 0 && (
            <button
              onClick={() =>
                onStartBatchPractice(
                  filteredWords,
                  masteryFilter === 'custom'
                    ? `My Word List (${filteredWords.length} words)`
                    : `Practice (${filteredWords.length} words)`
                )
              }
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold shadow-2xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Practice These {filteredWords.length} Words</span>
            </button>
          )}
          {(searchQuery || selectedDifficulty !== 'all' || selectedCategory !== 'all' || selectedOrigin !== 'all' || masteryFilter !== 'all') && (
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedDifficulty('all');
                setSelectedCategory('all');
                setSelectedOrigin('all');
                setMasteryFilter('all');
              }}
              className="text-amber-600 font-semibold hover:underline"
            >
              Reset all filters
            </button>
          )}
        </div>
      </div>

      {/* Words Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredWords.map((word) => {
          const p = progress[word.id];
          return (
            <div
              key={word.id}
              onClick={() => setInspectWord(word)}
              className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:border-amber-300 transition-all cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                      #{word.id.replace('w-', '')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getDifficultyBadge(
                        word.difficulty
                      )}`}
                    >
                      {word.difficulty}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono italic text-slate-500">
                    {word.pos}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-xl font-bold font-display text-slate-900 group-hover:text-amber-600 transition-colors">
                      {word.word}
                    </h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-xs font-mono text-slate-500">
                        [{word.diacritic}]
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[11px] font-mono text-amber-800 font-semibold bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200/60">
                        {getUsPronunciationInfo(word.word, word.diacritic).syllablesJoined}
                      </span>
                    </div>
                  </div>

                  {/* Dedicated Word Pronunciation Speaker Button (Normal + Slow) */}
                  <WordPronunciationButton
                    word={word.word}
                    diacritic={word.diacritic}
                    size="xs"
                    showSlow={true}
                    showCounter={true}
                  />
                </div>

                <p className="text-xs text-slate-600 line-clamp-2 mt-2 leading-relaxed">
                  {word.definition}
                </p>

                <div className="mt-2.5 text-[11px] text-slate-400 truncate">
                  {word.originLanguage || word.etymology}
                </div>
              </div>

              {/* Card Footer */}
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                {p ? (
                  <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                    {p.isMastered ? (
                      <span className="text-emerald-600 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                      </span>
                    ) : p.incorrect > 0 ? (
                      <span className="text-rose-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5" /> {p.incorrect} miss
                      </span>
                    ) : (
                      <span>{p.correct}/{p.attempts} correct</span>
                    )}
                  </div>
                ) : (
                  <span className="text-slate-400">Unattempted</span>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPracticeWord(word);
                  }}
                  className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-semibold shadow-2xs transition-colors flex items-center gap-1"
                >
                  <BookOpen className="w-3 h-3" />
                  Test
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Word Inspection Modal */}
      {inspectWord && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setInspectWord(null)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-3">
              <span
                className={`text-xs font-bold px-2.5 py-0.5 rounded-full border uppercase ${getDifficultyBadge(
                  inspectWord.difficulty
                )}`}
              >
                {inspectWord.difficulty}
              </span>
              <span className="text-xs font-mono text-slate-500 italic">
                {inspectWord.pos}
              </span>
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-3xl font-display font-extrabold text-slate-900">
                  {inspectWord.word}
                </h2>
                <div className="text-sm font-mono text-slate-500 mt-0.5">
                  [{inspectWord.diacritic}]
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => speakWord(inspectWord.word)}
                  className="p-3 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl shadow-md shadow-amber-500/25 flex items-center gap-2 text-sm font-semibold transition-all"
                  title="Pronounce"
                >
                  <Volume2 className="w-5 h-5" />
                  <span className="hidden sm:inline">Pronounce</span>
                </button>
                <button
                  onClick={() => speakWord(inspectWord.word, { rate: 0.65 })}
                  className="p-3 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-2xl flex items-center gap-1.5 text-xs font-semibold"
                  title="Slow Pronunciation"
                >
                  <Volume1 className="w-4 h-4 text-amber-700" />
                  <span className="hidden sm:inline">Slow</span>
                </button>
                <button
                  onClick={() => speakSpelling(inspectWord.word)}
                  className="p-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl text-xs font-semibold"
                  title="Spell Out Letters"
                >
                  Spell Out
                </button>
              </div>
            </div>

            {/* Content Details */}
            <div className="mt-6 space-y-4 text-sm text-slate-700">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Definition
                </span>
                <p className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 leading-relaxed">
                  {inspectWord.definition}
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Sentence Usage
                </span>
                <p className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 italic leading-relaxed">
                  "{inspectWord.exampleSentence}"
                </p>
              </div>

              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                  Etymology & Language Origin
                </span>
                <p className="bg-amber-50/70 p-3.5 rounded-xl border border-amber-200/70 text-slate-800 leading-relaxed">
                  {inspectWord.etymology}
                </p>
              </div>

              {inspectWord.spellingTrap && (
                <div>
                  <span className="text-xs font-bold text-rose-500 uppercase tracking-wider block mb-1">
                    Spelling Trap
                  </span>
                  <p className="bg-rose-50/60 p-3 rounded-xl border border-rose-100 text-xs text-rose-900">
                    {inspectWord.spellingTrap}
                  </p>
                </div>
              )}

              {inspectWord.mnemonic && (
                <div>
                  <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block mb-1">
                    Memory Mnemonic
                  </span>
                  <p className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-900 font-medium">
                    {inspectWord.mnemonic}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-8 flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setInspectWord(null)}
                className="px-5 py-2.5 text-slate-600 hover:text-slate-800 font-semibold text-xs rounded-xl"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const w = inspectWord;
                  setInspectWord(null);
                  onPracticeWord(w);
                }}
                className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-500/25 flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Test Spelling Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Word List Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative animate-in zoom-in-95 duration-200 space-y-5">
            <button
              onClick={() => setIsImportModalOpen(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <Upload className="w-5 h-5 text-amber-500" />
                <span className="text-xs font-bold text-amber-700 uppercase tracking-wider">
                  Custom Word List Import
                </span>
              </div>
              <h2 className="text-2xl font-display font-bold text-slate-900">
                Import Your Word List
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Paste words (one per line) or upload a text/CSV file. Your words will be preserved and ready for testing.
              </p>
            </div>

            {/* File Upload Option */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between gap-3">
              <div className="text-xs text-slate-600 font-medium flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-600" />
                <span>Upload from file (.txt, .csv)</span>
              </div>
              <label className="px-3 py-1.5 bg-white border border-slate-300 hover:border-amber-400 rounded-xl text-xs font-semibold text-slate-700 cursor-pointer transition-colors shadow-2xs">
                Choose File
                <input
                  type="file"
                  accept=".txt,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Paste Textarea */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-slate-700">
                  Word List Text
                </label>
                <span className="text-[11px] text-slate-400 font-mono">
                  {importText.split('\n').filter((l) => l.trim()).length} words detected
                </span>
              </div>
              <textarea
                rows={6}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder={"apple\naccommodation\nnecessary\ncommittee\n\nOr with details:\nprinciple, noun, a fundamental truth, Latin, \"He stuck to his _____.\""}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-mono text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            {/* Settings */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block text-slate-500 font-semibold mb-1">
                  Default Difficulty
                </label>
                <select
                  value={importDifficulty}
                  onChange={(e) => setImportDifficulty(e.target.value as Difficulty)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-500 font-semibold mb-1">
                  List / Category Label
                </label>
                <input
                  type="text"
                  value={importCategory}
                  onChange={(e) => setImportCategory(e.target.value)}
                  placeholder="e.g. School Spelling Bee 2026"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium text-slate-800"
                />
              </div>
            </div>

            {importSuccessMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>{importSuccessMsg}</span>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsImportModalOpen(false)}
                className="px-4 py-2.5 text-slate-600 hover:text-slate-800 font-semibold text-xs rounded-xl"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePerformImport}
                disabled={!importText.trim()}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-md shadow-amber-500/25 flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Import {importText.split('\n').filter((l) => l.trim()).length || ''} Words</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
