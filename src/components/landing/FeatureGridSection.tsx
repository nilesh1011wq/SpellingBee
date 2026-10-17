import React from 'react';
import {
  Sparkles,
  Volume2,
  Clock,
  Keyboard,
  Mic,
  BookOpen,
  ArrowRight,
  Shield,
  Layers,
  Zap,
  Globe,
  CheckCircle2,
} from 'lucide-react';

interface FeatureGridSectionProps {
  onLaunchApp: () => void;
}

export const FeatureGridSection: React.FC<FeatureGridSectionProps> = ({
  onLaunchApp,
}) => {
  return (
    <section id="features" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Championship Feature Architecture</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            Architected for Rapid Automaticity.{' '}
            <span className="text-gradient-orange block mt-1">
              Zero Fluff. Pure Performance.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            Every module in Lexicon is built around proven linguistic science, 
            rapid cognitive retrieval, and authentic Scripps national competition rules.
          </p>
        </div>

        {/* Asymmetric Grid */}
        <div className="space-y-6">
          {/* 1. Large Hero Feature Card (Full Width) */}
          <div className="rounded-[32px] sm:rounded-[36px] bg-[#151515] border border-white/[0.08] p-8 sm:p-12 hover:border-[#FF6A00]/40 transition-all duration-300 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] relative overflow-hidden group">
            {/* Background Ambient Glow */}
            <div
              className="absolute -top-24 right-0 w-[450px] h-[350px] bg-[#FF6A00]/10 rounded-full blur-[100px] pointer-events-none"
              aria-hidden="true"
            />

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
              <div className="lg:col-span-6 space-y-5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/25 text-xs font-mono font-bold text-[#FFA05C]">
                  <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
                  <span>CORE LINGUISTIC ENGINE</span>
                </div>
                <h3 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                  Scripps Neural Phonetics & Etymological Root Decryption
                </h3>
                <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
                  Contestants fail on words when they rely on rote memorization rather than linguistic roots. 
                  Our engine automatically decomposes all 2,499 words into Greek prefixes, Latin stems, 
                  French silent consonants, and vowel traps.
                </p>

                <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                  <div className="flex items-center gap-2 text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A18]" />
                    <span>Diacritic Pronunciations</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A18]" />
                    <span>Memory Mnemonic Traps</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A18]" />
                    <span>Etymological Derivations</span>
                  </div>
                  <div className="flex items-center gap-2 text-white/90">
                    <CheckCircle2 className="w-4 h-4 text-[#FF7A18]" />
                    <span>Official Scripps Sentences</span>
                  </div>
                </div>

                <div className="pt-3">
                  <button
                    onClick={onLaunchApp}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-xs font-bold text-white shadow-lg shadow-[#FF6A00]/25 hover:brightness-110 transition-all cursor-pointer"
                  >
                    <span>Inspect Vocabulary Engine</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Visual Breakdown UI */}
              <div className="lg:col-span-6">
                <div className="p-6 rounded-2xl bg-[#111111] border border-white/[0.08] space-y-4 shadow-inner">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <span className="font-mono text-xs text-[#A5A5A5]">WORD DECONSTRUCTION</span>
                    <span className="text-xs font-mono font-bold text-[#FF7A18]">SCRIPPS VERIFIED</span>
                  </div>

                  {/* Word Header */}
                  <div className="text-center py-2">
                    <div className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-widest">
                      E-V-A-N-E-S-C-E-N-T
                    </div>
                    <div className="text-xs font-mono text-[#FFA05C] mt-1">
                      [ˌe-və-ˈne-sᵊnt] · Adjective
                    </div>
                  </div>

                  {/* Syllable & Trap Matrix */}
                  <div className="grid grid-cols-4 gap-2 text-center text-xs">
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <span className="text-[10px] text-[#A5A5A5] block">Prefix</span>
                      <span className="font-mono font-bold text-white">e- (ex-)</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <span className="text-[10px] text-[#A5A5A5] block">Stem</span>
                      <span className="font-mono font-bold text-white">vanescere</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
                      <span className="text-[10px] text-[#A5A5A5] block">Suffix</span>
                      <span className="font-mono font-bold text-white">-ent</span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/30">
                      <span className="text-[10px] text-[#FF7A18] block font-bold">Trap</span>
                      <span className="font-mono font-bold text-[#FFA05C]">&quot;sc&quot; sound</span>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-white/[0.02] text-xs text-[#A5A5A5]">
                    <span className="font-bold text-white">Trap Alert:</span> The &quot;sc&quot; makes a single /s/ sound. 
                    Derived from Latin vanus (empty/vanish).
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Medium Cards Row (2 Columns) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Card A: Adaptive Spaced Repetition */}
            <div className="rounded-[30px] bg-[#151515] border border-white/[0.08] p-8 hover:border-[#FF6A00]/40 transition-all shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FF6A00]/10 border border-[#FF6A00]/25 flex items-center justify-center text-[#FF7A18] mb-6">
                  <Zap className="w-6 h-6" />
                </div>
                <h4 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
                  Adaptive Spaced Repetition (SRS)
                </h4>
                <p className="text-sm text-[#A5A5A5] leading-relaxed mb-6">
                  Never waste time repeating words you already know. Our algorithm calculates 
                  individual memory decay intervals, resurfacing troublesome roots right before 
                  they are forgotten.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111111] border border-white/[0.06] flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[#A5A5A5] block text-[10px]">Cognitive Retention</span>
                  <span className="text-white font-bold text-sm">99.4% Memory Lock</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold">
                  Zero Decay
                </span>
              </div>
            </div>

            {/* Card B: Authentic Stage Pressure Simulation */}
            <div className="rounded-[30px] bg-[#151515] border border-white/[0.08] p-8 hover:border-[#FF6A00]/40 transition-all shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)] flex flex-col justify-between group">
              <div>
                <div className="w-12 h-12 rounded-2xl bg-[#FF6A00]/10 border border-[#FF6A00]/25 flex items-center justify-center text-[#FF7A18] mb-6">
                  <Clock className="w-6 h-6" />
                </div>
                <h4 className="text-xl sm:text-2xl font-bold text-white tracking-tight mb-3">
                  Scripps Stage Pressure Simulation
                </h4>
                <p className="text-sm text-[#A5A5A5] leading-relaxed mb-6">
                  Practice under the identical physiological pressure of the National stage. 
                  45-second countdown timer, stage-host dialog questions, and the authentic 
                  single-strike elimination bell.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#111111] border border-white/[0.06] flex items-center justify-between text-xs font-mono">
                <div>
                  <span className="text-[#A5A5A5] block text-[10px]">Stage Clock</span>
                  <span className="text-[#FF7A18] font-bold text-sm">45.00s Competition Timer</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/30 text-[#FFA05C] font-bold">
                  Scripps Calibrated
                </span>
              </div>
            </div>
          </div>

          {/* 3. Small Cards Row (3 Columns) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {/* Small Card 1: Hands-Free Keyboard Controls */}
            <div className="rounded-[28px] bg-[#151515] border border-white/[0.08] p-6 hover:border-[#FF6A00]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-white mb-4">
                  <Keyboard className="w-5 h-5 text-[#FF7A18]" />
                </div>
                <h5 className="text-base font-bold text-white mb-2">
                  Hands-Free Keyboard Engine
                </h5>
                <p className="text-xs text-[#A5A5A5] leading-relaxed">
                  Practice without touching the mouse. <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">Enter</kbd> submit/advance, <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">Tab</kbd> skip, <kbd className="px-1 py-0.5 rounded bg-white/10 text-white font-mono">Alt+V</kbd> toggle voice.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#FFA05C]">
                Continuous Drill Velocity →
              </div>
            </div>

            {/* Small Card 2: Voice Recognition Speller */}
            <div className="rounded-[28px] bg-[#151515] border border-white/[0.08] p-6 hover:border-[#FF6A00]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-white mb-4">
                  <Mic className="w-5 h-5 text-[#FF7A18]" />
                </div>
                <h5 className="text-base font-bold text-white mb-2">
                  Verbal Voice Speller
                </h5>
                <p className="text-xs text-[#A5A5A5] leading-relaxed">
                  Speak letters out loud letter-by-letter just like on stage. 
                  Real-time microphone transcript with acoustic phonetic verification.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#FFA05C]">
                Acoustic Letter Capture →
              </div>
            </div>

            {/* Small Card 3: Complete Sheet 5 Syllabus */}
            <div className="rounded-[28px] bg-[#151515] border border-white/[0.08] p-6 hover:border-[#FF6A00]/40 transition-all flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-xl bg-white/[0.05] border border-white/[0.1] flex items-center justify-center text-white mb-4">
                  <BookOpen className="w-5 h-5 text-[#FF7A18]" />
                </div>
                <h5 className="text-base font-bold text-white mb-2">
                  Sheet 5 Championship Tier
                </h5>
                <p className="text-xs text-[#A5A5A5] leading-relaxed">
                  Words 2001 to 2499 (anchovy to buccaneer) fully indexed with origin languages, 
                  definitions, and competition sentences.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-white/[0.06] text-[11px] font-mono text-[#FFA05C]">
                499 Finals Words Active →
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
