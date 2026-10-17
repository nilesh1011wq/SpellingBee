import React, { useState } from 'react';
import {
  Volume2,
  Mic,
  ArrowRight,
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  Layers,
  BookOpen,
  Globe,
  CornerDownLeft,
  RotateCcw,
  Sliders,
  Award,
  ChevronRight,
  TrendingUp,
  Search,
} from 'lucide-react';
import { speakWord, soundEffects } from '../../utils/audio';

interface ProductShowcaseSectionProps {
  onLaunchApp: () => void;
}

export const ProductShowcaseSection: React.FC<ProductShowcaseSectionProps> = ({
  onLaunchApp,
}) => {
  const [activeTab, setActiveTab] = useState<'drill' | 'syllabus' | 'analytics' | 'stage'>('drill');
  
  // Interactive mini-drill state
  const sampleWords = [
    {
      word: 'regalia',
      diacritic: 'ri-ˈgā-lē-ə',
      pos: 'plural noun',
      origin: 'Medieval Latin',
      definition: 'The emblems, symbols, or paraphernalia indicative of royalty.',
      sentence: 'The royal crown jewels and ceremonial _____ were safeguarded in the tower.',
      difficulty: 'Expert',
    },
    {
      word: 'anchovy',
      diacritic: 'ˈan-ˌchō-vē',
      pos: 'noun',
      origin: 'Spanish / Portuguese',
      definition: 'A small, silvery marine fish used in culinary dishes for savory depth.',
      sentence: 'The chef added a hint of _____ paste to enrich the classic sauce.',
      difficulty: 'Sheet 5',
    },
    {
      word: 'deliberate',
      diacritic: 'di-ˈli-b(ə-)rət',
      pos: 'adjective',
      origin: 'Latin deliberare',
      definition: 'Characterized by or resulting from careful and thorough consideration.',
      sentence: 'She made a _____ decision to study Greek etymologies before the bee.',
      difficulty: 'Intermediate',
    },
  ];

  const [currentSampleIndex, setCurrentSampleIndex] = useState(0);
  const [testInput, setTestInput] = useState('');
  const [testResult, setTestResult] = useState<'correct' | 'incorrect' | null>(null);

  const activeWord = sampleWords[currentSampleIndex];

  const handleHear = () => {
    speakWord(activeWord.word, { rate: 0.85 });
  };

  const handleTestSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!testInput.trim()) return;
    const isCorrect = testInput.trim().toLowerCase() === activeWord.word.toLowerCase();
    if (isCorrect) {
      soundEffects.playCorrectSound();
      setTestResult('correct');
    } else {
      soundEffects.playEncouragingSound();
      setTestResult('incorrect');
    }
  };

  const handleNextSample = () => {
    setTestResult(null);
    setTestInput('');
    setCurrentSampleIndex((prev) => (prev + 1) % sampleWords.length);
  };

  return (
    <section id="showcase" className="py-24 px-4 sm:px-6 lg:px-8 relative bg-[#0B0B0B]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-[#FFA05C] mb-3">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF6A00]" />
            <span>Interactive Product Demonstration</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-5">
            Engineered for Precision.{' '}
            <span className="text-gradient-orange block mt-1">
              Calibrated for Victory.
            </span>
          </h2>
          <p className="text-base sm:text-lg text-[#A5A5A5] leading-relaxed">
            Experience the championship software running live. Test pronunciations, 
            inspect linguistic etymologies, and verify Scripps-grade recall speed.
          </p>
        </div>

        {/* Tab Switcher Controls */}
        <div className="flex items-center justify-center mb-10 overflow-x-auto pb-2">
          <div className="p-1.5 rounded-full bg-[#151515] border border-white/[0.08] inline-flex items-center gap-1">
            {[
              { id: 'drill', label: 'Interactive Drill Arena' },
              { id: 'syllabus', label: '2,499 Syllabus Matrix' },
              { id: 'analytics', label: 'Retention & Recall' },
              { id: 'stage', label: 'Scripps Stage Simulator' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white shadow-md shadow-[#FF6A00]/25'
                    : 'text-[#A5A5A5] hover:text-white hover:bg-white/[0.04]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Outer Large Rounded Frame (32px-36px radius, dark chassis, soft glow) */}
        <div className="rounded-[32px] sm:rounded-[36px] bg-[#151515] border border-white/[0.08] p-6 sm:p-10 shadow-[0_30px_90px_-20px_rgba(0,0,0,0.95)] relative overflow-hidden backdrop-blur-xl">
          {/* Subtle Orange Glow Ambient */}
          <div
            className="absolute top-0 right-1/4 w-[500px] h-[300px] bg-[#FF6A00]/10 rounded-full blur-[100px] pointer-events-none"
            aria-hidden="true"
          />

          {/* TAB 1: INTERACTIVE DRILL ARENA */}
          {activeTab === 'drill' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-in fade-in duration-300">
              {/* Left Column: Word Stage & Controls */}
              <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                      Interactive Practice Stage · Word {currentSampleIndex + 1} of 3
                    </span>
                  </div>
                  <span className="text-xs font-mono text-[#FF7A18] font-bold">
                    Tier: {activeWord.difficulty}
                  </span>
                </div>

                {/* Pronunciation Center */}
                <div className="p-6 rounded-2xl bg-[#111111] border border-white/[0.06] text-center">
                  <div className="flex flex-wrap items-center justify-center gap-3 mb-4">
                    <button
                      onClick={handleHear}
                      className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] text-white font-bold text-sm flex items-center gap-2.5 shadow-lg shadow-[#FF6A00]/30 hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                    >
                      <Volume2 className="w-5 h-5 animate-pulse" />
                      <span>Hear Word Pronunciation</span>
                    </button>
                    <span className="text-xs font-mono text-[#A5A5A5] px-3 py-2 rounded-lg bg-white/[0.04]">
                      [{activeWord.diacritic}]
                    </span>
                  </div>

                  <div className="text-xs text-[#A5A5A5] italic max-w-md mx-auto">
                    &quot;{activeWord.sentence}&quot;
                  </div>
                </div>

                {/* Interactive Spelling Input Form */}
                <form onSubmit={handleTestSubmit} className="space-y-3">
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input
                      type="text"
                      value={testInput}
                      onChange={(e) => {
                        setTestInput(e.target.value);
                        if (testResult) setTestResult(null);
                      }}
                      placeholder="Type the word here (e.g. regalia)..."
                      className="flex-1 px-5 py-3.5 rounded-xl bg-[#111111] border-2 border-white/[0.1] focus:border-[#FF6A00] text-white font-mono text-base font-bold focus:outline-none transition-all placeholder:text-[#555] placeholder:font-sans placeholder:font-normal"
                    />
                    <button
                      type="submit"
                      disabled={!testInput.trim()}
                      className="px-7 py-3.5 rounded-xl bg-[#FF6A00] hover:bg-[#FF7A18] disabled:opacity-40 text-white font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-[#FF6A00]/25"
                    >
                      <span>Check</span>
                      <CornerDownLeft className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Feedback Banner */}
                  {testResult && (
                    <div
                      className={`p-4 rounded-xl text-xs font-medium flex items-center justify-between animate-in fade-in duration-200 ${
                        testResult === 'correct'
                          ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                          : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {testResult === 'correct' ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-400" />
                        )}
                        <span>
                          {testResult === 'correct'
                            ? `Flawless! You spelled "${activeWord.word.toUpperCase()}" with 100% precision.`
                            : `Correct spelling: ${activeWord.word.toUpperCase()}. Notice the root "${activeWord.origin}".`}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={handleNextSample}
                        className="underline text-white font-bold cursor-pointer ml-3 shrink-0"
                      >
                        Next Word →
                      </button>
                    </div>
                  )}

                  {/* Keyboard Shortcuts Hint Bar */}
                  <div className="text-[11px] text-[#A5A5A5] flex flex-wrap items-center gap-3 pt-1">
                    <span>Keyboard shortcuts:</span>
                    <span className="inline-flex items-center gap-1 font-mono text-white/90">
                      <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px]">Enter</kbd> submit
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-white/90">
                      <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px]">Tab</kbd> skip
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-white/90">
                      <kbd className="px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px]">Alt+V</kbd> voice
                    </span>
                  </div>
                </form>
              </div>

              {/* Right Column: Etymological Intelligence Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/[0.06] space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#FFA05C] flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#FF6A00]" />
                      Linguistic Diagnostics
                    </span>
                    <span className="text-xs font-mono text-[#A5A5A5]">Scripps Rule #3</span>
                  </div>

                  <div className="space-y-2.5 text-xs">
                    <div>
                      <span className="text-[#A5A5A5] block text-[11px]">Definition:</span>
                      <p className="text-white font-medium leading-relaxed mt-0.5">
                        {activeWord.definition}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#A5A5A5] block text-[11px]">Etymological Root:</span>
                      <p className="text-[#FFA05C] font-mono font-semibold mt-0.5">
                        {activeWord.origin}
                      </p>
                    </div>
                    <div>
                      <span className="text-[#A5A5A5] block text-[11px]">Part of Speech:</span>
                      <p className="text-white/80 font-mono capitalize mt-0.5">
                        {activeWord.pos}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={onLaunchApp}
                    className="w-full mt-2 py-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.1] text-xs font-bold text-white flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <span>Launch Full 2,499 Word Arena</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#FF6A00]" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: 2,499 SYLLABUS MATRIX */}
          {activeTab === 'syllabus' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
                <div>
                  <h3 className="text-lg font-bold text-white">
                    National Syllabus Distribution (Sheets 1–5)
                  </h3>
                  <p className="text-xs text-[#A5A5A5]">
                    2,499 competition-verified words segmented into calibrated difficulty tiers.
                  </p>
                </div>
                <button
                  onClick={onLaunchApp}
                  className="px-4 py-2 rounded-xl bg-[#FF6A00] text-xs font-bold text-white hover:bg-[#FF7A18] transition-colors cursor-pointer"
                >
                  Open Word Library
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
                {[
                  { title: 'Official PDF 1', range: '1 – 500', tier: 'Foundation', words: 500, highlight: 'bridge → zenith' },
                  { title: 'Official PDF 2', range: '501 – 1000', tier: 'Intermediate', words: 500, highlight: 'deliberate → quash' },
                  { title: 'Official PDF 3', range: '1001 – 1500', tier: 'Advanced', words: 500, highlight: 'importance → rubato' },
                  { title: 'Official PDF 4', range: '1501 – 2000', tier: 'Expert', words: 500, highlight: 'regalia → soliloquy' },
                  { title: 'Official PDF 5', range: '2001 – 2499', tier: 'Championship', words: 499, highlight: 'anchovy → buccaneer' },
                ].map((sheet, i) => (
                  <div
                    key={i}
                    className="p-4 rounded-2xl bg-[#111111] border border-white/[0.06] hover:border-[#FF6A00]/40 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF7A18] font-bold">
                        Sheet {i + 1}
                      </span>
                      <h4 className="text-sm font-bold text-white mt-1">{sheet.title}</h4>
                      <p className="text-xs text-[#A5A5A5] font-mono mt-0.5">{sheet.range}</p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/[0.04]">
                      <div className="text-[11px] text-[#A5A5A5]">Sample:</div>
                      <div className="text-xs font-mono text-white/90 truncate">{sheet.highlight}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: RETENTION & RECALL ANALYTICS */}
          {activeTab === 'analytics' && (
            <div className="space-y-6 animate-in fade-in duration-300">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/[0.06]">
                  <span className="text-xs text-[#A5A5A5] font-medium">30-Day Accuracy Velocity</span>
                  <div className="text-2xl font-mono font-extrabold text-white mt-1">99.4%</div>
                  <span className="text-[11px] text-emerald-400 font-mono mt-1 block">
                    ↑ 4.2% from Regional Prelims baseline
                  </span>
                </div>
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/[0.06]">
                  <span className="text-xs text-[#A5A5A5] font-medium">Stage Recall Latency</span>
                  <div className="text-2xl font-mono font-extrabold text-[#FF7A18] mt-1">0.42s</div>
                  <span className="text-[11px] text-[#A5A5A5] font-mono mt-1 block">
                    Sub-second reaction automaticity
                  </span>
                </div>
                <div className="p-5 rounded-2xl bg-[#111111] border border-white/[0.06]">
                  <span className="text-xs text-[#A5A5A5] font-medium">Mastered Words (SRS Level 5)</span>
                  <div className="text-2xl font-mono font-extrabold text-white mt-1">2,410 / 2,499</div>
                  <span className="text-[11px] text-[#FFA05C] font-mono mt-1 block">
                    96.4% Complete Syllabus Lock
                  </span>
                </div>
              </div>

              {/* Simulated Fin-tech styled Area Graph */}
              <div className="p-6 rounded-2xl bg-[#111111] border border-white/[0.06]">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-xs font-bold text-white uppercase tracking-wider">
                    Retention Decay Stability vs. Normal Cramming
                  </span>
                  <span className="text-xs font-mono text-[#FF7A18]">Ebbinghaus Calibrated</span>
                </div>
                <div className="h-32 flex items-end gap-2 pt-4">
                  {[65, 72, 70, 78, 85, 82, 88, 92, 90, 94, 96, 99].map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-1.5">
                      <div
                        style={{ height: `${val}%` }}
                        className="w-full rounded-t-md bg-gradient-to-t from-[#C83E00] to-[#FF6A00] opacity-90 hover:opacity-100 transition-opacity"
                      />
                      <span className="text-[9px] font-mono text-[#666]">W{idx + 1}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SCRIPPS STAGE SIMULATOR */}
          {activeTab === 'stage' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center animate-in fade-in duration-300">
              <div className="space-y-4">
                <span className="text-xs font-bold text-[#FFA05C] uppercase tracking-wider">
                  Authentic Scripps Host Rules
                </span>
                <h3 className="text-2xl font-extrabold text-white tracking-tight">
                  Simulate Stage Pressure with Official Scripps Rules
                </h3>
                <p className="text-sm text-[#A5A5A5] leading-relaxed">
                  The actual competition gives contestants 45 seconds to inquire about origin, definition, 
                  and part of speech. When the time expires or an error is made, the elimination bell rings.
                </p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    onClick={onLaunchApp}
                    className="px-6 py-3 rounded-full bg-[#FF6A00] text-xs font-bold text-white hover:bg-[#FF7A18] transition-colors cursor-pointer shadow-lg shadow-[#FF6A00]/25"
                  >
                    Enter Stage Simulator
                  </button>
                  <button
                    onClick={() => soundEffects.playBeeBell()}
                    className="px-4 py-3 rounded-full bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    🔔 Hear Official Scripps Bell
                  </button>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-[#111111] border border-white/[0.08] space-y-4 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-400 font-mono text-xs font-bold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Competition Timer: 45.00s</span>
                </div>
                <div className="text-3xl font-extrabold font-mono text-white tracking-widest my-4">
                  B-U-C-C-A-N-E-E-R
                </div>
                <p className="text-xs text-[#A5A5A5]">
                  &quot;That is correct, Champion! Advances to Championship Round 12!&quot;
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
