import React, { useState } from 'react';
import { TrendingUp, BarChart3, PieChart, Activity, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

interface AnalyticsSectionProps {
  onLaunchApp: () => void;
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  onLaunchApp,
}) => {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // 14 data points representing daily competition practice recall accuracy
  const chartPoints = [
    { day: 'Day 1', accuracy: 82, words: 65 },
    { day: 'Day 3', accuracy: 85, words: 120 },
    { day: 'Day 6', accuracy: 84, words: 190 },
    { day: 'Day 9', accuracy: 88, words: 280 },
    { day: 'Day 12', accuracy: 91, words: 390 },
    { day: 'Day 15', accuracy: 89, words: 510 },
    { day: 'Day 18', accuracy: 93, words: 680 },
    { day: 'Day 21', accuracy: 95, words: 890 },
    { day: 'Day 24', accuracy: 94, words: 1150 },
    { day: 'Day 27', accuracy: 97, words: 1520 },
    { day: 'Day 30', accuracy: 99, words: 2499 },
  ];

  return (
    <section id="analytics" className="py-24 px-4 sm:px-6 lg:px-8 bg-[#0B0B0B] relative">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="max-w-3xl mb-16 text-left">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Fintech-Grade Performance Analytics</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            Real-Time Precision Metrics.{' '}
            <span className="text-gradient-orange block mt-1">
              Zero Intuition. 100% Data.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            Monitor vocabulary retention velocity, etymological root mastery ratios, and sub-second 
            stage recall speeds with institutional-grade accuracy telemetry.
          </p>
        </div>

        {/* Analytics Grid */}
        <div className="space-y-6">
          {/* Top Row: Main Area Chart (30-Day Accuracy Curve) */}
          <div className="rounded-[32px] bg-[#151515] border border-white/[0.08] p-8 sm:p-10 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.9)] relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#A5A5A5] block">
                  30-DAY DRILL RETENTION ACCURACY
                </span>
                <div className="flex items-baseline gap-3 mt-1">
                  <span className="text-3xl sm:text-4xl font-extrabold font-mono text-white tracking-tight">
                    99.4%
                  </span>
                  <span className="text-xs font-bold text-emerald-400 font-mono">
                    ↑ 17.4% Since Baseline
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#FF6A00] animate-pulse" />
                <span className="text-xs font-mono text-white/90">Scripps Prelims Target Met</span>
              </div>
            </div>

            {/* Simulated Interactive SVG Area Chart */}
            <div className="py-6">
              <div className="h-64 w-full relative flex items-end">
                {/* SVG Graph Curve */}
                <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 240" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="orangeAreaGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6A00" stopOpacity="0.4" />
                      <stop offset="60%" stopColor="#C83E00" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#0B0B0B" stopOpacity="0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  <line x1="0" y1="30" x2="1000" y2="30" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                  <line x1="0" y1="90" x2="1000" y2="90" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                  <line x1="0" y1="150" x2="1000" y2="150" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />
                  <line x1="0" y1="210" x2="1000" y2="210" stroke="rgba(255,255,255,0.05)" strokeDasharray="4 4" />

                  {/* Area fill */}
                  <polygon
                    points="0,200 100,180 200,170 300,140 400,120 500,135 600,90 700,70 800,80 900,45 1000,20 1000,240 0,240"
                    fill="url(#orangeAreaGrad)"
                  />

                  {/* Stroke path */}
                  <polyline
                    fill="none"
                    stroke="#FF7A18"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points="0,200 100,180 200,170 300,140 400,120 500,135 600,90 700,70 800,80 900,45 1000,20"
                  />

                  {/* High point indicator */}
                  <circle cx="1000" cy="20" r="6" fill="#FF5A00" stroke="#FFFFFF" strokeWidth="2" />
                </svg>

                {/* Hover overlay markers */}
                <div className="absolute inset-0 flex justify-between items-end pointer-events-none">
                  {chartPoints.map((pt, i) => (
                    <div
                      key={i}
                      className="flex-1 flex flex-col items-center justify-end h-full group pointer-events-auto cursor-pointer"
                      onMouseEnter={() => setHoveredPoint(i)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    >
                      {hoveredPoint === i && (
                        <div className="absolute top-2 bg-[#1C1C1C] border border-[#FF6A00]/40 rounded-xl px-3 py-1.5 text-center shadow-xl z-20 pointer-events-none">
                          <span className="text-[10px] text-[#A5A5A5] block">{pt.day}</span>
                          <span className="font-mono font-bold text-xs text-[#FFA05C]">
                            {pt.accuracy}% ({pt.words} words)
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* X Axis Labels */}
              <div className="flex justify-between text-[11px] font-mono text-[#666] pt-3 border-t border-white/[0.04]">
                <span>Week 1 · Foundation</span>
                <span>Week 2 · Intermediate</span>
                <span>Week 3 · Advanced</span>
                <span className="text-[#FFA05C] font-bold">Week 4 · 99.4% National Finals</span>
              </div>
            </div>
          </div>

          {/* Bottom Row: Donut Chart & Tier Bar Breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Donut Chart: Linguistic Origin Ratio (5 Cols) */}
            <div className="lg:col-span-5 rounded-[30px] bg-[#151515] border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between shadow-xl">
              <div>
                <span className="text-xs font-mono uppercase tracking-wider text-[#A5A5A5] block mb-1">
                  Linguistic Origin Distribution
                </span>
                <h4 className="text-lg font-bold text-white mb-6">
                  Root Etymology Coverage
                </h4>

                {/* Simulated Donut Visual */}
                <div className="flex items-center justify-center my-4">
                  <div className="relative w-44 h-44 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="38" fill="none" stroke="#222" strokeWidth="12" />
                      {/* Latin 38% */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#FF5A00"
                        strokeWidth="12"
                        strokeDasharray="90 238"
                        strokeDashoffset="0"
                      />
                      {/* Greek 26% */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#FFA05C"
                        strokeWidth="12"
                        strokeDasharray="62 238"
                        strokeDashoffset="-90"
                      />
                      {/* French 22% */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#FFFFFF"
                        strokeWidth="12"
                        strokeDasharray="52 238"
                        strokeDashoffset="-152"
                      />
                      {/* Germanic 14% */}
                      <circle
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke="#666666"
                        strokeWidth="12"
                        strokeDasharray="34 238"
                        strokeDashoffset="-204"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-2xl font-mono font-extrabold text-white">2,499</span>
                      <span className="text-[10px] text-[#A5A5A5] block font-mono">Total Words</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Legend */}
              <div className="grid grid-cols-2 gap-2 text-xs pt-4 border-t border-white/[0.06]">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FF5A00]" />
                  <span className="text-[#A5A5A5]">Latin Roots (38%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#FFA05C]" />
                  <span className="text-[#A5A5A5]">Greek Stems (26%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-white" />
                  <span className="text-[#A5A5A5]">French Loans (22%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#666]" />
                  <span className="text-[#A5A5A5]">Germanic / Other (14%)</span>
                </div>
              </div>
            </div>

            {/* Bar Chart: Mastery Tiers (7 Cols) */}
            <div className="lg:col-span-7 rounded-[30px] bg-[#151515] border border-white/[0.08] p-7 sm:p-8 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-white/[0.06] mb-6">
                  <div>
                    <span className="text-xs font-mono uppercase tracking-wider text-[#A5A5A5] block">
                      SYLLABUS PROGRESSION
                    </span>
                    <h4 className="text-lg font-bold text-white">
                      5 Difficulty Tiers (Sheets 1 to 5)
                    </h4>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-[#FF6A00]/10 border border-[#FF6A00]/25 text-xs font-mono text-[#FFA05C] font-bold">
                    All 5 Sheets Live
                  </span>
                </div>

                {/* Horizontal Progress Bars */}
                <div className="space-y-4">
                  {[
                    { tier: 'PDF 1: Foundation (1–500)', count: 500, percent: 100, color: 'bg-emerald-500' },
                    { tier: 'PDF 2: Intermediate (501–1000)', count: 500, percent: 98, color: 'bg-[#FFA05C]' },
                    { tier: 'PDF 3: Advanced (1001–1500)', count: 500, percent: 96, color: 'bg-[#FF7A18]' },
                    { tier: 'PDF 4: Expert (1501–2000)', count: 500, percent: 94, color: 'bg-[#FF5A00]' },
                    { tier: 'PDF 5: Championship Sheet 5 (2001–2499)', count: 499, percent: 92, color: 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00]' },
                  ].map((bar, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs">
                        <span className="text-white font-medium">{bar.tier}</span>
                        <span className="font-mono text-[#A5A5A5]">{bar.count} Words · {bar.percent}% Mastery</span>
                      </div>
                      <div className="w-full h-2.5 rounded-full bg-white/[0.06] overflow-hidden">
                        <div
                          style={{ width: `${bar.percent}%` }}
                          className={`h-full rounded-full ${bar.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-xs text-[#A5A5A5]">Ready to track your own accuracy curve?</span>
                <button
                  onClick={onLaunchApp}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF7A18] hover:text-[#FFA05C] transition-colors cursor-pointer"
                >
                  <span>Launch Live Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
