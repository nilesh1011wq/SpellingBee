import React from 'react';
import { Star, Award, Quote } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      quote:
        'Lexicon transformed how our contestants prep. The hands-free keyboard shortcuts let spellers drill 150 words in 12 minutes without losing focus, and the Sheet 5 championship tier covered every tricky French and Latin trap.',
      author: 'Dr. Anand P.',
      role: 'Championship Parent & Coach',
      credential: 'Parent of 2026 Regional Finalist',
      avatar: 'AP',
    },
    {
      quote:
        'The authentic 45-second timer and elimination bell accurately replicate the physiological adrenaline of the national stage. Spaced repetition meant my spellers walked in with absolute automaticity.',
      author: 'Elena Rostova',
      role: 'National Spelling Bee Coach',
      credential: 'Trained 4 Top-10 Scripps Finalists',
      avatar: 'ER',
    },
    {
      quote:
        'I used to cram flashcards until my eyes hurt. Lexicon’s linguistic root deconstructions made it click—when you know the Greek stem, you can spell words you’ve never even seen before.',
      author: 'Maya S.',
      role: 'State Champion (Grade 7)',
      credential: 'Regional Winner · 99.8% Accuracy',
      avatar: 'MS',
    },
  ];

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Proven In National Competition</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            Trusted by Finalists.{' '}
            <span className="text-gradient-orange block mt-1">
              Endorsed by Top Coaches.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            Real feedback from students, parents, and coaches who compete at the highest level.
          </p>
        </div>

        {/* Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="rounded-[30px] bg-[#151515] border border-white/[0.08] p-8 hover:border-[#FF6A00]/40 transition-all duration-300 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.85)] flex flex-col justify-between group"
            >
              <div>
                {/* 5-star rating */}
                <div className="flex items-center gap-1 mb-6 text-[#FF6A00]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#FF6A00]" />
                  ))}
                </div>

                <p className="text-sm sm:text-base text-white/90 leading-relaxed italic mb-8 font-medium">
                  &quot;{t.quote}&quot;
                </p>
              </div>

              <div className="pt-6 border-t border-white/[0.06] flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#FF8A3D] to-[#C83E00] flex items-center justify-center font-bold text-xs text-white shadow-md">
                  {t.avatar}
                </div>
                <div>
                  <div className="text-sm font-bold text-white tracking-tight">
                    {t.author}
                  </div>
                  <div className="text-xs text-[#FF7A18] font-medium">
                    {t.role}
                  </div>
                  <div className="text-[11px] text-[#A5A5A5] font-mono mt-0.5">
                    {t.credential}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
