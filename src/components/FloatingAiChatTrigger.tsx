import React from 'react';
import { Sparkles, MessageSquare, Bot } from 'lucide-react';

interface FloatingAiChatTriggerProps {
  onOpen: () => void;
}

export const FloatingAiChatTrigger: React.FC<FloatingAiChatTriggerProps> = ({ onOpen }) => {
  return (
    <div className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-40 flex items-center gap-3">
      <button
        onClick={onOpen}
        className="group relative flex items-center gap-2.5 px-4 py-3 rounded-full bg-[#151515]/95 border border-[#FF6A00]/40 hover:border-[#FF6A00] text-white shadow-[0_10px_35px_-5px_rgba(0,0,0,0.8),0_0_25px_-5px_rgba(255,106,0,0.4)] hover:shadow-[0_10px_40px_-5px_rgba(0,0,0,0.9),0_0_35px_-2px_rgba(255,106,0,0.7)] backdrop-blur-xl transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer"
        aria-label="Open Gemini AI Spelling Coach & Chat Support"
      >
        <div className="relative">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-md">
            <Sparkles className="w-4 h-4 fill-white" />
          </div>
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#151515] rounded-full animate-ping" />
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-[#151515] rounded-full" />
        </div>

        <div className="text-left hidden sm:block pr-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-extrabold text-white tracking-tight group-hover:text-[#FFA05C] transition-colors">
              Gemini AI Coach
            </span>
            <span className="text-[9px] font-mono font-bold text-[#FF7A18] uppercase px-1 py-0.2 bg-[#FF6A00]/20 rounded">
              Online
            </span>
          </div>
          <p className="text-[10px] text-[#A5A5A5] -mt-0.5 font-medium">
            Ask etymology, rules, mnemonics
          </p>
        </div>
      </button>
    </div>
  );
};
