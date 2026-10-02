import re

POS_LIST = [
    r'adverb or adjective', r'adverb or\s+adjective',
    r'auxiliary verb', r'auxiliary\s+verb',
    r'transitive verb', r'transitiv\s+e\s+verb', r'intransitive verb', r'intransiti\s+ve\s+verb',
    r'geographical name', r'geograp\s+hical\s+name',
    r'plural noun',
    r'noun', r'adjective', r'verb', r'adverb', r'conjunction', r'conjunct\s+ion', r'interjection', r'interjecti\s+on'
]
POS_REGEX = r'(?:' + '|'.join(POS_LIST) + r')'

def clean_text(t):
    return re.sub(r'\s+', ' ', t).strip()

def parse_entry_line(line, page_num):
    line = clean_text(line)
    if not line or line.startswith('No.') or line.startswith('N o.') or 'Part of Speech' in line or line.startswith('Meaning /'):
        return None

    # Line format: (number or #) (word) (pronunciation) (pos) (definition etymology sentence)
    m = re.match(r'^(?:#|\d+)\s+([a-zA-Z\s\(\)\-\'\.\/]+?)\s+(.*?)\s+(' + POS_REGEX + r')\s+(.*)$', line, re.IGNORECASE)
    if not m:
        # Fallback without pronunciation
        m = re.match(r'^(?:#|\d+)\s+([a-zA-Z\s\(\)\-\'\.\/]+?)\s+(' + POS_REGEX + r')\s+(.*)$', line, re.IGNORECASE)
        if m:
            word = m.group(1).strip()
            pron = ""
            pos = m.group(2).strip()
            rest = m.group(3).strip()
        else:
            return None
    else:
        word = m.group(1).strip()
        pron = m.group(2).strip()
        pos = m.group(3).strip()
        rest = m.group(4).strip()

    # Clean pos
    pos = re.sub(r'\s+', ' ', pos).lower()
    if 'conjunct' in pos: pos = 'conjunction'
    if 'interject' in pos: pos = 'interjection'
    if 'transitiv' in pos: pos = 'verb'
    if 'geograp' in pos: pos = 'geographical name'
    if 'auxiliary' in pos: pos = 'auxiliary verb'

    # Clean word
    word = re.sub(r'[\r\n]+', '', word)
    word = re.sub(r'\s+', ' ', word).strip()
    if ' -> ' in word:
        word = word.split(' -> ')[0].strip()

    return {
        'page': page_num,
        'word': word,
        'pron': pron,
        'pos': pos,
        'rest': rest
    }
