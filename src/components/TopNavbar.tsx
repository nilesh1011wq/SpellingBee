import React from 'react';
import { WorkspaceTab } from '../types/market';
import { 
  Terminal, 
  Layers, 
  Sparkles, 
  Cpu, 
  ShieldCheck, 
  Search, 
  Activity, 
  Circle,
  Clock
} from 'lucide-react';

interface TopNavbarProps {
  activeTab: WorkspaceTab;
  onTabChange: (tab: WorkspaceTab) => void;
  onOpenCommandPalette: () => void;
  latencyMs: number;
}

export const TopNavbar: React.FC<TopNavbarProps> = ({
  activeTab,
  onTabChange,
  onOpenCommandPalette,
  latencyMs
}) => {
  const [currentTime, setCurrentTime] = React.useState<string>('');

  React.useEffect(() => {
    const update = () => {
      const now = new Date();
      const utc = now.toUTCString().split(' ')[4] + ' UTC';
      const ny = now.toLocaleTimeString('en-US', { timeZone: 'America/New_York', hour12: false }) + ' NYC';
      setCurrentTime(`${utc} · ${ny}`);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 bg-[#0A0D14] border-b border-[#1F2633] px-4 sm:px-6 flex items-center justify-between select-none shrink-0 sticky top-0 z-40">
      {/* Zone 1: Institutional Wordmark */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded bg-gradient-to-br from-[#00E5FF] to-[#2979FF] flex items-center justify-center shadow-[0_0_12px_rgba(0,229,255,0.3)]">
            <span className="font-display font-black text-xs text-[#080B11] tracking-tighter">ST</span>
          </div>
          <div className="flex flex-col">
            <span className="font-display font-bold text-sm tracking-wider text-white uppercase leading-none">
              STRATUM
            </span>
            <span className="text-[9px] font-mono text-[#00E5FF] tracking-widest uppercase font-semibold leading-tight">
              FINANCIAL INTELLIGENCE
            </span>
          </div>
        </div>

        <div className="h-5 w-px bg-[#1F2633] hidden md:block mx-1" />

        {/* Environment Status Badge */}
        <div className="hidden lg:flex items-center gap-1.5 px-2 py-0.5 rounded bg-[#161B22] border border-[#21262D] text-[11px] font-mono text-[#8B949E]">
          <Circle className="w-1.5 h-1.5 fill-emerald-500 text-emerald-500 animate-pulse" />
          <span>PROD-ENCLAVE</span>
        </div>
      </div>

      {/* Zone 2: Navigation Links (Clean Single-Line Controls) */}
      <nav className="hidden md:flex items-center gap-1 bg-[#0F131C] p-1 rounded-lg border border-[#1F2633]">
        <button
          onClick={() => onTabChange('terminal')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'terminal'
              ? 'bg-[#1F2633] text-white shadow-xs'
              : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span>Trading Terminal</span>
        </button>

        <button
          onClick={() => onTabChange('matrix')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'matrix'
              ? 'bg-[#1F2633] text-white shadow-xs'
              : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50'
          }`}
        >
          <Layers className="w-3.5 h-3.5 text-[#38BDF8]" />
          <span>Market Matrix</span>
        </button>

        <button
          onClick={() => onTabChange('copilot')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'copilot'
              ? 'bg-[#1F2633] text-white shadow-xs'
              : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#A78BFA]" />
          <span>AI Alpha Copilot</span>
        </button>

        <button
          onClick={() => onTabChange('strategies')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'strategies'
              ? 'bg-[#1F2633] text-white shadow-xs'
              : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50'
          }`}
        >
          <Cpu className="w-3.5 h-3.5 text-[#10B981]" />
          <span>Quant Strategies</span>
        </button>

        <button
          onClick={() => onTabChange('risk')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
            activeTab === 'risk'
              ? 'bg-[#1F2633] text-white shadow-xs'
              : 'text-[#8B949E] hover:text-[#E6EDF3] hover:bg-[#161B22]/50'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-[#F59E0B]" />
          <span>Risk & Enclave</span>
        </button>
      </nav>

      {/* Zone 3: Telemetry, Clock & Action Palette */}
      <div className="flex items-center gap-3">
        {/* Market Clock */}
        <div className="hidden xl:flex items-center gap-1.5 text-[11px] font-mono text-[#8B949E]">
          <Clock className="w-3 h-3 text-[#6E7681]" />
          <span>{currentTime || '08:30 UTC'}</span>
        </div>

        {/* Latency Telemetry */}
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#0F131C] border border-[#1F2633] text-[11px] font-mono text-[#8B949E]">
          <Activity className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-400 font-semibold">{latencyMs.toFixed(2)}ms</span>
          <span className="hidden sm:inline text-[#6E7681]">· NY4</span>
        </div>

        {/* Command Palette Trigger */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-2.5 py-1.5 rounded bg-[#161B22] hover:bg-[#1F2633] border border-[#21262D] text-xs font-medium text-[#8B949E] hover:text-white transition-colors cursor-pointer"
          title="Open Command Palette (Cmd+K)"
        >
          <Search className="w-3.5 h-3.5 text-[#00E5FF]" />
          <span className="hidden sm:inline">Commands</span>
          <kbd className="hidden sm:inline-block px-1.5 py-0.5 bg-[#0A0D14] border border-[#30363D] rounded text-[10px] font-mono text-[#8B949E]">
            ⌘K
          </kbd>
        </button>
      </div>
    </header>
  );
};
