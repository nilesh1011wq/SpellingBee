import React, { useState } from 'react';
import {
  ShieldCheck,
  Plus,
  Sparkles,
  Upload,
  BookOpen,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FolderPlus,
  Lock,
  Unlock,
  Layers,
  FileText,
  BarChart,
  Brain,
  Edit3,
} from 'lucide-react';
import {
  SpellingWord,
  UserProfile,
  UserWordProgress,
  CompetitionSet,
  Difficulty,
} from '../types/spelling';

interface ParentDashboardProps {
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  profile: UserProfile;
  competitionSets: CompetitionSet[];
  onAddWord: (word: SpellingWord) => void;
  onAddMultipleWords: (words: SpellingWord[]) => void;
  onDeleteWord: (wordId: string) => void;
  onCreateCompetitionSet: (set: CompetitionSet) => void;
  onClose: () => void;
  onStartSetPractice: (set: CompetitionSet) => void;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  words,
  progress,
  profile,
  competitionSets,
  onAddWord,
  onAddMultipleWords,
  onDeleteWord,
  onCreateCompetitionSet,
  onClose,
  onStartSetPractice,
}) => {
  // Parental gate (Security check: simple math lock e.g. "8 x 7 = 56" or pin "2026")
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Active sub-tab
  const [parentTab, setParentTab] = useState<'ai-generate' | 'manual-add' | 'sets' | 'bulk-upload'>('ai-generate');

  // AI Word Generator state
  const [aiPrompt, setAiPrompt] = useState(
    'Create 10 spelling bee words suitable for a 10-year-old at advanced competition level with Latin and French roots.'
  );
  const [aiCount, setAiCount] = useState<number>(10);
  const [aiDifficulty, setAiDifficulty] = useState<Difficulty>('advanced');
  const [generating, setGenerating] = useState(false);
  const [generatedWords, setGeneratedWords] = useState<SpellingWord[]>([]);
  const [approvedStatus, setApprovedStatus] = useState<string | null>(null);

  // Manual Add Form State
  const [newWord, setNewWord] = useState('');
  const [newDifficulty, setNewDifficulty] = useState<Difficulty>('intermediate');
  const [newDiacritic, setNewDiacritic] = useState('');
  const [newPos, setNewPos] = useState('noun');
  const [newDefinition, setNewDefinition] = useState('');
  const [newEtymology, setNewEtymology] = useState('');
  const [newSentence, setNewSentence] = useState('');
  const [newTrap, setNewTrap] = useState('');
  const [newCategory, setNewCategory] = useState('Competition Set');

  // Bulk Paste / CSV State
  const [bulkText, setBulkText] = useState(
    'accommodation, noun, lodging or room and board, Latin, "The hotel provided _____ for guests."\nprivilege, noun, a special right or advantage, Latin, "It is a _____ to compete today."'
  );
  const [bulkDifficulty, setBulkDifficulty] = useState<Difficulty>('advanced');

  // New Competition Set State
  const [newSetTitle, setNewSetTitle] = useState('');
  const [newSetDesc, setNewSetDesc] = useState('');
  const [newSetDifficulty, setNewSetDifficulty] = useState<Difficulty>('advanced');
  const [selectedWordIdsForSet, setSelectedWordIdsForSet] = useState<string[]>([]);

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === '2026' || pinInput.trim() === '56') {
      setIsUnlocked(true);
      setPinError(false);
    } else {
      setPinError(true);
    }
  };

  // AI Generation trigger
  const handleGenerateAI = async () => {
    if (!aiPrompt.trim() || generating) return;
    setGenerating(true);
    setApprovedStatus(null);
    try {
      const res = await fetch('/api/ai/generate-words', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: aiPrompt,
          count: aiCount,
          difficulty: aiDifficulty,
        }),
      });
      const data = await res.json();
      if (data.words && Array.isArray(data.words)) {
        setGeneratedWords(data.words);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate words via AI. Please check your network or try again.');
    } finally {
      setGenerating(false);
    }
  };

  const handleApproveAll = () => {
    if (generatedWords.length === 0) return;
    onAddMultipleWords(generatedWords);
    setApprovedStatus(`Successfully added ${generatedWords.length} words to Vihaan's practice library!`);
    setGeneratedWords([]);
  };

  const handleRemoveGeneratedItem = (idx: number) => {
    setGeneratedWords((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveManualWord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newDefinition.trim()) return;

    const wordItem: SpellingWord = {
      id: `custom-${Date.now()}`,
      word: newWord.trim().toLowerCase(),
      difficulty: newDifficulty,
      diacritic: newDiacritic || `/${newWord.toLowerCase()}/`,
      pos: newPos || 'noun',
      definition: newDefinition.trim(),
      etymology: newEtymology.trim() || 'English',
      originLanguage: newEtymology.trim() || 'English',
      exampleSentence:
        newSentence.trim() || `Please spell the competition word: ${newWord.trim()}.`,
      spellingTrap: newTrap.trim() || undefined,
      categories: [newCategory],
      custom: true,
    };

    onAddWord(wordItem);
    setNewWord('');
    setNewDiacritic('');
    setNewDefinition('');
    setNewEtymology('');
    setNewSentence('');
    setNewTrap('');
    alert(`Added "${wordItem.word}" to practice library!`);
  };

  const handleBulkUpload = () => {
    if (!bulkText.trim()) return;
    const lines = bulkText.split('\n').filter((l) => l.trim().length > 0);
    const addedList: SpellingWord[] = [];

    lines.forEach((line, idx) => {
      // Check if comma separated: word, pos, definition, etymology, sentence
      const parts = line.split(',').map((p) => p.trim());
      const w = parts[0]?.toLowerCase();
      if (!w) return;

      addedList.push({
        id: `bulk-${Date.now()}-${idx}`,
        word: w,
        difficulty: bulkDifficulty,
        diacritic: `/${w}/`,
        pos: parts[1] || 'noun',
        definition: parts[2] || `Competition spelling word: ${w}`,
        etymology: parts[3] || 'Latin or Greek',
        originLanguage: parts[3] || 'Competition vocabulary',
        exampleSentence: parts[4] || `The judge asked Vihaan to spell _____.`,
        categories: ['Parent Uploaded'],
        custom: true,
      });
    });

    if (addedList.length > 0) {
      onAddMultipleWords(addedList);
      alert(`Imported ${addedList.length} words into Vihaan's library!`);
      setBulkText('');
    }
  };

  const handleCreateSet = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetTitle.trim() || selectedWordIdsForSet.length === 0) {
      alert('Please provide a title and select at least one word for the set.');
      return;
    }

    const setItem: CompetitionSet = {
      id: `set-${Date.now()}`,
      title: newSetTitle.trim(),
      description: newSetDesc.trim() || 'Custom parent competition list for Vihaan',
      difficulty: newSetDifficulty,
      wordIds: selectedWordIdsForSet,
      isCustom: true,
    };

    onCreateCompetitionSet(setItem);
    setNewSetTitle('');
    setNewSetDesc('');
    setSelectedWordIdsForSet([]);
    alert(`Competition set "${setItem.title}" created!`);
  };

  // If locked, render Parent Gate
  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto bg-amber-100 rounded-3xl flex items-center justify-center text-amber-700 mb-4 border border-amber-300">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-display font-bold text-slate-900">
          Parent Controls & Tools
        </h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">
          To protect Vihaan's test environment, please enter PIN <span className="font-mono font-bold text-amber-800">2026</span> or answer: 8 × 7 = ?
        </p>

        <form onSubmit={handleUnlock} className="space-y-4">
          <input
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Enter PIN (2026) or 56"
            className="w-full text-center py-3 px-4 text-xl font-bold font-mono bg-white border-2 border-slate-300 rounded-2xl focus:border-amber-500 focus:outline-hidden"
          />
          {pinError && (
            <p className="text-xs text-rose-600 font-semibold">
              Incorrect entry. Please enter 2026 to proceed.
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-md shadow-amber-500/25 cursor-pointer"
            >
              Unlock Controls
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
              Parent Management & Content Suite
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900">
            Coach Dashboard for Vihaan
          </h1>
        </div>

        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition-colors self-start"
        >
          Exit Parent Mode
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        <button
          onClick={() => setParentTab('ai-generate')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            parentTab === 'ai-generate'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Word Generator
        </button>

        <button
          onClick={() => setParentTab('manual-add')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            parentTab === 'manual-add'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Single Word
        </button>

        <button
          onClick={() => setParentTab('sets')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            parentTab === 'sets'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Competition Sets ({competitionSets.length})
        </button>

        <button
          onClick={() => setParentTab('bulk-upload')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            parentTab === 'bulk-upload'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Paste & CSV Import
        </button>
      </div>

      {/* TAB 1: AI WORD GENERATOR */}
      {parentTab === 'ai-generate' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-amber-200/90 shadow-xs space-y-6">
          <div>
            <h3 className="text-xl font-bold font-display text-slate-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500" />
              AI-Powered Competition Word Generator
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Enter any prompt to automatically create authentic Scripps-level spelling bee words with pronunciations, definitions, etymologies, and mnemonic tricks. You can review and approve every word before Vihaan sees it.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Instruction for AI Pronouncer
              </label>
              <textarea
                rows={3}
                value={aiPrompt}
                onChange={(e) => setAiPrompt(e.target.value)}
                placeholder="e.g. Create 15 words suitable for a 10-year-old at advanced competition level with double consonants and French origin..."
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-sm text-slate-900 focus:bg-white focus:border-amber-500 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Target Count
                </label>
                <select
                  value={aiCount}
                  onChange={(e) => setAiCount(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800"
                >
                  <option value={5}>5 Words</option>
                  <option value={10}>10 Words</option>
                  <option value={15}>15 Words</option>
                  <option value={20}>20 Words</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">
                  Difficulty Level
                </label>
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value as Difficulty)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 capitalize"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleGenerateAI}
                  disabled={generating || !aiPrompt.trim()}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold rounded-xl text-xs shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{generating ? 'Generating Words...' : 'Generate Word List'}</span>
                </button>
              </div>
            </div>
          </div>

          {approvedStatus && (
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" />
              <span>{approvedStatus}</span>
            </div>
          )}

          {/* Generated Words Review Table */}
          {generatedWords.length > 0 && (
            <div className="mt-8 space-y-4 pt-6 border-t border-slate-100">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-900 text-base">
                    Review Generated Words ({generatedWords.length})
                  </h4>
                  <p className="text-xs text-slate-500">
                    Parent review step: inspect, verify accuracy, remove unwanted words, then approve.
                  </p>
                </div>
                <button
                  onClick={handleApproveAll}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Approve & Add to Vihaan's Library
                </button>
              </div>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                {generatedWords.map((item, idx) => (
                  <div key={item.id} className="p-4 bg-white hover:bg-slate-50 flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold font-display text-slate-900 capitalize">
                          {item.word}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          [{item.diacritic}]
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 uppercase">
                          {item.difficulty}
                        </span>
                        <span className="text-xs text-slate-400 italic">{item.pos}</span>
                      </div>
                      <p className="text-xs text-slate-700">{item.definition}</p>
                      <div className="text-[11px] text-slate-500 italic">
                        "{item.exampleSentence}"
                      </div>
                      <div className="text-[11px] text-amber-800 pt-1">
                        <span className="font-semibold">Etymology:</span> {item.etymology}
                      </div>
                    </div>

                    <button
                      onClick={() => handleRemoveGeneratedItem(idx)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg transition-colors"
                      title="Remove from proposal"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: MANUAL ADD */}
      {parentTab === 'manual-add' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
          <h3 className="text-lg font-bold text-slate-900 mb-1">Add Single Custom Word</h3>
          <p className="text-xs text-slate-500 mb-6">
            Add words from Vihaan's school list or upcoming competition study booklet.
          </p>

          <form onSubmit={handleSaveManualWord} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Word *
                </label>
                <input
                  type="text"
                  required
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="e.g. chrysanthemum"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Difficulty
                </label>
                <select
                  value={newDifficulty}
                  onChange={(e) => setNewDifficulty(e.target.value as Difficulty)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold capitalize"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="expert">Expert</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phonetic Pronunciation (Diacritic)
                </label>
                <input
                  type="text"
                  value={newDiacritic}
                  onChange={(e) => setNewDiacritic(e.target.value)}
                  placeholder="e.g. \kri-ˈsan-thə-məm\"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Part of Speech
                </label>
                <input
                  type="text"
                  value={newPos}
                  onChange={(e) => setNewPos(e.target.value)}
                  placeholder="e.g. noun, verb, adjective"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Definition *
                </label>
                <textarea
                  rows={2}
                  required
                  value={newDefinition}
                  onChange={(e) => setNewDefinition(e.target.value)}
                  placeholder="Accurate dictionary definition..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Etymology / Language Origin
                </label>
                <input
                  type="text"
                  value={newEtymology}
                  onChange={(e) => setNewEtymology(e.target.value)}
                  placeholder="e.g. Greek chrysanthemon gold flower (chrysos gold + anthemon flower)"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Example Sentence (use _____ for the word)
                </label>
                <input
                  type="text"
                  value={newSentence}
                  onChange={(e) => setNewSentence(e.target.value)}
                  placeholder="e.g. The autumn garden was filled with golden _____ blossoms."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Spelling Trap (What makes it tricky?)
                </label>
                <input
                  type="text"
                  value={newTrap}
                  onChange={(e) => setNewTrap(e.target.value)}
                  placeholder="e.g. Double consonants, silent \'h\'"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Category / Tag
                </label>
                <input
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. School Bee Set 1"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
              >
                Save Word to Vihaan's Library
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 3: COMPETITION SETS */}
      {parentTab === 'sets' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
            <h3 className="text-lg font-bold text-slate-900 mb-1">
              Active Competition Sets
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Create and assign targeted competition sets (e.g. "School Round", "Finals Drill") so Vihaan can focus on specific tournaments.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {competitionSets.map((set) => {
                const masteredInSet = set.wordIds.filter(
                  (id) => progress[id]?.isMastered
                ).length;
                const percent = Math.round((masteredInSet / set.wordIds.length) * 100) || 0;

                return (
                  <div
                    key={set.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-amber-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 capitalize">
                          {set.difficulty}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {set.wordIds.length} words
                        </span>
                      </div>

                      <h4 className="text-base font-bold text-slate-900">{set.title}</h4>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {set.description}
                      </p>

                      <div className="mt-4">
                        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-1">
                          <span>Mastery: {masteredInSet} / {set.wordIds.length}</span>
                          <span>{percent}%</span>
                        </div>
                        <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-amber-500 h-full rounded-full transition-all"
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => onStartSetPractice(set)}
                      className="mt-5 w-full py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-colors shadow-2xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Start Vihaan on This Set</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Create New Set Form */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs">
            <h4 className="text-base font-bold text-slate-900 mb-4">
              Create New Competition Set
            </h4>

            <form onSubmit={handleCreateSet} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Set Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSetTitle}
                    onChange={(e) => setNewSetTitle(e.target.value)}
                    placeholder="e.g. State Finals Prep Set 1"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={newSetDifficulty}
                    onChange={(e) => setNewSetDifficulty(e.target.value as Difficulty)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold capitalize"
                  >
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="expert">Expert</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Description
                  </label>
                  <input
                    type="text"
                    value={newSetDesc}
                    onChange={(e) => setNewSetDesc(e.target.value)}
                    placeholder="e.g. Words focusing on Greek science roots and double consonants"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              {/* Word Picker for Set */}
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-2">
                  Select Words to Include ({selectedWordIdsForSet.length} selected):
                </label>
                <div className="max-h-48 overflow-y-auto p-3 bg-slate-50 rounded-2xl border border-slate-200 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  {words.map((w) => {
                    const isSelected = selectedWordIdsForSet.includes(w.id);
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedWordIdsForSet((prev) => prev.filter((id) => id !== w.id));
                          } else {
                            setSelectedWordIdsForSet((prev) => [...prev, w.id]);
                          }
                        }}
                        className={`p-2 rounded-lg text-left border transition-colors flex items-center justify-between ${
                          isSelected
                            ? 'bg-amber-100 border-amber-400 text-amber-900 font-bold'
                            : 'bg-white border-slate-200 text-slate-700'
                        }`}
                      >
                        <span className="capitalize">{w.word}</span>
                        <span className="text-[10px] text-slate-400 capitalize">{w.difficulty[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                Create Set
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 4: BULK CSV / PASTE UPLOAD */}
      {parentTab === 'bulk-upload' && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
          <h3 className="text-lg font-bold text-slate-900">Bulk Word Import</h3>
          <p className="text-xs text-slate-500">
            Paste multiple words or CSV lines. Format per line: <code className="bg-slate-100 px-1 py-0.5 rounded font-mono">word, part-of-speech, definition, origin, example sentence</code>
          </p>

          <textarea
            rows={6}
            value={bulkText}
            onChange={(e) => setBulkText(e.target.value)}
            className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-xs text-slate-800 focus:bg-white focus:outline-hidden"
          />

          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Assign Difficulty:</span>
              <select
                value={bulkDifficulty}
                onChange={(e) => setBulkDifficulty(e.target.value as Difficulty)}
                className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold capitalize"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="expert">Expert</option>
              </select>
            </div>

            <button
              onClick={handleBulkUpload}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-xl text-xs shadow-xs transition-colors cursor-pointer"
            >
              Parse & Import Words
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
