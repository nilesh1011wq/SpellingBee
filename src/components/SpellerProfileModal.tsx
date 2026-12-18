import React, { useState, useEffect } from 'react';
import {
  X,
  Volume2,
  User,
  Sparkles,
  Check,
  Mic,
} from 'lucide-react';
import { UserProfile } from '../types/spelling';
import { speakWord, formatPersonalizedWordPrompt, getAvailableVoices } from '../utils/audio';

interface SpellerProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  authUserEmail?: string | null;
  onSave: (updated: Partial<UserProfile>) => void;
}

export const SpellerProfileModal: React.FC<SpellerProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  authUserEmail,
  onSave,
}) => {
  const [spellerName, setSpellerName] = useState(profile.name || '');
  const [spokenName, setSpokenName] = useState(profile.spokenName || '');
  const [announceInPractice, setAnnounceInPractice] = useState(
    profile.announceNameInPractice !== false
  );
  const [speechRate, setSpeechRate] = useState(profile.speechRate || 0.9);
  const [selectedVoice, setSelectedVoice] = useState(profile.preferredVoiceName || '');
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    const refreshVoices = () => {
      const all = getAvailableVoices();
      const english = all.filter((v) => v.lang?.toLowerCase().startsWith('en'));
      setAvailableVoices(english.length > 0 ? english : all);
    };
    refreshVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
      return () => {
        window.speechSynthesis.removeEventListener?.('voiceschanged', refreshVoices);
      };
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setSpellerName(profile.name || '');
      setSpokenName(profile.spokenName || '');
      setAnnounceInPractice(profile.announceNameInPractice !== false);
      setSpeechRate(profile.speechRate || 0.9);
      setSelectedVoice(profile.preferredVoiceName || '');
      setError(null);
      setSavedBanner(false);
    }
  }, [
    isOpen,
    profile.name,
    profile.spokenName,
    profile.announceNameInPractice,
    profile.speechRate,
    profile.preferredVoiceName,
  ]);

  if (!isOpen) return null;

  const previewSpoken = (spokenName.trim() || spellerName.trim() || 'Champion');

  const handleTestPronunciation = () => {
    const prompt = formatPersonalizedWordPrompt(
      { name: spellerName.trim() || 'Champion', spokenName: spokenName.trim() },
      'accommodate'
    );
    speakWord(prompt, {
      rate: speechRate,
      voiceName: selectedVoice || undefined,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = spellerName.trim();
    if (!cleanedName) {
      setError('Please enter your unique Speller Name.');
      return;
    }
    setError(null);
    onSave({
      name: cleanedName.slice(0, 80),
      spokenName: spokenName.trim().slice(0, 80),
      announceNameInPractice: announceInPractice,
      preferredVoiceName: selectedVoice,
      speechRate,
    });
    setSavedBanner(true);
    setTimeout(() => {
      setSavedBanner(false);
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-3xl bg-[#141418] border border-white/[0.12] shadow-[0_24px_70px_rgba(0,0,0,0.85)] overflow-hidden text-[#F5F5F5]">
        {/* Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-3 bg-[#18181D]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF8A3D] to-[#C83E00] flex items-center justify-center text-white shrink-0 shadow-md shadow-[#FF6A00]/25">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold text-white tracking-tight truncate">
                Personalize Your Speller Voice
              </h2>
              <p className="text-xs text-[#9E9EA8] truncate">
                {authUserEmail || 'Custom stage name & pronunciation settings'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="p-2 rounded-xl text-[#9E9EA8] hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
          {error && (
            <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-xs text-rose-200">
              {error}
            </div>
          )}

          {/* Unique Speller Stage Name */}
          <div className="space-y-1.5">
            <label
              htmlFor="speller-stage-name"
              className="block text-xs font-bold uppercase tracking-wider text-[#B4B4BE]"
            >
              Your Unique Speller Name *
            </label>
            <input
              id="speller-stage-name"
              type="text"
              maxLength={80}
              value={spellerName}
              onChange={(e) => setSpellerName(e.target.value)}
              placeholder="e.g. Vihaan, Aarav, Maya"
              className="w-full px-4 py-3 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
            />
            <p className="text-[11px] text-[#8F8F9B]">
              Displayed on your dashboard, certificates, and spoken by the pronouncer when announcing your words.
            </p>
          </div>

          {/* Optional Phonetic Pronunciation Hint */}
          <div className="space-y-1.5">
            <label
              htmlFor="speller-spoken-name"
              className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#B4B4BE]"
            >
              <span>Pronunciation Guide (&ldquo;Sounds Like&rdquo;)</span>
              <span className="text-[10px] font-mono text-[#7F7F8B] normal-case">Optional</span>
            </label>
            <input
              id="speller-spoken-name"
              type="text"
              maxLength={80}
              value={spokenName}
              onChange={(e) => setSpokenName(e.target.value)}
              placeholder="e.g. Vee-haan (leave blank to use your name as spelled)"
              className="w-full px-4 py-3 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-sm text-white placeholder-[#666] focus:border-[#FF6A00] focus:outline-none"
            />
            <p className="text-[11px] text-[#8F8F9B]">
              If the AI voice mispronounces your unique name, type how it sounds phonetically — your display name stays unchanged.
            </p>
          </div>

          {/* Pronouncer Voice Picker */}
          <div className="space-y-1.5">
            <label
              htmlFor="speller-voice-select"
              className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-[#B4B4BE]"
            >
              <span>Pronouncer Voice</span>
              <span className="text-[10px] font-mono text-[#7F7F8B] normal-case">
                {availableVoices.length} available on this device
              </span>
            </label>
            <select
              id="speller-voice-select"
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-[#0C0C0F] border border-white/[0.12] text-sm text-white focus:border-[#FF6A00] focus:outline-none cursor-pointer"
            >
              <option value="">Auto Best US Voice (Default)</option>
              {availableVoices.map((v) => (
                <option key={`${v.name}-${v.lang}`} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          {/* Live Test Box */}
          <div className="rounded-2xl bg-[#0D0D10] border border-white/[0.08] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider text-[#FFA05C]">
                <Mic className="w-3.5 h-3.5" />
                <span>Live Pronouncer Preview</span>
              </div>
              <p className="text-xs sm:text-sm text-white font-semibold mt-1 truncate">
                &ldquo;{previewSpoken}, your word is: accommodate.&rdquo;
              </p>
            </div>
            <button
              type="button"
              onClick={handleTestPronunciation}
              className="px-4 py-2.5 rounded-xl bg-[#FF6A00]/18 hover:bg-[#FF6A00]/28 text-[#FFA05C] border border-[#FF6A00]/35 text-xs font-bold flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
              <span>Test My Name</span>
            </button>
          </div>

          {/* Toggle + Speed */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setAnnounceInPractice(!announceInPractice)}
              className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                announceInPractice
                  ? 'bg-[#FF6A00]/12 border-[#FF6A00]/35 text-white'
                  : 'bg-[#0D0D10] border-white/[0.08] text-[#9E9EA8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold">Practice Arena Name</span>
                <span
                  className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md ${
                    announceInPractice
                      ? 'bg-[#FF6A00] text-white'
                      : 'bg-white/[0.08] text-[#8F8F9B]'
                  }`}
                >
                  {announceInPractice ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-[11px] text-[#8F8F9B] mt-1">
                Say my name before each word in Practice drills
              </p>
            </button>

            <div className="p-3.5 rounded-xl bg-[#0D0D10] border border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">Voice Speed</span>
                <span className="text-xs font-mono font-bold text-[#FFA05C]">
                  {speechRate.toFixed(2)}x
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[0.75, 0.9, 1.0].map((rate) => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeechRate(rate)}
                    className={`py-1.5 rounded-lg text-[11px] font-mono font-bold transition-colors cursor-pointer ${
                      Math.abs(speechRate - rate) < 0.03
                        ? 'bg-[#FF6A00] text-white'
                        : 'bg-white/[0.06] text-[#A8A8B3] hover:text-white'
                    }`}
                  >
                    {rate}x
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-white/[0.08]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-xs font-bold text-[#D4D4DC] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#FF8A3D] via-[#FF6A00] to-[#C83E00] hover:brightness-110 text-white text-xs sm:text-sm font-extrabold flex items-center gap-1.5 shadow-lg shadow-[#FF6A00]/25 cursor-pointer"
            >
              {savedBanner ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Saved!</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Save Personalization</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
