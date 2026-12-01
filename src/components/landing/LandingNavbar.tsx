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
    <header className="sticky top-0 shrink-0 z-40 px-3 sm:px-6 lg:px-8 pt-3 pb-2 bg-[#09090B]/80 backdrop-blur-xl">
      <div className="w-full max-w-[1600px] mx-auto rounded-2xl px-3.5 sm:px-5 lg:px-6 py-2.5 bg-[#141417]/90 border border-white/[0.08] shadow-[0_12px_32px_-12px_rgba(0,0,0,0.8)] flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand Logo */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-[0_0_24px_-4px_rgba(255,106,0,0.55)] shrink-0">
            <Zap className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white truncate">
                LEXICON
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FFA05C] font-bold px-1.5 py-0.5 rounded-md bg-[#FF6A00]/15 border border-[#FF6A00]/25 shrink-0">
                PRO
              </span>
            </div>
            <p className="text-[11px] text-[#9E9EA8] -mt-0.5 font-medium hidden sm:block truncate">
              National Championship Studio · 3,499 Official Words
            </p>
          </div>
        </div>

        {/* Capability Strip (Desktop) */}
        <div className="hidden xl:flex items-center gap-5 text-xs font-medium text-[#A5A5AF]">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            2,499 Preliminary + 1,000 Semi-Final
          </span>
          <span className="text-white/15">|</span>
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Merriam-Webster US Audio & Cloud Auto-Save
          </span>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {onOpenAiChat && (
            <button
              type="button"
              onClick={onOpenAiChat}
              className="flex items-center gap-1.5 text-xs font-semibold text-[#FFA05C] bg-[#FF6A00]/12 hover:bg-[#FF6A00]/22 px-2.5 sm:px-3.5 py-2 rounded-xl border border-[#FF6A00]/25 transition-all cursor-pointer"
              title="Open Gemini AI Spelling Coach"
            >
              <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
              <span className="hidden sm:inline">AI Coach</span>
            </button>
          )}

          {authUserEmail && isApproved ? (
            <>
              {onLaunchSemiFinalSimulator && (
                <button
                  type="button"
                  onClick={onLaunchSemiFinalSimulator}
                  className="hidden md:flex items-center gap-1.5 text-xs font-bold text-[#FFA05C] hover:text-white px-3.5 py-2 rounded-xl border border-[#FF6A00]/35 bg-[#FF6A00]/12 hover:bg-[#FF6A00]/25 transition-all cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>Stage Simulator</span>
                </button>
              )}

              <button
                type="button"
                onClick={onLaunchApp}
                className="inline-flex items-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] shadow-md shadow-[#FF6A00]/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
              >
                <span>Open Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  title={`Sign out (${authUserEmail})`}
                  className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-[#A5A5AF] hover:text-white border border-white/[0.08] cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </>
          ) : authUserEmail ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="hidden sm:inline-block text-[11px] font-semibold text-amber-200 bg-amber-500/15 border border-amber-400/30 px-2.5 py-1.5 rounded-xl max-w-[160px] truncate">
                {authUserEmail}
              </span>
              {onSignOut && (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#F5F5F5] bg-white/[0.08] hover:bg-white/[0.14] border border-white/[0.1] cursor-pointer"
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
                className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950 bg-white hover:bg-amber-50 px-3.5 sm:px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm"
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
