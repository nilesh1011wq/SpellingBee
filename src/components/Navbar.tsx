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
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  profile,
  onUpdateProfile,
  onOpenParent,
  isParentMode,
  onOpenFastTrack,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-amber-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo & Student Identity */}
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCurrentTab('dashboard')}>
            <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center shadow-md shadow-amber-500/20 transform hover:scale-105 transition-transform">
              <span className="text-2xl animate-bee">🐝</span>
              <div className="absolute -bottom-1 -right-1 bg-amber-600 text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full border border-white">
                Lv.{profile.level}
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-xl sm:text-2xl text-slate-900 tracking-tight">
                  Vihaan's Bee Champ
                </span>
                {isParentMode && (
                  <span className="text-[11px] font-semibold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-md border border-amber-300">
                    Parent Mode
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 hidden sm:block">
                Scripps National Spelling Bee Training Hub
              </p>
            </div>
          </div>

          {/* Desktop Nav Items */}
          <nav className="hidden md:flex items-center gap-1.5 lg:gap-2">
            <button
              onClick={() => setCurrentTab('dashboard')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                currentTab === 'dashboard'
                  ? 'bg-amber-100/90 text-amber-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Target className="w-4 h-4 text-amber-600" />
              Practice Hub
            </button>

            <button
              onClick={() => setCurrentTab('bee')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                currentTab === 'bee'
                  ? 'bg-amber-500 text-white shadow-md shadow-amber-500/25'
                  : 'text-slate-700 hover:text-amber-700 hover:bg-amber-50'
              }`}
            >
              <Trophy className="w-4 h-4" />
              Spelling Bee Arena
            </button>

            <button
              onClick={() => setCurrentTab('review')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                currentTab === 'review'
                  ? 'bg-amber-100/90 text-amber-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <RotateCcw className="w-4 h-4 text-rose-500" />
              Mistakes (SRS)
            </button>

            <button
              onClick={() => setCurrentTab('library')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                currentTab === 'library'
                  ? 'bg-amber-100/90 text-amber-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BookOpen className="w-4 h-4 text-indigo-500" />
              Word Library
            </button>

            <button
              onClick={() => setCurrentTab('progress')}
              className={`px-3 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                currentTab === 'progress'
                  ? 'bg-amber-100/90 text-amber-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <BarChart3 className="w-4 h-4 text-emerald-500" />
              Progress
            </button>

            {onOpenFastTrack && (
              <button
                onClick={onOpenFastTrack}
                className="px-3 py-2 rounded-xl text-sm font-bold text-amber-800 bg-amber-50 hover:bg-amber-100 border border-amber-300 transition-all flex items-center gap-1.5 shadow-2xs cursor-pointer"
                title="Customize Vihaan's Fast Track Exam Plan"
              >
                <Zap className="w-4 h-4 fill-amber-500 text-amber-500" />
                <span>Fast Track</span>
              </button>
            )}
          </nav>

          {/* Right Action Icons: Streak, Sound, Parent */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak Counter */}
            <div
              title={`${profile.streak} word streak! Best: ${profile.bestStreak}`}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200 rounded-xl text-orange-700 shadow-xs"
            >
              <Flame className="w-4 h-4 text-orange-500 fill-orange-500 animate-pulse" />
              <span className="font-bold text-sm font-mono">{profile.streak}</span>
              <span className="text-xs text-orange-600 hidden sm:inline">Streak</span>
            </div>

            {/* XP Pill */}
            <div
              title={`${profile.xp} XP total points`}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-yellow-50 border border-yellow-200 rounded-xl text-amber-800"
            >
              <Sparkles className="w-4 h-4 text-amber-500" />
              <span className="font-bold text-sm font-mono">{profile.xp}</span>
              <span className="text-xs text-amber-700">XP</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={() => onUpdateProfile({ soundEnabled: !profile.soundEnabled })}
              title={profile.soundEnabled ? 'Mute Sound' : 'Enable Sound'}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              {profile.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-amber-600" />
              ) : (
                <VolumeX className="w-5 h-5 text-slate-400" />
              )}
            </button>

            {/* Parent Section Button */}
            <button
              onClick={onOpenParent}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all border ${
                isParentMode
                  ? 'bg-amber-600 text-white border-amber-600 shadow-sm'
                  : 'bg-slate-50 hover:bg-amber-50 text-slate-700 hover:text-amber-800 border-slate-200 hover:border-amber-300'
              }`}
            >
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              <span className="hidden sm:inline">Parent Hub</span>
              <span className="sm:hidden">Parent</span>
            </button>

            {/* Mobile Menu Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100"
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
          <div className="md:hidden py-3 border-t border-slate-100 grid grid-cols-2 gap-2 pb-4">
            <button
              onClick={() => {
                setCurrentTab('dashboard');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium bg-amber-50 text-amber-900"
            >
              <Target className="w-4 h-4 text-amber-600" /> Practice
            </button>
            <button
              onClick={() => {
                setCurrentTab('bee');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium bg-amber-500 text-white"
            >
              <Trophy className="w-4 h-4" /> Spelling Bee
            </button>
            <button
              onClick={() => {
                setCurrentTab('review');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium bg-slate-50 text-slate-800"
            >
              <RotateCcw className="w-4 h-4 text-rose-500" /> Mistakes (SRS)
            </button>
            <button
              onClick={() => {
                setCurrentTab('library');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium bg-slate-50 text-slate-800"
            >
              <BookOpen className="w-4 h-4 text-indigo-500" /> Word Library
            </button>
            <button
              onClick={() => {
                setCurrentTab('progress');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 p-2.5 rounded-lg text-sm font-medium bg-slate-50 text-slate-800 col-span-2"
            >
              <BarChart3 className="w-4 h-4 text-emerald-500" /> My Progress & Badges
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
