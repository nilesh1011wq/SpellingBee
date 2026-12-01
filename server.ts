import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '1mb' }));

// Security headers
app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Zero-dependency sliding-window rate limiter for AI endpoints (30 req/min per IP)
const AI_RATE_WINDOW_MS = 60_000;
const AI_RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

const aiRateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const now = Date.now();
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const bucket = rateBuckets.get(ip);

  if (!bucket || now >= bucket.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + AI_RATE_WINDOW_MS });
  } else {
    bucket.count += 1;
    if (bucket.count > AI_RATE_MAX_REQUESTS) {
      const retryAfterSec = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many AI requests. Please wait a moment and try again.',
        retryAfterSec,
      });
    }
  }

  // Periodic cleanup to prevent unbounded memory growth under high traffic
  if (rateBuckets.size > 5000) {
    for (const [key, entry] of rateBuckets.entries()) {
      if (now >= entry.resetAt) {
        rateBuckets.delete(key);
      }
    }
  }

  return next();
};

// Helper to create Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// -------------------------------------------------------------
// POST /api/ai/spelling-chat (Lexicon AI Grandmaster & Polymath Assistant)
// -------------------------------------------------------------
app.post('/api/ai/spelling-chat', aiRateLimiter, async (req: Request, res: Response) => {
  try {
    const rawMessage = typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 2000) : '';
    const contextWord = typeof req.body?.contextWord === 'string' ? req.body.contextWord.trim().slice(0, 80) : undefined;
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!rawMessage) {
      return res.status(400).json({ error: 'Message is required.' });
    }

    const ai = getGeminiClient();

    const generateIntelligentFallback = (query: string, wordContext?: string) => {
      const q = (query || '').toLowerCase();

      if (q.includes('mnemonic') || q.includes('trick') || q.includes('remember')) {
        return `💡 **Championship Mnemonic Strategy**:
For tricky words like **"accommodate"**, remember: *“It has enough room to ACCOMMODATE 2 **C**ats and 2 **M**ice.”*
For **"convalesce"**, note the Latin prefix *con-* (together) + *valere* (to be strong) + inceptive suffix *-esce* (becoming).
What specific word would you like a customized mnemonic for?`;
      }

      if (q.includes('-ible') || q.includes('-able') || q.includes('suffix')) {
        return `📜 **The Gold Standard Rule: -able vs. -ible**:
1. **Base Word Rule**: If removing the suffix leaves a complete standalone English word, use **-able** (*dependable*, *fashionable*, *comfortable*).
2. **Latin Root Rule**: If the root cannot stand alone or ends in a soft /s/ or /sh/ sound, use **-ible** (*incredible*, *visible*, *audible*, *plausible*).
3. **Classic Traps**: *accessible, irresistible, permissible, susceptible*.`;
      }

      if (q.includes('rule') || q.includes('scripps') || q.includes('ask') || q.includes('judge')) {
        return `🏆 **Scripps National Spelling Bee Competition Rules**:
At the podium, a speller may officially request:
1. **Definition** (Merriam-Webster Unabridged)
2. **Part of Speech**
3. **Language of Origin** (crucial for Greek *ph*, French *-eau*, Italian *ch* = /k/)
4. **Alternate Pronunciations**
5. **Use in a Sentence**
*Pro-Tip*: Always ask for Language of Origin and Definition before spelling!`;
      }

      if (q.includes('quiz') || q.includes('test me') || q.includes('challenge')) {
        return `🎯 **Championship Rapid Quiz Round**!
Spell this competition word:
• **Language of Origin**: Late Egyptian → Greek → Late Latin
• **Definition**: A ruler in ancient Egypt.
• **Trap**: Ends in **-a-o-h**, not **-o-a-h**!
Reply with your spelling attempt or ask for French, Greek, or German roots!`;
      }

      if (wordContext) {
        return `🔍 **Linguistic Breakdown for "${wordContext}"**:
• **Etymological Architecture**: Break the word into prefix + root + suffix to isolate its origin pattern.
• **Phonetic Traps**: Watch for unstressed schwa vowels /ə/, silent letters, and doubled consonants.
• **Stage Advice**: Repeat the word clearly, ask for language of origin, and trace the letters mentally before speaking.`;
      }

      return `🎓 **Lexicon Grandmaster AI Coach**:
I can help you master:
• **Etymology & Roots**: Latin, Greek, French, German, and Italian spelling rules.
• **Custom Mnemonics**: Vivid memory hooks for any tricky word.
• **Scripps Competition Strategy**: Podium rules, homophones, and schwa traps.
• **General Knowledge & Linguistics**: Phonetics, pronunciation, and word origins.

Ask me about any word or spelling rule to get started!`;
    };

    if (!ai) {
      return res.json({
        success: true,
        reply: generateIntelligentFallback(rawMessage, contextWord),
        timestamp: new Date().toISOString(),
        confidence: 0.94,
        source: 'Lexicon AI Coach (Offline Edition)',
      });
    }

    const systemInstruction = `You are the Lexicon Grandmaster AI Coach for National Spelling Bee competitors.
You have world-class expertise in linguistics, etymology, Merriam-Webster Unabridged US pronunciation standards, Scripps National Spelling Bee rules, mnemonics, and general academic topics.
Provide clear, structured, encouraging, and accurate answers with concise formatting and bullet points.`;

    const formattedHistory = history.slice(-6).map((h: { role?: string; content?: string }) => ({
      role: h.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: String(h.content || '').slice(0, 1500) }],
    }));

    const contents = [
      ...formattedHistory,
      {
        role: 'user',
        parts: [
          {
            text: `${contextWord ? `[Context Word: "${contextWord}"]\n` : ''}User Question: ${rawMessage}`,
          },
        ],
      },
    ];

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        temperature: 0.35,
      },
    });

    const reply = response.text || generateIntelligentFallback(rawMessage, contextWord);

    return res.json({
      success: true,
      reply,
      timestamp: new Date().toISOString(),
      confidence: 0.98,
      source: `Gemini (${GEMINI_MODEL})`,
    });
  } catch (error: unknown) {
    console.warn('Gemini spelling chat error, using fallback:', error instanceof Error ? error.message : error);
    const contextWord = typeof req.body?.contextWord === 'string' ? req.body.contextWord : '';
    const message = typeof req.body?.message === 'string' ? req.body.message : '';
    return res.json({
      success: true,
      reply: `🎓 **Lexicon AI Coach (Fallback)**:
For "${contextWord || message.slice(0, 60)}":
• **Root Strategy**: Identify the language of origin (Latin, Greek, French, or Germanic) to predict silent letters and vowel clusters.
• **Syllable Chunking**: Break the word into clear rhythmic beats and double-check unstressed vowels.
Ask me for a specific word's mnemonic, origin, or suffix rule!`,
      timestamp: new Date().toISOString(),
      confidence: 0.9,
      source: 'Lexicon AI Fallback Core',
    });
  }
});

// -------------------------------------------------------------
// POST /api/ai/coach-tip (Used by PracticeArena for missed words)
// -------------------------------------------------------------
app.post('/api/ai/coach-tip', aiRateLimiter, async (req: Request, res: Response) => {
  const word = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 80) : '';
  const userSpelling = typeof req.body?.userSpelling === 'string' ? req.body.userSpelling.trim().slice(0, 80) : '';
  const definition = typeof req.body?.definition === 'string' ? req.body.definition.trim().slice(0, 400) : '';
  const etymology = typeof req.body?.etymology === 'string' ? req.body.etymology.trim().slice(0, 200) : '';

  if (!word) {
    return res.status(400).json({ error: 'word is required.' });
  }

  const fallbackTip = `Compare "${userSpelling || '(blank)'}" with "${word}". Focus on the origin (${etymology || 'classical roots'}) and chunk the word by syllables: break any double consonants or silent vowels into a memorable visual cue.`;

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ success: true, coachingTip: fallbackTip, source: 'fallback' });
    }

    const prompt = `A Spelling Bee student tried to spell "${word}" (origin: ${etymology || 'unknown'}, meaning: ${definition || 'unknown'}) and typed "${userSpelling || '[blank]'}".
Give ONE concise, high-retention 2-sentence coaching tip pointing out the exact letter trap they missed and a vivid mnemonic to remember "${word}". Plain text only, no markdown.`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: 'You are an encouraging National Spelling Bee coach. Be brief, specific, and memorable.',
        temperature: 0.3,
      },
    });

    return res.json({
      success: true,
      coachingTip: (response.text || fallbackTip).trim(),
      source: GEMINI_MODEL,
    });
  } catch (err: unknown) {
    console.warn('Gemini coach-tip error, using fallback:', err instanceof Error ? err.message : err);
    return res.json({ success: true, coachingTip: fallbackTip, source: 'fallback' });
  }
});

// -------------------------------------------------------------
// POST /api/ai/generate-words (Used by ParentDashboard AI Word Generator)
// -------------------------------------------------------------
app.post('/api/ai/generate-words', aiRateLimiter, async (req: Request, res: Response) => {
  const promptText = typeof req.body?.prompt === 'string' ? req.body.prompt.trim().slice(0, 400) : '';
  const rawCount = Number(req.body?.count) || 5;
  const count = Math.max(1, Math.min(20, Math.floor(rawCount)));
  const difficulty = ['beginner', 'intermediate', 'advanced', 'expert'].includes(req.body?.difficulty)
    ? req.body.difficulty
    : 'intermediate';

  if (!promptText) {
    return res.status(400).json({ error: 'prompt is required.' });
  }

  const buildFallbackWords = () => {
    const curated = [
      {
        word: 'accommodate',
        diacritic: 'ə-ˈkä-mə-ˌdāt',
        pos: 'verb',
        definition: 'To provide room or make suitable adjustments for.',
        etymology: 'Latin accommodare',
        originLanguage: 'Latin',
        exampleSentence: 'The auditorium can accommodate over a thousand spellers.',
        spellingTrap: 'Double C and double M.',
      },
      {
        word: 'convalesce',
        diacritic: 'ˌkän-və-ˈles',
        pos: 'verb',
        definition: 'To recover health and strength gradually after illness.',
        etymology: 'Latin convalescere',
        originLanguage: 'Latin',
        exampleSentence: 'She took two weeks to convalesce after the marathon.',
        spellingTrap: 'Silent c in -esce suffix.',
      },
      {
        word: 'chiaroscuro',
        diacritic: 'kē-ˌär-ə-ˈskyu̇r-ō',
        pos: 'noun',
        definition: 'Strong contrast between light and dark in visual art.',
        etymology: 'Italian chiaro (light) + oscuro (dark)',
        originLanguage: 'Italian',
        exampleSentence: 'Rembrandt mastered dramatic chiaroscuro in his portraits.',
        spellingTrap: 'Italian ch sounds like /k/.',
      },
      {
        word: 'bougainvillea',
        diacritic: 'ˌbü-gən-ˈvil-yə',
        pos: 'noun',
        definition: 'A tropical ornamental climbing vine with vivid bracts.',
        etymology: 'Named after Louis Antoine de Bougainville (French)',
        originLanguage: 'French',
        exampleSentence: 'Bright magenta bougainvillea covered the garden wall.',
        spellingTrap: 'Watch -ea at the end and double l.',
      },
      {
        word: 'perspicacious',
        diacritic: 'ˌpər-spə-ˈkā-shəs',
        pos: 'adjective',
        definition: 'Having keen mental perception and sharp discernment.',
        etymology: 'Latin perspicax (sharp-sighted)',
        originLanguage: 'Latin',
        exampleSentence: 'Her perspicacious analysis solved the riddle immediately.',
        spellingTrap: 'Ends in -cious, not -tious.',
      },
    ];
    return curated.slice(0, count).map((item, idx) => ({
      id: `ai-fallback-${Date.now()}-${idx}`,
      ...item,
      difficulty,
      categories: [item.originLanguage, 'AI Generated'],
      custom: true,
    }));
  };

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({ success: true, words: buildFallbackWords(), source: 'fallback' });
    }

    const prompt = `Generate ${count} authentic Scripps National Spelling Bee practice words matching this request: "${promptText}" at "${difficulty}" difficulty.
Respond ONLY with a valid JSON array (no markdown fences) where each object has:
{
  "word": "lowercase string",
  "diacritic": "Merriam-Webster style phonetic pronunciation",
  "pos": "noun|verb|adjective|adverb",
  "definition": "clear dictionary definition",
  "etymology": "concise root history",
  "originLanguage": "Latin|Greek|French|German|Italian|Japanese|English|etc",
  "exampleSentence": "clear sentence using the word",
  "spellingTrap": "key letter trap to watch out for"
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: 'You are a Scripps National Spelling Bee lexicographer. Output raw valid JSON array only.',
        temperature: 0.4,
      },
    });

    const raw = (response.text || '').replace(/```json\s*|```/g, '').trim();
    const parsed = JSON.parse(raw);

    if (!Array.isArray(parsed) || parsed.length === 0) {
      return res.json({ success: true, words: buildFallbackWords(), source: 'fallback' });
    }

    const formatted = parsed.slice(0, count).map((item: Record<string, unknown>, idx: number) => ({
      id: `ai-gen-${Date.now()}-${idx}`,
      word: String(item.word || '').trim().toLowerCase(),
      difficulty,
      diacritic: String(item.diacritic || ''),
      pos: String(item.pos || 'noun'),
      definition: String(item.definition || ''),
      etymology: String(item.etymology || 'Classical origin'),
      originLanguage: String(item.originLanguage || 'English'),
      exampleSentence: String(item.exampleSentence || ''),
      spellingTrap: String(item.spellingTrap || ''),
      categories: [String(item.originLanguage || 'Custom'), 'AI Generated'],
      custom: true,
    })).filter((w: { word: string }) => w.word.length > 0);

    return res.json({
      success: true,
      words: formatted.length > 0 ? formatted : buildFallbackWords(),
      source: GEMINI_MODEL,
    });
  } catch (err: unknown) {
    console.warn('Gemini generate-words error, using fallback:', err instanceof Error ? err.message : err);
    return res.json({ success: true, words: buildFallbackWords(), source: 'fallback' });
  }
});

// -------------------------------------------------------------
// POST /api/ai/word-deep-dive
// -------------------------------------------------------------
app.post('/api/ai/word-deep-dive', aiRateLimiter, async (req: Request, res: Response) => {
  const word = typeof req.body?.word === 'string' ? req.body.word.trim().slice(0, 80) : '';
  if (!word) {
    return res.status(400).json({ error: 'Word parameter is required' });
  }

  try {
    const ai = getGeminiClient();
    if (!ai) {
      return res.json({
        success: true,
        word,
        languageOfOrigin: 'Latin / Greek / Germanic',
        partOfSpeech: 'noun / verb / adjective',
        phoneticPronunciation: `/${word.toLowerCase()}/`,
        rootBreakdown: 'Base roots from classical origins with characteristic affixation.',
        spellingTraps: [
          'Unstressed schwa vowel sound',
          'Potential silent or doubled consonant',
          'Suffix variation (-ible vs -able, -ance vs -ence)',
        ],
        mnemonic: 'Break the word into three distinct rhythmic beats: prefix + root + suffix.',
        competitionSentence: `The speller asked for the language of origin before reciting "${word}".`,
        source: 'Lexicon Offline Lexical Database',
      });
    }

    const prompt = `Perform an institutional-grade Scripps National Spelling Bee linguistic deep-dive for the word: "${word}".
Respond in strictly valid JSON format with NO markdown codeblock fences, matching this schema:
{
  "languageOfOrigin": "string (e.g. Ancient Greek via Late Latin)",
  "partOfSpeech": "string (e.g. noun)",
  "phoneticPronunciation": "string (e.g. /ˌkæn.əˈleɪ.ʃən/)",
  "rootBreakdown": "string (detailed breakdown of root morphemes and historical meaning)",
  "spellingTraps": ["string", "string", "string"],
  "mnemonic": "string (vivid, high-retention trick to never misspell this word)",
  "competitionSentence": "string (authentic Scripps-level sentence)"
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        systemInstruction: 'You are a dictionary lexicographer and Scripps Spelling Bee Chief Pronouncer. Output raw JSON only.',
        temperature: 0.2,
      },
    });

    const raw = response.text || '';
    const clean = raw.replace(/```json\s*|```/g, '').trim();
    const parsed = JSON.parse(clean);

    return res.json({
      success: true,
      word,
      ...parsed,
      source: `Gemini (${GEMINI_MODEL})`,
    });
  } catch (err: unknown) {
    console.warn('Gemini word-deep-dive error, using fallback:', err instanceof Error ? err.message : err);
    return res.json({
      success: true,
      word,
      languageOfOrigin: 'Classical Greek / Latin',
      partOfSpeech: 'noun',
      phoneticPronunciation: `/${word}/`,
      rootBreakdown: 'Classical morpheme combination',
      spellingTraps: ['Schwa reduction in median vowel', 'Consonant doubling'],
      mnemonic: 'Focus on the exact consonants in the stem.',
      competitionSentence: `The pronouncer repeated the word clearly: "${word}".`,
      source: 'Lexicon Fallback Protocol',
    });
  }
});

// Health check endpoint for Render and load balancers
app.get('/healthz', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok' });
});

// Initialize Vite middleware for development or static serving in production
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    // Long-term immutable cache for hashed Vite build assets
    app.use(
      '/assets',
      express.static(path.join(distDir, 'assets'), {
        maxAge: '1y',
        immutable: true,
      })
    );
    app.use(
      express.static(distDir, {
        maxAge: '1h',
        index: false,
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
