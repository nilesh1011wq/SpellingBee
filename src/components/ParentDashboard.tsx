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
  Users,
  LogIn,
  RefreshCw,
  Crown,
  Settings,
  Check,
  Clock,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  SpellingWord,
  UserProfile,
  UserWordProgress,
  CompetitionSet,
  Difficulty,
} from '../types/spelling';
import {
  ApprovalStatus,
  CloudUserAccount,
  GlobalCompetitionConfig,
  fetchAllLearnersForAdmin,
  saveGlobalConfigByAdmin,
  setUserApprovalStatusByAdmin,
  toggleAdminRoleByBootstrappedAdmin,
  isBootstrappedAdminEmail,
} from '../utils/cloudSync';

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
  isGoogleAdmin?: boolean;
  adminEmail?: string | null;
  adminUid?: string | null;
  globalConfig?: GlobalCompetitionConfig | null;
  onGlobalConfigSaved?: (cfg: GlobalCompetitionConfig) => void;
  onPendingCountChange?: (count: number) => void;
  onSignInWithGoogle?: () => void;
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
  isGoogleAdmin = false,
  adminEmail,
  adminUid,
  globalConfig,
  onGlobalConfigSaved,
  onPendingCountChange,
  onSignInWithGoogle,
}) => {
  // Parental gate (Automatically unlocked for Google Admin; PIN 2026 fallback for local coach)
  const [isUnlocked, setIsUnlocked] = useState(isGoogleAdmin);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  // Active sub-tab
  const [parentTab, setParentTab] = useState<
    'admin-console' | 'ai-generate' | 'manual-add' | 'sets' | 'bulk-upload'
  >(isGoogleAdmin ? 'admin-console' : 'ai-generate');

  // Admin Cloud Roster & Config state
  const [learners, setLearners] = useState<CloudUserAccount[]>([]);
  const [loadingLearners, setLoadingLearners] = useState(false);
  const [learnerError, setLearnerError] = useState<string | null>(null);
  const [rosterFilter, setRosterFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [updatingUid, setUpdatingUid] = useState<string | null>(null);
  const [cfgEnabled, setCfgEnabled] = useState<boolean>(globalConfig?.semiFinalEnabled ?? true);
  const [cfgTimer, setCfgTimer] = useState<number>(globalConfig?.defaultTimerSeconds ?? 45);
  const [cfgAnnouncement, setCfgAnnouncement] = useState<string>(
    globalConfig?.announcement ?? ''
  );
  const [savingConfig, setSavingConfig] = useState(false);
  const [configSavedMsg, setConfigSavedMsg] = useState<string | null>(null);

  React.useEffect(() => {
    if (isGoogleAdmin) {
      setIsUnlocked(true);
    }
  }, [isGoogleAdmin]);

  React.useEffect(() => {
    if (globalConfig) {
      setCfgEnabled(globalConfig.semiFinalEnabled);
      setCfgTimer(globalConfig.defaultTimerSeconds);
      setCfgAnnouncement(globalConfig.announcement);
    }
  }, [globalConfig]);

  const loadLearners = React.useCallback(async () => {
    if (!isGoogleAdmin) return;
    setLoadingLearners(true);
    setLearnerError(null);
    try {
      const list = await fetchAllLearnersForAdmin();
      setLearners(list);
      const pendingCnt = list.filter((u) => u.approvalStatus === 'pending').length;
      onPendingCountChange?.(pendingCnt);
    } catch (err) {
      setLearnerError(err instanceof Error ? err.message : 'Unable to fetch learners');
    } finally {
      setLoadingLearners(false);
    }
  }, [isGoogleAdmin, onPendingCountChange]);

  React.useEffect(() => {
    if (isGoogleAdmin && parentTab === 'admin-console') {
      loadLearners();
    }
  }, [isGoogleAdmin, parentTab, loadLearners]);

  const handleSaveGlobalConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUid || !isGoogleAdmin) return;
    setSavingConfig(true);
    setConfigSavedMsg(null);
    try {
      await saveGlobalConfigByAdmin(adminUid, {
        semiFinalEnabled: cfgEnabled,
        defaultTimerSeconds: cfgTimer,
        announcement: cfgAnnouncement.trim(),
      });
      onGlobalConfigSaved?.({
        configId: 'global',
        semiFinalEnabled: cfgEnabled,
        defaultTimerSeconds: cfgTimer,
        announcement: cfgAnnouncement.trim(),
        updatedBy: adminUid,
      });
      setConfigSavedMsg('Competition settings saved & synced to all learners.');
    } catch (err) {
      setConfigSavedMsg(err instanceof Error ? err.message : 'Failed to save config.');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSetApprovalStatus = async (target: CloudUserAccount, status: ApprovalStatus) => {
    if (!adminUid || !isGoogleAdmin) return;
    setUpdatingUid(target.uid);
    setLearnerError(null);
    try {
      await setUserApprovalStatusByAdmin(target.uid, status, adminUid);
      await loadLearners();
    } catch (err) {
      setLearnerError(err instanceof Error ? err.message : 'Failed to update approval status');
    } finally {
      setUpdatingUid(null);
    }
  };

  const handleToggleAdmin = async (target: CloudUserAccount) => {
    if (!adminUid || !isBootstrappedAdminEmail(adminEmail)) return;
    setUpdatingUid(target.uid);
    try {
      const makeAdmin = target.role !== 'admin';
      await toggleAdminRoleByBootstrappedAdmin(target, makeAdmin, adminUid);
      await loadLearners();
    } finally {
      setUpdatingUid(null);
    }
  };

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
    setApprovedStatus(`Successfully added ${generatedWords.length} words to practice library!`);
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
        exampleSentence: parts[4] || `The judge asked the speller to spell _____.`,
        categories: ['Parent Uploaded'],
        custom: true,
      });
    });

    if (addedList.length > 0) {
      onAddMultipleWords(addedList);
      alert(`Imported ${addedList.length} words into library!`);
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
      description: newSetDesc.trim() || 'Custom competition list',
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

  // If locked, render Admin / Parent Gate
  if (!isUnlocked) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 mx-auto bg-amber-500/20 rounded-3xl flex items-center justify-center text-[#FFA05C] mb-4 border border-[#FF6A00]/40">
          <Lock className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-display font-bold text-white">
          Admin & Coach Control Suite
        </h2>
        <p className="text-xs text-[#A5A5A5] mt-1 mb-6">
          Sign in with your Google Admin account for instant verified access, or enter local Coach PIN <span className="font-mono font-bold text-[#FFA05C]">2026</span>.
        </p>

        {onSignInWithGoogle && (
          <button
            type="button"
            onClick={onSignInWithGoogle}
            className="w-full mb-5 py-3 px-4 rounded-2xl bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#FF6A00]" />
            <span>Sign in with Google (Admin Access)</span>
          </button>
        )}

        <form onSubmit={handleUnlock} className="space-y-4">
          <input
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="Or enter Coach PIN (2026)"
            className="w-full text-center py-3 px-4 text-lg font-bold font-mono bg-white text-slate-900 border-2 border-slate-300 rounded-2xl focus:border-amber-500 focus:outline-hidden"
          />
          {pinError && (
            <p className="text-xs text-rose-400 font-semibold">
              Incorrect entry. Please enter 2026 or sign in with Google Admin.
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 bg-white/10 hover:bg-white/15 text-white font-bold rounded-xl text-xs cursor-pointer"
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
              {isGoogleAdmin
                ? `Verified Google Admin · ${adminEmail}`
                : 'Coach & Parent Management Suite'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white">
            {isGoogleAdmin ? 'Admin Console & Content Studio' : 'Coach & Parent Dashboard'}
          </h1>
        </div>

        <button
          onClick={onClose}
          className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white font-semibold rounded-xl text-xs transition-colors self-start cursor-pointer"
        >
          Exit Admin / Parent Mode
        </button>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap items-center gap-2 p-1.5 bg-slate-100 rounded-2xl w-fit">
        {isGoogleAdmin && (
          <button
            onClick={() => setParentTab('admin-console')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
              parentTab === 'admin-console'
                ? 'bg-[#FF6A00] text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            Admin Console & Learners
          </button>
        )}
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
              Enter any prompt to automatically create authentic Scripps-level spelling bee words with pronunciations, definitions, etymologies, and mnemonic tricks. You can review and approve every word before assigning it to the practice library.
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
                  Approve & Add to Practice Library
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
            Add words from your school list or upcoming competition study booklet.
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
                Save Word to Practice Library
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
              Create and assign targeted competition sets (e.g. "School Round", "Finals Drill") so spellers can focus on specific tournaments.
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
                      <span>Start Practice on This Set</span>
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

      {/* TAB 5: GOOGLE ADMIN CONSOLE & NEW USER APPROVAL BACKEND */}
      {parentTab === 'admin-console' && isGoogleAdmin && (() => {
        const pendingLearners = learners.filter((u) => u.approvalStatus === 'pending');
        const approvedLearners = learners.filter((u) => u.approvalStatus === 'approved');
        const rejectedLearners = learners.filter((u) => u.approvalStatus === 'rejected');
        const filteredLearners =
          rosterFilter === 'all'
            ? learners
            : learners.filter((u) => u.approvalStatus === rosterFilter);

        return (
          <div className="space-y-6">
            {/* Priority Pending Approval Queue */}
            <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border-2 border-amber-300 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-[#FF6A00]" />
                    New User Access Requests ({pendingLearners.length} Pending)
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Approve new speller sign-ups below so they can sign in independently, unlock the 3,499-word arena, and save personal progress history.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={loadLearners}
                  disabled={loadingLearners}
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center gap-1.5 self-start cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingLearners ? 'animate-spin' : ''}`} />
                  Check New Requests
                </button>
              </div>

              {pendingLearners.length === 0 ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>All access requests have been reviewed. No pending approvals right now.</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {pendingLearners.map((req) => (
                    <div
                      key={req.uid}
                      className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-sm text-slate-900">
                            {req.spellerName || req.displayName}
                          </div>
                          <div className="text-xs text-slate-600">{req.email}</div>
                          {req.requestNote && (
                            <div className="mt-1.5 text-xs text-amber-900 bg-white/80 px-2.5 py-1.5 rounded-lg border border-amber-200">
                              Note: {req.requestNote}
                            </div>
                          )}
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase shrink-0">
                          Pending
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={updatingUid === req.uid}
                          onClick={() => handleSetApprovalStatus(req, 'approved')}
                          className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>{updatingUid === req.uid ? 'Updating...' : 'Approve User'}</span>
                        </button>
                        <button
                          type="button"
                          disabled={updatingUid === req.uid}
                          onClick={() => handleSetApprovalStatus(req, 'rejected')}
                          className="py-2 px-3 rounded-xl bg-rose-100 hover:bg-rose-200 disabled:opacity-50 text-rose-700 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <UserX className="w-3.5 h-3.5" />
                          <span>Decline</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Personalized Learners Roster */}
            <div className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Users className="w-5 h-5 text-[#FF6A00]" />
                    All Spellers & Independent Cloud Progress ({learners.length})
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Approved users sign in with their own Google account and keep isolated progress across 3,499 words.
                  </p>
                </div>

                {/* Roster Filter Tabs */}
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  {(
                    [
                      { key: 'all', label: `All (${learners.length})` },
                      { key: 'pending', label: `Pending (${pendingLearners.length})` },
                      { key: 'approved', label: `Approved (${approvedLearners.length})` },
                      { key: 'rejected', label: `Declined (${rejectedLearners.length})` },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setRosterFilter(f.key)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                        rosterFilter === f.key
                          ? 'bg-slate-900 text-white shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>

              {learnerError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {learnerError}
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-[11px] uppercase text-slate-500">
                      <th className="py-2.5 pr-4">Speller</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">XP / Lv</th>
                      <th className="py-2.5 px-3">Prelim (2,499)</th>
                      <th className="py-2.5 px-3">Semi-Final (+1,000)</th>
                      <th className="py-2.5 px-3">Sessions</th>
                      <th className="py-2.5 px-3">Best Bee Round</th>
                      <th className="py-2.5 pl-3 text-right">Approval & Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLearners.map((learner) => {
                      const isPrimaryAdmin = isBootstrappedAdminEmail(learner.email);
                      const statusBadgeClass =
                        learner.approvalStatus === 'approved'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : learner.approvalStatus === 'rejected'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200';
                      return (
                        <tr key={learner.uid} className="hover:bg-slate-50">
                          <td className="py-3 pr-4">
                            <div className="font-bold text-slate-900">
                              {learner.spellerName || learner.displayName}
                              {learner.role === 'admin' && (
                                <span className="ml-1.5 text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-[#C83E00]">
                                  Admin
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-500">{learner.email}</div>
                            {learner.requestNote && (
                              <div className="text-[10px] text-slate-400 italic truncate max-w-[200px]">
                                {learner.requestNote}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border capitalize ${statusBadgeClass}`}
                            >
                              {learner.approvalStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-mono font-bold text-slate-800">
                            {learner.xp.toLocaleString()} XP · Lv.{learner.level}
                          </td>
                          <td className="py-3 px-3 font-mono text-emerald-700 font-semibold">
                            {learner.prelimMastered.toLocaleString()} / 2,499
                          </td>
                          <td className="py-3 px-3 font-mono text-[#C83E00] font-semibold">
                            {learner.semiFinalMastered.toLocaleString()} / 1,000
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-700">
                            {learner.totalSessions}
                          </td>
                          <td className="py-3 px-3 font-mono text-slate-700">
                            {learner.bestBeeRound > 0 ? `Round ${learner.bestBeeRound}` : '—'}
                          </td>
                          <td className="py-3 pl-3 text-right">
                            {isPrimaryAdmin ? (
                              <span className="text-[10px] font-bold text-amber-700">Primary Admin</span>
                            ) : (
                              <div className="inline-flex items-center gap-1.5 justify-end">
                                {learner.approvalStatus !== 'approved' && (
                                  <button
                                    type="button"
                                    disabled={updatingUid === learner.uid}
                                    onClick={() => handleSetApprovalStatus(learner, 'approved')}
                                    className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-[11px] cursor-pointer"
                                  >
                                    Approve
                                  </button>
                                )}
                                {learner.approvalStatus !== 'rejected' && (
                                  <button
                                    type="button"
                                    disabled={updatingUid === learner.uid}
                                    onClick={() => handleSetApprovalStatus(learner, 'rejected')}
                                    className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 disabled:opacity-50 text-rose-700 border border-rose-200 font-semibold text-[11px] cursor-pointer"
                                  >
                                    {learner.approvalStatus === 'approved' ? 'Revoke' : 'Decline'}
                                  </button>
                                )}
                                {isBootstrappedAdminEmail(adminEmail) && learner.approvalStatus === 'approved' && (
                                  <button
                                    type="button"
                                    disabled={updatingUid === learner.uid}
                                    onClick={() => handleToggleAdmin(learner)}
                                    className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-[11px] cursor-pointer"
                                  >
                                    {learner.role === 'admin' ? 'Remove Admin' : 'Make Admin'}
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                    {!loadingLearners && filteredLearners.length === 0 && (
                      <tr>
                        <td colSpan={8} className="py-6 text-center text-slate-400">
                          No users match this filter.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Global Semi-Final Competition Settings */}
            <form
              onSubmit={handleSaveGlobalConfig}
              className="bg-white text-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs space-y-5"
            >
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <Settings className="w-5 h-5 text-[#FF6A00]" />
                    Global Semi-Final Stage Settings
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Configure stage timer defaults and live championship notices visible to all approved learners.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cfgEnabled}
                    onChange={(e) => setCfgEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#FF6A00]"
                  />
                  Semi-Final Stage Active
                </label>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Default Stage Timer (seconds)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={180}
                    value={cfgTimer}
                    onChange={(e) => setCfgTimer(Number(e.target.value) || 45)}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-bold text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                    Championship Announcement Banner (Optional)
                  </label>
                  <input
                    type="text"
                    maxLength={350}
                    value={cfgAnnouncement}
                    onChange={(e) => setCfgAnnouncement(e.target.value)}
                    placeholder="e.g. Semi-Final Stage Simulator open — 3,499 words active!"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                {configSavedMsg ? (
                  <span className="text-xs font-semibold text-emerald-700 flex items-center gap-1">
                    <Check className="w-4 h-4" />
                    {configSavedMsg}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Synced via Firestore `appConfig/global`</span>
                )}
                <button
                  type="submit"
                  disabled={savingConfig}
                  className="px-5 py-2 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                >
                  {savingConfig ? 'Saving...' : 'Save Global Settings'}
                </button>
              </div>
            </form>
          </div>
        );
      })()}
    </div>
  );
};
