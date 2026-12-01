import React, { useState } from 'react';
import {
  Award,
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Cloud,
  LogIn,
  LogOut,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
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
    tip: 'Double C, double M — room for 2 Cats & 2 Mice',
  },
  {
    word: 'regalia',
    diacritic: '/ri-ˈgāl-yə/',
    pos: 'noun',
    origin: 'Latin regalis',
    tip: 'Emblems & insignia of royalty',
  },
  {
    word: 'bureaucracy',
    diacritic: '/byu̇-ˈrä-krə-sē/',
    pos: 'noun',
    origin: 'French bureau + Greek kratos',
    tip: 'Watch the French e-a-u vowel cluster',
  },
  {
    word: 'chiaroscuro',
    diacritic: '/kē-ˌär-ə-ˈskyu̇r-ō/',
    pos: 'noun',
    origin: 'Italian chiaro + oscuro',
    tip: 'Italian ch = /k/ sound, sc = /sk/',
  },
  {
    word: 'convalesce',
    diacritic: '/ˌkän-və-ˈles/',
    pos: 'verb',
    origin: 'Latin convalescere',
    tip: 'Inceptive suffix -esce with silent c',
  },
];

const PLATFORM_PILLARS = [
  {
    icon: Volume2,
    title: 'US Pronouncer Studio',
    detail: 'Merriam-Webster General American audio with 0.9x stage speed and 0.65x slow syllable enunciation.',
    stat: '3,499 Audio Words',
  },
  {
    icon: Trophy,
    title: 'Official Bee Simulator',
    detail: 'Authentic podium rounds with definition, origin, sentence prompts, timers, and voice spelling.',
    stat: 'Prelim & Semi-Final',
  },
  {
    icon: RotateCcw,
    title: 'Smart SRS Mistake Queue',
    detail: 'Every missed word automatically schedules Day 1, 2, 4, 7, and 14 spaced-repetition drills.',
    stat: '100% Retention Engine',
  },
  {
    icon: Brain,
    title: 'Gemini AI Polymath Coach',
    detail: 'Instant etymology breakdowns, custom mnemonics, root rules, and live championship coaching.',
    stat: '24/7 AI Tutor',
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
    <div className="min-h-screen flex flex-col bg-[#09090B] text-[#F5F5F5] font-sans relative overflow-x-hidden selection:bg-[#FF6A00]/30 selection:text-white">
      {/* Warm Studio Ambient Lighting */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-48 left-[12%] w-[640px] h-[640px] rounded-full bg-[#FF6A00]/12 blur-[140px]" />
        <div className="absolute top-1/3 right-[5%] w-[520px] h-[520px] rounded-full bg-amber-500/8 blur-[130px]" />
        <div className="absolute -bottom-48 left-1/2 -translate-x-1/2 w-[720px] h-[360px] rounded-full bg-[#C83E00]/10 blur-[140px]" />
      </div>

      {/* Full-Width Top Navigation */}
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

      {/* Full-Width Overview Workspace */}
      <main className="relative z-10 flex-1 flex flex-col justify-center w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8 gap-6 lg:gap-7">
        {/* PRIMARY STAGE: Hero Overview (Left) + Speller Portal (Right) */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-stretch">
          {/* LEFT COLUMN: Championship Overview */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] text-[#FFA05C]">
                Scripps National Spelling Bee Championship Platform
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl xl:text-[54px] font-extrabold tracking-[-0.03em] leading-[1.06] text-white">
                Master all 3,499 Championship words with live US audio &amp; cloud history.
              </h1>

              <p className="text-sm sm:text-base lg:text-[17px] text-[#B4B4BE] max-w-3xl leading-relaxed">
                Train across <span className="text-white font-semibold">2,499 Preliminary</span> and{' '}
                <span className="text-[#FFA05C] font-semibold">1,000 Semi-Final</span> competition words with official Merriam-Webster US pronunciation, timed stage simulations, spaced-repetition mistake drills, and personalized per-word cloud auto-save.
              </p>
            </div>

            {/* 4-Column Full-Width Telemetry Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5">
              <div className="surface-card rounded-2xl p-3.5 sm:p-4">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-white tracking-tight">2,499</div>
                <div className="text-[11px] sm:text-xs text-[#9B9BA6] font-medium mt-0.5">Preliminary List</div>
              </div>
              <div className="surface-card rounded-2xl p-3.5 sm:p-4">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-[#FFA05C] tracking-tight">+1,000</div>
                <div className="text-[11px] sm:text-xs text-[#9B9BA6] font-medium mt-0.5">Semi-Final Round</div>
              </div>
              <div className="surface-card rounded-2xl p-3.5 sm:p-4">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-amber-300 tracking-tight">3,499</div>
                <div className="text-[11px] sm:text-xs text-[#9B9BA6] font-medium mt-0.5">Total Official Words</div>
              </div>
              <div className="surface-card rounded-2xl p-3.5 sm:p-4">
                <div className="text-xl sm:text-2xl font-extrabold font-mono text-emerald-400 tracking-tight">Live Sync</div>
                <div className="text-[11px] sm:text-xs text-[#9B9BA6] font-medium mt-0.5">Cloud Auto-Save</div>
              </div>
            </div>

            {/* Interactive Live Stage Pronunciation Preview */}
            <div className="surface-card rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => speakWord(sampleWord.word, { rate: 0.9 })}
                    className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] text-white flex items-center justify-center shrink-0 shadow-lg shadow-[#FF6A00]/25 hover:scale-105 active:scale-95 transition-transform cursor-pointer"
                    title="Hear Official US Pronunciation"
                  >
                    <Volume2 className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-lg sm:text-xl font-extrabold text-white capitalize tracking-tight">
                        {sampleWord.word}
                      </span>
                      <span className="text-xs sm:text-sm font-mono text-[#FFA05C]">
                        {sampleWord.diacritic}
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white/[0.06] text-[#B4B4BE]">
                        {sampleWord.pos}
                      </span>
                    </div>
                    <div className="text-xs text-[#9E9EA8] mt-0.5">
                      <span className="text-[#D4D4DC] font-medium">{sampleWord.origin}</span> ·{' '}
                      <span className="text-emerald-400">{sampleWord.tip}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => speakWord(sampleWord.word, { rate: 0.9 })}
                    className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-white/[0.07] hover:bg-white/[0.13] text-xs font-bold text-white transition-colors cursor-pointer"
                  >
                    Play 1.0x
                  </button>
                  <button
                    type="button"
                    onClick={() => speakWord(sampleWord.word, { rate: 0.65 })}
                    className="flex-1 sm:flex-none px-3 py-2 rounded-xl bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 text-xs font-bold text-[#FFA05C] transition-colors cursor-pointer"
                  >
                    Slow 0.65x
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1 border-t border-white/[0.06]">
                <span className="text-[11px] font-mono uppercase tracking-wider text-[#7C7C88] shrink-0 mr-1">
                  Try Stage Audio:
                </span>
                {SAMPLE_STAGE_WORDS.map((item, idx) => (
                  <button
                    key={item.word}
                    type="button"
                    onClick={() => {
                      setSelectedSampleIdx(idx);
                      speakWord(item.word, { rate: 0.9 });
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer shrink-0 ${
                      idx === selectedSampleIdx
                        ? 'bg-[#FF6A00] text-white shadow-sm shadow-[#FF6A00]/30'
                        : 'bg-white/[0.05] text-[#A8A8B3] hover:text-white hover:bg-white/[0.1]'
                    }`}
                  >
                    {item.word}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Speller Portal Card */}
          <div className="lg:col-span-5 xl:col-span-4 flex flex-col">
            <div className="surface-card rounded-3xl p-5 sm:p-6 lg:p-7 flex-1 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00]" />

              <div className="space-y-4 sm:space-y-5">
                {/* CASE 1: SIGNED OUT — COMMON SIGN IN & SIGN UP */}
                {!authUserEmail && (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-extrabold text-white tracking-tight">
                          Speller Portal
                        </h2>
                        <p className="text-xs sm:text-[13px] text-[#9E9EA8] mt-0.5">
                          Sign in or register to sync your personal practice history
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-[#FF6A00]/12 border border-[#FF6A00]/25 flex items-center justify-center shrink-0">
                        <Cloud className="w-5 h-5 text-[#FF8A3D]" />
                      </div>
                    </div>

                    {/* Sign In / Sign Up Tab Switcher */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0C0C0F] border border-white/[0.08]">
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab('signin');
                          setFormError(null);
                        }}
                        className={`py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          authTab === 'signin'
                            ? 'bg-[#FF6A00] text-white shadow-sm'
                            : 'text-[#A5A5AF] hover:text-white'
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
                        className={`py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          authTab === 'signup'
                            ? 'bg-[#FF6A00] text-white shadow-sm'
                            : 'text-[#A5A5AF] hover:text-white'
                        }`}
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Sign Up</span>
                      </button>
                    </div>

                    {(authErrorMsg || formError) && (
                      <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
                        {formError || authErrorMsg}
                      </div>
                    )}

                    {authTab === 'signin' ? (
                      <div className="space-y-4 pt-1">
                        <div className="rounded-2xl bg-white/[0.03] border border-white/[0.07] p-4 text-xs sm:text-[13px] text-[#CCCCCC] space-y-2">
                          <div className="font-bold text-white flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                            <span>Independent Cloud Speller Account</span>
                          </div>
                          <p className="text-[#9E9EA8] leading-relaxed">
                            Resume your exact word mastery, Semi-Final progress, mistake review queue, and streaks across phone, tablet, and PC.
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSignInWithGoogle?.()}
                          className="w-full py-3.5 px-4 rounded-xl bg-white hover:bg-amber-50 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg active:scale-[0.99] transition-all cursor-pointer"
                        >
                          <LogIn className="w-4 h-4 text-[#FF6A00]" />
                          <span>Sign In with Google</span>
                        </button>

                        <p className="text-xs text-center text-[#8F8F9B]">
                          New speller? Switch to{' '}
                          <button
                            type="button"
                            onClick={() => setAuthTab('signup')}
                            className="text-[#FFA05C] font-bold hover:underline cursor-pointer"
                          >
                            Sign Up
                          </button>{' '}
                          to request access.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitSignUp} className="space-y-3.5 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A5A5AF] mb-1.5">
                            Speller Full Name *
                          </label>
                          <input
                            type="text"
                            maxLength={80}
                            value={signupName}
                            onChange={(e) => setSignupName(e.target.value)}
                            placeholder="e.g. Aarav Sharma"
                            className="w-full px-3.5 py-3 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#A5A5AF] mb-1.5">
                            Grade / School / Note
                          </label>
                          <input
                            type="text"
                            maxLength={180}
                            value={signupNote}
                            onChange={(e) => setSignupNote(e.target.value)}
                            placeholder="e.g. Grade 5 · Semi-Final prep"
                            className="w-full px-3.5 py-3 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] hover:brightness-110 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/25 active:scale-[0.99] transition-all cursor-pointer"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>Sign Up &amp; Request Access</span>
                        </button>

                        <p className="text-[11px] text-center text-[#8F8F9B]">
                          Your account is activated once approved by your coordinator.
                        </p>
                      </form>
                    )}
                  </>
                )}

                {/* CASE 2: SIGNED IN — PENDING APPROVAL */}
                {isPending && (
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center text-amber-300 shrink-0">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-lg font-extrabold text-white">Pending Approval</h2>
                          <p className="text-xs text-[#A5A5AF] truncate">{authUserEmail}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/30 uppercase shrink-0">
                        Pending
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-[#CCCCCC] leading-relaxed bg-white/[0.04] border border-white/[0.08] rounded-xl p-3.5">
                      Your registration request has been submitted. Once approved, click below to launch your personal spelling arena and cloud progress history.
                    </p>

                    <form onSubmit={handleSavePendingNote} className="space-y-2.5">
                      <input
                        type="text"
                        maxLength={80}
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        placeholder="Speller Name"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-xs sm:text-sm text-white focus:border-[#FF6A00] focus:outline-none"
                      />
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={180}
                          value={signupNote}
                          onChange={(e) => setSignupNote(e.target.value)}
                          placeholder="Grade / School / Note"
                          className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-xs sm:text-sm text-white focus:border-[#FF6A00] focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={savingNote}
                          className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer shrink-0"
                        >
                          {noteSavedFeedback ? 'Saved!' : savingNote ? '...' : 'Save'}
                        </button>
                      </div>
                    </form>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={checkingApproval}
                        onClick={() => onRefreshApprovalStatus?.()}
                        className="flex-1 py-3 px-3 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${checkingApproval ? 'animate-spin' : ''}`} />
                        <span>{checkingApproval ? 'Checking...' : 'Check Status'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSignOut?.()}
                        className="py-3 px-4 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-xs font-bold text-[#E5E5E5] flex items-center gap-1.5 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* CASE 3: SIGNED IN — ACCESS DECLINED */}
                {isRejected && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-10 rounded-xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center text-rose-300 shrink-0">
                        <XCircle className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-lg font-extrabold text-white">Access Declined</h2>
                        <p className="text-xs text-[#A5A5AF] truncate">{authUserEmail}</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-[13px] text-rose-200 bg-rose-950/60 border border-rose-500/30 rounded-xl p-3.5 leading-relaxed">
                      Your access request was declined. Please contact your coordinator or sign out to switch accounts.
                    </p>
                    <button
                      type="button"
                      onClick={() => onSignOut?.()}
                      className="w-full py-3 px-4 rounded-xl bg-white/[0.1] hover:bg-white/[0.16] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out &amp; Switch Account</span>
                    </button>
                  </div>
                )}

                {/* CASE 4: APPROVED USER — SPELLER LAUNCHER */}
                {hasWorkspaceAccess && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/35 flex items-center justify-center text-emerald-300 shrink-0">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h2 className="text-lg font-extrabold text-white truncate">
                            Welcome, {authUserName || authUserEmail?.split('@')[0]}
                          </h2>
                          <p className="text-xs text-[#A5A5AF] truncate">{authUserEmail}</p>
                        </div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-400/30 shrink-0">
                        Active
                      </span>
                    </div>

                    {/* Personal Cloud Progress Snapshot */}
                    <div className="grid grid-cols-3 gap-2.5">
                      <div className="rounded-xl bg-[#0C0C0F] border border-white/[0.08] p-3 text-center">
                        <div className="text-base font-extrabold font-mono text-white">
                          {masteredCount.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-[#8F8F9B] mt-0.5">Mastered</div>
                      </div>
                      <div className="rounded-xl bg-[#0C0C0F] border border-white/[0.08] p-3 text-center">
                        <div className="text-base font-extrabold font-mono text-[#FFA05C]">
                          {xp.toLocaleString()}
                        </div>
                        <div className="text-[10px] text-[#8F8F9B] mt-0.5">Total XP</div>
                      </div>
                      <div className="rounded-xl bg-[#0C0C0F] border border-white/[0.08] p-3 text-center">
                        <div className="text-base font-extrabold font-mono text-emerald-400">
                          {sessionsCount}
                        </div>
                        <div className="text-[10px] text-[#8F8F9B] mt-0.5">Sessions</div>
                      </div>
                    </div>

                    <div className="space-y-2.5 pt-1">
                      {onLaunchSemiFinalSimulator && (
                        <button
                          type="button"
                          onClick={onLaunchSemiFinalSimulator}
                          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/25 hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer"
                        >
                          <Award className="w-4 h-4 shrink-0" />
                          <span>Launch Semi-Final Simulator</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </button>
                      )}

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={onLaunchApp}
                          className="py-3 px-3 rounded-xl bg-white hover:bg-amber-50 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
                          <span>Open Hub</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onSignOut?.()}
                          className="py-3 px-3 rounded-xl bg-white/[0.08] hover:bg-white/[0.14] text-[#E5E5E5] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Portal Footer Strip */}
              <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-[#8A8A96]">
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-3.5 h-3.5 text-[#FFA05C]" />
                  <span>Works on Mobile, Tablet &amp; PC</span>
                </span>
                <span className="font-mono text-emerald-400">Encrypted Sync</span>
              </div>
            </div>
          </div>
        </section>

        {/* FULL-WIDTH PLATFORM CAPABILITY STRIP */}
        <section aria-label="Platform capabilities" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
          {PLATFORM_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <div
                key={pillar.title}
                className="surface-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-3 hover:border-white/[0.15] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#FF6A00]/12 border border-[#FF6A00]/20 flex items-center justify-center text-[#FFA05C] shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-mono font-semibold text-[#9E9EA8] bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06]">
                    {pillar.stat}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm sm:text-[15px] font-bold text-white tracking-tight">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-[#9E9EA8] mt-1 leading-relaxed">
                    {pillar.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </section>
      </main>

      {/* Full-Width Compact Footer */}
      <footer className="relative z-10 shrink-0 py-3 px-3 sm:px-6 lg:px-8 border-t border-white/[0.06] text-[11px] text-[#7F7F8B]">
        <div className="w-full max-w-[1600px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
          <span>LEXICON PRO · 2,499 Preliminary + 1,000 Semi-Final Words (3,499 Total)</span>
          <span>Independent Speller Accounts &amp; Automatic Cloud Progress History</span>
        </div>
      </footer>
    </div>
  );
};
