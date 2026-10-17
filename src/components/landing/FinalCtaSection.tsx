import React from 'react';
import { ArrowRight, Sparkles, CheckCircle2, Zap, Shield } from 'lucide-react';

interface FinalCtaSectionProps {
  onLaunchApp: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({
  onLaunchApp,
}) => {
  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-[36px] bg-gradient-to-br from-[#FF8A3D] via-[#F45A00] to-[#C83E00] p-10 sm:p-16 lg:p-20 text-center relative overflow-hidden shadow-[0_30px_90px_-15px_rgba(255,90,0,0.6)]">
          {/* Subtle Ambient Light Elements */}
          <div
            className="absolute top-0 right-0 w-96 h-96 bg-white/15 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute -bottom-10 -left-10 w-96 h-96 bg-black/25 rounded-full blur-2xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 max-w-3xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/25 border border-white/20 text-xs font-mono font-bold text-white uppercase tracking-wider backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 fill-white text-white" />
              <span>THE CHAMPIONSHIP STANDARD</span>
            </div>

            <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              Step Onto the Stage With Absolute Confidence.
            </h2>

            <p className="text-base sm:text-xl text-white/90 font-medium leading-relaxed max-w-2xl mx-auto">
              Master all 2,499 official words, conquer linguistic traps with AI coaching, 
              and drill with hands-free keyboard velocity today.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <button
                onClick={onLaunchApp}
                className="w-full sm:w-auto px-9 py-4 rounded-full bg-white text-black font-extrabold text-sm sm:text-base hover:bg-slate-100 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 shadow-2xl cursor-pointer"
              >
                <span>Launch Competition Arena Now</span>
                <ArrowRight className="w-4 h-4 text-[#FF5A00]" />
              </button>
            </div>

            {/* Micro Trust Proof Row */}
            <div className="pt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-white/90">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>2,499 Scripps Official Words</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Sheet 5 Championship Words (anchovy → buccaneer)</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-white" />
                <span>Zero Mouse Required (Enter · Tab · Alt+V)</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
