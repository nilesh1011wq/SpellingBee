// Web Audio API Synthesizer & High-Fidelity US Pronunciation Engine
// Built to Scripps National Spelling Bee & Merriam-Webster Unabridged Standards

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

// ============================================================================
// US PRONUNCIATION STANDARDS & MERRIAM-WEBSTER PHONETIC OVERRIDES
// Fixes synthetic TTS mispronunciation of French, Greek, Latin & tricky Bee words
// ============================================================================
export const US_PRONUNCIATION_OVERRIDES: Record<string, { spokenPhonetic: string; respelling: string; syllables: string[] }> = {
  // Notorious French Loanwords & Silent Consonants
  bougainvillea: { spokenPhonetic: "boo-gun-VIL-ee-uh", respelling: "\\ ˌbü-gən-ˈvi-lē-ə \\", syllables: ["bou", "gain", "vil", "le", "a"] },
  rendezvous: { spokenPhonetic: "RAHN-day-voo", respelling: "\\ ˈrän-di-ˌvü \\", syllables: ["ren", "dez", "vous"] },
  chiaroscuro: { spokenPhonetic: "kee-ahr-uh-SKYOOR-oh", respelling: "\\ kē-ˌär-ə-ˈskyu̇r-(ˌ)ō \\", syllables: ["chi", "a", "ro", "scu", "ro"] },
  connoisseur: { spokenPhonetic: "kahn-uh-SUR", respelling: "\\ ˌkä-nə-ˈsər \\", syllables: ["con", "nois", "seur"] },
  psalm: { spokenPhonetic: "sahm", respelling: "\\ ˈsäm \\", syllables: ["psalm"] },
  psalter: { spokenPhonetic: "SAWL-ter", respelling: "\\ ˈsȯl-tər \\", syllables: ["psal", "ter"] },
  ptarmigan: { spokenPhonetic: "TAHR-mi-gun", respelling: "\\ ˈtär-mi-gən \\", syllables: ["ptar", "mi", "gan"] },
  pharaoh: { spokenPhonetic: "FAIR-oh", respelling: "\\ ˈfe-(ˌ)rō \\", syllables: ["pha", "raoh"] },
  bureaucracy: { spokenPhonetic: "byoo-RAHK-ruh-see", respelling: "\\ byu̇-ˈrä-krə-sē \\", syllables: ["bu", "reau", "cra", "cy"] },
  dachshund: { spokenPhonetic: "DAHKS-hoont", respelling: "\\ ˈdäks-ˌhu̇nt \\", syllables: ["dachs", "hund"] },
  silhouette: { spokenPhonetic: "sil-uh-WET", respelling: "\\ ˌsi-lə-ˈwet \\", syllables: ["sil", "hou", "ette"] },
  worcestershire: { spokenPhonetic: "WOOS-ter-sheer", respelling: "\\ ˈwu̇s-tə-shər \\", syllables: ["wor", "ces", "ter", "shire"] },
  bourgeoisie: { spokenPhonetic: "boorzh-wah-ZEE", respelling: "\\ ˌbu̇rzh-ˌwä-ˈzē \\", syllables: ["bour", "geoi", "sie"] },
  synecdoche: { spokenPhonetic: "suh-NEK-duh-kee", respelling: "\\ sə-ˈnek-də-(ˌ)kē \\", syllables: ["syn", "ec", "do", "che"] },
  "fleur-de-lis": { spokenPhonetic: "flur-duh-LEE", respelling: "\\ ˌflər-də-ˈlē \\", syllables: ["fleur", "de", "lis"] },
  fleurdelis: { spokenPhonetic: "flur-duh-LEE", respelling: "\\ ˌflər-də-ˈlē \\", syllables: ["fleur", "de", "lis"] },
  "hors d'oeuvre": { spokenPhonetic: "or-DERV", respelling: "\\ ȯr-ˈdər \\", syllables: ["hors", "d'oeu", "vre"] },
  horsdoeuvre: { spokenPhonetic: "or-DERV", respelling: "\\ ȯr-ˈdər \\", syllables: ["hors", "d'oeu", "vre"] },
  diphthong: { spokenPhonetic: "DIF-thong", respelling: "\\ ˈdif-ˌthȯŋ \\", syllables: ["diph", "thong"] },
  zeitgeist: { spokenPhonetic: "TSYT-gyst", respelling: "\\ ˈtsīt-ˌgīst \\", syllables: ["zeit", "geist"] },
  schadenfreude: { spokenPhonetic: "SHAH-duhn-froy-duh", respelling: "\\ ˈshä-dən-ˌfrȯi-də \\", syllables: ["scha", "den", "freu", "de"] },
  gnocchi: { spokenPhonetic: "NYAW-kee", respelling: "\\ ˈnyȯ-kē \\", syllables: ["gnoc", "chi"] },
  croissant: { spokenPhonetic: "kruh-SAHNT", respelling: "\\ krwä-ˈsäⁿ \\", syllables: ["crois", "sant"] },
  debris: { spokenPhonetic: "duh-BREE", respelling: "\\ də-ˈbrē \\", syllables: ["de", "bris"] },
  chrysanthemum: { spokenPhonetic: "kri-SAN-thuh-mum", respelling: "\\ krə-ˈzan-thə-məm \\", syllables: ["chrys", "an", "the", "mum"] },
  quinoa: { spokenPhonetic: "KEEN-wah", respelling: "\\ ˈkēn-ˌwä \\", syllables: ["qui", "no", "a"] },
  epitome: { spokenPhonetic: "ih-PIT-uh-mee", respelling: "\\ i-ˈpi-tə-mē \\", syllables: ["e", "pit", "o", "me"] },
  hyperbole: { spokenPhonetic: "hy-PER-buh-lee", respelling: "\\ hī-ˈpər-bə-(ˌ)lē \\", syllables: ["hy", "per", "bo", "le"] },
  anemone: { spokenPhonetic: "uh-NEM-uh-nee", respelling: "\\ ə-ˈne-mə-nē \\", syllables: ["a", "nem", "o", "ne"] },
  subtle: { spokenPhonetic: "SUT-ul", respelling: "\\ ˈsə-təl \\", syllables: ["sub", "tle"] },
  colonel: { spokenPhonetic: "KER-nul", respelling: "\\ ˈkər-nəl \\", syllables: ["colo", "nel"] },
  indict: { spokenPhonetic: "in-DYT", respelling: "\\ in-ˈdīt \\", syllables: ["in", "dict"] },
  lieutenant: { spokenPhonetic: "loo-TEN-unt", respelling: "\\ lü-ˈte-nənt \\", syllables: ["lieu", "ten", "ant"] },
  cache: { spokenPhonetic: "kash", respelling: "\\ ˈkash \\", syllables: ["cache"] },
  forte: { spokenPhonetic: "fort", respelling: "\\ ˈfȯrt \\", syllables: ["forte"] },
  nauseous: { spokenPhonetic: "NAW-shus", respelling: "\\ ˈnȯ-shəs \\", syllables: ["nau", "seous"] },
  gauge: { spokenPhonetic: "gayj", respelling: "\\ ˈgāj \\", syllables: ["gauge"] },
  mischievous: { spokenPhonetic: "MIS-chuh-vus", respelling: "\\ ˈmis-chə-vəs \\", syllables: ["mis", "chie", "vous"] },
  mnemonic: { spokenPhonetic: "nih-MAHN-ik", respelling: "\\ ni-ˈmä-nik \\", syllables: ["mne", "mon", "ic"] },
  pneumonia: { spokenPhonetic: "noo-MOHN-yuh", respelling: "\\ nù-ˈmōn-yə \\", syllables: ["pneu", "mo", "nia"] },
  renaissance: { spokenPhonetic: "REN-uh-sahns", respelling: "\\ ˌre-nə-ˈsän(t)s \\", syllables: ["re", "nais", "sance"] },
  viscount: { spokenPhonetic: "VY-kownt", respelling: "\\ ˈvī-ˌkau̇nt \\", syllables: ["vis", "count"] },
  yacht: { spokenPhonetic: "yaht", respelling: "\\ ˈyät \\", syllables: ["yacht"] },
  apocryphal: { spokenPhonetic: "uh-PAHK-ruh-ful", respelling: "\\ ə-ˈpä-krə-fəl \\", syllables: ["a", "poc", "ry", "phal"] },
  bourgeois: { spokenPhonetic: "boor-ZHWAH", respelling: "\\ bu̇rzh-ˈwä \\", syllables: ["bour", "geois"] },
  cappuccino: { spokenPhonetic: "kap-oo-CHEE-noh", respelling: "\\ ˌkä-pə-ˈchē-(ˌ)nō \\", syllables: ["cap", "puc", "ci", "no"] },
  chamois: { spokenPhonetic: "SHAM-wah", respelling: "\\ ˈsha-mē \\", syllables: ["cham", "ois"] },
  guillotine: { spokenPhonetic: "GEE-yuh-teen", respelling: "\\ ˈgi-lə-ˌtēn \\", syllables: ["guil", "lo", "tine"] },
  macabre: { spokenPhonetic: "muh-KAHB-ruh", respelling: "\\ mə-ˈkäb \\", syllables: ["ma", "ca", "bre"] },
  milieu: { spokenPhonetic: "meel-YUR", respelling: "\\ mēl-ˈyər \\", syllables: ["mi", "lieu"] },
  parfait: { spokenPhonetic: "pahr-FAY", respelling: "\\ pär-ˈfā \\", syllables: ["par", "fait"] },
  praline: { spokenPhonetic: "PRAH-leen", respelling: "\\ ˈprä-ˌlēn \\", syllables: ["pra", "line"] },
  reconnaissance: { spokenPhonetic: "rih-KAHN-uh-sunss", respelling: "\\ ri-ˈkä-nə-zən(t)s \\", syllables: ["re", "con", "nais", "sance"] },
  reservoir: { spokenPhonetic: "REZ-er-vwahr", respelling: "\\ ˈre-zə(r)-ˌvwär \\", syllables: ["res", "er", "voir"] },
  sabotage: { spokenPhonetic: "SAB-uh-tahzh", respelling: "\\ ˈsa-bə-ˌtäzh \\", syllables: ["sab", "o", "tage"] },
  soiree: { spokenPhonetic: "swah-RAY", respelling: "\\ swä-ˈrā \\", syllables: ["soi", "ree"] },
  tarot: { spokenPhonetic: "TAIR-oh", respelling: "\\ ˈter-(ˌ)ō \\", syllables: ["ta", "rot"] },
  valet: { spokenPhonetic: "val-AY", respelling: "\\ va-ˈlā \\", syllables: ["val", "et"] },
  vinaigrette: { spokenPhonetic: "vin-uh-GRET", respelling: "\\ ˌvi-ni-ˈgret \\", syllables: ["vin", "ai", "grette"] },
  bdellium: { spokenPhonetic: "DEL-ee-um", respelling: "\\ ˈde-lē-əm \\", syllables: ["bdel", "li", "um"] },
  tsunami: { spokenPhonetic: "soo-NAH-mee", respelling: "\\ (t)sü-ˈnä-mē \\", syllables: ["tsu", "na", "mi"] },
  czar: { spokenPhonetic: "zahr", respelling: "\\ ˈzär \\", syllables: ["czar"] },
  farrago: { spokenPhonetic: "fuh-RAH-goh", respelling: "\\ fə-ˈrä-(ˌ)gō \\", syllables: ["far", "ra", "go"] },
  garrulous: { spokenPhonetic: "GAIR-uh-lus", respelling: "\\ ˈger-ə-ləs \\", syllables: ["gar", "ru", "lous"] },
  hemorrhage: { spokenPhonetic: "HEM-er-ij", respelling: "\\ ˈhe-mə-rij \\", syllables: ["hem", "or", "rhage"] },
  idiosyncrasy: { spokenPhonetic: "id-ee-oh-SIN-kruh-see", respelling: "\\ ˌi-dē-ō-ˈsiŋ-krə-sē \\", syllables: ["id", "i", "o", "syn", "cra", "sy"] },
  juxtaposition: { spokenPhonetic: "juk-stuh-puh-ZISH-un", respelling: "\\ ˌjək-stə-pə-ˈzi-shən \\", syllables: ["jux", "ta", "po", "si", "tion"] },
  kaleidoscope: { spokenPhonetic: "kuh-LY-duh-skohp", respelling: "\\ kə-ˈlī-də-ˌskōp \\", syllables: ["ka", "lei", "do", "scope"] },
  labyrinth: { spokenPhonetic: "LAB-uh-rinth", respelling: "\\ ˈla-bə-ˌrin(t)th \\", syllables: ["lab", "y", "rinth"] },
  metamorphosis: { spokenPhonetic: "met-uh-MOR-fuh-sis", respelling: "\\ ˌme-tə-ˈmȯr-fə-səs \\", syllables: ["met", "a", "mor", "pho", "sis"] },
  nonchalant: { spokenPhonetic: "non-shuh-LAHNT", respelling: "\\ ˌnän-shə-ˈlänt \\", syllables: ["non", "cha", "lant"] },
  onomatopoeia: { spokenPhonetic: "on-uh-mat-uh-PEE-uh", respelling: "\\ ˌä-nə-ˌmä-tə-ˈpē-ə \\", syllables: ["on", "o", "mat", "o", "poe", "ia"] },
  paraphernalia: { spokenPhonetic: "pair-uh-fer-NAYL-yuh", respelling: "\\ ˌper-ə-fər-ˈnāl-yə \\", syllables: ["par", "a", "pher", "na", "lia"] },
  quintessential: { spokenPhonetic: "kwin-tuh-SEN-shul", respelling: "\\ ˌkwin-tə-ˈsen-shəl \\", syllables: ["quin", "tes", "sen", "tial"] },
  rhapsody: { spokenPhonetic: "RAP-suh-dee", respelling: "\\ ˈrap-sə-dē \\", syllables: ["rhap", "so", "dy"] },
  sycophant: { spokenPhonetic: "SIK-uh-funt", respelling: "\\ ˈsi-kə-fənt \\", syllables: ["syc", "o", "phant"] },
  terpsichorean: { spokenPhonetic: "terp-sih-kuh-REE-un", respelling: "\\ ˌtərp-si-kə-ˈrē-ən \\", syllables: ["terp", "si", "cho", "re", "an"] },
  ubiquitous: { spokenPhonetic: "yoo-BIK-wih-tus", respelling: "\\ yü-ˈbi-kwə-təs \\", syllables: ["u", "biq", "ui", "tous"] },
  vicissitude: { spokenPhonetic: "vih-SIS-ih-tood", respelling: "\\ və-ˈsi-sə-ˌtüd \\", syllables: ["vi", "cis", "si", "tude"] },
  xylophone: { spokenPhonetic: "ZY-luh-fohn", respelling: "\\ ˈzī-lə-ˌfōn \\", syllables: ["xy", "lo", "phone"] },
  zephyr: { spokenPhonetic: "ZEF-er", respelling: "\\ ˈze-fər \\", syllables: ["zeph", "yr"] },
  accommodate: { spokenPhonetic: "uh-KAHM-uh-dayt", respelling: "\\ ə-ˈkä-mə-ˌdāt \\", syllables: ["ac", "com", "mo", "date"] },
  convalesce: { spokenPhonetic: "kahn-vuh-LES", respelling: "\\ ˌkän-və-ˈles \\", syllables: ["con", "va", "lesce"] },
  mayhem: { spokenPhonetic: "MAY-hem", respelling: "\\ ˈmā-ˌhem \\", syllables: ["may", "hem"] },
  needle: { spokenPhonetic: "NEE-dul", respelling: "\\ ˈnē-dəl \\", syllables: ["nee", "dle"] },
  miso: { spokenPhonetic: "MEE-soh", respelling: "\\ ˈmē-(ˌ)sō \\", syllables: ["mi", "so"] },
  tuba: { spokenPhonetic: "TOO-buh", respelling: "\\ ˈtü-bə \\", syllables: ["tu", "ba"] },
  dogleg: { spokenPhonetic: "DAWG-leg", respelling: "\\ ˈdȯg-ˌleg \\", syllables: ["dog", "leg"] },
  slant: { spokenPhonetic: "slant", respelling: "\\ ˈslant \\", syllables: ["slant"] },
  bridge: { spokenPhonetic: "brij", respelling: "\\ ˈbrij \\", syllables: ["bridge"] },
  softly: { spokenPhonetic: "SAWFT-lee", respelling: "\\ ˈsȯf(t)-lē \\", syllables: ["soft", "ly"] },
  index: { spokenPhonetic: "IN-deks", respelling: "\\ ˈin-ˌdeks \\", syllables: ["in", "dex"] },
};

// Global cache for SpeechSynthesis voices & watchdog
let cachedVoices: SpeechSynthesisVoice[] = [];
let voicesLoaded = false;
let activeUtterance: SpeechSynthesisUtterance | null = null;
let watchdogInterval: NodeJS.Timeout | null = null;

// Initialize voices eagerly and attach listener
export const initSpeechEngine = (): void => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  const updateVoices = () => {
    const list = window.speechSynthesis.getVoices();
    if (list && list.length > 0) {
      cachedVoices = list;
      voicesLoaded = true;
    }
  };

  updateVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = updateVoices;
  }

  // Chrome watchdog: prevent long utterances or background pauses from stalling speech
  if (!watchdogInterval) {
    watchdogInterval = setInterval(() => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis.speaking) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    }, 10000);
  }
};

// Eager trigger on script load
if (typeof window !== 'undefined') {
  initSpeechEngine();
}

// Get all installed voices, prioritized for US English
export const getAvailableVoices = (): SpeechSynthesisVoice[] => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  if (cachedVoices.length === 0) {
    cachedVoices = window.speechSynthesis.getVoices();
  }
  return cachedVoices;
};

let defaultPreferredVoiceName: string | undefined;

export const setDefaultPreferredVoiceName = (voiceName?: string) => {
  defaultPreferredVoiceName = voiceName?.trim() || undefined;
};

// Select the best authentic US English voice available on this platform
export const getPreferredUsVoice = (preferredName?: string): SpeechSynthesisVoice | null => {
  const voices = getAvailableVoices();
  if (!voices || voices.length === 0) return null;

  const targetName = preferredName?.trim() || defaultPreferredVoiceName;

  // 1. If explicit or user-selected voice name matches
  if (targetName) {
    const exact = voices.find((v) => v.name.toLowerCase() === targetName.toLowerCase());
    if (exact) return exact;
    const matched = voices.find((v) => v.name.toLowerCase().includes(targetName.toLowerCase()));
    if (matched) return matched;
  }

  // 2. High-fidelity US English Neural / Natural voices
  const highQualityUsVoices = [
    // Google Chrome US Natural voices
    'Google US English',
    // Apple macOS / iOS premium US voices
    'Samantha',
    'Alex',
    'Ava (Premium)',
    'Ava',
    'Allison',
    'Tom',
    // Microsoft Edge / Windows Natural voices
    'Microsoft Jenny Online (Natural) - English (United States)',
    'Microsoft Guy Online (Natural) - English (United States)',
    'Microsoft Zira - English (United States)',
    'Microsoft David - English (United States)',
  ];

  for (const name of highQualityUsVoices) {
    const voice = voices.find((v) => v.name.toLowerCase().includes(name.toLowerCase()));
    if (voice) return voice;
  }

  // 3. Any Natural voice with en-US
  const naturalUs = voices.find((v) => v.name.toLowerCase().includes('natural') && (v.lang === 'en-US' || v.lang.startsWith('en_US')));
  if (naturalUs) return naturalUs;

  // 4. Any voice with exact en-US locale
  const standardUs = voices.find((v) => v.lang === 'en-US' || v.lang === 'en_US');
  if (standardUs) return standardUs;

  // 5. Any English voice
  const fallbackEnglish = voices.find((v) => v.lang.startsWith('en'));
  return fallbackEnglish || voices[0] || null;
};

// Get syllable breakdown & phonetic details for any word
export const getUsPronunciationInfo = (word: string, fallbackDiacritic?: string) => {
  const clean = word.toLowerCase().trim();
  const override = US_PRONUNCIATION_OVERRIDES[clean];

  if (override) {
    return {
      word,
      spokenPhonetic: override.spokenPhonetic,
      respelling: override.respelling,
      syllables: override.syllables,
      syllablesJoined: override.syllables.join(' • '),
      isOverridden: true,
    };
  }

  // Heuristic syllable split for words not in the override dictionary
  const rawSyllables = word
    .toLowerCase()
    .replace(/(?:[^laeiouy]|ed|es|e)$/, '')
    .replace(/^y/, '')
    .match(/[aeiouy]{1,2}|[^aeiouy]+/gi) || [word];

  return {
    word,
    spokenPhonetic: word,
    respelling: fallbackDiacritic || `\\ ˈ${clean} \\`,
    syllables: rawSyllables,
    syllablesJoined: rawSyllables.join(' • '),
    isOverridden: false,
  };
};

export interface SpeakWordOptions {
  rate?: number; // 0.85 = standard US pace, 0.65 = slow Scripps coach, 0.55 = syllabic
  pitch?: number; // default 1.0
  voiceName?: string;
  mode?: 'standard' | 'slow' | 'syllabic' | 'spelled';
  usePhoneticOverride?: boolean;
  onEnd?: () => void;
  onError?: (err: unknown) => void;
}

// Pronounce a word strictly according to US English standards
export const speakWord = (text: string, options?: SpeakWordOptions) => {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    options?.onError?.('SpeechSynthesis is not supported on this device.');
    return;
  }

  const cleanText = text.trim();
  if (!cleanText) return;

  // Clear previous speech queue & resume audio state
  window.speechSynthesis.cancel();
  window.speechSynthesis.resume();

  const mode = options?.mode || 'standard';
  const cleanWordKey = cleanText.toLowerCase().replace(/[^a-z-]/g, '');
  const override = options?.usePhoneticOverride !== false ? US_PRONUNCIATION_OVERRIDES[cleanWordKey] : undefined;

  let textToSpeak = cleanText;
  let targetRate = options?.rate || 0.85; // Optimal US Scripps educational rate

  if (mode === 'slow') {
    targetRate = 0.65;
    // In slow mode, use the clear phonetic breakdown if available
    if (override) {
      textToSpeak = override.spokenPhonetic;
    }
  } else if (mode === 'syllabic') {
    targetRate = 0.60;
    if (override && override.syllables.length > 1) {
      textToSpeak = override.syllables.join(' . ');
    } else {
      // Add deliberate micro-pauses between syllables
      const info = getUsPronunciationInfo(cleanWordKey);
      textToSpeak = info.syllables.join(' . ');
    }
  } else if (mode === 'spelled') {
    targetRate = 0.70;
    textToSpeak = cleanText.toUpperCase().split('').join(', ');
  } else if (override && cleanText.split(' ').length === 1) {
    // If single word has a critical synthetic mispronunciation trap, speak the phonetically tuned string
    textToSpeak = override.spokenPhonetic;
  }

  const utterance = new SpeechSynthesisUtterance(textToSpeak);
  utterance.lang = 'en-US';
  utterance.rate = targetRate;
  utterance.pitch = options?.pitch || 1.0;

  // Bind preferred US voice
  const voice = getPreferredUsVoice(options?.voiceName);
  if (voice) {
    utterance.voice = voice;
  }

  utterance.onend = () => {
    activeUtterance = null;
    options?.onEnd?.();
  };

  utterance.onerror = (e) => {
    activeUtterance = null;
    options?.onError?.(e);
  };

  // Retain utterance in global scope to prevent Chrome garbage collector bug
  activeUtterance = utterance;

  // Defer slightly to avoid Chrome race condition with cancel()
  setTimeout(() => {
    try {
      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Speech synthesis call failed:', err);
      options?.onError?.(err);
    }
  }, 16);
};

// Spell out letters with small pauses
export const speakSpelling = (letters: string, onEnd?: () => void) => {
  speakWord(letters, { mode: 'spelled', rate: 0.70, pitch: 1.02, onEnd });
};

// Resolve the spoken name for TTS (uses optional phonetic "Sounds like" cue when provided)
export const getSpokenSpellerName = (profile: {
  name?: string;
  spokenName?: string;
}): string => {
  const raw = (profile.spokenName || profile.name || 'Speller').trim();
  return raw || 'Speller';
};

// Build a natural, personalized stage prompt for a word
export const formatPersonalizedWordPrompt = (
  profile: { name?: string; spokenName?: string },
  word: string
): string => {
  const spokenName = getSpokenSpellerName(profile);
  return `${spokenName}, your word is: ${word}.`;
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

/**
 * Masks the target word in sentences, definitions, or etymology hints so that
 * spellers do not see the spelled-out answer before submission.
 * Follows official Scripps National Spelling Bee championship guidelines.
 */
export function maskWordInText(text: string, word: string): string {
  if (!text || !word) return text || '';
  const escaped = word.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing|d|ly)?\\b`, 'gi');
  return text.replace(regex, '________');
}
