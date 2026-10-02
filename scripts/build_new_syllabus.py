import os, sys, re, json

POS_LIST = [
    r'adverb or adjective', r'adverb or\s+adjective',
    r'auxiliary verb', r'auxiliary\s+verb',
    r'transitive verb', r'intransitive verb',
    r'geographical name',
    r'plural noun',
    r'interjection', r'interjecti\s+on',
    r'noun', r'adjective', r'verb', r'adverb', r'conjunction'
]
pos_pattern = re.compile(r'^(\d+)\s+([^\s]+)\s+([^\s]+)\s+(' + '|'.join(POS_LIST) + r')\s*(.*)$', re.IGNORECASE)

LANG_MAP = {
    'latin': 'Latin', 'greek': 'Greek', 'french': 'French', 'anglo-french': 'French',
    'old french': 'French', 'middle french': 'French', 'old english': 'Old English',
    'middle english': 'Middle English', 'english': 'English', 'german': 'German',
    'italian': 'Italian', 'spanish': 'Spanish', 'japanese': 'Japanese', 'arabic': 'Arabic',
    'hindi': 'Hindi', 'sanskrit': 'Sanskrit', 'dutch': 'Dutch', 'russian': 'Russian',
    'portuguese': 'Portuguese', 'chinese': 'Chinese', 'cantonese': 'Chinese',
    'irish': 'Irish', 'scots': 'Scots', 'scandinavian': 'Scandinavian', 'old norse': 'Old Norse',
    'turkish': 'Turkish', 'persian': 'Persian', 'hawaiian': 'Hawaiian', 'yiddish': 'Yiddish',
    'hebrew': 'Hebrew', 'quechua': 'Indigenous', 'nahuatl': 'Indigenous', 'choctaw': 'Indigenous',
    'ojibwe': 'Indigenous', 'afrikaans': 'Afrikaans', 'tamil': 'Tamil', 'tagalog': 'Tagalog'
}

def detect_origin(etym_text):
    if not etym_text: return 'English'
    low = etym_text.lower()
    for key, lang in LANG_MAP.items():
        if re.search(r'\b' + re.escape(key) + r'\b', low):
            return lang
    return 'English'

def detect_difficulty(word, definition, etymology):
    w_len = len(word)
    etym_low = etymology.lower() if etymology else ''
    defn_low = definition.lower() if definition else ''
    if w_len <= 5 and any(l in etym_low for l in ['english', 'dutch', 'scandinavian']):
        return 'beginner'
    if w_len > 10 or any(l in etym_low for l in ['greek', 'sanskrit', 'persian', 'latin', 'russian']):
        if w_len > 12 or any(k in defn_low for k in ['disease', 'specialized', 'genus', 'pathological', 'mineral']):
            return 'expert'
        return 'advanced'
    if w_len > 7:
        return 'intermediate'
    return 'beginner'

def generate_spelling_trap(word, etym, origin):
    w = word.lower()
    traps = []
    doubles = [c for c in 'abcdefghijklmnopqrstuvwxyz' if c*2 in w]
    if doubles:
        traps.append(f"Watch out for double '{doubles[0]}'.")
    if w.startswith(('kn', 'gn', 'ps', 'pn', 'wr')):
        traps.append(f"Silent initial letter: begins with '{w[:2]}'.")
    if 'ph' in w:
        traps.append("The /f/ sound is spelled with 'ph'.")
    if 'ch' in w and origin in ['Greek', 'Italian']:
        traps.append("The /k/ sound is spelled with 'ch'.")
    if w.endswith(('que', 'eaux', 'eau', 'ette', 'ier', 'ise', 'ize')):
        traps.append(f"Ends with '-{w[-3:]}'.")
    if 'sc' in w:
        traps.append("Contains the 'sc' letter combination.")
    if 'ei' in w or 'ie' in w:
        traps.append("Check the 'i' and 'e' vowel ordering.")
    if not traps:
        traps.append(f"Rooted in {origin}; check exact vowels.")
    return " ".join(traps)

all_words = []
pdf_files = [
    ('scripts/build_pdf1.py', 1, 'PDF 1 (Words 1-500)'),
    ('scripts/build_pdf2.py', 2, 'PDF 2 (Words 501-1000)'),
    ('scripts/build_pdf3.py', 3, 'PDF 3 (Words 1001-1500)'),
    ('scripts/build_pdf4.py', 4, 'PDF 4 (Words 1501-2000)'),
    ('scripts/build_pdf5.py', 5, 'PDF 5 (Words 2001-2499)')
]

for fname, pdf_num, cat_label in pdf_files:
    with open(fname, encoding='utf-8') as f:
        text = f.read()
    m = re.search(r'raw_text\s*=\s*\"\"\"(.*?)\"\"\"', text, re.DOTALL)
    if not m:
        print(f"Error reading {fname}")
        continue
    raw = m.group(1).strip().split('\n')
    lines = [l.strip() for l in raw if l.strip() and re.match(r'^\d+\s+', l.strip())]
    pdf_part_items = []
    
    for l in lines:
        parts = [p.strip() for p in l.split('|')]
        p0 = parts[0]
        match = pos_pattern.match(p0)
        if not match:
            print(f"Match error in {fname}: {p0}")
            continue
        num_str, word, pron, pos, defn = match.groups()
        etym = parts[1] if len(parts) > 1 else ''
        sent = parts[2] if len(parts) > 2 else ''
        
        num = int(num_str)
        origin = detect_origin(etym)
        diff = detect_difficulty(word, defn, etym)
        trap = generate_spelling_trap(word, etym, origin)
        
        # Ensure sentence has a blank for the target word
        clean_sent = sent
        if not clean_sent or ('____' not in clean_sent and '________' not in clean_sent):
            clean_sent = f"The pronouncer asked the contestant to spell the competition word '_____'. "
        
        entry = {
            'id': f'w-{num}',
            'word': word,
            'difficulty': diff,
            'diacritic': pron,
            'pos': pos.lower(),
            'definition': defn,
            'etymology': etym,
            'originLanguage': origin,
            'exampleSentence': clean_sent,
            'spellingTrap': trap,
            'categories': [cat_label, f'{origin}-origin', f'Difficulty: {diff.title()}']
        }
        all_words.append(entry)
        pdf_part_items.append(entry)
        
    # Save structured part json
    part_path = f'scripts/data/part{pdf_num}.json'
    with open(part_path, 'w', encoding='utf-8') as pf:
        json.dump(pdf_part_items, pf, indent=2)
    print(f"Saved {part_path} with {len(pdf_part_items)} items.")

print(f"Total words collected: {len(all_words)}")

# Generate competition sets
sets = [
    {
        'id': 'set-pdf-1',
        'title': 'Official PDF 1: Foundation (1–500)',
        'description': 'Master the first 500 competition vocabulary words from Official PDF 1.',
        'difficulty': 'beginner',
        'wordIds': [w['id'] for w in all_words if 1 <= int(w['id'].split('-')[1]) <= 500]
    },
    {
        'id': 'set-pdf-2',
        'title': 'Official PDF 2: Intermediate (501–1000)',
        'description': '500 intermediate competition words with Greek, Latin, and French roots.',
        'difficulty': 'intermediate',
        'wordIds': [w['id'] for w in all_words if 501 <= int(w['id'].split('-')[1]) <= 1000]
    },
    {
        'id': 'set-pdf-3',
        'title': 'Official PDF 3: Advanced (1001–1500)',
        'description': '500 rigorous words designed for regional and championship rounds.',
        'difficulty': 'advanced',
        'wordIds': [w['id'] for w in all_words if 1001 <= int(w['id'].split('-')[1]) <= 1500]
    },
    {
        'id': 'set-pdf-4',
        'title': 'Official PDF 4: Expert (1501–2000)',
        'description': '500 elite competition challenge words with complex etymological origins.',
        'difficulty': 'expert',
        'wordIds': [w['id'] for w in all_words if 1501 <= int(w['id'].split('-')[1]) <= 2000]
    },
    {
        'id': 'set-pdf-5',
        'title': 'Official PDF 5: Championship (2001–2499)',
        'description': 'The culminating 499 master championship words from Official PDF 5.',
        'difficulty': 'expert',
        'wordIds': [w['id'] for w in all_words if 2001 <= int(w['id'].split('-')[1]) <= 2499]
    },
    {
        'id': 'set-french',
        'title': 'French Roots & Silent Letters',
        'description': 'Words derived from French and Anglo-French with intricate orthography.',
        'difficulty': 'intermediate',
        'wordIds': [w['id'] for w in all_words if w['originLanguage'] == 'French'][:50]
    },
    {
        'id': 'set-greek',
        'title': 'Greek Etymology & Scientific Roots',
        'description': 'Words containing ch, ph, ps, and classical Greek roots.',
        'difficulty': 'advanced',
        'wordIds': [w['id'] for w in all_words if w['originLanguage'] == 'Greek'][:50]
    },
    {
        'id': 'set-latin',
        'title': 'Latin Prefixes & Stems',
        'description': 'High-frequency Latinate stems, prefixes, and suffixes in competition words.',
        'difficulty': 'intermediate',
        'wordIds': [w['id'] for w in all_words if w['originLanguage'] == 'Latin'][:50]
    }
]

total = len(all_words)
badges = [
    {
        'id': 'b-first-word',
        'title': 'First Step',
        'description': 'Complete your first practice word.',
        'icon': '🌱',
        'category': 'milestone',
        'unlockedAt': '2026-09-01T00:00:00.000Z'
    },
    {
        'id': 'b-streak-3',
        'title': 'Three-Day Spark',
        'description': 'Practice spelling 3 consecutive days.',
        'icon': '🔥',
        'category': 'streak',
        'unlockedAt': '2026-09-03T00:00:00.000Z'
    },
    {
        'id': 'b-streak-7',
        'title': 'Unstoppable Week',
        'description': 'Maintain a 7-day practice streak.',
        'icon': '⚡',
        'category': 'streak',
        'unlockedAt': None
    },
    {
        'id': 'b-master-50',
        'title': 'Fifty Champions',
        'description': 'Reach Mastered status on 50 competition words.',
        'icon': '🥉',
        'category': 'mastery',
        'unlockedAt': None
    },
    {
        'id': 'b-master-200',
        'title': 'Two Hundred Club',
        'description': 'Master 200 competition words with flawless SRS accuracy.',
        'icon': '🥈',
        'category': 'mastery',
        'unlockedAt': None
    },
    {
        'id': 'b-master-500',
        'title': 'Half-Thousand Hero',
        'description': 'Master 500 official competition words.',
        'icon': '🥇',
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

print(f"Successfully generated {out_path} with {len(all_words)} words!")
