import React from 'react';
import {
  Sparkles,
  ArrowRight,
  Zap,
  LogIn,
  LogOut,
  Award,
} from 'lucide-react';
import { ApprovalStatus } from '../../utils/cloudSync';

interface LandingNavbarProps {
  onLaunchApp: () => void;
  onLaunchSemiFinalSimulator?: () => void;
  onOpenAiChat?: () => void;
  authUserEmail?: string | null;
  isApproved?: boolean;
  approvalStatus?: ApprovalStatus | null;
  onSignInWithGoogle?: () => void;
  onSignOut?: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onLaunchApp,
  onLaunchSemiFinalSimulator,
  onOpenAiChat,
  authUserEmail,
  isApproved = false,
  onSignInWithGoogle,
  onSignOut,
}) => {
  return (
    <header className="shrink-0 z-40 px-4 sm:px-6 lg:px-8 pt-3 pb-1">
      <div className="max-w-7xl mx-auto rounded-2xl px-4 sm:px-5 py-2.5 bg-[#151515]/80 backdrop-blur-md border border-white/[0.08] flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-[0_0_20px_-3px_rgba(255,106,0,0.5)]">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base tracking-tight text-white">
                LEXICON
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF7A18] font-bold px-1.5 py-0.5 rounded bg-[#FF6A00]/10 border border-[#FF6A00]/20">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-[#A5A5A5] -mt-0.5 font-medium hidden sm:block">
              National Championship Studio · 3,499 Official Words
            </p>
          </div>
        </div>

        {/* Compact Capability Strip (Desktop) */}
        <div className="hidden lg:flex items-center gap-4 text-[11px] font-medium text-[#A5A5A5]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            2,499 Prelim + 1,000 Semi-Final
          </span>
          <span className="text-white/20">|</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Personal Cloud Progress History
          </span>
        </div>

        {/* Right Action Controls (100% Common Speller View) */}
        <div className="flex items-center gap-2">
          {onOpenAiChat && (
            <button
              type="button"
              onClick={onOpenAiChat}
              className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-[#FFA05C] bg-[#FF6A00]/10 hover:bg-[#FF6A00]/20 px-3 py-1.5 rounded-full border border-[#FF6A00]/30 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
              <span>AI Coach</span>
            </button>
          )}

          {authUserEmail && isApproved ? (
            <>
              {onLaunchSemiFinalSimulator && (
                <button
                  type="button"
                  onClick={onLaunchSemiFinalSimulator}
                  className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#FFA05C] hover:text-white px-3 py-1.5 rounded-full border border-[#FF6A00]/40 bg-[#FF6A00]/10 hover:bg-[#FF6A00]/25 transition-all cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Stage Simulator</span>
                </button>
              )}

              <button
                type="button"
                onClick={onLaunchApp}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] shadow-md shadow-[#FF6A00]/30 hover:scale-[1.02] transition-all cursor-pointer"
              >
                <span>Open Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={`Sign out (${authUserEmail})`}
                  className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-[#A5A5A5] hover:text-white border border-white/[0.08] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : authUserEmail ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-semibold text-amber-200 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1 rounded-full max-w-[160px] truncate">
                {authUserEmail}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold text-[#F5F5F5] bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              )}
            </div>
          ) : (
            onSignInWithGoogle && (
              <button
                type="button"
                onClick={onSignInWithGoogle}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 bg-white hover:bg-amber-50 px-3.5 py-1.5 rounded-full transition-all cursor-pointer shadow-xs"
              >
                <LogIn className="w-3.5 h-3.5 text-[#FF6A00]" />
                <span>Sign In</span>
              </button>
            )
          )}
        </div>
      </div>
    </header>
  );
};
