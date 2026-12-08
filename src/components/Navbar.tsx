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
  onOpenProfileSettings?: () => void;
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
  onOpenProfileSettings,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navTabs = [
    { id: 'dashboard', label: 'Practice Hub', shortLabel: 'Hub', icon: Target },
    { id: 'semifinal', label: 'Semi-Final', shortLabel: 'Semi-Final', icon: Award, highlight: true },
    { id: 'bee', label: 'Stage Simulator', shortLabel: 'Stage', icon: Trophy },
    { id: 'review', label: 'Mistakes (SRS)', shortLabel: 'Mistakes', icon: RotateCcw },
    { id: 'library', label: 'Syllabus Library', shortLabel: 'Library', icon: BookOpen },
    { id: 'progress', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
    { id: 'uat-lab', label: 'Pronunciation', shortLabel: 'Audio', icon: Volume2 },
  ];

  const mobileBottomTabs = navTabs.slice(0, 5);

  const renderTabButton = (tab: (typeof navTabs)[number], compact = false) => {
    const Icon = tab.icon;
    const isActive = currentTab === tab.id;
    return (
      <button
        key={tab.id}
        type="button"
        onClick={() => setCurrentTab(tab.id)}
        className={`${
          compact ? 'px-3 py-1.5 text-xs' : 'px-3 py-2 text-xs'
        } rounded-xl font-bold transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
          isActive
            ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/30'
            : tab.highlight
            ? 'text-[#FFA05C] bg-[#FF6A00]/12 border border-[#FF6A00]/25 hover:bg-[#FF6A00]/22 hover:text-white'
            : 'text-[#A8A8B3] hover:text-white hover:bg-white/[0.06]'
        }`}
      >
        <Icon className="w-3.5 h-3.5 shrink-0" />
        <span>{compact ? tab.shortLabel : tab.label}</span>
      </button>
    );
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-[#09090B]/92 backdrop-blur-xl border-b border-white/[0.08] shadow-lg shadow-black/50">
        <div className="w-full max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-3">
            {/* Left: Overview back + Brand */}
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {onExitToLanding && (
                <button
                  type="button"
                  onClick={onExitToLanding}
                  className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-mono text-[#A8A8B3] hover:text-white transition-all cursor-pointer shrink-0"
                  title="Return to Overview"
                >
                  <span>← Overview</span>
                </button>
              )}

              <div
                className="flex items-center gap-2.5 cursor-pointer group min-w-0"
                onClick={() => setCurrentTab('dashboard')}
              >
                <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-md shadow-[#FF6A00]/25 group-hover:scale-105 transition-transform shrink-0">
                  <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                  <div className="absolute -bottom-1 -right-1 bg-[#141417] text-[#FFA05C] text-[9px] font-mono font-bold px-1.5 py-0.2 rounded-full border border-white/20">
                    L{profile.level}
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-sm sm:text-base lg:text-lg text-white tracking-tight group-hover:text-[#FFA05C] transition-colors truncate">
                      SpellingBee<span className="text-[#FF7A18]">.Cloud</span>
                    </span>
                    {isParentMode && (
                      <span className="hidden sm:inline-block text-[10px] font-mono font-bold text-[#FFA05C] bg-[#FF6A00]/15 px-2 py-0.5 rounded-full border border-[#FF6A00]/30 shrink-0">
                        Parent
                      </span>
                    )}
                  </div>
                  <p className="text-[10px] text-[#9E9EA8] hidden 2xl:block font-medium truncate">
                    Cloud-Synced Championship Stage · 2,499 Prelim + 1,000 Semi-Final
                  </p>
                </div>
              </div>
            </div>

            {/* Center: Full Desktop Nav (xl+) */}
            <nav className="hidden xl:flex items-center gap-1 overflow-x-auto no-scrollbar">
              {navTabs.map((tab) => renderTabButton(tab, false))}

              {onOpenAiChat && (
                <button
                  type="button"
                  onClick={onOpenAiChat}
                  className="px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 bg-[#FF6A00]/14 hover:bg-[#FF6A00]/24 text-[#FFA05C] border border-[#FF6A00]/30 cursor-pointer shrink-0 whitespace-nowrap"
                  title="Open Gemini AI Spelling Coach & Support"
                >
                  <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
                  <span>AI Coach</span>
                </button>
              )}

              {onOpenFastTrack && (
                <button
                  type="button"
                  onClick={onOpenFastTrack}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 transition-all flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                  title="Customize Fast Track Exam Plan"
                >
                  <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>Fast Track</span>
                </button>
              )}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {/* Streak */}
              <div
                title={`${profile.streak} word streak! Best: ${profile.bestStreak}`}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-[#16161A] border border-white/[0.08] rounded-xl text-[#FF8A3D]"
              >
                <Flame className="w-3.5 h-3.5 text-[#FF6A00] fill-[#FF6A00]" />
                <span className="font-bold text-xs font-mono">{profile.streak}</span>
              </div>

              {/* Sound Toggle */}
              <button
                type="button"
                onClick={() => onUpdateProfile({ soundEnabled: !profile.soundEnabled })}
                title={profile.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
                className="p-2 text-[#A8A8B3] hover:text-white hover:bg-white/[0.06] rounded-xl transition-colors cursor-pointer"
              >
                {profile.soundEnabled ? (
                  <Volume2 className="w-4 h-4 text-[#FF8A3D]" />
                ) : (
                  <VolumeX className="w-4 h-4 text-[#666]" />
                )}
              </button>

              {/* Google Account Pill (md+) — click name to personalize voice */}
              {authUserEmail ? (
                <div className="hidden md:flex items-center gap-1.5 pl-1.5 pr-2 py-1 rounded-xl bg-[#16161A] border border-white/[0.09]">
                  <button
                    type="button"
                    onClick={() => onOpenProfileSettings?.()}
                    title="Personalize your Speller Name & Voice Pronunciation"
                    className="flex items-center gap-1.5 hover:text-[#FFA05C] transition-colors cursor-pointer min-w-0"
                  >
                    {authUserPhoto ? (
                      <img
                        src={authUserPhoto}
                        alt={profile.name || authUserName || authUserEmail}
                        className="w-6 h-6 rounded-lg object-cover border border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-lg bg-[#FF6A00] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {(profile.name || authUserName || authUserEmail).charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex items-center gap-1 text-[11px] font-semibold text-white hover:text-[#FFA05C] max-w-[120px] truncate">
                      {isAdmin && <Crown className="w-3 h-3 text-[#FFA05C] shrink-0" />}
                      <span className="truncate">
                        {profile.name || authUserName || authUserEmail.split('@')[0]}
                      </span>
                    </div>
                  </button>
                  <span
                    title={
                      syncStatus === 'syncing'
                        ? 'Saving progress to cloud...'
                        : 'Cloud Auto-Save Active'
                    }
                    className={`w-2 h-2 rounded-full shrink-0 ${
                      syncStatus === 'syncing'
                        ? 'bg-amber-400 animate-ping'
                        : syncStatus === 'error'
                        ? 'bg-rose-500'
                        : 'bg-emerald-400'
                    }`}
                  />
                  {onSignOut && (
                    <button
                      type="button"
                      onClick={onSignOut}
                      title={`Sign out (${authUserEmail})`}
                      className="p-1 text-[#A5A5AF] hover:text-white rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ) : (
                onSignInWithGoogle && (
                  <button
                    type="button"
                    onClick={onSignInWithGoogle}
                    className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white text-slate-950 hover:bg-amber-50 transition-all shadow-xs cursor-pointer"
                  >
                    <LogIn className="w-3.5 h-3.5 text-[#FF6A00]" />
                    <span>Sign In</span>
                  </button>
                )
              )}

              {/* Admin / Parent Hub */}
              <button
                type="button"
                onClick={onOpenParent}
                className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
                  isParentMode
                    ? 'bg-[#FF6A00] text-white border-[#FF6A00] shadow-sm'
                    : isAdmin
                    ? 'bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 text-[#FFA05C] border-[#FF6A00]/35'
                    : 'bg-[#16161A] hover:bg-white/[0.06] text-[#A8A8B3] hover:text-white border-white/[0.08]'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#FF8A3D] shrink-0" />
                <span className="hidden sm:inline">{isAdmin ? 'Admin' : 'Parent'}</span>
                {isAdmin && pendingRequestsCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold leading-tight">
                    {pendingRequestsCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Button (< md) */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="md:hidden p-2 rounded-xl text-[#D4D4DC] hover:text-white bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {mobileMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>

          {/* Tablet Horizontal Scroll Navigation Strip (md to xl) */}
          <nav
            aria-label="Tablet navigation"
            className="hidden md:flex xl:hidden items-center gap-1.5 pb-2.5 pt-1 overflow-x-auto no-scrollbar border-t border-white/[0.06]"
          >
            {navTabs.map((tab) => renderTabButton(tab, false))}
            {onOpenAiChat && (
              <button
                type="button"
                onClick={onOpenAiChat}
                className="px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 bg-[#FF6A00]/14 hover:bg-[#FF6A00]/24 text-[#FFA05C] border border-[#FF6A00]/30 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
                <span>AI Coach</span>
              </button>
            )}
            {onOpenFastTrack && (
              <button
                type="button"
                onClick={onOpenFastTrack}
                className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>Fast Track</span>
              </button>
            )}
          </nav>

          {/* Mobile Slide-Down Drawer (< md) */}
          {mobileMenuOpen && (
            <div className="md:hidden py-3 border-t border-white/[0.08] grid grid-cols-2 gap-2 pb-4">
              {onExitToLanding && (
                <button
                  type="button"
                  onClick={() => {
                    onExitToLanding();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-2.5 rounded-xl text-xs font-bold bg-white/[0.05] text-white border border-white/[0.1]"
                >
                  ← Back to Overview
                </button>
              )}

              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = currentTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setCurrentTab(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold border transition-all ${
                      isActive
                        ? 'bg-[#FF6A00] text-white border-[#FF6A00]'
                        : 'bg-[#16161A] text-[#E5E5EC] border-white/[0.08]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{tab.label}</span>
                  </button>
                );
              })}

              {onOpenFastTrack && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenFastTrack();
                    setMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-2 p-3 rounded-xl text-xs font-bold bg-amber-500/12 text-amber-300 border border-amber-400/25"
                >
                  <Zap className="w-4 h-4 shrink-0" />
                  <span>Fast Track Plan</span>
                </button>
              )}

              {onOpenProfileSettings && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenProfileSettings();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-white/[0.06] text-white border border-white/[0.12]"
                >
                  <span className="flex items-center gap-2 truncate">
                    <Volume2 className="w-4 h-4 text-[#FFA05C] shrink-0" />
                    <span className="truncate">My Voice Name: {profile.name || 'Speller'}</span>
                  </span>
                  <span className="text-[#FFA05C] ml-2 shrink-0">Edit</span>
                </button>
              )}

              {onOpenAiChat && (
                <button
                  type="button"
                  onClick={() => {
                    onOpenAiChat();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold bg-[#FF6A00]/18 text-[#FFA05C] border border-[#FF6A00]/35"
                >
                  <Sparkles className="w-4 h-4 fill-[#FF6A00] text-[#FF6A00]" />
                  <span>Open Gemini AI Coach</span>
                </button>
              )}

              {authUserEmail ? (
                <button
                  type="button"
                  onClick={() => {
                    onSignOut?.();
                    setMobileMenuOpen(false);
                  }}
                  className="col-span-2 flex items-center justify-between p-3 rounded-xl text-xs font-bold bg-[#16161A] text-white border border-white/[0.1]"
                >
                  <span className="flex items-center gap-2 truncate">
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
                    type="button"
                    onClick={() => {
                      onSignInWithGoogle();
                      setMobileMenuOpen(false);
                    }}
                    className="col-span-2 flex items-center justify-center gap-2 p-3 rounded-xl text-xs font-bold bg-white text-slate-950"
                  >
                    <LogIn className="w-4 h-4 text-[#FF6A00]" />
                    <span>Sign in with Google</span>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </header>

      {/* Mobile Sticky Bottom Navigation Bar (< md) */}
      <nav
        aria-label="Mobile quick navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#0D0D10]/95 backdrop-blur-xl border-t border-white/[0.1] px-2 pt-1.5 safe-bottom shadow-[0_-10px_30px_rgba(0,0,0,0.7)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {mobileBottomTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = currentTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setCurrentTab(tab.id);
                  setMobileMenuOpen(false);
                }}
                className={`flex flex-col items-center justify-center gap-1 py-1.5 px-1 rounded-xl transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#FFA05C] bg-[#FF6A00]/15'
                    : 'text-[#8F8F9B] hover:text-white'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#FF7A18]' : ''}`} />
                <span className="text-[10px] font-bold leading-none truncate max-w-full">
                  {tab.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
