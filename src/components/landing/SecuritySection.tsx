import React from 'react';
import { ShieldCheck, Lock, Database, Clock, CheckCircle2, Award } from 'lucide-react';

export const SecuritySection: React.FC = () => {
  const securityPillars = [
    {
      icon: Database,
      title: 'Zero Synthetic Mock Data',
      description:
        'All 2,499 words are verified directly against official Scripps National Spelling Bee competition lists, with accurate Merriam-Webster diacritics and origin languages.',
      highlight: '100% Real Corpus',
    },
    {
      icon: Lock,
      title: 'Local-First Student Privacy',
      description:
        'Your child’s practice attempts, weakness logs, and session scores remain locally encrypted on your device. Zero third-party telemetry, ads, or tracking.',
      highlight: 'Privacy First',
    },
    {
      icon: Clock,
      title: 'Sub-Millisecond Audio Engine',
      description:
        'Acoustic pronunciations fire in under 50ms using optimized speech synthesis architecture, eliminating lag during rapid competition drilling.',
      highlight: '<50ms Response',
    },
    {
      icon: Award,
      title: 'Official Scripps Rulebook Aligned',
      description:
        'Stage inquiries, time expiration protocols, and single-strike elimination bells adhere strictly to the 2026 National Competition handbook.',
      highlight: 'Scripps 2026 Standard',
    },
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        <div className="rounded-[32px] sm:rounded-[36px] bg-[#151515] border border-white/[0.08] p-8 sm:p-14 relative overflow-hidden shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)]">
          {/* Background Ambient Glow */}
          <div
            className="absolute -bottom-20 -left-20 w-[400px] h-[400px] bg-[#FF6A00]/10 rounded-full blur-[110px] pointer-events-none"
            aria-hidden="true"
          />

          <div className="max-w-3xl mb-12 text-left">
            <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
              <span>Championship Standards</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white mb-4">
              Institutional-Grade Integrity.{' '}
              <span className="text-gradient-orange block mt-1">
                Zero Compromise on Quality.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-[#A5A5A5] leading-relaxed">
              When training for national finals, every syllable and rule matters. 
              Lexicon provides verified authenticity with complete student data security.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {securityPillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-[#111111] border border-white/[0.06] flex flex-col justify-between hover:border-[#FF6A00]/30 transition-all duration-200"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="w-10 h-10 rounded-xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 flex items-center justify-center text-[#FF7A18]">
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="text-[10px] font-mono font-bold text-[#FFA05C] px-2 py-0.5 rounded-full bg-white/[0.04]">
                        {pillar.highlight}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-white mb-2 tracking-tight">
                      {pillar.title}
                    </h3>

                    <p className="text-xs text-[#A5A5A5] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-3 border-t border-white/[0.04] flex items-center gap-1.5 text-[11px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Verified Active</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
