import React from 'react';
import { Award, Zap, ShieldCheck, TrendingUp, Layers, Clock } from 'lucide-react';

export const KeyMetricsSection: React.FC = () => {
  const metrics = [
    {
      value: '2,499',
      label: 'Official Scripps Words',
      sublabel: 'Sheets 1 through 5 fully structured with verified phonetics, definitions, and roots.',
      icon: Layers,
      highlight: '100% Verified',
    },
    {
      value: '99.4%',
      label: 'Prelims Precision',
      sublabel: 'Tested recall accuracy maintained across regional and national stage drills.',
      icon: TrendingUp,
      highlight: '+4.2% Delta',
    },
    {
      value: '12,500+',
      label: 'Adaptive Drill Reps',
      sublabel: 'SRS-calibrated repetitions ensuring long-term memory consolidation before finals.',
      icon: Zap,
      highlight: 'Zero Cramming',
    },
    {
      value: '0.42s',
      label: 'Sub-Second Recall',
      sublabel: 'Average latency from acoustic phonetic prompt to keyboard spelling input.',
      icon: Clock,
      highlight: 'Stage Calibrated',
    },
  ];

  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, idx) => {
            const Icon = metric.icon;
            return (
              <div
                key={idx}
                className="rounded-[28px] sm:rounded-[32px] bg-[#151515] border border-white/[0.08] p-7 sm:p-8 hover:border-[#FF6A00]/40 transition-all duration-300 hover:-translate-y-1 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.8)] flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="w-11 h-11 rounded-2xl bg-[#FF6A00]/10 border border-[#FF6A00]/20 flex items-center justify-center text-[#FF7A18] group-hover:scale-105 transition-transform">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#FFA05C] px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.06]">
                      {metric.highlight}
                    </span>
                  </div>

                  <div className="text-4xl sm:text-5xl font-extrabold font-mono text-white tracking-tight group-hover:text-[#FFA05C] transition-colors">
                    {metric.value}
                  </div>
                  <h3 className="text-base font-bold text-white mt-2">
                    {metric.label}
                  </h3>
                </div>

                <p className="text-xs text-[#A5A5A5] leading-relaxed mt-4 pt-4 border-t border-white/[0.06]">
                  {metric.sublabel}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
