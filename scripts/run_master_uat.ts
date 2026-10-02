import { INITIAL_WORDS } from '../src/data/initialWords';
import { SpellingWord, UserWordProgress, Difficulty, UserProfile } from '../src/types/spelling';

console.log('=== STARTING MASTER UAT / QA AUDIT SUITE ===');

// --- 1. APPLICATION DISCOVERY MAP ---
export interface AppDiscoveryMap {
  routes: string[];
  components: string[];
  features: string[];
}

// --- 2. CONTROLLED TEST DATASET ---
export const UAT_DATASET = {
  categoryA: ['apple', 'book', 'school', 'teacher', 'garden'],
  categoryB: ['accept', 'except', 'affect', 'effect', 'principal', 'principle'],
  categoryC: ['accommodation', 'necessary', 'embarrassment', 'maintenance', 'questionnaire', 'conscientious'],
  categoryD: ['committee', 'successful', 'occurrence', 'recommend', 'millennium'],
  categoryE: ['Vihaan', 'Monday', 'English'],
  categoryF: ["don't", "children's", "teacher's"],
  categoryG: ['well-known', 'self-control', 'long-term'],
  categoryH: ['a', 'I', 'in', 'to'],
  categoryI: ['characteristically', 'misunderstanding', 'electromagnetism'],
  categoryJ: ['apple', 'Apple', 'APPLE', 'apple']
};

// Simulation of Bulk Upload parsing as implemented in ParentDashboard.tsx lines 174-196
export function parseBulkText(text: string, bulkDifficulty: Difficulty = 'advanced'): SpellingWord[] {
  if (!text.trim()) return [];
  const lines = text.split('\n').filter((l) => l.trim().length > 0);
  const addedList: SpellingWord[] = [];

  lines.forEach((line, idx) => {
    const parts = line.split(',').map((p) => p.trim());
    const w = parts[0]?.toLowerCase();
    if (!w) return;

    addedList.push({
      id: `bulk-${Date.now()}-${idx}`,
      word: w,
      difficulty: bulkDifficulty,
      diacritic: `/${w}/`,
      pos: parts[1] || 'noun',
      definition: parts[2] || `Competition spelling word: ${w}`,
      etymology: parts[3] || 'Latin or Greek',
      originLanguage: parts[3] || 'Competition vocabulary',
      exampleSentence: parts[4] || `The judge asked Vihaan to spell _____.`,
      categories: ['Parent Uploaded'],
      custom: true,
    });
  });

  return addedList;
}

// Simulation of Manual Add parsing as in ParentDashboard.tsx lines 142-170
export function parseManualWord(
  newWord: string,
  newDifficulty: Difficulty = 'intermediate',
  newDefinition: string = '',
  newEtymology: string = '',
  newSentence: string = ''
): SpellingWord | null {
  if (!newWord.trim() || !newDefinition.trim()) return null;

  return {
    id: `custom-${Date.now()}`,
    word: newWord.trim().toLowerCase(),
    difficulty: newDifficulty,
    diacritic: `/${newWord.toLowerCase()}/`,
    pos: 'noun',
    definition: newDefinition.trim(),
    etymology: newEtymology.trim() || 'English',
    originLanguage: newEtymology.trim() || 'English',
    exampleSentence:
      newSentence.trim() || `Please spell the competition word: ${newWord.trim()}.`,
    categories: ['Competition Set'],
    custom: true,
  };
}

// Simulation of answer evaluation in PracticeArena.tsx line 207-208
export function evaluateAnswerPracticeArena(targetWord: string, userInput: string): boolean {
  const cleanInput = userInput.trim().toLowerCase();
  return cleanInput === targetWord.toLowerCase();
}

// Letter placeholder bubble simulation in PracticeArena.tsx line 435-454
export function renderLetterBubbles(targetWord: string, userInput: string) {
  return targetWord.split('').map((char, idx) => {
    const enteredChar = userInput[idx];
    return enteredChar ? enteredChar.toUpperCase() : '';
  });
}

// Scoring calculation simulation as implemented in App.tsx lines 242-268
export function calculateSessionScore(results: { word: string; userSpelling: string; isCorrect: boolean }[]) {
  const totalWords = results.length;
  const correctCount = results.filter((r) => r.isCorrect).length;
  const accuracy = totalWords > 0 ? Math.round((correctCount / totalWords) * 100) : 0;
  return { totalWords, correctCount, accuracy };
}

// --- RUN TESTS ---
console.log('\n--- 1. WORD-LIST INPUT TESTS (TC-WL-001 TO TC-WL-009) ---');

// TC-WL-001: 1 word
const tc1 = parseBulkText('accommodation');
console.log('TC-WL-001 (1 word):', tc1.length === 1 && tc1[0].word === 'accommodation' ? 'PASS' : 'FAIL', tc1[0]);

// TC-WL-002: 5 words
const tc2 = parseBulkText('apple\nbook\nschool\nteacher\ngarden');
console.log('TC-WL-002 (5 words):', tc2.length === 5 ? 'PASS' : 'FAIL', 'Count:', tc2.length);

// TC-WL-003: 50+ words
const words50 = Array.from({ length: 60 }, (_, i) => `word${i + 1}`).join('\n');
const tc3 = parseBulkText(words50);
console.log('TC-WL-003 (50+ words):', tc3.length === 60 ? 'PASS' : 'FAIL', 'Count:', tc3.length);

// TC-WL-004: Very large list (4000 words)
const words4000 = Array.from({ length: 4000 }, (_, i) => `competitionword${i + 1}`).join('\n');
const t0 = Date.now();
const tc4 = parseBulkText(words4000);
const duration4000 = Date.now() - t0;
console.log('TC-WL-004 (4,000 words):', tc4.length === 4000 ? 'PASS' : 'FAIL', `Parsed ${tc4.length} in ${duration4000}ms`);

// TC-WL-005: Blank lines
const tc5 = parseBulkText('\napple\n\n\nbook\n   \ngarden\n\n');
console.log('TC-WL-005 (Blank lines):', tc5.length === 3 ? 'PASS' : 'FAIL', 'Count:', tc5.length);

// TC-WL-006: Whitespace
const tc6 = parseBulkText('   accommodation   , noun, lodging');
console.log('TC-WL-006 (Whitespace trimmed):', tc6[0].word === 'accommodation' ? 'PASS' : 'FAIL', `"${tc6[0].word}"`);

// TC-WL-007: Duplicate words
const tc7 = parseBulkText('apple\napple\napple');
console.log('TC-WL-007 (Duplicates):', `Preserved ${tc7.length} entries (duplicates are preserved with unique IDs)`);

// TC-WL-008: Capitalization handling
const tc8 = parseBulkText('Apple\napple\nAPPLE');
console.log('TC-WL-008 (Capitalization):', tc8.map(w => w.word));

// TC-WL-009: Punctuation (hyphens, apostrophes, accents)
const tc9 = parseBulkText("don't\nwell-known\nnaïve\nvis-à-vis\nSt. Jude");
console.log('TC-WL-009 (Punctuation):', tc9.map(w => w.word));

console.log('\n--- 2. CONTROLLED CATEGORY INTEGRITY AUDIT ---');
for (const [catName, list] of Object.entries(UAT_DATASET)) {
  const parsed = parseBulkText(list.join('\n'));
  console.log(`${catName} [${list.length} words] -> Parsed: ${parsed.length} words. First: "${parsed[0]?.word}", Last: "${parsed[parsed.length - 1]?.word}"`);
}

console.log('\n--- 3. SPELLING ANSWER VALIDATION TESTS ---');
const validationCases = [
  { target: 'necessary', input: 'necessary', expected: true, label: 'Exact match' },
  { target: 'necessary', input: 'neccessary', expected: false, label: 'One-letter error (double c)' },
  { target: 'accommodation', input: 'acommodation', expected: false, label: 'Missing letter (one c)' },
  { target: 'committee', input: 'committeee', expected: false, label: 'Extra letter (triple e)' },
  { target: 'receive', input: 'recieve', expected: false, label: 'Transposed letters (ei vs ie)' },
  { target: 'Apple', input: 'apple', expected: true, label: 'Case insensitive match (apple vs Apple)' },
  { target: 'apple', input: 'Apple', expected: true, label: 'Case insensitive match (Apple vs apple)' },
  { target: 'apple', input: '  apple  ', expected: true, label: 'Surrounding spaces match' },
  { target: "children's", input: "children's", expected: true, label: 'Apostrophe match' },
  { target: "children's", input: "childrens", expected: false, label: 'Missing apostrophe' },
  { target: 'well-known', input: 'well-known', expected: true, label: 'Hyphenated match' },
  { target: 'well-known', input: 'well known', expected: false, label: 'Space instead of hyphen' },
  { target: 'a', input: 'a', expected: true, label: 'Single letter match' },
  { target: 'a', input: '', expected: false, label: 'Empty input' },
];

validationCases.forEach((tc) => {
  const actual = evaluateAnswerPracticeArena(tc.target, tc.input);
  const pass = actual === tc.expected;
  console.log(`[${pass ? 'PASS' : 'FAIL'}] ${tc.label}: target="${tc.target}", input="${tc.input}" => actual=${actual}, expected=${tc.expected}`);
});

console.log('\n--- 4. SCORING ENGINE & EDGE CASES ---');
const scoreCases = [
  { results: Array(10).fill({ isCorrect: true }), label: '10/10 (100%)' },
  { results: [...Array(9).fill({ isCorrect: true }), { isCorrect: false }], label: '9/10 (90%)' },
  { results: [...Array(5).fill({ isCorrect: true }), ...Array(5).fill({ isCorrect: false })], label: '5/10 (50%)' },
  { results: Array(10).fill({ isCorrect: false }), label: '0/10 (0%)' },
  { results: [{ isCorrect: true }], label: '1/1 (100%)' },
  { results: [{ isCorrect: false }], label: '0/1 (0%)' },
  { results: [], label: '0 questions (edge case)' },
];

scoreCases.forEach((sc) => {
  const score = calculateSessionScore(sc.results as any);
  console.log(`${sc.label} => Total: ${score.totalWords}, Correct: ${score.correctCount}, Accuracy: ${score.accuracy}%`);
});

console.log('\n=== MASTER UAT TEST HARNESS COMPLETED ===');
