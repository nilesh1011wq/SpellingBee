// Web Audio API Synthesizer & Speech Engine

class AudioManager {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Play a pleasant warm success chime
  playCorrectSound() {
    try {
      const ctx = this.getContext();
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.08);

        gain.gain.setValueAtTime(0, ctx.currentTime + idx * 0.08);
        gain.gain.linearRampToValueAtTime(0.25, ctx.currentTime + idx * 0.08 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.08 + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + idx * 0.08);
        osc.stop(ctx.currentTime + idx * 0.08 + 0.45);
      });
    } catch {
      // Audio not permitted or supported
    }
  }

  // Gentle, encouraging "try again" tone (never harsh or buzzing)
  playEncouragingSound() {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(329.63, ctx.currentTime); // E4
      osc.frequency.exponentialRampToValueAtTime(261.63, ctx.currentTime + 0.3); // C4

      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.38);
    } catch {
      // Audio error fallback
    }
  }

  // Realistic competition bell chime (the famous Scripps bell ding!)
  playBeeBell() {
    try {
      const ctx = this.getContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1480, ctx.currentTime); // High brass bell tone

      gain.gain.setValueAtTime(0.35, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.2);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.25);
    } catch {
      // Audio fallback
    }
  }

  // Level up fanfare / celebration
  playFanfare() {
    try {
      const ctx = this.getContext();
      const melody = [523.25, 523.25, 523.25, 659.25, 783.99, 1046.50];
      const times = [0, 0.12, 0.24, 0.38, 0.52, 0.72];
      const durations = [0.1, 0.1, 0.1, 0.12, 0.18, 0.6];

      melody.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + times[i]);

        gain.gain.setValueAtTime(0.2, ctx.currentTime + times[i]);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + times[i] + durations[i]);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + times[i]);
        osc.stop(ctx.currentTime + times[i] + durations[i] + 0.05);
      });
    } catch {
      // Audio fallback
    }
  }
}

export const soundEffects = new AudioManager();

// Speech Synthesis Helper
export const speakWord = (
  text: string,
  options?: {
    rate?: number;
    pitch?: number;
    voiceName?: string;
    onEnd?: () => void;
  }
) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  window.speechSynthesis.cancel(); // Stop any pending speech

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = options?.rate || 0.9; // natural, clear educational pace
  utterance.pitch = options?.pitch || 1.0;
  utterance.lang = 'en-US';

  const voices = window.speechSynthesis.getVoices();
  if (voices.length > 0) {
    // Prefer clear English voices
    const preferredVoice =
      voices.find((v) => v.name.includes('Natural') && v.lang.startsWith('en')) ||
      voices.find((v) => v.name.includes('Google') && v.lang.startsWith('en')) ||
      voices.find((v) => v.lang.startsWith('en-US')) ||
      voices.find((v) => v.lang.startsWith('en'));

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
  }

  if (options?.onEnd) {
    utterance.onend = options.onEnd;
  }

  window.speechSynthesis.speak(utterance);
};

// Spell out letters with small pauses
export const speakSpelling = (letters: string, onEnd?: () => void) => {
  const spelled = letters.toUpperCase().split('').join(', ');
  speakWord(spelled, { rate: 0.75, pitch: 1.05, onEnd });
};

// Check if Speech Recognition is supported
export const isSpeechRecognitionSupported = (): boolean => {
  if (typeof window === 'undefined') return false;
  return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
};

// Speech Recognition helper for Verbal Spelling Mode
export class VoiceSpeller {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private recognition: any = null;
  private isListening: boolean = false;
  private onTranscriptCallback: ((letters: string) => void) | null = null;
  private onErrorCallback: ((error: string) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = true;
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.recognition.onresult = (event: any) => {
          let fullTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            fullTranscript += event.results[i][0].transcript;
          }
          const cleanLetters = this.normalizeSpokenSpelling(fullTranscript);
          if (this.onTranscriptCallback && cleanLetters) {
            this.onTranscriptCallback(cleanLetters);
          }
        };

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        this.recognition.onerror = (event: any) => {
          if (this.onErrorCallback) {
            this.onErrorCallback(event.error);
          }
        };

        this.recognition.onend = () => {
          this.isListening = false;
        };
      }
    }
  }

  // Convert phrases like "a c c o m m o d a t i o n" or "double m" into clean letter string
  private normalizeSpokenSpelling(transcript: string): string {
    const text = transcript.toLowerCase();
    
    // Replace "double [letter]" with two of that letter
    const doubleReplaced = text.replace(/double\s+([a-z])/g, '$1$1');

    // Extract only characters A-Z
    const lettersOnly = doubleReplaced.replace(/[^a-z]/g, '');
    return lettersOnly;
  }

  start(onTranscript: (letters: string) => void, onError?: (err: string) => void) {
    if (!this.recognition) {
      onError?.('Speech recognition not available on this browser.');
      return;
    }
    this.onTranscriptCallback = onTranscript;
    this.onErrorCallback = onError || null;
    try {
      this.recognition.start();
      this.isListening = true;
    } catch {
      // Already running or starting
    }
  }

  stop() {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch {
        // Ignored
      }
      this.isListening = false;
    }
  }

  active(): boolean {
    return this.isListening;
  }
}
