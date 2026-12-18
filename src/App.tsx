import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { PracticeArena } from './components/PracticeArena';
import { SpellingBeeSimulator } from './components/SpellingBeeSimulator';
import { MistakeReview } from './components/MistakeReview';
import { WordLibrary } from './components/WordLibrary';
import { ProgressDashboard } from './components/ProgressDashboard';
import { ParentDashboard } from './components/ParentDashboard';
import { BadgeModal } from './components/BadgeModal';
import { FastTrackModal } from './components/FastTrackModal';
import { LandingPage } from './components/landing/LandingPage';
import { AiChatSupportModal } from './components/AiChatSupportModal';
import { FloatingAiChatTrigger } from './components/FloatingAiChatTrigger';
import { PronunciationUatLab } from './components/PronunciationUatLab';
import { SemiFinalHub } from './components/SemiFinalHub';
import { AdminBackendPage } from './components/AdminBackendPage';
import { SpellerProfileModal } from './components/SpellerProfileModal';
import { SEMI_FINAL_EXTRA_WORDS } from './data/semiFinalWords';

import {
  SpellingWord,
  UserProfile,
  UserWordProgress,
  PracticeSessionRecord,
  CompetitionSet,
  Badge,
  FastTrackSettings,
} from './types/spelling';

import {
  loadUserProfile,
  saveUserProfile,
  loadUserVoicePrefs,
  saveUserVoicePrefs,
  loadWords,
  saveWords,
  loadProgress,
  saveProgress,
  loadCompetitionSets,
  saveCompetitionSets,
  loadSessions,
  recordSession,
  loadBadges,
  updateWordAttempt,
  evaluateBadges,
  DEFAULT_FAST_TRACK,
  getFastTrackSession,
} from './utils/storage';
import { soundEffects, setDefaultPreferredVoiceName } from './utils/audio';
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User,
} from './firebase';
import {
  ApprovalStatus,
  ensureCloudUserAccount,
  loadCloudProgressAndSessions,
  loadGlobalConfigFromCloud,
  refreshCloudUserAccount,
  updateOwnAccessRequestNote,
  fetchAllLearnersForAdmin,
  syncSingleWordAttemptToCloud,
  syncSessionAndSummaryToCloud,
  syncProfilePrefsToCloud,
  computeSyllabusCounts,
  inferRoundScope,
  GlobalCompetitionConfig,
} from './utils/cloudSync';

export default function App() {
  const [profile, setProfile] = useState<UserProfile>(loadUserProfile);
  const [words, setWords] = useState<SpellingWord[]>(loadWords);
  const [progress, setProgress] = useState<Record<string, UserWordProgress>>(loadProgress);
  const [competitionSets, setCompetitionSets] = useState<CompetitionSet[]>(loadCompetitionSets);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>(loadSessions);
  const [badges, setBadges] = useState<Badge[]>(loadBadges);

  // Google Auth & Cloud Sync State
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [approvalStatus, setApprovalStatus] = useState<ApprovalStatus | null>(null);
  const [requestNote, setRequestNote] = useState<string>('');
  const [pendingRequestsCount, setPendingRequestsCount] = useState<number>(0);
  const [checkingApproval, setCheckingApproval] = useState<boolean>(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'synced' | 'error'>('idle');
  const [bestBeeRound, setBestBeeRound] = useState<number>(0);
  const [globalConfig, setGlobalConfig] = useState<GlobalCompetitionConfig | null>(null);
  const [authErrorMsg, setAuthErrorMsg] = useState<string | null>(null);

  // Backend Admin route detection (/admin or #admin) — kept separate from common Overview
  const checkIsAdminRoute = () => {
    if (typeof window === 'undefined') return false;
    return (
      window.location.pathname === '/admin' ||
      window.location.pathname.startsWith('/admin/') ||
      window.location.hash === '#admin'
    );
  };
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const navigateToPublicOverview = () => {
    if (typeof window !== 'undefined') {
      window.history.pushState({}, '', '/');
    }
    setIsAdminRoute(false);
    setViewMode('landing');
  };

  // Pending metadata submitted from Sign Up form on Overview before Google Auth completes
  const pendingSignupMetaRef = React.useRef<{ spellerName?: string; requestNote?: string } | undefined>(undefined);

  // Active view mode: 'landing' (common single-page overview + sign-in/up) vs 'app' (approved workspace)
  const [viewMode, setViewMode] = useState<'landing' | 'app'>('landing');

  // Active view state
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [isFastTrackModalOpen, setIsFastTrackModalOpen] = useState<boolean>(false);
  const [isAiChatOpen, setIsAiChatOpen] = useState<boolean>(false);
  const [aiChatContextWord, setAiChatContextWord] = useState<string | undefined>(undefined);

  // Active Practice state
  const [activePracticeWords, setActivePracticeWords] = useState<SpellingWord[] | null>(null);
  const [practiceTitle, setPracticeTitle] = useState<string>('Practice Session');
  const [practiceMode, setPracticeMode] = useState<'quick' | 'challenge' | 'mistake' | 'daily' | 'custom'>('quick');
  const [returnTab, setReturnTab] = useState<string>('dashboard');

  // Optional Semi-Final Stage Simulator override pool
  const [beePoolOverride, setBeePoolOverride] = useState<SpellingWord[] | null>(null);
  const [beeStageLabel, setBeeStageLabel] = useState<string | undefined>(undefined);

  // Tracks live-persisted word attempts within the active session so finish handlers don't double-count
  const liveSavedCountRef = React.useRef<number>(0);

  const hasWorkspaceAccess = Boolean(authUser && (isAdmin || approvalStatus === 'approved'));

  // Full combined 3,499-word syllabus (2,499 Preliminary + 1,000 Semi-Final Additional)
  const allCombinedWords = React.useMemo(
    () => [...words, ...SEMI_FINAL_EXTRA_WORDS],
    [words]
  );

  // Badge notification
  const [newlyUnlockedBadge, setNewlyUnlockedBadge] = useState<Badge | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState<boolean>(false);

  const hydrateApprovedUserCloudData = React.useCallback(
    async (firebaseUser: User, spellerName: string, accountSnapshot: {
      xp: number;
      level: number;
      streak: number;
      bestStreak: number;
      soundEnabled: boolean;
      voiceGender: UserProfile['voiceGender'];
      speechRate: number;
      lastActiveDate?: string;
      bestBeeRound?: number;
    }, adminFlag: boolean) => {
      setBestBeeRound(accountSnapshot.bestBeeRound || 0);

      const [{ progressMap, sessions: cloudSessions }, cloudCfg] = await Promise.all([
        loadCloudProgressAndSessions(firebaseUser.uid),
        loadGlobalConfigFromCloud(),
      ]);

      if (cloudCfg) setGlobalConfig(cloudCfg);

      const voicePrefs = loadUserVoicePrefs(firebaseUser.uid);

      setProfile((prev) => ({
        ...prev,
        name: spellerName || firebaseUser.displayName || prev.name,
        spokenName: voicePrefs.spokenName ?? '',
        announceNameInPractice: voicePrefs.announceNameInPractice ?? true,
        preferredVoiceName: voicePrefs.preferredVoiceName ?? '',
        xp: accountSnapshot.xp,
        level: accountSnapshot.level,
        streak: accountSnapshot.streak,
        bestStreak: accountSnapshot.bestStreak,
        soundEnabled: accountSnapshot.soundEnabled,
        voiceGender: accountSnapshot.voiceGender,
        speechRate: accountSnapshot.speechRate,
        lastActiveDate: accountSnapshot.lastActiveDate || prev.lastActiveDate,
      }));

      saveProgress(progressMap);
      setProgress(progressMap);
      setSessions(cloudSessions);
      try {
        localStorage.setItem('vihaan_spelling_sessions', JSON.stringify(cloudSessions));
      } catch {
        // ignore
      }
      setSyncStatus('synced');

      if (adminFlag) {
        try {
          const allLearners = await fetchAllLearnersForAdmin();
          setPendingRequestsCount(
            allLearners.filter((u) => u.approvalStatus === 'pending').length
          );
        } catch {
          // ignore non-critical badge count failure
        }
      }
    },
    []
  );

  // Firebase Auth listener & automatic personalized cloud hydration (gated by Admin Approval)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthUser(firebaseUser);
      if (!firebaseUser) {
        setIsAdmin(false);
        setApprovalStatus(null);
        setRequestNote('');
        setPendingRequestsCount(0);
        setSyncStatus('idle');
        setViewMode('landing');
        return;
      }

      setSyncStatus('syncing');
      try {
        let signupMeta = pendingSignupMetaRef.current;
        pendingSignupMetaRef.current = undefined;
        if (!signupMeta) {
          try {
            const rawMeta = sessionStorage.getItem('lexicon_pending_signup_meta');
            if (rawMeta) {
              signupMeta = JSON.parse(rawMeta);
              sessionStorage.removeItem('lexicon_pending_signup_meta');
            }
          } catch {
            // ignore
          }
        }

        const { account, isAdmin: adminFlag } = await ensureCloudUserAccount(
          firebaseUser,
          profile,
          signupMeta
        );
        const resolvedStatus: ApprovalStatus = adminFlag ? 'approved' : account.approvalStatus;
        setIsAdmin(adminFlag);
        setApprovalStatus(resolvedStatus);
        setRequestNote(account.requestNote || '');

        if (adminFlag || resolvedStatus === 'approved') {
          await hydrateApprovedUserCloudData(
            firebaseUser,
            account.spellerName,
            account,
            adminFlag
          );
        } else {
          // Unapproved / pending / declined users cannot enter workspace or view cached personal data
          setViewMode('landing');
          setProgress({});
          setSessions([]);
          setBestBeeRound(0);
          setSyncStatus('idle');
        }
      } catch (err) {
        console.error('Cloud hydration error:', err);
        setSyncStatus('error');
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const authInFlightRef = React.useRef(false);

  const handleSignInWithGoogle = async () => {
    if (authInFlightRef.current) return;
    authInFlightRef.current = true;
    setAuthErrorMsg(null);
    pendingSignupMetaRef.current = undefined;
    try {
      sessionStorage.removeItem('lexicon_pending_signup_meta');
    } catch {
      // ignore
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User closed popup or clicked twice — don't flash a scary raw Firebase error
        return;
      }
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          const msg = redirErr instanceof Error ? redirErr.message : 'Google Sign-In redirect failed.';
          setAuthErrorMsg(msg);
          return;
        }
      }
      const message =
        code === 'auth/unauthorized-domain'
          ? 'This domain is not authorized in Firebase Authentication settings yet.'
          : err instanceof Error
          ? err.message
          : 'Google Sign-In failed. Please try again.';
      setAuthErrorMsg(message);
    } finally {
      authInFlightRef.current = false;
    }
  };

  const handleSignUpRequestWithGoogle = async (spellerName: string, note: string) => {
    if (authInFlightRef.current) return;
    authInFlightRef.current = true;
    setAuthErrorMsg(null);
    const meta = { spellerName, requestNote: note };
    pendingSignupMetaRef.current = meta;
    try {
      sessionStorage.setItem('lexicon_pending_signup_meta', JSON.stringify(meta));
    } catch {
      // ignore
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        pendingSignupMetaRef.current = undefined;
        try {
          sessionStorage.removeItem('lexicon_pending_signup_meta');
        } catch {
          // ignore
        }
        return;
      }
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/operation-not-supported-in-this-environment'
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirErr) {
          pendingSignupMetaRef.current = undefined;
          const msg = redirErr instanceof Error ? redirErr.message : 'Google Sign-Up redirect failed.';
          setAuthErrorMsg(msg);
          return;
        }
      }
      pendingSignupMetaRef.current = undefined;
      try {
        sessionStorage.removeItem('lexicon_pending_signup_meta');
      } catch {
        // ignore
      }
      const message =
        code === 'auth/unauthorized-domain'
          ? 'This domain is not authorized in Firebase Authentication settings yet.'
          : err instanceof Error
          ? err.message
          : 'Google Sign-Up failed. Please try again.';
      setAuthErrorMsg(message);
    } finally {
      authInFlightRef.current = false;
    }
  };

  // Surface any redirect auth errors cleanly on mobile
  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      const message = err instanceof Error ? err.message : 'Google Sign-In redirect failed.';
      setAuthErrorMsg(message);
    });
  }, []);

  const handleRefreshApprovalStatus = async () => {
    if (!authUser) return;
    setCheckingApproval(true);
    try {
      const updated = await refreshCloudUserAccount(authUser.uid);
      if (!updated) return;
      const adminFlag = isAdmin || updated.role === 'admin';
      const resolvedStatus: ApprovalStatus = adminFlag ? 'approved' : updated.approvalStatus;
      setIsAdmin(adminFlag);
      setApprovalStatus(resolvedStatus);
      setRequestNote(updated.requestNote || '');
      if (adminFlag || resolvedStatus === 'approved') {
        await hydrateApprovedUserCloudData(
          authUser,
          updated.spellerName,
          updated,
          adminFlag
        );
      }
    } finally {
      setCheckingApproval(false);
    }
  };

  const handleSaveAccessNote = async (spellerName: string, note: string) => {
    if (!authUser) return;
    await updateOwnAccessRequestNote(authUser.uid, spellerName, note);
    setRequestNote(note);
    setProfile((prev) => ({ ...prev, name: spellerName }));
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsAdmin(false);
      setApprovalStatus(null);
      setRequestNote('');
      setPendingRequestsCount(0);
      setSyncStatus('idle');
      setBestBeeRound(0);
      setViewMode('landing');
      // Clear all user-scoped local session caches so shared browsers never leak previous user history
      try {
        localStorage.removeItem('vihaan_spelling_progress_v2');
        localStorage.removeItem('vihaan_spelling_sessions');
        localStorage.removeItem('vihaan_spelling_profile');
        localStorage.removeItem('vihaan_spelling_badges_v2');
        localStorage.removeItem('vihaan_spelling_sets_v2');
        localStorage.removeItem('vihaan_spelling_words_v2');
        localStorage.removeItem('lexicon_uat_verified_words');
        sessionStorage.removeItem('lexicon_pending_signup_meta');
      } catch {
        // ignore
      }
      setProfile(loadUserProfile());
      setProgress({});
      setSessions([]);
      setBadges(loadBadges());
      setCompetitionSets(loadCompetitionSets());
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  // Keep state synced to localStorage and global audio engine
  useEffect(() => {
    saveUserProfile(profile);
    setDefaultPreferredVoiceName(profile.preferredVoiceName);
  }, [profile]);

  useEffect(() => {
    saveWords(words);
  }, [words]);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    saveCompetitionSets(competitionSets);
  }, [competitionSets]);

  const updateProfileFields = (fields: Partial<UserProfile>) => {
    setProfile((prev) => {
      const next = { ...prev, ...fields };
      if (
        authUser &&
        (fields.spokenName !== undefined ||
          fields.announceNameInPractice !== undefined ||
          fields.preferredVoiceName !== undefined)
      ) {
        saveUserVoicePrefs(authUser.uid, {
          spokenName: next.spokenName,
          announceNameInPractice: next.announceNameInPractice,
          preferredVoiceName: next.preferredVoiceName,
        });
      }
      if (authUser && hasWorkspaceAccess) {
        setSyncStatus('syncing');
        syncProfilePrefsToCloud(authUser.uid, next)
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }
      return next;
    });
  };

  // Live auto-save handler fired on every single word submitted in Stage Simulator or Practice Arena
  const handleLiveWordAttempted = (attempt: {
    word: SpellingWord;
    userSpelling: string;
    isCorrect: boolean;
    timeMs: number;
  }) => {
    liveSavedCountRef.current += 1;
    const { progress: updatedWordProg } = updateWordAttempt(
      attempt.word.id,
      attempt.userSpelling,
      attempt.isCorrect
    );

    setProgress((prev) => {
      const nextProgress = { ...prev, [attempt.word.id]: updatedWordProg };
      if (authUser && hasWorkspaceAccess) {
        const counts = computeSyllabusCounts(nextProgress, words, SEMI_FINAL_EXTRA_WORDS);
        setSyncStatus('syncing');
        syncSingleWordAttemptToCloud(
          authUser.uid,
          updatedWordProg,
          counts,
          attempt.userSpelling,
          attempt.isCorrect
        )
          .then(() => setSyncStatus('synced'))
          .catch(() => setSyncStatus('error'));
      }
      return nextProgress;
    });
  };

  // Launch Quick Practice (10 adaptive words)
  const handleStartQuickPractice = () => {
    liveSavedCountRef.current = 0;
    // Pick 10 words mixed from beginner and intermediate
    const unmastered = words.filter((w) => !progress[w.id]?.isMastered);
    const pool = unmastered.length >= 10 ? unmastered : words;
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 10);

    setActivePracticeWords(shuffled);
    setPracticeTitle('Quick 10-Word Practice');
    setPracticeMode('quick');
    setCurrentTab('practice-arena');
  };

  // Launch Challenge Mode (Difficult words: Advanced & Expert)
  const handleStartChallenge = () => {
    liveSavedCountRef.current = 0;
    const hardWords = words.filter(
      (w) => w.difficulty === 'advanced' || w.difficulty === 'expert'
    );
    const shuffled = [...hardWords].sort(() => Math.random() - 0.5).slice(0, 10);

    setActivePracticeWords(shuffled);
    setPracticeTitle('🔥 Competition Challenge Mode');
    setPracticeMode('challenge');
    setCurrentTab('practice-arena');
  };

  // Launch Mistake Review Session
  const handleStartMistakeReview = (wordsToReview?: SpellingWord[]) => {
    liveSavedCountRef.current = 0;
    const now = new Date();
    const reviewPool =
      wordsToReview ||
      words.filter((w) => {
        const p = progress[w.id];
        return p && !p.isMastered && (p.incorrect > 0 || new Date(p.nextReviewDate) <= now);
      });

    const targetList = reviewPool.length > 0 ? reviewPool.slice(0, 10) : words.slice(0, 5);
    setActivePracticeWords(targetList);
    setPracticeTitle('❌ Words to Master (Spaced Repetition)');
    setPracticeMode('mistake');
    setCurrentTab('practice-arena');
  };

  // Launch Daily Challenge (15 words)
  const handleStartDailyChallenge = () => {
    liveSavedCountRef.current = 0;
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    // Deterministic selection for today
    const dailyList: SpellingWord[] = [];
    for (let i = 0; i < 15; i++) {
      dailyList.push(words[(dayOfYear * 7 + i) % words.length]);
    }

    setActivePracticeWords(dailyList);
    setPracticeTitle('⚡ Daily 15-Word Competition Challenge');
    setPracticeMode('daily');
    setCurrentTab('practice-arena');
  };

  // Launch Recommended Practice (from Coach)
  const handleStartRecommendedPractice = (recWords: SpellingWord[]) => {
    liveSavedCountRef.current = 0;
    setActivePracticeWords(recWords);
    setPracticeTitle('🧠 Grandmaster AI Adaptive Workout');
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Single Word Practice
  const handlePracticeSingleWord = (word: SpellingWord) => {
    liveSavedCountRef.current = 0;
    setReturnTab(currentTab === 'semifinal' ? 'semifinal' : 'dashboard');
    setActivePracticeWords([word]);
    setPracticeTitle(`Drill: ${word.word.toUpperCase()}`);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Batch Word Practice (e.g. from user-provided list, filter, or Semi-Final Hub)
  const handleStartBatchPractice = (batchWords: SpellingWord[], title: string = 'Custom Word Practice') => {
    if (batchWords.length === 0) return;
    liveSavedCountRef.current = 0;
    setReturnTab(currentTab === 'semifinal' ? 'semifinal' : 'dashboard');
    setActivePracticeWords(batchWords);
    setPracticeTitle(title);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Semi-Final Stage Simulator
  const handleStartSemiFinalBee = (beePool: SpellingWord[], stageLabel: string) => {
    if (!hasWorkspaceAccess) return;
    liveSavedCountRef.current = 0;
    setViewMode('app');
    setReturnTab('semifinal');
    setBeePoolOverride(beePool);
    setBeeStageLabel(stageLabel);
    setCurrentTab('bee');
  };

  // Launch Competition Set Practice
  const handleStartSetPractice = (set: CompetitionSet) => {
    const setWords = words.filter((w) => set.wordIds.includes(w.id));
    setActivePracticeWords(setWords.length > 0 ? setWords : words.slice(0, 10));
    setPracticeTitle(`🏆 Set: ${set.title}`);
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
  };

  // Launch Fast Track Practice Session
  const handleStartFastTrackSession = (
    sessionWords: SpellingWord[],
    title: string,
    customSettings?: FastTrackSettings
  ) => {
    if (customSettings) {
      updateProfileFields({ fastTrackSettings: customSettings });
    }
    setActivePracticeWords(sessionWords);
    setPracticeTitle(title || '⚡ Fast Track Practice');
    setPracticeMode('custom');
    setCurrentTab('practice-arena');
    setIsFastTrackModalOpen(false);
  };

  const handleSaveFastTrackSettings = (newSettings: FastTrackSettings) => {
    updateProfileFields({ fastTrackSettings: newSettings });
  };

  // Complete a Practice Session
  const handleFinishPracticeSession = (
    results: {
      word: SpellingWord;
      userSpelling: string;
      isCorrect: boolean;
      timeMs: number;
    }[]
  ) => {
    const totalWords = results.length;
    const correctCount = results.filter((r) => r.isCorrect).length;
    const accuracy = totalWords > 0 ? Math.round((correctCount / totalWords) * 100) : 0;
    const totalTimeSec = Math.round(
      results.reduce((acc, r) => acc + r.timeMs, 0) / 1000
    );

    // Update any word attempts not yet live-persisted
    const updatedProgress = { ...progress };
    const cloudProgressUpdates: {
      progress: UserWordProgress;
      lastSpelling: string;
      lastIsCorrect: boolean;
    }[] = [];

    results.forEach((r, idx) => {
      if (idx >= liveSavedCountRef.current) {
        const { progress: p } = updateWordAttempt(r.word.id, r.userSpelling, r.isCorrect);
        updatedProgress[r.word.id] = p;
        cloudProgressUpdates.push({
          progress: p,
          lastSpelling: r.userSpelling,
          lastIsCorrect: r.isCorrect,
        });
      } else if (updatedProgress[r.word.id]) {
        cloudProgressUpdates.push({
          progress: updatedProgress[r.word.id],
          lastSpelling: r.userSpelling,
          lastIsCorrect: r.isCorrect,
        });
      }
    });
    liveSavedCountRef.current = 0;

    setProgress(updatedProgress);

    // Calculate XP & Streak
    let xpGained = correctCount * 20;
    if (accuracy === 100) xpGained += 50; // perfect round bonus
    if (practiceMode === 'daily') xpGained += 50;

    let newStreak = profile.streak;
    let newBestStreak = profile.bestStreak;

    if (accuracy >= 80) {
      newStreak += correctCount;
      if (newStreak > newBestStreak) {
        newBestStreak = newStreak;
      }
    } else {
      newStreak = Math.max(0, newStreak - 2);
    }

    const newTotalXp = profile.xp + xpGained;
    const newLevel = Math.max(1, Math.floor(newTotalXp / 150) + 1);

    const updatedProfile: UserProfile = {
      ...profile,
      xp: newTotalXp,
      level: newLevel,
      streak: newStreak,
      bestStreak: newBestStreak,
      lastActiveDate: new Date().toISOString().split('T')[0],
    };

    setProfile(updatedProfile);

    // Record session
    const sessionRecord: PracticeSessionRecord = {
      id: `session-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: practiceMode,
      modeTitle: practiceTitle,
      totalWords,
      correctWords: correctCount,
      accuracy,
      timeSpentSec: totalTimeSec,
      wordsDetailed: results.map((r) => ({
        word: r.word.word,
        userSpelling: r.userSpelling,
        isCorrect: r.isCorrect,
        timeMs: r.timeMs,
      })),
    };

    recordSession(sessionRecord);
    const nextSessions = loadSessions();
    setSessions(nextSessions);

    if (authUser && hasWorkspaceAccess) {
      const counts = computeSyllabusCounts(updatedProgress, words, SEMI_FINAL_EXTRA_WORDS);
      const roundScope = inferRoundScope(
        results.map((r) => r.word),
        SEMI_FINAL_EXTRA_WORDS
      );
      setSyncStatus('syncing');
      syncSessionAndSummaryToCloud({
        uid: authUser.uid,
        session: sessionRecord,
        roundScope,
        updatedWordProgressList: cloudProgressUpdates,
        profile: updatedProfile,
        statsCounts: counts,
        totalSessionsCount: nextSessions.length,
        bestBeeRound,
      })
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }

    // Evaluate Badges
    const { updatedBadges, newlyUnlocked } = evaluateBadges(
      updatedProfile,
      updatedProgress,
      sessionRecord
    );
    setBadges(updatedBadges);

    if (newlyUnlocked.length > 0) {
      setNewlyUnlockedBadge(newlyUnlocked[0]);
      if (profile.soundEnabled) soundEffects.playFanfare();
    }

    // Return to originating tab (Semi-Final or Dashboard)
    const dest = returnTab === 'semifinal' ? 'semifinal' : 'dashboard';
    setReturnTab('dashboard');
    setCurrentTab(dest);
  };

  // Complete a Spelling Bee Simulation
  const handleFinishBee = (record: {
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
  }) => {
    // Record word progress for any bee words not yet persisted live
    const updatedProgress = { ...progress };
    const searchPool = beePoolOverride && beePoolOverride.length > 0 ? beePoolOverride : allCombinedWords;
    const cloudProgressUpdates: {
      progress: UserWordProgress;
      lastSpelling: string;
      lastIsCorrect: boolean;
    }[] = [];

    record.details.forEach((d, idx) => {
      const match =
        searchPool.find((w) => w.word.toLowerCase() === d.word.toLowerCase()) ||
        allCombinedWords.find((w) => w.word.toLowerCase() === d.word.toLowerCase());
      if (match) {
        if (idx >= liveSavedCountRef.current) {
          const { progress: p } = updateWordAttempt(match.id, d.userSpelling, d.isCorrect);
          updatedProgress[match.id] = p;
          cloudProgressUpdates.push({
            progress: p,
            lastSpelling: d.userSpelling,
            lastIsCorrect: d.isCorrect,
          });
        } else if (updatedProgress[match.id]) {
          cloudProgressUpdates.push({
            progress: updatedProgress[match.id],
            lastSpelling: d.userSpelling,
            lastIsCorrect: d.isCorrect,
          });
        }
      }
    });
    liveSavedCountRef.current = 0;
    setProgress(updatedProgress);

    const xpGained = record.correctWords * 25 + record.beeRoundReached * 30;
    const newTotalXp = profile.xp + xpGained;
    const newLevel = Math.max(1, Math.floor(newTotalXp / 150) + 1);

    const updatedProfile: UserProfile = {
      ...profile,
      xp: newTotalXp,
      level: newLevel,
      streak: record.accuracy >= 80 ? profile.streak + record.correctWords : 0,
      bestStreak: Math.max(profile.bestStreak, profile.streak + record.correctWords),
      lastActiveDate: new Date().toISOString().split('T')[0],
    };
    setProfile(updatedProfile);

    const nextBestBeeRound = Math.max(bestBeeRound, record.beeRoundReached);
    setBestBeeRound(nextBestBeeRound);

    const sessionRecord: PracticeSessionRecord = {
      id: `bee-session-${Date.now()}`,
      timestamp: new Date().toISOString(),
      mode: 'bee',
      modeTitle: beeStageLabel
        ? `${beeStageLabel} (Round ${record.beeRoundReached})`
        : `Spelling Bee (Round ${record.beeRoundReached})`,
      totalWords: record.totalWords,
      correctWords: record.correctWords,
      accuracy: record.accuracy,
      timeSpentSec: record.timeSpentSec,
      beeRoundReached: record.beeRoundReached,
      wordsDetailed: record.details,
    };

    recordSession(sessionRecord);
    const nextSessions = loadSessions();
    setSessions(nextSessions);

    if (authUser && hasWorkspaceAccess) {
      const counts = computeSyllabusCounts(updatedProgress, words, SEMI_FINAL_EXTRA_WORDS);
      const roundScope = beeStageLabel?.toLowerCase().includes('semi-final')
        ? beePoolOverride?.length === SEMI_FINAL_EXTRA_WORDS.length
          ? 'semifinal'
          : 'combined'
        : inferRoundScope(record.details, SEMI_FINAL_EXTRA_WORDS);
      setSyncStatus('syncing');
      syncSessionAndSummaryToCloud({
        uid: authUser.uid,
        session: sessionRecord,
        roundScope,
        updatedWordProgressList: cloudProgressUpdates,
        profile: updatedProfile,
        statsCounts: counts,
        totalSessionsCount: nextSessions.length,
        bestBeeRound: nextBestBeeRound,
      })
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('error'));
    }

    const { updatedBadges, newlyUnlocked } = evaluateBadges(
      updatedProfile,
      updatedProgress,
      sessionRecord
    );
    setBadges(updatedBadges);

    if (newlyUnlocked.length > 0) {
      setNewlyUnlockedBadge(newlyUnlocked[0]);
    }

    const dest = returnTab === 'semifinal' ? 'semifinal' : 'dashboard';
    setBeePoolOverride(null);
    setBeeStageLabel(undefined);
    setReturnTab('dashboard');
    setCurrentTab(dest);
  };

  // Parent handlers
  const handleAddWord = (word: SpellingWord) => {
    setWords((prev) => [word, ...prev]);
  };

  const handleAddMultipleWords = (newWords: SpellingWord[]) => {
    setWords((prev) => [...newWords, ...prev]);
  };

  const handleDeleteWord = (wordId: string) => {
    setWords((prev) => prev.filter((w) => w.id !== wordId));
  };

  const handleCreateCompetitionSet = (newSet: CompetitionSet) => {
    setCompetitionSets((prev) => [newSet, ...prev]);
  };

  const masteredCount = React.useMemo(
    () => Object.values(progress).filter((p) => p.isMastered).length,
    [progress]
  );

  if (isAdminRoute) {
    return (
      <AdminBackendPage
        authUserEmail={authUser?.email}
        authUserUid={authUser?.uid}
        isAdmin={isAdmin}
        pendingRequestsCount={pendingRequestsCount}
        authErrorMsg={authErrorMsg}
        words={words}
        progress={progress}
        profile={profile}
        competitionSets={competitionSets}
        globalConfig={globalConfig}
        onAddWord={handleAddWord}
        onAddMultipleWords={handleAddMultipleWords}
        onDeleteWord={handleDeleteWord}
        onCreateCompetitionSet={handleCreateCompetitionSet}
        onStartSetPractice={(set) => {
          navigateToPublicOverview();
          setViewMode('app');
          handleStartSetPractice(set);
        }}
        onGlobalConfigSaved={(cfg) => setGlobalConfig(cfg)}
        onPendingCountChange={setPendingRequestsCount}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
        onGoToOverview={navigateToPublicOverview}
        onGoToWorkspace={() => {
          if (typeof window !== 'undefined') {
            window.history.pushState({}, '', '/');
          }
          setIsAdminRoute(false);
          setCurrentTab('dashboard');
          setViewMode('app');
        }}
      />
    );
  }

  if (viewMode === 'landing' || !hasWorkspaceAccess) {
    return (
      <>
        <LandingPage
          onLaunchApp={() => {
            if (hasWorkspaceAccess) {
              setCurrentTab('dashboard');
              setViewMode('app');
            }
          }}
          onLaunchSemiFinalSimulator={() => {
            if (hasWorkspaceAccess) {
              handleStartSemiFinalBee(
                allCombinedWords,
                'Semi-Final Championship Stage (3,499 Words)'
              );
            }
          }}
          onOpenAiChat={() => {
            setAiChatContextWord(undefined);
            setIsAiChatOpen(true);
          }}
          authUserEmail={authUser?.email}
          authUserName={profile.name || authUser?.displayName}
          isApproved={hasWorkspaceAccess}
          approvalStatus={approvalStatus}
          requestNote={requestNote}
          checkingApproval={checkingApproval}
          authErrorMsg={authErrorMsg}
          masteredCount={masteredCount}
          xp={profile.xp}
          sessionsCount={sessions.length}
          onSignInWithGoogle={handleSignInWithGoogle}
          onSignUpRequestWithGoogle={handleSignUpRequestWithGoogle}
          onRefreshApprovalStatus={handleRefreshApprovalStatus}
          onSaveAccessNote={handleSaveAccessNote}
          onSignOut={handleSignOut}
        />
        <FloatingAiChatTrigger onOpen={() => setIsAiChatOpen(true)} />
        <AiChatSupportModal
          isOpen={isAiChatOpen}
          onClose={() => {
            setIsAiChatOpen(false);
            setAiChatContextWord(undefined);
          }}
          initialWord={aiChatContextWord}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B0B] text-[#F5F5F5] font-sans selection:bg-[#FF6A00]/30 selection:text-white">
      
      {/* Global Navigation with Exit to Landing */}
      <Navbar
        currentTab={currentTab}
        setCurrentTab={(tab) => {
          if (tab === 'bee') {
            liveSavedCountRef.current = 0;
            setBeePoolOverride(null);
            setBeeStageLabel(undefined);
            setReturnTab('dashboard');
          }
          setCurrentTab(tab);
        }}
        profile={profile}
        onUpdateProfile={updateProfileFields}
        onOpenParent={() => setCurrentTab('parent')}
        isParentMode={currentTab === 'parent'}
        onOpenFastTrack={() => setIsFastTrackModalOpen(true)}
        onExitToLanding={() => setViewMode('landing')}
        onOpenAiChat={() => {
          setAiChatContextWord(undefined);
          setIsAiChatOpen(true);
        }}
        authUserEmail={authUser?.email}
        authUserName={authUser?.displayName}
        authUserPhoto={authUser?.photoURL}
        isAdmin={isAdmin}
        pendingRequestsCount={pendingRequestsCount}
        syncStatus={syncStatus}
        onSignInWithGoogle={handleSignInWithGoogle}
        onSignOut={handleSignOut}
        onOpenProfileSettings={() => setIsProfileModalOpen(true)}
      />

      {authErrorMsg && (
        <div className="bg-rose-950/80 border-b border-rose-500/40 px-4 py-2 text-xs text-rose-200 text-center">
          Google Sign-In error: {authErrorMsg}
        </div>
      )}

      {/* Main Content Router */}
      <main className="flex-1 pb-16">
        {currentTab === 'dashboard' && (
          <Dashboard
            profile={profile}
            words={words}
            progress={progress}
            recentSessions={sessions}
            onStartQuickPractice={handleStartQuickPractice}
            onStartChallenge={handleStartChallenge}
            onStartBee={() => setCurrentTab('bee')}
            onStartMistakeReview={() => setCurrentTab('review')}
            onStartDailyChallenge={handleStartDailyChallenge}
            onStartRecommendedPractice={handleStartRecommendedPractice}
            onNavigateTab={setCurrentTab}
            onPracticeSingleWord={handlePracticeSingleWord}
            onStartFastTrackSession={handleStartFastTrackSession}
            onOpenFastTrackSettings={() => setIsFastTrackModalOpen(true)}
            onUpdateFastTrackSettings={handleSaveFastTrackSettings}
            onOpenAiChat={() => {
              setAiChatContextWord(undefined);
              setIsAiChatOpen(true);
            }}
            onOpenProfileSettings={() => setIsProfileModalOpen(true)}
          />
        )}

        {currentTab === 'semifinal' && (
          <SemiFinalHub
            preliminaryWords={words}
            semiFinalExtraWords={SEMI_FINAL_EXTRA_WORDS}
            progress={progress}
            onStartBatchPractice={handleStartBatchPractice}
            onPracticeSingleWord={handlePracticeSingleWord}
            onStartSemiFinalBee={handleStartSemiFinalBee}
            cloudUserEmail={authUser?.email}
            isAdmin={isAdmin}
            onSignInWithGoogle={handleSignInWithGoogle}
            announcement={globalConfig?.announcement}
          />
        )}

        {currentTab === 'practice-arena' && activePracticeWords && (
          <PracticeArena
            words={activePracticeWords}
            title={practiceTitle}
            mode={practiceMode}
            profile={profile}
            onWordAttempted={handleLiveWordAttempted}
            onFinishSession={handleFinishPracticeSession}
            onExit={() => {
              liveSavedCountRef.current = 0;
              const dest = returnTab === 'semifinal' ? 'semifinal' : 'dashboard';
              setReturnTab('dashboard');
              setCurrentTab(dest);
            }}
          />
        )}

        {currentTab === 'bee' && (
          <SpellingBeeSimulator
            allWords={beePoolOverride || words}
            profile={profile}
            stageLabel={beeStageLabel}
            defaultTimerSeconds={globalConfig?.defaultTimerSeconds || 45}
            cloudUserEmail={authUser?.email}
            isAdmin={isAdmin}
            onSignInWithGoogle={handleSignInWithGoogle}
            onWordAttempted={handleLiveWordAttempted}
            onFinishBee={handleFinishBee}
            onExit={() => {
              liveSavedCountRef.current = 0;
              const dest = returnTab === 'semifinal' ? 'semifinal' : 'dashboard';
              setBeePoolOverride(null);
              setBeeStageLabel(undefined);
              setReturnTab('dashboard');
              setCurrentTab(dest);
            }}
          />
        )}

        {currentTab === 'review' && (
          <MistakeReview
            words={allCombinedWords}
            progress={progress}
            onStartReviewSession={handleStartMistakeReview}
            onPracticeSingleWord={handlePracticeSingleWord}
          />
        )}

        {currentTab === 'library' && (
          <WordLibrary
            words={words}
            progress={progress}
            onPracticeWord={handlePracticeSingleWord}
            onStartBatchPractice={handleStartBatchPractice}
            onAddMultipleWords={handleAddMultipleWords}
            onAddWord={handleAddWord}
          />
        )}

        {currentTab === 'progress' && (
          <ProgressDashboard
            profile={profile}
            words={allCombinedWords}
            progress={progress}
            sessions={sessions}
            badges={badges}
          />
        )}

        {currentTab === 'parent' && (
          <ParentDashboard
            words={words}
            progress={progress}
            profile={profile}
            competitionSets={competitionSets}
            onAddWord={handleAddWord}
            onAddMultipleWords={handleAddMultipleWords}
            onDeleteWord={handleDeleteWord}
            onCreateCompetitionSet={handleCreateCompetitionSet}
            onClose={() => setCurrentTab('dashboard')}
            onStartSetPractice={handleStartSetPractice}
            isGoogleAdmin={isAdmin}
            adminEmail={authUser?.email}
            adminUid={authUser?.uid}
            globalConfig={globalConfig}
            onGlobalConfigSaved={(cfg) => setGlobalConfig(cfg)}
            onPendingCountChange={setPendingRequestsCount}
            onSignInWithGoogle={handleSignInWithGoogle}
          />
        )}

        {currentTab === 'uat-lab' && (
          <PronunciationUatLab
            words={words}
            profile={profile}
            onOpenAiChatWithWord={(word) => {
              setAiChatContextWord(word);
              setIsAiChatOpen(true);
            }}
            onExit={() => setCurrentTab('dashboard')}
          />
        )}
      </main>

      {/* Unlocked Badge Modal */}
      <BadgeModal
        badge={newlyUnlockedBadge}
        onClose={() => setNewlyUnlockedBadge(null)}
      />

      {/* Fast Track Control Center Modal */}
      {isFastTrackModalOpen && (
        <FastTrackModal
          settings={profile.fastTrackSettings || DEFAULT_FAST_TRACK}
          words={words}
          progress={progress}
          onSave={handleSaveFastTrackSettings}
          onClose={() => setIsFastTrackModalOpen(false)}
          onStartSessionNow={(cfg) => {
            const result = getFastTrackSession(words, progress, cfg);
            handleStartFastTrackSession(result.sessionWords, result.title, cfg);
          }}
        />
      )}

      {/* Floating AI Chat Support Widget */}
      <FloatingAiChatTrigger
        onOpen={() => {
          setAiChatContextWord(undefined);
          setIsAiChatOpen(true);
        }}
      />

      {/* Gemini AI Chat Support Modal */}
      <AiChatSupportModal
        isOpen={isAiChatOpen}
        onClose={() => {
          setIsAiChatOpen(false);
          setAiChatContextWord(undefined);
        }}
        initialWord={aiChatContextWord}
      />

      {/* Personalized Speller Voice & Name Modal */}
      <SpellerProfileModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        profile={profile}
        authUserEmail={authUser?.email}
        onSave={updateProfileFields}
      />

      {/* Footer */}
      <footer className="border-t border-white/[0.08] bg-[#0B0B0B] py-6 text-center text-xs text-[#A5A5A5]">
        <div className="max-w-[1600px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">
              SpellingBee<span className="text-[#FF7A18]">.Cloud</span>
            </span>
            <span>·</span>
            <span>National Spelling Bee Championship Platform</span>
          </div>
          <div className="flex items-center gap-3 text-[#A5A5A5]">
            <button
              onClick={() => setViewMode('landing')}
              className="text-[#FF7A18] hover:text-[#FFA05C] font-semibold transition-colors cursor-pointer"
            >
              ← Back to Overview / Showcase
            </button>
            <span>·</span>
            <span>2,499 Preliminary + 1,000 Semi-Final = 3,499 Official Words Active</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
