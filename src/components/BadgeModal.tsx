import React from 'react';
import { Trophy, Sparkles, X } from 'lucide-react';
import { Badge } from '../types/spelling';

interface BadgeModalProps {
  badge: Badge | null;
  onClose: () => void;
}

export const BadgeModal: React.FC<BadgeModalProps> = ({ badge, onClose }) => {
  if (!badge) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center shadow-2xl border-2 border-amber-300 relative animate-in zoom-in-90 duration-300">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center text-4xl shadow-lg shadow-amber-500/30 mb-4 animate-bounce">
          {badge.icon}
        </div>

        <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-600">
          Achievement Unlocked!
        </span>

        <h3 className="text-2xl font-display font-bold text-slate-900 mt-1">
          {badge.title}
        </h3>

        <p className="text-xs text-slate-600 mt-2 leading-relaxed">
          {badge.description}
        </p>

        <div className="mt-4 inline-flex items-center gap-1.5 px-3 py-1 bg-amber-50 rounded-full text-xs font-bold text-amber-800 border border-amber-200">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>+50 Bonus XP Earned!</span>
        </div>

        <button
          onClick={onClose}
          className="mt-6 w-full py-3 bg-amber-500 hover:bg-amber-600 text-white font-bold rounded-2xl shadow-md shadow-amber-500/25 transition-colors cursor-pointer"
        >
          Awesome, Let's Keep Going!
        </button>
      </div>
    </div>
  );
};
