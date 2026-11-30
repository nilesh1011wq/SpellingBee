import React, { useState } from 'react';
import {
  Award,
  ArrowRight,
  CheckCircle2,
  Clock,
  Cloud,
  LogIn,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserPlus,
  Volume2,
  XCircle,
} from 'lucide-react';
import { LandingNavbar } from './LandingNavbar';
import { ApprovalStatus } from '../../utils/cloudSync';
import { speakWord } from '../../utils/audio';

interface LandingPageProps {
  onLaunchApp: () => void;
  onLaunchSemiFinalSimulator?: () => void;
  onOpenAiChat?: () => void;
  authUserEmail?: string | null;
  authUserName?: string | null;
  isApproved?: boolean;
  approvalStatus?: ApprovalStatus | null;
  requestNote?: string;
  checkingApproval?: boolean;
  authErrorMsg?: string | null;
  masteredCount?: number;
  xp?: number;
  sessionsCount?: number;
  onSignInWithGoogle?: () => void;
  onSignUpRequestWithGoogle?: (spellerName: string, requestNote: string) => void;
  onRefreshApprovalStatus?: () => void;
  onSaveAccessNote?: (spellerName: string, requestNote: string) => Promise<void>;
  onSignOut?: () => void;
}

const SAMPLE_STAGE_WORDS = [
  {
    word: 'accommodate',
    diacritic: '/ə-ˈkä-mə-ˌdāt/',
    pos: 'verb',
    origin: 'Latin accommodare',
    tip: 'Double C, double M',
  },
  {
    word: 'regalia',
    diacritic: '/ri-ˈgāl-yə/',
    pos: 'noun',
    origin: 'Latin regalis',
    tip: 'Emblems of royalty',
  },
  {
    word: 'bureaucracy',
    diacritic: '/byu̇-ˈrä-krə-sē/',
    pos: 'noun',
    origin: 'French bureau + Greek kratos',
    tip: 'Watch e-a-u sequence',
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchApp,
  onLaunchSemiFinalSimulator,
  onOpenAiChat,
  authUserEmail,
  authUserName,
  isApproved = false,
  approvalStatus = null,
  requestNote = '',
  checkingApproval = false,
  authErrorMsg = null,
  masteredCount = 0,
  xp = 0,
  sessionsCount = 0,
  onSignInWithGoogle,
  onSignUpRequestWithGoogle,
  onRefreshApprovalStatus,
  onSaveAccessNote,
  onSignOut,
}) => {
  const [authTab, setAuthTab] = useState<'signin' | 'signup'>('signin');
  const [signupName, setSignupName] = useState<string>(authUserName || '');
  const [signupNote, setSignupNote] = useState<string>(requestNote || '');
  const [formError, setFormError] = useState<string | null>(null);
  const [savingNote, setSavingNote] = useState<boolean>(false);
  const [noteSavedFeedback, setNoteSavedFeedback] = useState<boolean>(false);
  const [selectedSampleIdx, setSelectedSampleIdx] = useState<number>(0);

  React.useEffect(() => {
    if (authUserName && !signupName) {
      setSignupName(authUserName);
    }
  }, [authUserName, signupName]);

  React.useEffect(() => {
    if (requestNote) {
      setSignupNote(requestNote);
    }
  }, [requestNote]);

  const hasWorkspaceAccess = Boolean(authUserEmail && isApproved);
  const isPending = Boolean(authUserEmail && !isApproved && approvalStatus === 'pending');
  const isRejected = Boolean(authUserEmail && !isApproved && approvalStatus === 'rejected');
  const sampleWord = SAMPLE_STAGE_WORDS[selectedSampleIdx];

  const handleSubmitSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName.trim()) {
      setFormError('Please enter the speller’s full name to sign up.');
      return;
    }
    setFormError(null);
    onSignUpRequestWithGoogle?.(signupName.trim(), signupNote.trim());
  };

  const handleSavePendingNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSaveAccessNote) return;
    setSavingNote(true);
    setNoteSavedFeedback(false);
    try {
      await onSaveAccessNote(signupName.trim() || authUserName || 'Champion Speller', signupNote.trim());
      setNoteSavedFeedback(true);
      setTimeout(() => setNoteSavedFeedback(false), 2500);
    } finally {
      setSavingNote(false);
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden flex flex-col bg-[#0B0B0B] text-[#F5F5F5] font-sans relative selection:bg-[#FF6A00]/30 selection:text-white">
      {/* Ambient Radial Spotlight */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full bg-[#FF6A00]/12 blur-[120px]" />
        <div className="absolute -bottom-40 right-1/6 w-[420px] h-[420px] rounded-full bg-amber-500/8 blur-[110px]" />
      </div>

      {/* Top Navigation (Common for All Users) */}
      <LandingNavbar
        onLaunchApp={onLaunchApp}
        onLaunchSemiFinalSimulator={onLaunchSemiFinalSimulator}
        onOpenAiChat={onOpenAiChat}
        authUserEmail={authUserEmail}
        isApproved={isApproved}
        approvalStatus={approvalStatus}
        onSignInWithGoogle={onSignInWithGoogle}
        onSignOut={onSignOut}
      />

      {/* Single-Page Centered Overview + Common Speller Sign In / Sign Up */}
      <main className="relative z-10 flex-1 min-h-0 flex items-center px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-7xl w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
          {/* LEFT COLUMN: Championship Overview */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/15 border border-[#FF6A00]/30 text-[11px] font-bold tracking-wider uppercase text-[#FFA05C]">
              <Award className="w-3.5 h-3.5" />
              <span>Semi-Final & Preliminary Championship · 3,499 Words</span>
            </div>

            <h1 className="text-3xl sm:text-4xl xl:text-5xl font-extrabold tracking-tight leading-[1.08] text-white">
              One-Screen Stage Mastery.{' '}
              <span className="bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#FFA05C] bg-clip-text text-transparent">
                Personalized Cloud History.
              </span>
            </h1>

            <p className="text-sm sm:text-[15px] text-[#B5B5B5] max-w-2xl leading-relaxed">
              Practice all <span className="text-white font-semibold">2,499 Preliminary</span> +{' '}
              <span className="text-[#FFA05C] font-semibold">1,000 Semi-Final</span> words with US pronouncer audio, timed Bee rounds, and your own independent cloud progress history.
            </p>

            {/* 3 Compact Syllabus Metrics */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl bg-[#151515]/90 border border-white/[0.08] p-3">
                <div className="text-lg sm:text-xl font-extrabold font-mono text-white">2,499</div>
                <div className="text-[11px] text-[#9E9E9E] font-medium">Preliminary List</div>
              </div>
              <div className="rounded-2xl bg-[#151515]/90 border border-[#FF6A00]/25 p-3">
                <div className="text-lg sm:text-xl font-extrabold font-mono text-[#FFA05C]">+1,000</div>
                <div className="text-[11px] text-[#9E9E9E] font-medium">Semi-Final Round</div>
              </div>
              <div className="rounded-2xl bg-[#151515]/90 border border-emerald-500/25 p-3">
                <div className="text-lg sm:text-xl font-extrabold font-mono text-emerald-400">Live Sync</div>
                <div className="text-[11px] text-[#9E9E9E] font-medium">Per-Word Auto-Save</div>
              </div>
            </div>

            {/* Compact Interactive Pronunciation Preview Strip */}
            <div className="rounded-2xl bg-[#141414]/90 border border-white/[0.08] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => speakWord(sampleWord.word, { rate: 0.9 })}
                  className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] text-white flex items-center justify-center shrink-0 shadow-md shadow-[#FF6A00]/25 hover:scale-105 transition-transform cursor-pointer"
                  title="Hear Official US Pronunciation"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-bold text-white capitalize">
                      {sampleWord.word}
                    </span>
                    <span className="text-xs font-mono text-[#FFA05C]">{sampleWord.diacritic}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.06] text-[#A5A5A5] italic">
                      {sampleWord.pos}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#9A9A9A]">
                    {sampleWord.origin} · <span className="text-emerald-400">{sampleWord.tip}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                {SAMPLE_STAGE_WORDS.map((item, idx) => (
                  <button
                    key={item.word}
                    type="button"
                    onClick={() => {
                      setSelectedSampleIdx(idx);
                      speakWord(item.word, { rate: 0.9 });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer ${
                      idx === selectedSampleIdx
                        ? 'bg-[#FF6A00] text-white'
                        : 'bg-white/[0.05] text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Common Speller Sign In / Sign Up Card on Overview Page */}
          <div className="lg:col-span-5">
            <div className="rounded-3xl bg-[#151515]/95 border border-white/[0.12] p-5 sm:p-6 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.85)] space-y-4">
              {/* CASE 1: SIGNED OUT — COMMON SIGN IN & SIGN UP */}
              {!authUserEmail && (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-lg font-extrabold text-white">
                        Speller Portal
                      </h2>
                      <p className="text-xs text-[#A5A5A5]">
                        Sign in or register to save your personal practice history
                      </p>
                    </div>
                    <Cloud className="w-5 h-5 text-[#FF7A18] shrink-0" />
                  </div>

                  {/* Sign In / Sign Up Tab Switcher */}
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0D0D0D] border border-white/[0.08]">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signin');
                        setFormError(null);
                      }}
                      className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        authTab === 'signin'
                          ? 'bg-[#FF6A00] text-white shadow-sm'
                          : 'text-[#A5A5A5] hover:text-white'
                      }`}
                    >
                      <LogIn className="w-3.5 h-3.5" />
                      <span>Sign In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signup');
                        setFormError(null);
                      }}
                      className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                        authTab === 'signup'
                          ? 'bg-[#FF6A00] text-white shadow-sm'
                          : 'text-[#A5A5A5] hover:text-white'
                      }`}
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Sign Up (New User)</span>
                    </button>
                  </div>

                  {(authErrorMsg || formError) && (
                    <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
                      {formError || authErrorMsg}
                    </div>
                  )}

                  {authTab === 'signin' ? (
                    <div className="space-y-3.5 pt-1">
                      <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-3.5 text-xs text-[#CCCCCC] space-y-1.5">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>Speller Account Sign In</span>
                        </div>
                        <p className="text-[#9E9E9E] leading-relaxed">
                          Sign in with your Google account to resume your Semi-Final Stage progress and personal word history.
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSignInWithGoogle?.()}
                        className="w-full py-3 px-4 rounded-xl bg-white hover:bg-amber-50 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
                      >
                        <LogIn className="w-4 h-4 text-[#FF6A00]" />
                        <span>Sign In with Google</span>
                      </button>

                      <p className="text-[11px] text-center text-[#8F8F8F]">
                        New speller? Switch to{' '}
                        <button
                          type="button"
                          onClick={() => setAuthTab('signup')}
                          className="text-[#FFA05C] font-bold hover:underline cursor-pointer"
                        >
                          Sign Up (New User)
                        </button>{' '}
                        to request access.
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitSignUp} className="space-y-3 pt-1">
                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wide text-[#A5A5A5] mb-1">
                          Speller Full Name *
                        </label>
                        <input
                          type="text"
                          maxLength={80}
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          placeholder="e.g. Aarav Sharma"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0D0D] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold uppercase tracking-wide text-[#A5A5A5] mb-1">
                          Grade / School / Note
                        </label>
                        <input
                          type="text"
                          maxLength={180}
                          value={signupNote}
                          onChange={(e) => setSignupNote(e.target.value)}
                          placeholder="e.g. Grade 5 · Semi-Final prep"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0D0D0D] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/25 transition-all cursor-pointer"
                      >
                        <UserPlus className="w-4 h-4" />
                        <span>Sign Up & Request Access with Google</span>
                      </button>

                      <p className="text-[11px] text-center text-[#8F8F8F]">
                        Your account is activated once approved.
                      </p>
                    </form>
                  )}
                </>
              )}

              {/* CASE 2: SIGNED IN — PENDING APPROVAL */}
              {isPending && (
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center text-amber-300">
                        <Clock className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="text-base font-extrabold text-white">
                          Pending Approval
                        </h2>
                        <p className="text-xs text-[#A5A5A5] truncate max-w-[230px]">
                          {authUserEmail}
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase">
                      Pending
                    </span>
                  </div>

                  <p className="text-xs text-[#CCCCCC] leading-relaxed bg-white/[0.04] border border-white/[0.08] rounded-xl p-3">
                    Your registration request has been submitted. Once approved, click below to launch your personal spelling arena and cloud progress history.
                  </p>

                  <form onSubmit={handleSavePendingNote} className="space-y-2">
                    <input
                      type="text"
                      maxLength={80}
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      placeholder="Speller Name"
                      className="w-full px-3 py-2 rounded-xl bg-[#0D0D0D] border border-white/[0.12] text-xs text-white focus:border-[#FF6A00] focus:outline-none"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        maxLength={180}
                        value={signupNote}
                        onChange={(e) => setSignupNote(e.target.value)}
                        placeholder="Grade / School / Note"
                        className="flex-1 px-3 py-2 rounded-xl bg-[#0D0D0D] border border-white/[0.12] text-xs text-white focus:border-[#FF6A00] focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={savingNote}
                        className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer shrink-0"
                      >
                        {noteSavedFeedback ? 'Saved!' : savingNote ? '...' : 'Update Note'}
                      </button>
                    </div>
                  </form>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={checkingApproval}
                      onClick={() => onRefreshApprovalStatus?.()}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${checkingApproval ? 'animate-spin' : ''}`} />
                      <span>{checkingApproval ? 'Checking...' : 'Check Approval Status'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onSignOut?.()}
                      className="py-2.5 px-3.5 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-[#E5E5E5] flex items-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}

              {/* CASE 3: SIGNED IN — ACCESS DECLINED */}
              {isRejected && (
                <div className="space-y-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center text-rose-300">
                      <XCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-extrabold text-white">Access Declined</h2>
                      <p className="text-xs text-[#A5A5A5]">{authUserEmail}</p>
                    </div>
                  </div>
                  <p className="text-xs text-rose-200 bg-rose-950/60 border border-rose-500/30 rounded-xl p-3 leading-relaxed">
                    Your access request was declined. Please contact your coordinator or sign out to switch accounts.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSignOut?.()}
                    className="w-full py-2.5 px-4 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out & Switch Account</span>
                  </button>
                </div>
              )}

              {/* CASE 4: APPROVED USER — COMMON SPELLER LAUNCHER */}
              {hasWorkspaceAccess && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
                        <CheckCircle2 className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-base font-extrabold text-white truncate">
                          Welcome, {authUserName || authUserEmail?.split('@')[0]}
                        </h2>
                        <p className="text-[11px] text-[#A5A5A5] truncate">{authUserEmail}</p>
                      </div>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                      Active
                    </span>
                  </div>

                  {/* Personal Cloud Progress Snapshot */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-[#0D0D0D] border border-white/[0.08] p-2.5 text-center">
                      <div className="text-sm font-extrabold font-mono text-white">
                        {masteredCount.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[#8F8F8F]">Mastered / 3,499</div>
                    </div>
                    <div className="rounded-xl bg-[#0D0D0D] border border-white/[0.08] p-2.5 text-center">
                      <div className="text-sm font-extrabold font-mono text-[#FFA05C]">
                        {xp.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-[#8F8F8F]">Total XP</div>
                    </div>
                    <div className="rounded-xl bg-[#0D0D0D] border border-white/[0.08] p-2.5 text-center">
                      <div className="text-sm font-extrabold font-mono text-emerald-400">
                        {sessionsCount}
                      </div>
                      <div className="text-[10px] text-[#8F8F8F]">Saved Sessions</div>
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    {onLaunchSemiFinalSimulator && (
                      <button
                        type="button"
                        onClick={onLaunchSemiFinalSimulator}
                        className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/25 hover:brightness-110 transition-all cursor-pointer"
                      >
                        <Award className="w-4 h-4" />
                        <span>Launch Semi-Final Stage Simulator</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={onLaunchApp}
                        className="py-2.5 px-3 rounded-xl bg-white hover:bg-amber-50 text-slate-900 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
                        <span>Open Practice Hub</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onSignOut?.()}
                        className="py-2.5 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#E5E5E5] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Single-Line Compact Footer */}
      <footer className="relative z-10 shrink-0 py-2.5 px-4 sm:px-6 lg:px-8 border-t border-white/[0.06] text-[11px] text-[#7A7A7A]">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>LEXICON PRO · 2,499 Preliminary + 1,000 Semi-Final Words (3,499 Total)</span>
          <span>Independent Speller Accounts & Automatic Cloud Progress History</span>
        </div>
      </footer>
    </div>
  );
};
