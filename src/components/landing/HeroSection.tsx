import React, { useState } from 'react';
import {
  ArrowRight,
  Volume2,
  Sparkles,
  CheckCircle2,
  Clock,
  Zap,
  TrendingUp,
  Shield,
  Layers,
  Globe,
  CornerDownLeft,
} from 'lucide-react';
import { speakWord } from '../../utils/audio';

interface HeroSectionProps {
  onLaunchApp: () => void;
  onExploreSyllabus: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onLaunchApp,
  onExploreSyllabus,
}) => {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handleTestAudio = () => {
    setIsPlayingAudio(true);
    speakWord('regalia', { rate: 0.9 });
    setTimeout(() => setIsPlayingAudio(false), 1200);
  };

  return (
    <section className="relative min-h-[92vh] pt-32 sm:pt-40 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden flex items-center">
      {/* Background Radial Glows */}
      <div
        className="absolute top-1/4 right-0 w-[550px] h-[550px] rounded-full pointer-events-none opacity-40 blur-[130px]"
        style={{
          background: 'radial-gradient(circle, #FF6A00 0%, #C83E00 40%, transparent 70%)',
        }}
        aria-hidden="true"
      />
      <div
        className="absolute -top-24 left-1/3 w-[400px] h-[400px] rounded-full pointer-events-none opacity-20 blur-[110px]"
        style={{
          background: 'radial-gradient(circle, #FF8A3D 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center relative z-10">
        {/* Left Column: Headline & Value Proposition */}
        <div className="lg:col-span-7 flex flex-col items-start text-left">
          {/* Eyebrow kicker (Zero-pill discipline, clean typography) */}
          <div className="flex items-center gap-2.5 mb-5 text-xs font-semibold tracking-wider uppercase text-[#FFA05C]">
            <span className="w-2 h-2 rounded-full bg-[#FF6A00] animate-pulse shadow-[0_0_8px_#FF6A00]" />
            <span>National Spelling Bee Intelligence Architecture</span>
            <span className="text-white/20">/</span>
            <span className="text-white/60">Scripps 2026 Ready</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.08] mb-6">
            Master Every Word.{' '}
            <span className="text-gradient-orange block mt-1">
              Move With Confidence.
            </span>
          </h1>

          {/* Supporting Copy */}
          <p className="text-base sm:text-lg lg:text-xl text-[#A5A5A5] leading-relaxed max-w-2xl mb-8 font-normal">
            The world-class competitive spelling platform engineered for Scripps national finalists. 
            2,499 official competition words, acoustic phonetics engine, stage timer pressure drills, 
            and neural memory decay curves.
          </p>

          {/* Action CTAs */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-10">
            <button
              onClick={onLaunchApp}
              className="group px-8 py-4 rounded-full font-bold text-sm sm:text-base text-white bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] shadow-[0_0_30px_-5px_rgba(255,106,0,0.6)] hover:shadow-[0_0_45px_0px_rgba(255,106,0,0.8)] hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
            >
              <span>Launch Competition Arena</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onExploreSyllabus}
              className="px-7 py-4 rounded-full font-semibold text-sm sm:text-base text-[#F5F5F5] bg-[#151515] hover:bg-[#1C1C1C] border border-white/[0.1] hover:border-[#FF6A00]/40 transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
            >
              <Layers className="w-4 h-4 text-[#FF7A18]" />
              <span>Explore 2,499 Syllabus</span>
            </button>
          </div>

          {/* Trust & Proof Indicators */}
          <div className="pt-6 border-t border-white/[0.08] w-full grid grid-cols-3 gap-4 text-left">
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-white font-mono tracking-tight">
                2,499
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5 font-medium">
                Official Words (Sheets 1–5)
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-[#FF7A18] font-mono tracking-tight">
                99.4%
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5 font-medium">
                Prelims Precision Rate
              </div>
            </div>
            <div>
              <div className="text-xl sm:text-2xl font-extrabold text-white font-mono tracking-tight">
                0.42s
              </div>
              <div className="text-xs text-[#A5A5A5] mt-0.5 font-medium">
                Rapid Stage Recall
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Floating Product Interface */}
        <div className="lg:col-span-5 relative flex justify-center">
          {/* Main Floating Stage Card */}
          <div className="w-full max-w-md rounded-[32px] bg-[#151515] border border-white/[0.1] p-6 sm:p-7 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] relative overflow-hidden backdrop-blur-xl">
            {/* Subtle card top gradient light */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#FF6A00] to-transparent opacity-60" />

            {/* Top Bar of the Mock UI */}
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08] mb-5">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_#10B981]" />
                <span className="text-xs font-mono font-semibold text-white/90">
                  NATIONAL FINALS DRILL · ROUND 7
                </span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/25 text-[11px] font-mono text-[#FFA05C] font-bold">
                <Clock className="w-3 h-3 text-[#FF6A00]" />
                <span>45s Timer</span>
              </div>
            </div>

            {/* Audio Stage Trigger */}
            <div className="p-4 rounded-2xl bg-[#111111] border border-white/[0.06] mb-5 text-center">
              <span className="text-[11px] font-semibold text-[#A5A5A5] uppercase tracking-wider block mb-2">
                Acoustic Pronunciation Waveform
              </span>
              <div className="flex items-center justify-center gap-1.5 my-3 h-8">
                {[40, 75, 25, 95, 60, 85, 30, 100, 50, 70, 45, 90, 65, 35, 80].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${isPlayingAudio ? h : Math.max(20, h * 0.4)}%` }}
                    className={`w-1 rounded-full transition-all duration-150 ${
                      isPlayingAudio ? 'bg-[#FF6A00]' : 'bg-white/20'
                    }`}
                  />
                ))}
              </div>
              <button
                onClick={handleTestAudio}
                className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FF6A00]/15 hover:bg-[#FF6A00]/25 border border-[#FF6A00]/30 text-xs font-bold text-[#FFA05C] transition-all cursor-pointer"
              >
                <Volume2 className={`w-4 h-4 ${isPlayingAudio ? 'animate-pulse' : ''}`} />
                <span>Hear Pronunciation: &quot;regalia&quot;</span>
              </button>
            </div>

            {/* Letter Placeholder Blocks */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs text-[#A5A5A5] mb-2 font-mono">
                <span>Target: 7 letters</span>
                <span className="text-[#FF7A18] font-bold">Word #2000 · Expert</span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {['R', 'E', 'G', 'A', 'L', 'I', 'A'].map((char, idx) => (
                  <div
                    key={idx}
                    className="h-12 rounded-xl bg-[#1A1A1A] border border-[#FF6A00]/40 flex items-center justify-center text-lg font-bold font-mono text-white shadow-inner shadow-black/40"
                  >
                    {char}
                  </div>
                ))}
              </div>
            </div>

            {/* Linguistic Origin & Etymology */}
            <div className="p-3.5 rounded-xl bg-[#111111]/80 border border-white/[0.06] text-xs space-y-1.5 mb-5">
              <div className="flex items-center gap-1.5 text-white/90 font-medium">
                <Globe className="w-3.5 h-3.5 text-[#FF7A18]" />
                <span className="font-bold text-white">Language of Origin:</span>
                <span className="text-[#A5A5A5]">Medieval Latin (rex, regis - king)</span>
              </div>
              <p className="text-[11px] text-[#A5A5A5] leading-relaxed">
                Definition: The symbols, emblems, or paraphernalia of royalty, such as crown and sceptre.
              </p>
            </div>

            {/* Quick Action Button */}
            <button
              onClick={onLaunchApp}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/30 hover:brightness-110 transition-all cursor-pointer"
            >
              <span>Practice This Word Now</span>
              <CornerDownLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Floating Metric Pill 1 (Bottom Left) */}
          <div className="hidden sm:flex absolute -bottom-6 -left-8 bg-[#171717]/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl p-3.5 shadow-2xl items-center gap-3 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold text-white font-mono">
                Retention 99.4%
              </div>
              <div className="text-[10px] text-emerald-400 font-medium">
                +14.2% Spaced Repetition Gain
              </div>
            </div>
          </div>

          {/* Floating Metric Pill 2 (Top Right) */}
          <div className="hidden sm:flex absolute -top-5 -right-6 bg-[#171717]/95 backdrop-blur-xl border border-white/[0.1] rounded-2xl px-4 py-2.5 shadow-2xl items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#FF6A00] animate-ping" />
            <span className="text-xs font-mono font-bold text-white">
              Scripps 2026 Aligned
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};
