import React from 'react';
import {
  ArrowLeft,
  Crown,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { ParentDashboard } from './ParentDashboard';
import {
  CompetitionSet,
  SpellingWord,
  UserProfile,
  UserWordProgress,
} from '../types/spelling';
import { GlobalCompetitionConfig } from '../utils/cloudSync';

interface AdminBackendPageProps {
  authUserEmail?: string | null;
  authUserUid?: string | null;
  isAdmin: boolean;
  pendingRequestsCount: number;
  authErrorMsg?: string | null;
  words: SpellingWord[];
  progress: Record<string, UserWordProgress>;
  profile: UserProfile;
  competitionSets: CompetitionSet[];
  globalConfig: GlobalCompetitionConfig | null;
  onAddWord: (word: SpellingWord) => void;
  onAddMultipleWords: (words: SpellingWord[]) => void;
  onDeleteWord: (wordId: string) => void;
  onCreateCompetitionSet: (set: CompetitionSet) => void;
  onStartSetPractice: (set: CompetitionSet) => void;
  onGlobalConfigSaved: (cfg: GlobalCompetitionConfig) => void;
  onPendingCountChange: (count: number) => void;
  onSignInWithGoogle: () => void;
  onSignOut: () => void;
  onGoToOverview: () => void;
  onGoToWorkspace: () => void;
}

export const AdminBackendPage: React.FC<AdminBackendPageProps> = ({
  authUserEmail,
  authUserUid,
  isAdmin,
  pendingRequestsCount,
  authErrorMsg,
  words,
  progress,
  profile,
  competitionSets,
  globalConfig,
  onAddWord,
  onAddMultipleWords,
  onDeleteWord,
  onCreateCompetitionSet,
  onStartSetPractice,
  onGlobalConfigSaved,
  onPendingCountChange,
  onSignInWithGoogle,
  onSignOut,
  onGoToOverview,
  onGoToWorkspace,
}) => {
  if (!authUserEmail) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-[#151515] border border-white/[0.12] p-7 shadow-2xl space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FF6A00]/20 border border-[#FF6A00]/40 flex items-center justify-center text-[#FFA05C]">
            <Crown className="w-7 h-7" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#FFA05C] font-bold">
              Backend Administration
            </span>
            <h1 className="text-2xl font-extrabold text-white mt-1">
              Admin Sign-In Required
            </h1>
            <p className="text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
              Sign in with the verified Administrator Google account to approve new user requests, inspect learner cloud history, and configure Semi-Final settings.
            </p>
          </div>

          {authErrorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
              {authErrorMsg}
            </div>
          )}

          <button
            type="button"
            onClick={onSignInWithGoogle}
            className="w-full py-3 px-4 rounded-xl bg-white hover:bg-amber-50 text-slate-900 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-[#FF6A00]" />
            <span>Sign In with Admin Google Account</span>
          </button>

          <button
            type="button"
            onClick={onGoToOverview}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A5A5A5] hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Public Overview</span>
          </button>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#0B0B0B] text-white flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-[#151515] border border-rose-500/30 p-7 shadow-2xl space-y-5 text-center">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-500/20 border border-rose-400/35 flex items-center justify-center text-rose-300">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white">
              Admin Access Denied
            </h1>
            <p className="text-xs text-[#A5A5A5] mt-1.5 leading-relaxed">
              Signed in as <span className="text-white font-semibold">{authUserEmail}</span>. Only authorized Administrators can access this backend console.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={onSignOut}
              className="w-full py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out & Switch Account</span>
            </button>
            <button
              type="button"
              onClick={onGoToOverview}
              className="w-full py-2.5 px-4 rounded-xl bg-[#FF6A00] hover:bg-[#E55E00] text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Common Overview</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0B] text-[#F5F5F5] flex flex-col">
      {/* Dedicated Backend Top Bar */}
      <header className="sticky top-0 z-40 bg-[#0B0B0B]/95 backdrop-blur-xl border-b border-white/[0.08]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] flex items-center justify-center text-white">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-white">
                  LEXICON ADMIN BACKEND
                </span>
                {pendingRequestsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold">
                    {pendingRequestsCount} Pending
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#A5A5A5] truncate max-w-[240px]">
                {authUserEmail}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onGoToOverview}
              className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.1] text-xs font-semibold text-[#D5D5D5] hover:text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Common Overview</span>
            </button>

            <button
              type="button"
              onClick={onGoToWorkspace}
              className="px-3 py-1.5 rounded-full bg-[#FF6A00]/20 hover:bg-[#FF6A00]/30 border border-[#FF6A00]/40 text-xs font-bold text-[#FFA05C] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Speller Workspace</span>
            </button>

            <button
              type="button"
              onClick={onSignOut}
              className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-rose-500/20 border border-white/[0.1] text-xs font-semibold text-[#D5D5D5] hover:text-rose-200 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Admin Approval & Configuration Suite */}
      <main className="flex-1">
        <ParentDashboard
          words={words}
          progress={progress}
          profile={profile}
          competitionSets={competitionSets}
          onAddWord={onAddWord}
          onAddMultipleWords={onAddMultipleWords}
          onDeleteWord={onDeleteWord}
          onCreateCompetitionSet={onCreateCompetitionSet}
          onClose={onGoToOverview}
          onStartSetPractice={(set) => {
            onStartSetPractice(set);
          }}
          isGoogleAdmin={isAdmin}
          adminEmail={authUserEmail}
          adminUid={authUserUid}
          globalConfig={globalConfig}
          onGlobalConfigSaved={onGlobalConfigSaved}
          onPendingCountChange={onPendingCountChange}
          onSignInWithGoogle={onSignInWithGoogle}
        />
      </main>
    </div>
  );
};
