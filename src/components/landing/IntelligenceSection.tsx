import React, { useState } from 'react';
import {
  Sparkles,
  HelpCircle,
  BookOpen,
  Globe,
  Volume2,
  Lightbulb,
  ArrowRight,
  Bot,
  MessageSquare,
} from 'lucide-react';
import { speakWord } from '../../utils/audio';

interface IntelligenceSectionProps {
  onLaunchApp: () => void;
}

export const IntelligenceSection: React.FC<IntelligenceSectionProps> = ({
  onLaunchApp,
}) => {
  const [activeInquiry, setActiveInquiry] = useState<'definition' | 'sentence' | 'origin' | 'pos' | 'coach'>('origin');

  const inquiries = {
    definition: {
      title: 'Official Contest Definition',
      prompt: 'Definition: "A ceremonial assembly or meeting at an agreed time and place."',
      detail: 'Accredited to Merriam-Webster Unabridged, calibrated for Scripps official preliminary rounds.',
      spoken: 'Definition: A ceremonial assembly or meeting at an agreed time and place.',
    },
    sentence: {
      title: 'Contextual Contest Sentence',
      prompt: 'Sentence: "The team agreed on an evening _____ to finalize their competition strategy."',
      detail: 'Provides grammatical context to distinguish homophones and determine parts of speech.',
      spoken: 'Sentence: The team agreed on an evening rendezvous to finalize their competition strategy.',
    },
    origin: {
      title: 'Language of Origin & Etymology',
      prompt: 'Etymology: "Middle French, from rendez vous, meaning \'present yourselves\'."',
      detail: 'Critical rule: French loan words ending in /u/ are spelled -ous or -ez-vous. Never phonetic -voo.',
      spoken: 'Language of origin: Middle French, from rendez vous, meaning present yourselves.',
    },
    pos: {
      title: 'Part of Speech',
      prompt: 'Part of Speech: "Noun (also used as transitive verb)"',
      detail: 'Clarifies inflectional endings and prevents premature suffix substitutions.',
      spoken: 'Part of speech: Noun, also used as a transitive verb.',
    },
    coach: {
      title: 'Grandmaster AI Memory Heuristic',
      prompt: 'Coach Insight: "Beware the silent \'z\' in rendezvous! Remember it as two French words: rendez + vous."',
      detail: 'Customized mnemonic breakdown derived from historical spelling bee error logs.',
      spoken: 'Coach insight: Beware the silent z in rendezvous. Remember rendez plus vous.',
    },
  };

  const handleInquiryClick = (key: 'definition' | 'sentence' | 'origin' | 'pos' | 'coach') => {
    setActiveInquiry(key);
    speakWord(inquiries[key].spoken, { rate: 0.9 });
  };

  return (
    <section id="intelligence" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Official Stage Intelligence</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            The Contest Host in Your Ear.{' '}
            <span className="text-gradient-orange block mt-1">
              Real Scripps Inquiries on Demand.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            On the national stage, asking the right questions is the difference between elimination 
            and advancing. Practice asking for origins, definitions, sentences, and memory trap diagnostics.
          </p>
        </div>

        {/* Interactive Intelligence Chassis */}
        <div className="rounded-[32px] sm:rounded-[36px] bg-[#151515] border border-white/[0.08] p-8 sm:p-12 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left: Interactive Inquiries Selector */}
            <div className="lg:col-span-5 space-y-3">
              <span className="text-xs font-mono text-[#A5A5A5] uppercase tracking-wider block mb-2">
                Click to Ask the Host / Coach
              </span>

              {[
                { id: 'origin', label: 'Language of Origin', icon: Globe },
                { id: 'definition', label: 'Contest Definition', icon: HelpCircle },
                { id: 'sentence', label: 'Example Sentence', icon: BookOpen },
                { id: 'pos', label: 'Part of Speech', icon: MessageSquare },
                { id: 'coach', label: 'AI Coach Trap Insight', icon: Lightbulb },
              ].map((item) => {
                const Icon = item.icon;
                const isSelected = activeInquiry === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleInquiryClick(item.id as any)}
                    className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#1C1C1C] border-[#FF6A00] text-white shadow-[0_0_20px_rgba(255,106,0,0.2)]'
                        : 'bg-[#111111] border-white/[0.06] text-[#A5A5A5] hover:text-white hover:border-white/[0.15]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#FF6A00] text-white'
                            : 'bg-white/[0.04] text-[#A5A5A5]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-bold tracking-tight">
                        {item.label}
                      </span>
                    </div>
                    <Volume2 className={`w-4 h-4 ${isSelected ? 'text-[#FFA05C] animate-pulse' : 'text-[#555]'}`} />
                  </button>
                );
              })}
            </div>

            {/* Right: Simulated Host & Stage Display */}
            <div className="lg:col-span-7">
              <div className="p-7 sm:p-8 rounded-[28px] bg-[#111111] border border-white/[0.08] space-y-6 shadow-2xl relative">
                {/* Host Card Header */}
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF8A3D] to-[#C83E00] flex items-center justify-center text-white font-bold text-xs shadow-md">
                      AI
                    </div>
                    <div>
                      <div className="text-sm font-bold text-white">
                        Official Stage Pronouncer & Coach
                      </div>
                      <div className="text-xs text-emerald-400 font-mono">
                        Active Audio Response Engine
                      </div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/[0.04] text-xs font-mono text-[#A5A5A5]">
                    Word: RENDEZVOUS
                  </span>
                </div>

                {/* Live Response Box */}
                <div className="p-6 rounded-2xl bg-[#171717] border border-white/[0.06] space-y-3">
                  <div className="text-xs font-mono font-bold text-[#FF7A18] uppercase tracking-wider">
                    {inquiries[activeInquiry].title}
                  </div>
                  <div className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                    {inquiries[activeInquiry].prompt}
                  </div>
                  <p className="text-xs text-[#A5A5A5] pt-2 border-t border-white/[0.04]">
                    {inquiries[activeInquiry].detail}
                  </p>
                </div>

                {/* Audio Trigger Prompt */}
                <div className="flex items-center justify-between text-xs text-[#A5A5A5]">
                  <span>Click any query on the left to listen with live audio synthesis.</span>
                  <button
                    onClick={onLaunchApp}
                    className="font-bold text-[#FF7A18] hover:text-[#FFA05C] flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <span>Try inside Arena</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
