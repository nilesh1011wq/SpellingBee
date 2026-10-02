import os, sys, re, json

sys.path.append('scripts')
from parse_pdf import parse_entry_line

ETYM_STARTERS = [
    r'from\s+', r'borrowed from\s+', r'Middle English', r'Old English', r'Latin', r'Late Latin', r'New Latin', r'Medieval Latin',
    r'Greek', r'Late Greek', r'French', r'Old French', r'Middle French', r'Anglo-French', r'German', r'Old High German',
    r'Italian', r'Spanish', r'American Spanish', r'Mexican Spanish', r'Japanese', r'Arabic', r'Hindi', r'Sanskrit', r'Dutch',
    r'Middle Dutch', r'Portuguese', r'Russian', r'Hawaiian', r'Yiddish', r'Irish', r'Scots', r'Scandinavian', r'Old Norse',
    r'Chinese', r'Turkish', r'Persian', r'Algonquian', r'Narragansett', r'Choctaw', r'Ojibwe', r'Quechua', r'Arawak',
    r'Tupi', r'Afrikaans', r'origin unknown', r'imitative', r'probably from', r'perhaps from', r'alteration of',
    r'modification of', r'diminutive of', r'derived from', r'short for', r'see\s+'
]
ETYM_PATTERN = re.compile(r'\b(' + '|'.join(ETYM_STARTERS) + r')', re.IGNORECASE)

LANG_MAP = {
    'latin': 'Latin',
    'greek': 'Greek',
    'french': 'French',
    'anglo-french': 'French',
    'old french': 'French',
    'middle french': 'French',
    'old english': 'Old English',
    'middle english': 'Middle English',
    'english': 'English',
    'german': 'German',
    'italian': 'Italian',
    'spanish': 'Spanish',
    'japanese': 'Japanese',
    'arabic': 'Arabic',
    'hindi': 'Hindi',
    'sanskrit': 'Sanskrit',
    'dutch': 'Dutch',
    'russian': 'Russian',
    'portuguese': 'Portuguese',
    'chinese': 'Chinese',
    'cantonese': 'Chinese',
    'irish': 'Irish',
    'scots': 'Scots',
    'scandinavian': 'Scandinavian',
    'old norse': 'Old Norse',
    'turkish': 'Turkish',
    'persian': 'Persian',
    'hawaiian': 'Hawaiian',
    'yiddish': 'Yiddish',
    'hebrew': 'Hebrew',
    'choctaw': 'Indigenous',
    'ojibwe': 'Indigenous',
    'narragansett': 'Indigenous',
    'algonquian': 'Indigenous',
    'inuit': 'Indigenous',
    'quechua': 'Indigenous',
    'arawak': 'Indigenous',
    'afrikaans': 'Afrikaans',
    'tamil': 'Tamil',
}

def detect_origin(etym_text):
    if not etym_text:
        return 'English'
    low = etym_text.lower()
    for key, lang in LANG_MAP.items():
        if re.search(r'\b' + re.escape(key) + r'\b', low):
            return lang
    return 'English'

def detect_difficulty(word, definition, etymology):
    w_len = len(word)
    etym_low = etymology.lower() if etymology else ''
    if w_len <= 5 and any(l in etym_low for l in ['english', 'dutch', 'scandinavian']):
        return 'beginner'
    if w_len > 10 or any(l in etym_low for l in ['greek', 'sanskrit', 'persian', 'latin', 'russian']):
        if w_len > 12 or 'expert' in definition.lower() or 'specialized' in definition.lower():
            return 'expert'
        return 'advanced'
    if w_len > 7:
        return 'intermediate'
    return 'beginner'

def generate_spelling_trap(word, etym, origin):
    w = word.lower()
    traps = []
    # Check double letters
    doubles = [c for c in 'abcdefghijklmnopqrstuvwxyz' if c*2 in w]
    if doubles:
        traps.append(f"Watch out for double '{doubles[0]}'.")
    # Check silent letters
    if w.startswith(('kn', 'gn', 'ps', 'pn', 'wr')):
        traps.append(f"Silent initial '{w[0]}': begins with '{w[:2]}'.")
    if 'ph' in w:
        traps.append("The /f/ sound is spelled with 'ph'.")
    if 'ch' in w and origin in ['Greek', 'Italian']:
        traps.append("The /k/ sound is spelled with 'ch'.")
    if w.endswith(('que', 'eaux', 'eau', 'ette', 'ier', 'ise', 'ize')):
        traps.append(f"Ends with '-{w[-3:]}'.")
    if 'sc' in w:
        traps.append("Contains the 'sc' letter combination.")
    if 'ei' in w or 'ie' in w:
        traps.append("Remember the 'i before e' rule and its exceptions.")
    if not traps:
        traps.append(f"Rooted in {origin}; pay attention to exact vowels.")
    return " ".join(traps)

def extract_parts(rest):
    # 1. Find example sentence with '_____'
    blank_idx = rest.find('_____')
    if blank_idx != -1:
        before_blank = rest[:blank_idx]
        candidates = list(re.finditer(r'(?:[\.\?!;]\s+|\bfrom\s+[^\.]+\.\s+)([A-Z][a-z0-9\s,\'\"\(\)]*)$', before_blank))
        if not candidates:
            candidates = list(re.finditer(r'\b(The|They|He|She|We|I|A|An|After|During|In|On|Her|His|Their|Many|Some|With|At|Under|To|As|When|While|For)\b[^\.\?!;:]*$', before_blank))
        
        if candidates:
            start_pos = candidates[-1].start()
            after_blank = rest[blank_idx:]
            end_m = re.search(r'[\.\?!]|\Z', after_blank)
            sentence = rest[start_pos : blank_idx + (end_m.end() if end_m else len(after_blank))].strip()
            rest_before_sent = rest[:start_pos].strip()
        else:
            sentence = rest[before_blank.rfind('.')+1:].strip() if '.' in before_blank else ''
            rest_before_sent = rest[:rest.find(sentence)].strip() if sentence else rest
    else:
        sentence = ''
        rest_before_sent = rest

    # 2. Split rest_before_sent into definition and etymology
    m = ETYM_PATTERN.search(rest_before_sent)
    if m:
        definition = rest_before_sent[:m.start()].strip()
        etymology = rest_before_sent[m.start():].strip()
    else:
        definition = rest_before_sent
        etymology = ''

    # Clean definition
    definition = re.sub(r'[\s\.\:\,\;]+$', '', definition).strip()
    if definition:
        definition = definition[0].upper() + definition[1:]
    else:
        definition = "Important competition vocabulary term."

    return definition, etymology, sentence

all_words = []
word_counter = 1

for p in range(1, 14):
    fpath = f'scripts/pages/page{p}.txt'
    if not os.path.exists(fpath):
        continue
    with open(fpath) as f:
        lines = [l.strip() for l in f if l.strip()]
    
    for l in lines:
        entry = parse_entry_line(l, p)
        if not entry:
            continue
        
        word = entry['word']
        pron = entry['pron'] if entry['pron'] and entry['pron'] != '#REF!' else ''
        pos = entry['pos']
        rest = entry['rest']

        definition, etymology, sentence = extract_parts(rest)
        origin = detect_origin(etymology)
        diff = detect_difficulty(word, definition, etymology)
        trap = generate_spelling_trap(word, etymology, origin)

        if not sentence or '____' not in sentence:
            sentence = f"The spelling champion spelled the competition word '_____' with flawless precision."

        all_words.append({
            'id': f'w-{word_counter}',
            'word': word,
            'difficulty': diff,
            'diacritic': pron or 'ə-ˈnəns',
            'pos': pos,
            'definition': definition,
            'etymology': etymology or f'from {origin}',
            'originLanguage': origin,
            'exampleSentence': sentence,
            'spellingTrap': trap,
            'categories': ['Competition Official 2004', f'{origin}-origin', f'PDF Page {p}']
        })
        word_counter += 1

print(f'Total words prepared: {len(all_words)}')

# Generate competition sets
total = len(all_words)
sets = [
  {
    'id': 'set-tier-1',
    'title': '🌱 Stage 1: Foundation Words (Words 1–250)',
    'description': 'The initial 250 foundational competition vocabulary words covering core phonetic rules and roots.',
    'difficulty': 'beginner',
    'wordIds': [f'w-{i+1}' for i in range(min(250, total))]
  },
  {
    'id': 'set-tier-2',
    'title': '🌿 Stage 2: Elementary Drills (Words 251–500)',
    'description': 'Words 251 to 500 featuring tricky double letters, silent prefixes, and multi-syllable terms.',
    'difficulty': 'intermediate',
    'wordIds': [f'w-{i+251}' for i in range(min(250, max(0, total-250)))]
  },
  {
    'id': 'set-tier-3',
    'title': '🌳 Stage 3: Intermediate Vocab (Words 501–850)',
    'description': '350 challenging intermediate words with classical French, Greek, and Latin derivations.',
    'difficulty': 'intermediate',
    'wordIds': [f'w-{i+501}' for i in range(min(350, max(0, total-500)))]
  },
  {
    'id': 'set-tier-4',
    'title': '⚡ Stage 4: Advanced Mastery (Words 851–1250)',
    'description': '400 advanced competition words testing etymological discernment and complex spelling rules.',
    'difficulty': 'advanced',
    'wordIds': [f'w-{i+851}' for i in range(min(400, max(0, total-850)))]
  },
  {
    'id': 'set-tier-5',
    'title': '🏆 Stage 5: Classical Roots (Words 1251–1650)',
    'description': '400 expert-level competition words with specialized scientific, medical, and classical roots.',
    'difficulty': 'expert',
    'wordIds': [f'w-{i+1251}' for i in range(min(400, max(0, total-1250)))]
  },
  {
    'id': 'set-tier-6',
    'title': f'👑 Stage 6: Grand Championship Climax (Words 1651–{total})',
    'description': f'The ultimate final {total-1650} tournament-deciding championship words.',
    'difficulty': 'expert',
    'wordIds': [f'w-{i+1651}' for i in range(max(0, total-1650))]
  }
]

# Generate badges
badges = [
  {
    'id': 'b-first-10',
    'title': 'First 10 Words',
    'description': 'Successfully spell 10 words correctly.',
    'icon': '🏅',
    'category': 'milestone',
    'unlockedAt': None
  },
  {
    'id': 'b-streak-5',
    'title': 'On Fire!',
    'description': 'Achieve a 5-word streak without mistakes.',
    'icon': '🔥',
    'category': 'streak',
    'unlockedAt': '2026-09-28T10:00:00.000Z'
  },
  {
    'id': 'b-streak-10',
    'title': 'Bee Master',
    'description': 'Reach a blazing 10-word streak.',
    'icon': '⚡',
    'category': 'streak',
    'unlockedAt': None
  },
  {
    'id': 'b-master-25',
    'title': 'Quarter Century',
    'description': 'Fully master 25 competition words.',
    'icon': '⭐',
    'category': 'mastery',
    'unlockedAt': None
  },
  {
    'id': 'b-master-100',
    'title': 'Century Speller',
    'description': 'Master 100 words in your competition library.',
    'icon': '🌟',
    'category': 'mastery',
    'unlockedAt': None
  },
  {
    'id': 'b-master-500',
    'title': 'Vocabulary Titan',
    'description': 'Master 500 words across the curriculum.',
    'icon': '🛡️',
    'category': 'mastery',
    'unlockedAt': None
  },
  {
    'id': 'b-master-1000',
    'title': 'Millennium Master',
    'description': 'Master 1,000 official competition words.',
    'icon': '🏆',
    'category': 'mastery',
    'unlockedAt': None
  },
  {
    'id': 'b-prelims-champ',
    'title': f'Grand Champion {total}',
    'description': f'Master all {total} words in the complete Official Competition list!',
    'icon': '👑',
    'category': 'mastery',
    'unlockedAt': None
  },
  {
    'id': 'b-bee-first',
    'title': 'Contender',
    'description': 'Complete your first live Spelling Bee simulation.',
    'icon': '🐝',
    'category': 'bee',
    'unlockedAt': None
  },
  {
    'id': 'b-perfect-round',
    'title': 'Flawless Flight',
    'description': 'Score 100% in any practice round.',
    'icon': '🎯',
    'category': 'milestone',
    'unlockedAt': None
  }
]

# Write to src/data/initialWords.ts
out_path = 'src/data/initialWords.ts'
with open(out_path, 'w', encoding='utf-8') as out:
    out.write("import { SpellingWord, CompetitionSet, Badge } from '../types/spelling';\n\n")
    out.write("export const INITIAL_WORDS: SpellingWord[] = [\n")
    for idx, w in enumerate(all_words):
        out.write("  {\n")
        out.write(f"    id: '{w['id']}',\n")
        out.write(f"    word: {json.dumps(w['word'])},\n")
        out.write(f"    difficulty: {json.dumps(w['difficulty'])},\n")
        out.write(f"    diacritic: {json.dumps(w['diacritic'])},\n")
        out.write(f"    pos: {json.dumps(w['pos'])},\n")
        out.write(f"    definition: {json.dumps(w['definition'])},\n")
        out.write(f"    etymology: {json.dumps(w['etymology'])},\n")
        out.write(f"    originLanguage: {json.dumps(w['originLanguage'])},\n")
        out.write(f"    exampleSentence: {json.dumps(w['exampleSentence'])},\n")
        out.write(f"    spellingTrap: {json.dumps(w['spellingTrap'])},\n")
        out.write(f"    categories: {json.dumps(w['categories'])}\n")
        if idx < len(all_words) - 1:
            out.write("  },\n")
        else:
            out.write("  }\n")
    out.write("];\n\n")
    out.write(f"export const INITIAL_COMPETITION_SETS: CompetitionSet[] = {json.dumps(sets, indent=2)};\n\n")
    out.write("export const COMPETITION_SETS = INITIAL_COMPETITION_SETS;\n\n")
    out.write(f"export const INITIAL_BADGES: Badge[] = {json.dumps(badges, indent=2)};\n")

print(f'Successfully generated {out_path} with {len(all_words)} words!')
