import React from 'react';
import { Volume2, Sparkles, Brain, Clock, ArrowRight } from 'lucide-react';

interface HowItWorksSectionProps {
  onLaunchApp: () => void;
}

export const HowItWorksSection: React.FC<HowItWorksSectionProps> = ({
  onLaunchApp,
}) => {
  const steps = [
    {
      step: '01',
      title: 'Acoustic Ingestion & Ear Tuning',
      description:
        'Train your auditory cortex to identify subtle phonetic diacritics, schwa vowels, and syllable boundaries using authentic Merriam-Webster pronunciations.',
      icon: Volume2,
      badge: 'Step 1: Hearing',
    },
    {
      step: '02',
      title: 'Linguistic Root Decryption',
      description:
        'Deconstruct complex 12+ letter words into their Latin prefixes, Greek etymologies, and French silent consonants to avoid phonetic spelling traps.',
      icon: Sparkles,
      badge: 'Step 2: Etymology',
    },
    {
      step: '03',
      title: 'Spaced Repetition Stress Drills',
      description:
        'The neural repetition engine schedules daily review workouts based on Ebbinghaus forgetting curves, guaranteeing permanent memory consolidation.',
      icon: Brain,
      badge: 'Step 3: Retention',
    },
    {
      step: '04',
      title: 'Stage Pressure Simulation',
      description:
        'Test your automaticity against the official 45-second countdown timer, Scripps stage host inquiries, and the authentic single-strike elimination bell.',
      icon: Clock,
      badge: 'Step 4: Mastery',
    },
  ];

  return (
    <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>The Championship Method</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            The 4-Stage Protocol to{' '}
            <span className="text-gradient-orange block mt-1">
              National Stage Dominance.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            Eliminating guesswork through systematic linguistic science and cognitive retrieval.
          </p>
        </div>

        {/* Steps Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative">
          {steps.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="rounded-[28px] sm:rounded-[32px] bg-[#151515] border border-white/[0.08] p-8 hover:border-[#FF6A00]/40 transition-all duration-300 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)] flex flex-col justify-between group relative overflow-hidden"
              >
                {/* Step Number Watermark */}
                <div className="text-6xl font-extrabold font-mono text-white/[0.04] absolute top-4 right-4 pointer-events-none group-hover:text-[#FF6A00]/10 transition-colors">
                  {item.step}
                </div>

                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 flex items-center justify-center text-[#FF7A18] group-hover:scale-105 transition-transform">
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#A5A5A5] px-2.5 py-1 rounded-full bg-white/[0.03]">
                      {item.badge}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-white mb-3 tracking-tight">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#A5A5A5] leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-8 pt-4 border-t border-white/[0.06] flex items-center justify-between text-xs">
                  <span className="font-mono text-[#FF7A18] font-semibold">Phase {index + 1}</span>
                  <span className="text-[#666] font-mono">100% Calibrated</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Action Callout */}
        <div className="mt-14 text-center">
          <button
            onClick={onLaunchApp}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full bg-[#151515] hover:bg-[#1E1E1E] border border-white/[0.1] hover:border-[#FF6A00]/40 text-sm font-bold text-white transition-all cursor-pointer shadow-xl shadow-black/50"
          >
            <span>Start Phase 1 Practice Now</span>
            <ArrowRight className="w-4 h-4 text-[#FF7A18]" />
          </button>
        </div>
      </div>
    </section>
  );
};
