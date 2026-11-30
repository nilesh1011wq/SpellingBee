import React, { useState } from 'react';
import {
  Trophy,
  Flame,
  BookOpen,
  Target,
  BarChart3,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Volume2,
  VolumeX,
  Zap,
  Award,
  LogIn,
  LogOut,
  Cloud,
  Crown,
} from 'lucide-react';
import { UserProfile } from '../types/spelling';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  profile: UserProfile;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onOpenParent: () => void;
  isParentMode: boolean;
  onOpenFastTrack?: () => void;
  onExitToLanding?: () => void;
  onOpenAiChat?: () => void;
  authUserEmail?: string | null;
  authUserName?: string | null;
  authUserPhoto?: string | null;
  isAdmin?: boolean;
  pendingRequestsCount?: number;
  syncStatus?: 'idle' | 'syncing' | 'synced' | 'error';
  onSignInWithGoogle?: () => void;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  profile,
  onUpdateProfile,
  onOpenParent,
  isParentMode,
  onOpenFastTrack,
  onExitToLanding,
  onOpenAiChat,
  authUserEmail,
  authUserName,
  authUserPhoto,
  isAdmin = false,
  pendingRequestsCount = 0,
  syncStatus = 'idle',
  onSignInWithGoogle,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0B]/90 backdrop-blur-xl border-b border-white/[0.08] shadow-lg shadow-black/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Student Identity */}
          <div className="flex items-center gap-3">
            {onExitToLanding && (
              <button
                onClick={onExitToLanding}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-[#A5A5A5] hover:text-white transition-all cursor-pointer mr-1"
                title="Return to Marketing Showcase"
              >
                <span>← Overview</span>
              </button>
            )}

            <div
              className="flex items-center gap-2.5 cursor-pointer group"
              onClick={() => setCurrentTab('dashboard')}
            >
              <div className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-gradient-to-tr from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-md shadow-[#FF6A00]/25 group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 fill-white" />
                <div className="absolute -bottom-1 -right-1 bg-[#151515] text-[#FFA05C] text-[10px] font-mono font-bold px-1.5 py-0.2 rounded-full border border-white/20">
                  Lv.{profile.level}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-xl text-white tracking-tight group-hover:text-[#FFA05C] transition-colors">
                    LEXICON ARENA
                  </span>
                  {isParentMode && (
                    <span className="text-[10px] font-mono font-bold text-[#FFA05C] bg-[#FF6A00]/15 px-2 py-0.5 rounded-full border border-[#FF6A00]/30">
                      Parent Mode
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#A5A5A5] hidden sm:block font-medium">
                  Lexicon Championship Studio · 2,499 Prelim + 1,000 Semi-Final
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'dashboard'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Target className="w-3.5 h-3.5" />
              Practice Hub
            </button>

            <button
              onClick={() => setCurrentTab('semifinal')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'semifinal'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#FFA05C] bg-[#FF6A00]/10 border border-[#FF6A00]/30 hover:bg-[#FF6A00]/20 hover:text-white'
              }`}
              title="Semi-Final Round: 2,499 Preliminary + 1,000 Additional = 3,499 Words"
            >
              <Award className="w-3.5 h-3.5" />
              Semi-Final
            </button>

            <button
              onClick={() => setCurrentTab('bee')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'bee'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Stage Simulator
            </button>

            <button
              onClick={() => setCurrentTab('review')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'review'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Mistakes (SRS)
            </button>

            <button
              onClick={() => setCurrentTab('library')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'library'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Syllabus Library
            </button>

            <button
              onClick={() => setCurrentTab('progress')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'progress'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              Analytics
            </button>

            {/* Word Pronunciation Studio Button */}
            <button
              onClick={() => setCurrentTab('uat-lab')}
              className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                currentTab === 'uat-lab'
                  ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
                  : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Volume2 className="w-3.5 h-3.5 text-[#FF7A18]" />
              Word Pronunciation
            </button>

            {/* Gemini AI Coach Chat Button */}
            {onOpenAiChat && (
              <button
                onClick={onOpenAiChat}
                className="px-3.5 py-2 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 text-[#FFA05C] border border-[#FF6A00]/35 shadow-[0_0_15px_-3px_rgba(255,106,0,0.3)] hover:scale-105 active:scale-95 cursor-pointer"
                title="Open Gemini AI Spelling Coach & Support"
              >
                <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
                <span>AI Coach</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse ml-0.5" />
              </button>
            )}

            {onOpenFastTrack && (
              <button
                onClick={onOpenFastTrack}
                className="px-3 py-1.5 rounded-full text-xs font-bold text-[#FFA05C] bg-[#FF6A00]/10 hover:bg-[#FF6A00]/20 border border-[#FF6A00]/30 transition-all flex items-center gap-1.5 cursor-pointer"
                title="Customize Fast Track Exam Plan"
              >
                <Zap className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
                <span>Fast Track</span>
              </button>
            )}
          </nav>

          {/* Right Action Icons: Streak, Sound, Google Auth, Parent/Admin */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Streak Counter */}
            <div
              title={`${profile.streak} word streak! Best: ${profile.bestStreak}`}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-[#171717] border border-white/[0.08] rounded-full text-[#FF7A18]"
            >
              <Flame className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00] animate-pulse" />
              <span className="font-bold text-xs font-mono">{profile.streak}</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => onUpdateProfile({ soundEnabled: !profile.soundEnabled })}
              title={profile.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              className="p-2 text-[#A5A5A5] hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
            >
              {profile.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#FF7A18]" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#666]" />
              )}
            </button>

            {/* Google Account / Personalized Auto-Save */}
            {authUserEmail ? (
              <div className="hidden sm:flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-full bg-[#171717] border border-white/[0.1]">
                {authUserPhoto ? (
                  <img
                    src={authUserPhoto}
                    alt={authUserName || authUserEmail}
                    className="w-6 h-6 rounded-full object-cover border border-white/20"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-[#FF6A00] text-white text-[10px] font-bold flex items-center justify-center">
                    {(authUserName || authUserEmail).charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="flex items-center gap-1 text-[11px] font-semibold text-white max-w-[125px] truncate">
                  {isAdmin && <Crown className="w-3 h-3 text-[#FFA05C] shrink-0" />}
                  <span className="truncate">{authUserName || authUserEmail.split('@')[0]}</span>
                </div>
                <span
                  title={
                    syncStatus === 'syncing'
                      ? 'Saving progress to cloud...'
                      : 'Cloud Auto-Save Active'
                  }
                  className={`w-2 h-2 rounded-full ${
                    syncStatus === 'syncing'
                      ? 'bg-amber-400 animate-ping'
                      : syncStatus === 'error'
                      ? 'bg-rose-500'
                      : 'bg-emerald-400'
                  }`}
                />
                {onSignOut && (
                  <button
                    onClick={onSignOut}
                    title={`Sign out (${authUserEmail})`}
                    className="p-1 text-[#A5A5A5] hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : (
              onSignInWithGoogle && (
                <button
                  onClick={onSignInWithGoogle}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-white text-slate-900 hover:bg-amber-50 transition-all shadow-xs cursor-pointer"
                  title="Sign in with Google for personalized cloud auto-save or Admin access"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>Sign In</span>
                </button>
              )
            )}

            {/* Admin / Parent Section Button */}
            <button
              onClick={onOpenParent}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border cursor-pointer ${
                isParentMode
                  ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm'
                  : isAdmin
                  ? 'bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 text-[#FFA05C] border-[#FF6A00]/40'
                  : 'bg-[#151515] hover:bg-white/[0.05] text-[#A5A5A5] hover:text-white border-white/[0.08]'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#FF7A18]" />
              <span className="hidden sm:inline">{isAdmin ? 'Admin Hub' : 'Parent Hub'}</span>
              <span className="sm:hidden">{isAdmin ? 'Admin' : 'Parent'}</span>
              {isAdmin && pendingRequestsCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold leading-tight">
                  {pendingRequestsCount}
                </span>
              )}
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-[#A5A5A5] hover:text-white hover:bg-white/[0.06]"
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {mobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Navigation Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-white/[0.08] grid grid-cols-2 gap-2 pb-4">
            {onExitToLanding && (
              <button
                onClick={() => {
                  onExitToLanding();
                  setMobileMenuOpen(false);
                }}
                className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-white/[0.05] text-white border border-white/[0.1]"
              >
                ← Back to Overview / Showcase
              </button>
            )}
            <button
              onClick={() => {
                setCurrentTab('dashboard');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#FF6A00] text-white"
            >
              <Target className="w-4 h-4" /> Practice Hub
            </button>
            <button
              onClick={() => {
                setCurrentTab('semifinal');
                setMobileMenuOpen(false);
              }}
              className={`flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold border ${
                currentTab === 'semifinal'
                  ? 'bg-[#FF6A00] text-white border-[#FF6A00]'
                  : 'bg-[#FF6A00]/15 text-[#FFA05C] border-[#FF6A00]/40'
              }`}
            >
              <Award className="w-4 h-4" /> Semi-Final (3,499)
            </button>
            <button
              onClick={() => {
                setCurrentTab('bee');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#171717] text-white border border-white/[0.08]"
            >
              <Trophy className="w-4 h-4" /> Simulator
            </button>
            <button
              onClick={() => {
                setCurrentTab('review');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#171717] text-white border border-white/[0.08]"
            >
              <RotateCcw className="w-4 h-4" /> Mistakes
            </button>
            <button
              onClick={() => {
                setCurrentTab('library');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#171717] text-white border border-white/[0.08]"
            >
              <BookOpen className="w-4 h-4" /> Syllabus
            </button>
            <button
              onClick={() => {
                setCurrentTab('uat-lab');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#171717] text-white border border-white/[0.08]"
            >
              <Volume2 className="w-4 h-4 text-[#FF7A18]" /> Pronunciation
            </button>
            {onOpenAiChat && (
              <button
                onClick={() => {
                  onOpenAiChat();
                  setMobileMenuOpen(false);
                }}
                className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-[#FF6A00]/20 text-[#FFA05C] border border-[#FF6A00]/40"
              >
                <Sparkles className="w-4 h-4 fill-[#FF6A00] text-[#FF6A00]" />
                <span>AI Polymath & Spelling Support</span>
              </button>
            )}
            {authUserEmail ? (
              <button
                onClick={() => {
                  onSignOut?.();
                  setMobileMenuOpen(false);
                }}
                className="col-span-2 flex items-center justify-between p-2.5 rounded-xl text-xs font-bold bg-[#171717] text-white border border-white/[0.1]"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Cloud className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="truncate">
                    {authUserEmail} {isAdmin ? '(Admin)' : ''}
                  </span>
                </span>
                <span className="text-rose-400 ml-2 shrink-0">Sign Out</span>
              </button>
            ) : (
              onSignInWithGoogle && (
                <button
                  onClick={() => {
                    onSignInWithGoogle();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-white text-slate-900"
                >
                  <LogIn className="w-4 h-4 text-[#FF6A00]" />
                  <span>Sign in with Google (Auto-Save)</span>
                </button>
              )
            )}
          </div>
        )}
      </div>
    </header>
  );
};
