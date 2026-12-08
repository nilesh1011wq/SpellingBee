import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, OperationType, handleFirestoreError, User } from '../firebase';
import {
  PracticeSessionRecord,
  SpellingWord,
  UserProfile,
  UserWordProgress,
} from '../types/spelling';

export const BOOTSTRAP_ADMIN_EMAIL = 'parimandape@gmail.com';
export const BOOTSTRAP_ADMIN_EMAILS = [
  'parimandape@gmail.com',
  'nileshmandape@gmail.com',
];

export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface CloudUserAccount {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'admin' | 'speller';
  approvalStatus: ApprovalStatus;
  requestNote?: string;
  approvedBy?: string;
  spellerName: string;
  xp: number;
  level: number;
  streak: number;
  bestStreak: number;
  soundEnabled: boolean;
  voiceGender: 'default' | 'natural' | 'female' | 'male';
  speechRate: number;
  lastActiveDate?: string;
  totalMastered: number;
  semiFinalMastered: number;
  prelimMastered: number;
  totalSessions: number;
  bestBeeRound: number;
}

export interface GlobalCompetitionConfig {
  configId: string;
  semiFinalEnabled: boolean;
  defaultTimerSeconds: number;
  announcement: string;
  updatedBy: string;
}

export const isBootstrappedAdminEmail = (email?: string | null): boolean => {
  if (!email) return false;
  return BOOTSTRAP_ADMIN_EMAILS.includes(email.trim().toLowerCase());
};

export const sanitizeId = (raw: string, maxLen = 64): string => {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '_');
  return (cleaned || 'id').slice(0, maxLen);
};

export const computeSyllabusCounts = (
  progress: Record<string, UserWordProgress>,
  prelimWords: SpellingWord[],
  semiFinalExtraWords: SpellingWord[]
) => {
  let prelimMastered = 0;
  for (const w of prelimWords) {
    if (progress[w.id]?.isMastered) prelimMastered++;
  }
  let semiFinalMastered = 0;
  for (const w of semiFinalExtraWords) {
    if (progress[w.id]?.isMastered) semiFinalMastered++;
  }
  const totalMastered = Object.values(progress).filter((p) => p.isMastered).length;
  return {
    totalMastered,
    prelimMastered,
    semiFinalMastered,
  };
};

export const inferRoundScope = (
  detailsOrWords: { word?: string; id?: string }[],
  semiFinalExtraWords: SpellingWord[]
): 'preliminary' | 'semifinal' | 'combined' => {
  const sfSet = new Set(semiFinalExtraWords.map((w) => w.word.toLowerCase()));
  let hasSf = false;
  let hasPrelim = false;
  for (const item of detailsOrWords) {
    if (item.id?.startsWith('sf-')) {
      hasSf = true;
    } else if (item.id?.startsWith('w-')) {
      hasPrelim = true;
    } else if (item.word && sfSet.has(item.word.toLowerCase())) {
      hasSf = true;
    } else {
      hasPrelim = true;
    }
    if (hasSf && hasPrelim) return 'combined';
  }
  return hasSf ? 'semifinal' : 'preliminary';
};

export async function checkUserAdminStatus(user: User): Promise<boolean> {
  if (isBootstrappedAdminEmail(user.email) && user.emailVerified) {
    return true;
  }
  const adminPath = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (err) {
    // Non-admins reading their own /admins/{uid} get null if doc absent; only throw on unexpected errors
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Missing or insufficient permissions')) {
      return false;
    }
    handleFirestoreError(err, OperationType.GET, adminPath);
  }
}

export async function ensureCloudUserAccount(
  user: User,
  fallbackProfile: UserProfile,
  signupMeta?: { spellerName?: string; requestNote?: string }
): Promise<{ account: CloudUserAccount; isAdmin: boolean; isNewUser: boolean }> {
  const userPath = `users/${user.uid}`;
  const isAdmin = await checkUserAdminStatus(user);

  let existingSnap;
  try {
    existingSnap = await getDoc(doc(db, 'users', user.uid));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (existingSnap.exists()) {
    const raw = existingSnap.data() as Partial<CloudUserAccount>;
    const effectiveIsAdmin = isAdmin || raw.role === 'admin';
    const resolvedApproval: ApprovalStatus = effectiveIsAdmin
      ? 'approved'
      : raw.approvalStatus || 'pending';

    const data: CloudUserAccount = {
      ...(raw as CloudUserAccount),
      approvalStatus: resolvedApproval,
    };

    if (
      effectiveIsAdmin &&
      (raw.role !== 'admin' || raw.approvalStatus !== 'approved') &&
      isBootstrappedAdminEmail(user.email)
    ) {
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          role: 'admin',
          approvalStatus: 'approved',
          updatedAt: serverTimestamp(),
        });
        data.role = 'admin';
        data.approvalStatus = 'approved';
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    } else if (
      raw.approvalStatus &&
      signupMeta &&
      (signupMeta.spellerName?.trim() || signupMeta.requestNote?.trim())
    ) {
      const nextSpellerName = (signupMeta.spellerName?.trim() || data.spellerName || 'Champion Speller').slice(0, 80);
      const nextNote = (signupMeta.requestNote?.trim() ?? data.requestNote ?? '').slice(0, 200);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          spellerName: nextSpellerName,
          requestNote: nextNote,
          updatedAt: serverTimestamp(),
        });
        data.spellerName = nextSpellerName;
        data.requestNote = nextNote;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    }
    return { account: data, isAdmin: effectiveIsAdmin, isNewUser: false };
  }

  const safeEmail = (user.email || `${user.uid}@speller.local`).slice(0, 254);
  const safeDisplayName = (user.displayName || safeEmail.split('@')[0] || 'Speller').slice(0, 120);
  const safeSpellerName = (
    signupMeta?.spellerName?.trim() ||
    user.displayName ||
    fallbackProfile.name ||
    'Champion Speller'
  ).slice(0, 80);
  const safeRequestNote = (signupMeta?.requestNote?.trim() || '').slice(0, 200);
  const safePhoto = (user.photoURL || '').slice(0, 512);
  const role: 'admin' | 'speller' = isAdmin ? 'admin' : 'speller';
  const approvalStatus: ApprovalStatus = isAdmin ? 'approved' : 'pending';

  const payload = {
    uid: user.uid,
    email: safeEmail,
    displayName: safeDisplayName,
    ...(safePhoto ? { photoURL: safePhoto } : {}),
    role,
    approvalStatus,
    ...(safeRequestNote ? { requestNote: safeRequestNote } : {}),
    ...(isAdmin ? { approvedBy: user.uid } : {}),
    spellerName: safeSpellerName,
    xp: 0,
    level: 1,
    streak: 0,
    bestStreak: 0,
    soundEnabled: fallbackProfile.soundEnabled ?? true,
    voiceGender: fallbackProfile.voiceGender ?? 'natural',
    speechRate: Number(fallbackProfile.speechRate ?? 0.9),
    lastActiveDate: new Date().toISOString().split('T')[0],
    totalMastered: 0,
    semiFinalMastered: 0,
    prelimMastered: 0,
    totalSessions: 0,
    bestBeeRound: 0,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', user.uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  return {
    account: {
      uid: user.uid,
      email: safeEmail,
      displayName: safeDisplayName,
      photoURL: safePhoto || undefined,
      role,
      approvalStatus,
      requestNote: safeRequestNote || undefined,
      approvedBy: isAdmin ? user.uid : undefined,
      spellerName: safeSpellerName,
      xp: 0,
      level: 1,
      streak: 0,
      bestStreak: 0,
      soundEnabled: payload.soundEnabled,
      voiceGender: payload.voiceGender,
      speechRate: payload.speechRate,
      lastActiveDate: payload.lastActiveDate,
      totalMastered: 0,
      semiFinalMastered: 0,
      prelimMastered: 0,
      totalSessions: 0,
      bestBeeRound: 0,
    },
    isAdmin,
    isNewUser: true,
  };
}

export async function refreshCloudUserAccount(uid: string): Promise<CloudUserAccount | null> {
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<CloudUserAccount>;
    return {
      ...(raw as CloudUserAccount),
      approvalStatus: raw.role === 'admin' ? 'approved' : raw.approvalStatus || 'pending',
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }
}

export async function updateOwnAccessRequestNote(
  uid: string,
  spellerName: string,
  requestNote: string
): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists() || !snap.data().approvalStatus) return;
    await updateDoc(doc(db, 'users', uid), {
      spellerName: (spellerName.trim() || 'Champion Speller').slice(0, 80),
      requestNote: requestNote.trim().slice(0, 200),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function loadCloudProgressAndSessions(uid: string): Promise<{
  progressMap: Record<string, UserWordProgress>;
  sessions: PracticeSessionRecord[];
}> {
  const progressPath = `users/${uid}/wordProgress`;
  const progressMap: Record<string, UserWordProgress> = {};

  try {
    const wpSnap = await getDocs(collection(db, 'users', uid, 'wordProgress'));
    wpSnap.forEach((d) => {
      const data = d.data();
      const wordId = String(data.wordId || d.id);
      progressMap[wordId] = {
        wordId,
        attempts: Number(data.attempts || 0),
        correct: Number(data.correct || 0),
        incorrect: Number(data.incorrect || 0),
        isMastered: Boolean(data.isMastered),
        srsStage: Number(data.srsStage || 0),
        nextReviewDate: String(data.nextReviewDate || new Date().toISOString()),
        lastAttemptDate: data.lastAttemptDate ? String(data.lastAttemptDate) : undefined,
        history: data.lastSpelling
          ? [
              {
                spelling: String(data.lastSpelling),
                isCorrect: Boolean(data.lastIsCorrect),
                timestamp: String(data.lastAttemptDate || new Date().toISOString()),
              },
            ]
          : [],
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, progressPath);
  }

  const sessionsPath = `users/${uid}/sessions`;
  const sessions: PracticeSessionRecord[] = [];

  try {
    const sessQuery = query(
      collection(db, 'users', uid, 'sessions'),
      orderBy('timestamp', 'desc'),
      limit(50)
    );
    const sessSnap = await getDocs(sessQuery);
    sessSnap.forEach((d) => {
      const data = d.data();
      const summaryWords = Array.isArray(data.summaryWords)
        ? data.summaryWords.map((sw: Record<string, unknown>) => ({
            word: String(sw.word || ''),
            userSpelling: String(sw.userSpelling || ''),
            isCorrect: Boolean(sw.isCorrect),
            timeMs: Number(sw.timeMs || 0),
          }))
        : [];
      sessions.push({
        id: String(data.sessionId || d.id),
        timestamp: String(data.timestamp || new Date().toISOString()),
        mode: (data.mode || 'custom') as PracticeSessionRecord['mode'],
        modeTitle: String(data.modeTitle || 'Practice Session'),
        totalWords: Number(data.totalWords || 0),
        correctWords: Number(data.correctWords || 0),
        accuracy: Number(data.accuracy || 0),
        timeSpentSec: Number(data.timeSpentSec || 0),
        beeRoundReached:
          typeof data.beeRoundReached === 'number' ? data.beeRoundReached : undefined,
        wordsDetailed: summaryWords,
      });
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, sessionsPath);
  }

  return { progressMap, sessions };
}

export async function syncSingleWordAttemptToCloud(
  uid: string,
  wordProgress: UserWordProgress,
  statsCounts: {
    totalMastered: number;
    prelimMastered: number;
    semiFinalMastered: number;
  },
  lastSpelling: string,
  lastIsCorrect: boolean
): Promise<void> {
  const safeWordId = sanitizeId(wordProgress.wordId, 64);
  const wpPath = `users/${uid}/wordProgress/${safeWordId}`;
  const userPath = `users/${uid}`;

  try {
    await setDoc(doc(db, 'users', uid, 'wordProgress', safeWordId), {
      uid,
      wordId: safeWordId,
      attempts: Math.max(0, Math.min(100000, Math.floor(wordProgress.attempts))),
      correct: Math.max(0, Math.min(100000, Math.floor(wordProgress.correct))),
      incorrect: Math.max(0, Math.min(100000, Math.floor(wordProgress.incorrect))),
      isMastered: Boolean(wordProgress.isMastered),
      srsStage: Math.max(0, Math.min(10, Math.floor(wordProgress.srsStage))),
      nextReviewDate: (wordProgress.nextReviewDate || new Date().toISOString()).slice(0, 64),
      lastAttemptDate: (wordProgress.lastAttemptDate || new Date().toISOString()).slice(0, 64),
      lastSpelling: lastSpelling.slice(0, 120),
      lastIsCorrect: Boolean(lastIsCorrect),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, wpPath);
  }

  try {
    await updateDoc(doc(db, 'users', uid), {
      lastActiveDate: new Date().toISOString().split('T')[0],
      totalMastered: statsCounts.totalMastered,
      prelimMastered: statsCounts.prelimMastered,
      semiFinalMastered: statsCounts.semiFinalMastered,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function syncSessionAndSummaryToCloud(params: {
  uid: string;
  session: PracticeSessionRecord;
  roundScope: 'preliminary' | 'semifinal' | 'combined';
  updatedWordProgressList: {
    progress: UserWordProgress;
    lastSpelling: string;
    lastIsCorrect: boolean;
  }[];
  profile: UserProfile;
  statsCounts: {
    totalMastered: number;
    prelimMastered: number;
    semiFinalMastered: number;
  };
  totalSessionsCount: number;
  bestBeeRound: number;
}): Promise<void> {
  const {
    uid,
    session,
    roundScope,
    updatedWordProgressList,
    profile,
    statsCounts,
    totalSessionsCount,
    bestBeeRound,
  } = params;

  // Chunk batch writes for wordProgress (<= 400 per batch)
  const chunkSize = 400;
  for (let i = 0; i < updatedWordProgressList.length; i += chunkSize) {
    const slice = updatedWordProgressList.slice(i, i + chunkSize);
    const batch = writeBatch(db);
    for (const item of slice) {
      const safeWordId = sanitizeId(item.progress.wordId, 64);
      batch.set(doc(db, 'users', uid, 'wordProgress', safeWordId), {
        uid,
        wordId: safeWordId,
        attempts: Math.max(0, Math.min(100000, Math.floor(item.progress.attempts))),
        correct: Math.max(0, Math.min(100000, Math.floor(item.progress.correct))),
        incorrect: Math.max(0, Math.min(100000, Math.floor(item.progress.incorrect))),
        isMastered: Boolean(item.progress.isMastered),
        srsStage: Math.max(0, Math.min(10, Math.floor(item.progress.srsStage))),
        nextReviewDate: (item.progress.nextReviewDate || new Date().toISOString()).slice(0, 64),
        lastAttemptDate: (item.progress.lastAttemptDate || new Date().toISOString()).slice(0, 64),
        lastSpelling: item.lastSpelling.slice(0, 120),
        lastIsCorrect: Boolean(item.lastIsCorrect),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${uid}/wordProgress`);
    }
  }

  // Persist SessionRecord
  const safeSessionId = sanitizeId(session.id, 128);
  const sessionPath = `users/${uid}/sessions/${safeSessionId}`;
  const summaryWords = session.wordsDetailed.slice(0, 25).map((w) => ({
    word: String(w.word).slice(0, 80),
    userSpelling: String(w.userSpelling).slice(0, 80),
    isCorrect: Boolean(w.isCorrect),
    timeMs: Math.max(0, Math.floor(w.timeMs || 0)),
  }));

  try {
    await setDoc(doc(db, 'users', uid, 'sessions', safeSessionId), {
      uid,
      sessionId: safeSessionId,
      timestamp: session.timestamp.slice(0, 64),
      mode: session.mode,
      modeTitle: (session.modeTitle || 'Practice Session').slice(0, 160),
      roundScope,
      totalWords: Math.max(0, Math.min(5000, Math.floor(session.totalWords))),
      correctWords: Math.max(0, Math.min(5000, Math.floor(session.correctWords))),
      accuracy: Math.max(0, Math.min(100, Math.floor(session.accuracy))),
      timeSpentSec: Math.max(0, Math.min(86400, Math.floor(session.timeSpentSec))),
      ...(typeof session.beeRoundReached === 'number'
        ? { beeRoundReached: Math.max(0, Math.min(1000, Math.floor(session.beeRoundReached))) }
        : {}),
      summaryWords,
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, sessionPath);
  }

  // Update UserAccount summary
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      spellerName: (profile.name || 'Champion Speller').slice(0, 80),
      xp: Math.max(0, Math.floor(profile.xp)),
      level: Math.max(1, Math.floor(profile.level)),
      streak: Math.max(0, Math.floor(profile.streak)),
      bestStreak: Math.max(0, Math.floor(profile.bestStreak)),
      soundEnabled: Boolean(profile.soundEnabled),
      voiceGender: profile.voiceGender || 'natural',
      speechRate: Number(profile.speechRate || 0.9),
      lastActiveDate: (profile.lastActiveDate || new Date().toISOString().split('T')[0]).slice(0, 32),
      totalMastered: statsCounts.totalMastered,
      prelimMastered: statsCounts.prelimMastered,
      semiFinalMastered: statsCounts.semiFinalMastered,
      totalSessions: Math.max(1, totalSessionsCount),
      bestBeeRound: Math.max(0, bestBeeRound),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function syncProfilePrefsToCloud(uid: string, profile: UserProfile): Promise<void> {
  const userPath = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      spellerName: (profile.name || 'Champion Speller').slice(0, 80),
      soundEnabled: Boolean(profile.soundEnabled),
      voiceGender: profile.voiceGender || 'natural',
      speechRate: Number(profile.speechRate || 0.9),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function loadGlobalConfigFromCloud(): Promise<GlobalCompetitionConfig | null> {
  const path = 'appConfig/global';
  try {
    const snap = await getDoc(doc(db, 'appConfig', 'global'));
    if (!snap.exists()) return null;
    return snap.data() as GlobalCompetitionConfig;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (msg.includes('Missing or insufficient permissions')) {
      return null;
    }
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function saveGlobalConfigByAdmin(
  adminUid: string,
  config: Omit<GlobalCompetitionConfig, 'configId' | 'updatedBy'>
): Promise<void> {
  const path = 'appConfig/global';
  try {
    await setDoc(doc(db, 'appConfig', 'global'), {
      configId: 'global',
      semiFinalEnabled: Boolean(config.semiFinalEnabled),
      defaultTimerSeconds: Math.max(10, Math.min(300, Math.floor(config.defaultTimerSeconds || 45))),
      announcement: (config.announcement || '').slice(0, 400),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchAllLearnersForAdmin(): Promise<CloudUserAccount[]> {
  const path = 'users';
  try {
    const pendingQuery = query(
      collection(db, 'users'),
      where('approvalStatus', '==', 'pending'),
      limit(300)
    );
    const topQuery = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(300));
    const [pendingSnap, topSnap] = await Promise.all([
      getDocs(pendingQuery),
      getDocs(topQuery),
    ]);

    const byUid = new Map<string, CloudUserAccount>();
    const mapDoc = (d: { id: string; data: () => unknown }): CloudUserAccount => {
      const raw = d.data() as Partial<CloudUserAccount>;
      return {
        ...(raw as CloudUserAccount),
        uid: raw.uid || d.id,
        approvalStatus:
          raw.role === 'admin' || isBootstrappedAdminEmail(raw.email)
            ? 'approved'
            : raw.approvalStatus || 'pending',
      };
    };

    pendingSnap.docs.forEach((d) => {
      const acc = mapDoc(d);
      byUid.set(acc.uid, acc);
    });
    topSnap.docs.forEach((d) => {
      const acc = mapDoc(d);
      if (!byUid.has(acc.uid)) {
        byUid.set(acc.uid, acc);
      }
    });

    return Array.from(byUid.values());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function setUserApprovalStatusByAdmin(
  targetUid: string,
  status: ApprovalStatus,
  adminUid: string
): Promise<void> {
  const userPath = `users/${targetUid}`;
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      approvalStatus: status,
      approvedBy: adminUid.slice(0, 128),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }
}

export async function toggleAdminRoleByBootstrappedAdmin(
  target: CloudUserAccount,
  makeAdmin: boolean,
  grantedByUid: string
): Promise<void> {
  const userPath = `users/${target.uid}`;
  const adminPath = `admins/${target.uid}`;
  try {
    await updateDoc(doc(db, 'users', target.uid), {
      role: makeAdmin ? 'admin' : 'speller',
      ...(makeAdmin ? { approvalStatus: 'approved', approvedBy: grantedByUid.slice(0, 128) } : {}),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, userPath);
  }

  try {
    if (makeAdmin) {
      await setDoc(doc(db, 'admins', target.uid), {
        uid: target.uid,
        email: target.email.slice(0, 254),
        displayName: target.displayName.slice(0, 120),
        grantedBy: grantedByUid,
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(doc(db, 'admins', target.uid));
    }
  } catch (err) {
    handleFirestoreError(err, makeAdmin ? OperationType.CREATE : OperationType.DELETE, adminPath);
  }
}
