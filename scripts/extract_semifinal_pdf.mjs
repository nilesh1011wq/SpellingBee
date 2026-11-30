import * as pdfjsLib from '/tmp/pdfextractor/node_modules/pdfjs-dist/legacy/build/pdf.mjs';
import fs from 'fs';
import path from 'path';

const pdfPath = path.resolve('public/assets/aistudio/Semi_final_word_list_Nov_11_1dca635d.pdf');
const outPath = path.resolve('src/data/semiFinalWords.ts');

const data = new Uint8Array(fs.readFileSync(pdfPath));
const doc = await pdfjsLib.getDocument({ data, useSystemFonts: true }).promise;

console.log(`Loaded PDF: ${doc.numPages} pages`);

// Build global map of marked content IDs across all pages
const globalMcidMap = new Map();

for (let p = 1; p <= doc.numPages; p++) {
  const page = await doc.getPage(p);
  const tc = await page.getTextContent({ includeMarkedContent: true });
  const stack = [];
  for (const it of tc.items) {
    if (it.type === 'beginMarkedContentProps' || it.type === 'beginMarkedContent') {
      stack.push(it.id || null);
    } else if (it.type === 'endMarkedContent') {
      stack.pop();
    } else if ('str' in it) {
      const id = [...stack].reverse().find((x) => x != null);
      if (id) {
        if (!globalMcidMap.has(id)) globalMcidMap.set(id, []);
        globalMcidMap.get(id).push({
          str: it.str,
          x: it.transform[4],
          y: it.transform[5],
          page: p,
        });
      }
    }
  }
}

console.log(`Collected ${globalMcidMap.size} marked content spans across ${doc.numPages} pages.`);

// Get the StructTree from page 1 (in Excel PDFs, the entire table StructTree is linked)
// Also check all pages just in case some TRs only appear on later pages
const collectText = (node) => {
  if (!node) return [];
  if (node.type === 'content' && node.id) {
    return globalMcidMap.get(node.id) || [];
  }
  const res = [];
  if (node.children) {
    for (const ch of node.children) res.push(...collectText(ch));
  }
  return res;
};

const joinItems = (arr) => {
  if (!arr.length) return '';
  let out = '';
  let prevY = null;
  let prevPage = null;
  for (const it of arr) {
    const s = it.str;
    if (prevY !== null && (Math.abs(it.y - prevY) > 2 || it.page !== prevPage)) {
      if (out.endsWith('-') && !out.endsWith(' -')) {
        out += s;
      } else {
        out += ' ' + s;
      }
    } else {
      out += s;
    }
    prevY = it.y;
    prevPage = it.page;
  }
  return out.replace(/\s+/g, ' ').trim();
};

const findNodes = (node, role, out = []) => {
  if (!node) return out;
  if (node.role === role) out.push(node);
  if (node.children) {
    for (const ch of node.children) findNodes(ch, role, out);
  }
  return out;
};

const rowByNum = new Map();

for (let p = 1; p <= doc.numPages; p++) {
  const page = await doc.getPage(p);
  const tree = await page.getStructTree();
  if (!tree) continue;
  const trs = findNodes(tree, 'TR');
  for (const tr of trs) {
    const cells = (tr.children || []).map((td) => joinItems(collectText(td)));
    if (cells.length >= 8 && /^\d+$/.test(cells[0])) {
      const num = parseInt(cells[0], 10);
      if (num >= 1 && num <= 1000) {
        const existing = rowByNum.get(num);
        const nonEmptyCount = cells.filter(Boolean).length;
        const existingCount = existing ? existing.filter(Boolean).length : -1;
        if (!existing || nonEmptyCount > existingCount) {
          rowByNum.set(num, cells.slice(0, 8));
        }
      }
    }
  }
}

console.log(`Extracted unique numbered rows: ${rowByNum.size}`);

const missing = [];
for (let i = 1; i <= 1000; i++) {
  if (!rowByNum.has(i)) missing.push(i);
}
if (missing.length > 0) {
  console.error('MISSING ROWS:', missing);
  process.exit(1);
}

// Determine difficulty heuristically matching Scripps progression
// Note: In this Semi-Final PDF, rows 1..1000 progress from core Semi-Final words to deep championship roots
const inferDifficulty = (num, word, diacritic, origin) => {
  const cleanWord = word.toLowerCase();
  const syllables = Math.max(1, diacritic.split('-').length);
  const hardOrigins = ['Greek', 'French', 'Italian', 'Japanese', 'German', 'Sanskrit', 'Russian', 'Arabic', 'Persian', 'Swahili', 'Tibetan', 'Inuit', 'Dharuk', 'Twi', 'Hawaiian', 'Chinese', 'Urdu', 'Turkish'];
  const isHardOrigin = hardOrigins.some((o) => origin.toLowerCase().includes(o.toLowerCase()));
  const hasNonAsciiOrSpace = /[^a-z]/i.test(cleanWord);
  const hasTrickyPattern = /(ph|ps|pt|pn|rh|ch|gh|gn|kn|mn|wr|ae|oe|eu|eau|ough|eigh|ique|esque|sc|xc|cc|zz|ll|mm|nn|rr|ss|tt)/i.test(cleanWord);

  if (num >= 750 || hasNonAsciiOrSpace || (syllables >= 4 && isHardOrigin) || cleanWord.length >= 12) {
    return 'expert';
  }
  if (num >= 500 || (syllables >= 3 && (isHardOrigin || hasTrickyPattern)) || cleanWord.length >= 9) {
    return 'advanced';
  }
  if (num >= 150 || syllables >= 3 || isHardOrigin || hasTrickyPattern || cleanWord.length >= 7) {
    return 'intermediate';
  }
  return 'beginner';
};

const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

const buildSpellingTrap = (word, origin) => {
  const lower = word.toLowerCase();
  if (/[^a-z]/i.test(word)) {
    return `Watch exact spacing, hyphens, or diacritics (${origin} origin).`;
  }
  if (/(ph|ps|pt|pn|rh|gn|kn|mn|wr)/i.test(lower)) {
    return `Contains classic silent/digraph consonant pattern from ${origin}.`;
  }
  if (/(ie|ei|ae|oe|eu|eau|ou|au|oo)/i.test(lower)) {
    return `Rooted in ${origin}; watch the exact vowel combination.`;
  }
  if (/(.)\1/.test(lower)) {
    return `Contains double letters; verify ${origin} root spelling.`;
  }
  return `Rooted in ${origin}; listen carefully to every syllable.`;
};

const words = [];
let emptyIssues = 0;

for (let num = 1; num <= 1000; num++) {
  const [numStr, rawWord, rawPron, rawPos, rawDef, rawOrigin, rawEtym, rawExample] = rowByNum.get(num);

  const word = rawWord.trim();
  const diacritic = rawPron.replace(/^\\+|\\+$/g, '').trim();
  const pos = rawPos.trim() || 'noun';
  const definition = rawDef.trim();
  const originLanguage = rawOrigin.trim() || 'English';
  const etymology = rawEtym.trim() || `Derived from ${originLanguage}.`;
  const exampleSentence = rawExample.trim() || `The speller carefully pronounced the word _____.`;

  if (!word || !diacritic || !definition) {
    emptyIssues++;
    console.warn(`Warning row #${num}:`, { word, diacritic, definition });
  }

  const difficulty = inferDifficulty(num, word, diacritic, originLanguage);
  const blockLabel = num <= 500 ? 'Semi-Final (Words 1-500)' : 'Semi-Final (Words 501-1000)';

  words.push({
    id: `sf-${num}`,
    word,
    difficulty,
    diacritic,
    pos,
    definition,
    etymology,
    originLanguage,
    exampleSentence,
    spellingTrap: buildSpellingTrap(word, originLanguage),
    categories: [
      'Semi-Final Round',
      blockLabel,
      `${originLanguage}-origin`,
      `Difficulty: ${cap(difficulty)}`,
    ],
  });
}

console.log(`Empty field issues: ${emptyIssues}`);
console.log('First word:', JSON.stringify(words[0]));
console.log('Row 6:', JSON.stringify(words[5]));
console.log('Row 7:', JSON.stringify(words[6]));
console.log('Row 500:', JSON.stringify(words[499]));
console.log('Row 999:', JSON.stringify(words[998]));
console.log('Last word:', JSON.stringify(words[999]));

const diffCounts = words.reduce((acc, w) => {
  acc[w.difficulty] = (acc[w.difficulty] || 0) + 1;
  return acc;
}, {});
console.log('Difficulty distribution:', diffCounts);

const tsOutput = `import { SpellingWord } from '../types/spelling';

/**
 * Official Semi-Final Round Additional Word List (1,000 words)
 * Extracted directly from Semi_final_word_list_Nov_11.pdf
 * Combined with the 2,499 Preliminary Round words = 3,499 total Semi-Final competition words.
 */
export const SEMI_FINAL_EXTRA_WORDS: SpellingWord[] = ${JSON.stringify(words, null, 2)};
`;

fs.writeFileSync(outPath, tsOutput, 'utf8');
console.log(`Successfully wrote ${words.length} Semi-Final words to ${outPath} (${(tsOutput.length / 1024).toFixed(1)} KB)`);
