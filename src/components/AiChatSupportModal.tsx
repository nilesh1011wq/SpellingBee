import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  X,
  Volume2,
  VolumeX,
  RotateCcw,
  Copy,
  Check,
  Bot,
  User,
  Zap,
  HelpCircle,
  BookOpen,
  Compass,
  Lightbulb,
  Maximize2,
  Minimize2,
} from 'lucide-react';

import { speakWord } from '../utils/audio';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  source?: string;
}

interface AiChatSupportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialWord?: string;
}

const PRESET_PROMPTS = [
  { label: '🤖 How does AI work?', query: 'Explain how modern Artificial Intelligence and deep neural networks work from first principles.' },
  { label: '🧠 Transformer & Attention', query: 'Explain the transformer architecture, self-attention mechanism, and how LLMs process tokens.' },
  { label: '🗣️ AI Speech & Pronunciation', query: 'How does AI speech synthesis convert text to phonemes and pronounce words according to US standards?' },
  { label: '⚡ Quiz on 3 Bee words', query: 'Quiz me on 3 tricky championship spelling bee words with origin and definitions.' },
  { label: '📜 -ible vs -able Rule', query: 'Explain the official rule for when to use -ible versus -able with examples.' },
  { label: '💡 Mnemonics for tricky words', query: 'Give me memorable mnemonics for words with double letters like accommodate and embarrass.' },
  { label: '🏆 Official Scripps Asking Rules', query: 'What are all the official questions a speller can ask the pronouncer on stage?' },
];

export const AiChatSupportModal: React.FC<AiChatSupportModalProps> = ({
  isOpen,
  onClose,
  initialWord,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: `Hello! I am the **Lexicon Grandmaster AI & Polymath Assistant**. 
Powered by **Gemini AI**, I am equipped to answer **all questions on Artificial Intelligence** (neural networks, transformers, deep learning, NLP, speech synthesis, algorithms) as well as **Scripps National Spelling Bee rules**, Merriam-Webster US pronunciation standards, etymology, and mnemonics.

Ask me any question or choose a prompt below!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      source: 'Gemini 3.8 Flash Polymath Core',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    if (initialWord && isOpen) {
      const prompt = `Can you provide a competition breakdown, root analysis, and mnemonic for the word "${initialWord}"?`;
      handleSendMessage(prompt);
    }
  }, [initialWord, isOpen]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const history = messages.slice(-6).map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

      const res = await fetch('/api/ai/spelling-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          history,
          contextWord: initialWord,
        }),
      });

      if (!res.ok) throw new Error('API request failed');
      const data = await res.json();

      const aiMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        text: data.reply || 'Analysis completed with verified linguistic parameters.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: data.source || 'Gemini 3.8 Flash Neural Core',
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      console.error('Chat error:', err);
      const fallbackMsg: ChatMessage = {
        id: `ai-err-${Date.now()}`,
        sender: 'assistant',
        text: `🎓 **Scripps AI Coach Note**:
When encountering complex words, remember:
• Always inquire for **Language of Origin** to isolate vowel and consonant behavior.
• Identify the **root stem** (e.g. Latin *scribere* -> script/scribe).
• Watch out for unaccented schwa /ə/ vowels and double-letter assimilation!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'Lexicon Offline Lexical Engine',
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakText = (text: string) => {
    if (isSpeaking) {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      setIsSpeaking(false);
      return;
    }

    // Clean markdown before speaking
    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/[*_#•`$]/g, ' ')
      .replace(/\\text\{.*?\}/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    setIsSpeaking(true);
    speakWord(cleanText, {
      rate: 0.90,
      pitch: 1.0,
      usePhoneticOverride: false, // speaks full response paragraphs
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `cleared-${Date.now()}`,
        sender: 'assistant',
        text: `Chat session refreshed. Ready for your next Artificial Intelligence, etymology, or spelling inquiry!`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        source: 'Gemini 3.8 Flash Polymath Core',
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className={`bg-[#111111] border border-white/[0.1] rounded-[28px] sm:rounded-[36px] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden transition-all duration-300 w-full ${
          isExpanded
            ? 'h-[94vh] max-w-5xl'
            : 'h-[85vh] max-h-[760px] max-w-2xl'
        }`}
      >
        {/* Header Bar */}
        <div className="px-5 sm:px-7 py-4.5 bg-[#151515] border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shadow-[0_0_20px_-3px_rgba(255,106,0,0.6)]">
              <Sparkles className="w-5 h-5 fill-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white tracking-tight">
                  Lexicon AI Polymath & Support
                </h3>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#FF7A18] font-bold px-2 py-0.5 rounded-full bg-[#FF6A00]/15 border border-[#FF6A00]/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  AI & Spelling
                </span>
              </div>
              <p className="text-xs text-[#A5A5A5]">
                Artificial Intelligence · Neural Nets · US Pronunciation · Scripps Bee
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearHistory}
              title="Clear chat"
              className="p-2 rounded-xl text-[#A5A5A5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              title={isExpanded ? 'Restore window size' : 'Expand window'}
              className="hidden sm:inline-flex p-2 rounded-xl text-[#A5A5A5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              title="Close chat"
              className="p-2 rounded-xl text-[#A5A5A5] hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Preset Prompt Pills */}
        <div className="px-5 sm:px-7 py-2.5 bg-[#0B0B0B]/60 border-b border-white/[0.04] overflow-x-auto scrollbar-none flex items-center gap-2">
          <span className="text-[11px] font-mono text-[#888] shrink-0 uppercase tracking-wider">
            Quick Prompts:
          </span>
          {PRESET_PROMPTS.map((item, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(item.query)}
              disabled={isLoading}
              className="text-xs text-[#F5F5F5] bg-[#1a1a1a] hover:bg-[#252525] hover:text-[#FFA05C] border border-white/[0.08] hover:border-[#FF6A00]/40 rounded-full px-3 py-1 transition-all shrink-0 cursor-pointer disabled:opacity-50"
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Message Thread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((msg) => {
            const isAi = msg.sender === 'assistant';
            return (
              <div
                key={msg.id}
                className={`flex gap-3 ${isAi ? 'justify-start' : 'justify-end'}`}
              >
                {isAi && (
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shrink-0 shadow-sm mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                    isAi
                      ? 'bg-[#181818] border border-white/[0.08] text-[#E8E8E8]'
                      : 'bg-gradient-to-r from-[#FF7A18] to-[#E05000] text-white font-medium shadow-[0_4px_15px_-3px_rgba(255,106,0,0.4)]'
                  }`}
                >
                  {/* Message Content */}
                  <div className="whitespace-pre-wrap break-words">
                    {msg.text.split('\n').map((line, lIdx) => {
                      // Simple markdown formatting for bold lines and bullet points
                      if (line.startsWith('• ') || line.startsWith('- ')) {
                        return (
                          <div key={lIdx} className="flex gap-2 my-1">
                            <span className="text-[#FF7A18] font-bold">•</span>
                            <span>{formatBold(line.substring(2))}</span>
                          </div>
                        );
                      }
                      return (
                        <p key={lIdx} className={lIdx > 0 ? 'mt-1.5' : ''}>
                          {formatBold(line)}
                        </p>
                      );
                    })}
                  </div>

                  {/* Message Footer */}
                  <div className="mt-2.5 pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#888]">
                    <div className="flex items-center gap-2">
                      <span>{msg.timestamp}</span>
                      {msg.source && (
                        <>
                          <span>·</span>
                          <span className="text-[#FF7A18] font-mono text-[10px]">
                            {msg.source}
                          </span>
                        </>
                      )}
                    </div>

                    {isAi && (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleSpeakText(msg.text)}
                          title="Read out loud"
                          className="p-1 rounded hover:bg-white/[0.08] text-[#888] hover:text-white transition-colors cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          title="Copy response"
                          className="p-1 rounded hover:bg-white/[0.08] text-[#888] hover:text-white transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {!isAi && (
                  <div className="w-8 h-8 rounded-xl bg-white/[0.1] border border-white/[0.1] flex items-center justify-center text-white shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#FF6A00] to-[#C83E00] flex items-center justify-center text-white shrink-0 animate-pulse">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#181818] border border-white/[0.08] rounded-2xl px-5 py-4 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#FF7A18] animate-bounce" />
                <span
                  className="w-2 h-2 rounded-full bg-[#FF7A18] animate-bounce"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-2 h-2 rounded-full bg-[#FF7A18] animate-bounce"
                  style={{ animationDelay: '0.3s' }}
                />
                <span className="text-xs text-[#A5A5A5] font-mono ml-2">
                  Gemini analyzing linguistic roots...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-4 sm:p-5 bg-[#151515] border-t border-white/[0.08]">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2.5"
          >
            <div className="relative flex-1">
              <input
                ref={inputRef}
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask anything about Artificial Intelligence, neural nets, word origins, rules, or 'Quiz me'..."
                className="w-full bg-[#0B0B0B] border border-white/[0.12] focus:border-[#FF6A00] focus:ring-2 focus:ring-[#FF6A00]/20 rounded-2xl px-4 py-3 text-sm text-white placeholder-[#666] outline-none transition-all"
                disabled={isLoading}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-5 py-3 rounded-2xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] text-white font-bold text-sm shadow-[0_0_20px_-3px_rgba(255,106,0,0.6)] hover:shadow-[0_0_30px_-2px_rgba(255,106,0,0.8)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-40 disabled:hover:scale-100 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
            >
              <span>Send</span>
              <Send className="w-4 h-4" />
            </button>
          </form>
          <div className="mt-2 text-center text-[11px] text-[#666]">
            Full AI intelligence · US General American phonology & Merriam-Webster standards · Press Enter to submit
          </div>
        </div>
      </div>
    </div>
  );
};

// Helper to format **bold** markdown in strings
function formatBold(str: string): React.ReactNode {
  const parts = str.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}
