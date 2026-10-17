import React from 'react';
import { Zap, ShieldCheck, Keyboard, ArrowUp } from 'lucide-react';

interface LandingFooterProps {
  onLaunchApp: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const LandingFooter: React.FC<LandingFooterProps> = ({
  onLaunchApp,
  onNavigateSection,
}) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0B0B0B] border-t border-white/[0.08] pt-16 pb-12 px-4 sm:px-6 lg:px-8 text-xs text-[#A5A5A5]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-16 border-b border-white/[0.06]">
          {/* Col 1: Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-md">
                <Zap className="w-4 h-4 fill-white" />
              </div>
              <span className="font-extrabold text-base tracking-tight text-white">
                LEXICON
              </span>
              <span className="text-[10px] font-mono uppercase text-[#FF7A18] font-bold px-1.5 py-0.5 rounded bg-[#FF6A00]/10 border border-[#FF6A00]/20">
                PRO
              </span>
            </div>

            <p className="text-xs text-[#A5A5A5] leading-relaxed max-w-sm">
              The world-class competition-grade spelling intelligence platform. 
              Designed for Scripps National Spelling Bee finalists, coaches, and dedicated families.
            </p>

            <div className="flex items-center gap-2 text-[11px] font-mono text-emerald-400 pt-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>All 2,499 Scripps words verified & active (Sheets 1–5)</span>
            </div>
          </div>

          {/* Col 2: Syllabus Sheets */}
          <div className="space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
              Official Syllabus
            </span>
            <ul className="space-y-2">
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  PDF 1: Foundation (1–500)
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  PDF 2: Intermediate (501–1000)
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  PDF 3: Advanced (1001–1500)
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  PDF 4: Expert (1501–2000)
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white text-[#FFA05C] font-semibold transition-colors cursor-pointer flex items-center gap-1">
                  <span>PDF 5: Sheet 5 (2001–2499)</span>
                  <span className="text-[10px] font-mono text-[#FF7A18]">★</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Platform Features */}
          <div className="space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block">
              Platform
            </span>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigateSection('showcase')} className="hover:text-white transition-colors cursor-pointer">
                  Interactive Drill Arena
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  Scripps Stage Simulator
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('features')} className="hover:text-white transition-colors cursor-pointer">
                  Spaced Repetition (SRS)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('intelligence')} className="hover:text-white transition-colors cursor-pointer">
                  Gemini AI Coach & Chat Support
                </button>
              </li>
              <li>
                <button onClick={onLaunchApp} className="hover:text-white transition-colors cursor-pointer">
                  Parent Supervisory Portal
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Keyboard Shortcuts Quick Reference */}
          <div className="space-y-3">
            <span className="text-xs font-mono font-bold text-white uppercase tracking-wider block flex items-center gap-1.5">
              <Keyboard className="w-3.5 h-3.5 text-[#FF7A18]" />
              <span>Keyboard Matrix</span>
            </span>
            <div className="space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span className="text-white">Enter</span>
                <span className="text-[#888]">Submit / Next</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span className="text-white">Tab / Esc</span>
                <span className="text-[#888]">Skip to Next</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span className="text-white">Alt + V</span>
                <span className="text-[#888]">Voice / Type</span>
              </div>
              <div className="flex justify-between py-1 border-b border-white/[0.04]">
                <span className="text-white">Ctrl + Space</span>
                <span className="text-[#888]">Hear Pronunciation</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-[11px] text-[#666]">
            <span>© 2026 Lexicon · National Spelling Bee Championship Platform. Public Open Edition.</span>
            <span>·</span>
            <span>Scripps 2026 Rules Aligned</span>
            <span>·</span>
            <span>Local-First Student Privacy</span>
          </div>

          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-white/[0.08] text-[#A5A5A5] hover:text-white transition-colors cursor-pointer text-[11px]"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
};
