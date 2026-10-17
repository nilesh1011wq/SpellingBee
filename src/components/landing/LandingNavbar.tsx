import React, { useState, useEffect } from 'react';
import { Sparkles, ArrowRight, Menu, X, Volume2, ShieldCheck, Zap } from 'lucide-react';

interface LandingNavbarProps {
  onLaunchApp: () => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenAiChat?: () => void;
}

export const LandingNavbar: React.FC<LandingNavbarProps> = ({
  onLaunchApp,
  onNavigateSection,
  onOpenAiChat,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Product', id: 'showcase' },
    { label: 'Features', id: 'features' },
    { label: 'Intelligence', id: 'intelligence' },
    { label: 'Analytics', id: 'analytics' },
    { label: 'How It Works', id: 'how-it-works' },
    { label: 'FAQ', id: 'faq' },
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 px-4 sm:px-6 lg:px-8 pt-4 transition-all duration-300">
      <div
        className={`max-w-7xl mx-auto rounded-full px-5 py-3 transition-all duration-300 flex items-center justify-between ${
          isScrolled
            ? 'bg-[#0B0B0B]/85 backdrop-blur-xl border border-white/[0.1] shadow-[0_10px_30px_-10px_rgba(0,0,0,0.8)]'
            : 'bg-[#151515]/60 backdrop-blur-md border border-white/[0.06]'
        }`}
      >
        {/* Brand Logo */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="flex items-center gap-2.5 text-left group cursor-pointer"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-[0_0_20px_-3px_rgba(255,106,0,0.6)] group-hover:scale-105 transition-transform">
            <Zap className="w-5 h-5 fill-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-base sm:text-lg tracking-tight text-white group-hover:text-[#FFA05C] transition-colors">
                LEXICON
              </span>
              <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF7A18] font-bold px-1.5 py-0.5 rounded bg-[#FF6A00]/10 border border-[#FF6A00]/20">
                PRO
              </span>
            </div>
            <p className="text-[10px] text-[#A5A5A5] -mt-0.5 font-medium hidden sm:block">
              National Championship Studio · Public Edition
            </p>
          </div>
        </button>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#A5A5A5]">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className="hover:text-white transition-colors cursor-pointer text-[13px] tracking-wide"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Action CTAs */}
        <div className="hidden sm:flex items-center gap-3">
          {onOpenAiChat && (
            <button
              onClick={onOpenAiChat}
              className="group flex items-center gap-1.5 text-xs font-semibold text-[#FFA05C] bg-[#FF6A00]/10 hover:bg-[#FF6A00]/20 px-3.5 py-2 rounded-full border border-[#FF6A00]/30 transition-all cursor-pointer shadow-[0_0_15px_-3px_rgba(255,106,0,0.3)]"
            >
              <Sparkles className="w-3.5 h-3.5 fill-[#FF6A00] text-[#FF6A00]" />
              <span>AI Coach Chat</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </button>
          )}
          <button
            onClick={() => handleNavClick('showcase')}
            className="text-xs font-semibold text-[#A5A5A5] hover:text-white px-3.5 py-2 rounded-full border border-white/[0.08] hover:border-white/[0.2] hover:bg-white/[0.04] transition-all cursor-pointer"
          >
            Live Demo
          </button>
          <button
            onClick={onLaunchApp}
            className="group relative inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-white bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] shadow-[0_0_25px_-5px_rgba(255,106,0,0.5)] hover:shadow-[0_0_35px_-2px_rgba(255,106,0,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Launch Arena</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Mobile Hamburger Button */}
        <div className="flex sm:hidden items-center gap-2">
          <button
            onClick={onLaunchApp}
            className="px-3.5 py-1.5 rounded-full text-[11px] font-bold text-white bg-[#FF6A00]"
          >
            Launch
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#A5A5A5] hover:text-white focus:outline-none cursor-pointer"
            aria-label="Toggle Navigation"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="sm:hidden mt-2 mx-auto max-w-sm rounded-[24px] bg-[#111111]/95 backdrop-blur-2xl border border-white/[0.1] p-5 shadow-2xl animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex flex-col gap-3">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className="text-left text-sm font-medium text-[#F5F5F5] hover:text-[#FF7A18] py-2 border-b border-white/[0.04] transition-colors"
              >
                {link.label}
              </button>
            ))}
            <div className="pt-2 flex flex-col gap-2">
              {onOpenAiChat && (
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAiChat();
                  }}
                  className="w-full py-2.5 rounded-xl font-bold text-xs text-[#FFA05C] bg-[#FF6A00]/15 border border-[#FF6A00]/30 flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#FF6A00]" />
                  <span>Ask Gemini AI Spelling Coach</span>
                </button>
              )}
              <button
                onClick={onLaunchApp}
                className="w-full py-3 rounded-xl font-bold text-sm text-white bg-gradient-to-r from-[#FF8A3D] to-[#C83E00] flex items-center justify-center gap-2 shadow-lg shadow-[#FF6A00]/25"
              >
                <span>Launch Competition Arena</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
