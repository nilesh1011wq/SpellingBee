import React, { useState } from 'react';
import { ChevronDown, Plus, Minus, HelpCircle } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Where are the 2,499 words sourced from? Is Sheet 5 included?',
      a: 'All 2,499 words are sourced directly from the official national competition syllabus. Sheets 1 through 4 contain words 1 to 2,000, and Sheet 5 contains the Championship words 2,001 to 2,499 (from anchovy to buccaneer), complete with accredited Merriam-Webster diacritics, origin languages, and competition sentences.',
    },
    {
      q: 'How do the hands-free keyboard shortcuts work for practice?',
      a: 'You can complete entire practice sessions without touching your mouse. Press Enter to submit your spelling, press Enter again to instantly advance to the next word, press Tab or Esc to skip a word, and press Alt+V (or F2) to toggle speech-to-letter voice mode. When you return to typing, your cursor automatically refocuses into the input field.',
    },
    {
      q: 'How does the Spaced Repetition (SRS) engine prevent forgetting?',
      a: 'The engine implements an adaptive algorithm based on Ebbinghaus memory decay curves. When you spell a word correctly, its review interval expands (1 day, 3 days, 1 week, 2 weeks, 1 month). If you make a mistake, the word resets to Stage 1 and resurfaces in your daily workout before you forget it.',
    },
    {
      q: 'Does the voice recognition speller work in my browser?',
      a: 'Yes. The voice speller utilizes the Web Speech API supported in Google Chrome, Microsoft Edge, and Safari on desktop and tablet. You can spell words out loud letter-by-letter (e.g., "R-E-G-A-L-I-A") with real-time acoustic transcription.',
    },
    {
      q: 'Can parents and coaches monitor progress and upload custom word lists?',
      a: 'Yes. Through the Parent & Coach Dashboard, you can monitor weak-root analytics, review mistakes with letter-by-letter diff visualizers, create custom competition sets, and import custom school or regional vocabulary lists.',
    },
    {
      q: 'Is my student’s data private and secure?',
      a: 'Absolutely. Lexicon uses a local-first offline architecture. Your student’s practice logs, attempt histories, and performance scores are stored securely in your browser’s encrypted local storage. Zero third-party telemetry or ad tracking.',
    },
  ];

  return (
    <section id="faq" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Frequently Asked Questions</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            Answers for Champions{' '}
            <span className="text-gradient-orange block mt-1">
              & Competition Families.
            </span>
          </h2>
          <p className="text-base text-[#A5A5A5]">
            Everything you need to know about the syllabus, stage rules, and keyboard controls.
          </p>
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="rounded-[24px] bg-[#151515] border border-white/[0.08] overflow-hidden transition-all duration-200"
              >
                <button
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  className="w-full p-6 sm:p-7 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.02] transition-colors"
                >
                  <span className="text-base sm:text-lg font-bold text-white tracking-tight">
                    {faq.q}
                  </span>
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                      isOpen
                        ? 'bg-[#FF6A00] text-white rotate-180'
                        : 'bg-white/[0.06] text-[#A5A5A5]'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-6 pb-6 sm:px-7 sm:pb-7 text-sm text-[#A5A5A5] leading-relaxed pt-1 border-t border-white/[0.04] animate-in fade-in duration-200">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
