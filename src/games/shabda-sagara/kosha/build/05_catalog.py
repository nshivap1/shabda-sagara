#!/usr/bin/env python3 -I
"""Builds kosha/pack.json + kosha/catalog.json and the build reports from tmp/lex.json (03), the platform dump,
the akshara facts (04) and prompts.py.  Deterministic: no clock except the date stamp (KOSHA_BUILT overrides it),
no randomness, every iteration sorted.  Dictionary text is read for decisions and never written to the two files.

Rarity bands inside a prompt
    0- 99   platform words of level 1 (headId), the prompt's chip first, then emoji words, then by place in the topic
  100-139   platform words of level 2 (headId)
  140-199   reviewed-familiar words: the override lists in prompts.py and the first twelve of a hand-keyed lore list
  200-239   platform words of level 3+ (headId)
  240-299   the rest of a hand-keyed lore list
  300-799   tail, primary sense: DCS frequency of the sense, number of source families, length
  800-999   tail, secondary sense of the word (वनम् as "water")
"""
import unicodedata
import sys, os, json, re, math, glob, collections, gzip, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kosha_lib import *
import prompts as PR
R5SET = set(getattr(PR, 'R5_IDS', ()))      # round 5: the cards added in round 5 (prompts.py); they do not change the older cards
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work'); KDIR = os.path.dirname(HERE)
C = collections.Counter; dd = collections.defaultdict
_ASP9 = dict(zip('kgcjwqtdpb', 'KGCJWQTDPB')); _DBL9 = re.compile(r'r([kgcjwqtdpbmyvlRnSzsNYh])(\1|[KGCJWQTDPB])')
def lk2(s): return _DBL9.sub(lambda m: 'r' + m.group(2) if m.group(2) == m.group(1) or _ASP9.get(m.group(1)) == m.group(2) else m.group(0), lkey(s))      # round 9: every doubled consonant after r, aspirates too (अर्त्थ = अर्थ, मूर्च्छा = मूर्छा)
def dkey(dv):
    s = deva2slp(dv.replace('-', ''))
    return lk2(s) if s else None
LJ = json.load(open(W + '/tmp/lex.json')); P = json.load(open(W + '/tmp/platform2.json')); AKS = json.load(open(W + '/tmp/aksharas.json'))
ROUTES = json.load(open(HERE + '/routes.json')); OVR = json.load(open(HERE + '/overrides.json'))
ALLOW = {r for r, v in ROUTES['routes'].items() if v.get('use')} | {'mw:first', 'mw:bearer', 'mw:entry'}      # round 8: + the names of a person (MW); round 16: + an MW entry sense
NL = LJ['NL']; HINFO = LJ['headinfo']
LX = {(e['k'], e['g']): e for e in LJ['lex']}
def aks(dv): return AKS.get(dv, {}).get('ak') or []          # the platform's akṣara split (04_aksharas.mts)
def disp(slp): return slp2deva(re.sub(r'M([nm])', r'\1\1', nkey(slp)))      # class nasal, also before a nasal: पुन्नागः, not पुंनागः
UNTYPABLE = re.compile(r'.[\u0905-\u0914\u0960\u0961\u090c]')      # a vowel letter after another letter (तितउः) cannot be typed on the game keyboard
untypable = sorted(disp(e['nom']) for e in LX.values() if e['ok'] and UNTYPABLE.search(disp(e['nom']) or ''))
OK = {kg: e for kg, e in LX.items() if e['ok'] and not UNTYPABLE.search(disp(e['nom']) or '')}
FAMS = ('amara', 'mw', 'hal', 'skd', 'ap90', 'vcp', 'dcs')
nomIdx = dd(list); nomIdxAll = dd(list)
for kg, e in sorted(LX.items()):
    if e.get('nom'): nomIdxAll[lk2(e['nom'])].append(kg)
    if kg in OK: nomIdx[lk2(e['nom'])].append(kg)
# ------------------------------------------------------------------ platform words
VOC = [v for v in P['vocab'] if v['pos'] in ('noun', 'adjective', 'avyaya')]
vocByKey = dd(list)
for v in VOC:
    s = deva2slp(v['sa'])
    if s: vocByKey[lk2(s)].append(v)
VOCSTEM = {lk2(deva2slp(v['stem'])) for v in VOC if v.get('stem') and deva2slp(v['stem'])}
shByKey = dd(list)
for p_ in P['shabda']:
    nom = (p_['nom'] or [None])[0]
    if nom and p_.get('stem') and not p_.get('genderless') and p_.get('gender') in ('m', 'f', 'n') and deva2slp(nom): shByKey[lk2(deva2slp(nom))].append(p_)
# ------------------------------------------------------------------ tables
words = []; widx = {}; wmeta = []
def word(nom, stem, g, freq, ext2=False):
    k = (nom, stem)
    if k not in widx:
        widx[k] = len(words); words.append([nom, stem, g, int(freq)]); wmeta.append({'g': set(g) if g != 'x' else {'x'}, 'ext2': ext2})
    else:
        i = widx[k]
        if g != 'x': wmeta[i]['g'] |= set(g)
        words[i][3] = max(words[i][3], int(freq)); wmeta[i]['ext2'] = wmeta[i]['ext2'] or ext2
    return widx[k]
def lexword(e): return word(disp(e['nom']), disp(e['stem']), 'mfn' if e.get('adj') else e['g'], e['n'], len(set(e['ns']) - {'rule'}) >= 2)
refs = []; ridx = {}; glosses = []; gidx = {}
def pretty_ref(r):
    # what the player reads on the reveal: a short source name and, where there is one, the locus
    if r.startswith('AK'): return ('Amarakośa ' + r[2:].strip()).strip()
    if r.startswith('list:') or r == 'ramayana-yatra': return 'curated list'
    return {'ŚKD': 'Śabdakalpadruma', 'SKD': 'Śabdakalpadruma', 'VCP': 'Vācaspatyam', 'MW': 'dictionary', 'DCS': 'corpus (DCS)', 'DP': 'Dhātupāṭha', 'pack:vocab': 'course vocabulary', 'pack:dhatu': 'course verbs',
            'DCS Rāmāyaṇa': 'Rāmāyaṇa (corpus)', 'DCS Mahābhārata': 'Mahābhārata (corpus)', 'DCS epics': 'epics (corpus)'}.get(r) or (r if r.startswith('Amarakośa') or re.match(r'(Mahābhārata \d+\.\d+|Brahmāṇḍapurāṇa)$', r) else 'dictionary')      # round 14: the hymns' loci
def REF(r):
    r = pretty_ref(r)
    if r not in ridx: ridx[r] = len(refs); refs.append(r)
    return ridx[r]
GLOSS_CUT = []; PROMPT_GLOSS = False
def short_gloss(g):
    """round 3: a gloss is at most six words. A longer platform / names-file gloss is cut at its first ';', ' (' or ','; if it is still longer it is not shown (the prompt's gloss is)"""
    g0 = g
    for sep in (';', ' (', ','):
        if len(g.split()) <= 6: break
        g = g.split(sep)[0].strip()
    if g != g0: GLOSS_CUT.append((g0, g if len(g.split()) <= 6 else None))
    return g if len(g.split()) <= 6 else None
PG_IDX = set()      # round 11: indices of the prompts' own glosses (named in Devanagari at the end, with the titles)
def prompt_gloss(g):
    global PROMPT_GLOSS
    PROMPT_GLOSS = True
    try:
        i = GL(g)
        if i >= 0: PG_IDX.add(i)
        return i
    finally: PROMPT_GLOSS = False
def GL(g):
    if g is None: return -1
    g = short_gloss(g.strip())
    if g is None and PROMPT_GLOSS: raise ValueError('a prompt gloss over six words')
    if g is None: return -1
    if g not in gidx: gidx[g] = len(glosses); glosses.append(g)
    return gidx[g]
def nak(dv):
    a = AKS.get(dv)
    return len(a['ak']) if a and a.get('ok') else aksharas(deva2slp(dv) or '')
SYNLAB = {}
for p_ in PR.SYN:
    if p_['id'] in R5SET: continue      # round 5
    if len(p_['heads']) >= 1 and ' or ' not in p_['gloss']: SYNLAB[p_['heads'][0]] = p_['gloss'].replace('a name of ', '').replace('the ', '')
# ------------------------------------------------------------------ sense indexes
byCls = dd(list)
for s in LJ['senses']:
    if (s['k'], s['g']) in OK: byCls[(s['cls'], s['src'])].append(s)
defIdx = dd(list)
for d in LJ['defs']:
    if (d['k'], d['g']) in OK: defIdx[(d['d'], d['def'])].append(d)
defKeyIdx = dd(list)
for (dname, df), lst in sorted(defIdx.items()):
    kk = dkey(df)
    if kk: defKeyIdx[(dname, kk)] += lst
akClasses = dd(set); amPrimaryHeads = dd(set)
for s in LJ['senses']:
    if s['src'] == 'ak' and not s.get('nan'):
        if s['cls'].startswith('syn:'): amPrimaryHeads[(s['k'], s['g'])].add(s['cls'][4:])
        else: akClasses[(s['k'], s['g'])].add(s['cls'])
DOMAINS = [{'trees', 'creepers', 'herbs', 'grasses', 'waterplants'}, {'animals', 'birds', 'reptiles', 'insects', 'aquatic'}]
GROUP_OF = {'trees': 'plant', 'plants': 'plant', 'herbs': 'plant', 'creepers': 'plant', 'grasses': 'plant', 'flowers': 'plant', 'animals': 'animal', 'birds': 'animal', 'reptiles': 'animal', 'insects': 'animal', 'aquatic': 'animal',
            'waterplants': 'plant', 'produce': 'plant', 'fruits': 'plant', 'plantparts': 'plant',
            'weapons': 'weapon', 'instruments': 'instrument', 'diseases': 'disease', 'body': 'body', 'syn:jalam': 'water', 'syn:sUryaH': 'sun', 'syn:hastiH': 'elephant'}
missing_keys = []
# ---- R5: sensitive words (curated/sensitive.json) are out of every prompt; a nominative with a listed fragment too, unless excepted
SENSJ = json.load(open(HERE + '/curated/sensitive.json', encoding='utf-8')) if os.path.exists(HERE + '/curated/sensitive.json') else {'words': [], 'rule_fragments': {'contains': [], 'except': {}}}
SENS = {x['sa'] for x in SENSJ['words']} | ({x['sa'] for x in json.load(open(HERE + '/sensitive-extra.json', encoding='utf-8'))['words']} if os.path.exists(HERE + '/sensitive-extra.json') else set()); SENSFR = SENSJ.get('rule_fragments', {}); SENS_EXC = set(SENSFR.get('except', {}))
def sensitive(dv): return dv in SENS or (dv not in SENS_EXC and any(f in dv for f in SENSFR.get('contains', [])))
JUNK = C(); LONG_REMOVED = []; BARE_REMOVED = []
def bare_stem(w):
    if wmeta[w]['g'] == {'x'}: return False
    sl = deva2slp(words[w][0]) or ''; st = deva2slp(words[w][1]) or ''
    if sl.endswith('a'): return not (st.endswith('an') and st[:-1] == sl and 'n' in wmeta[w]['g'])      # a neuter -an stem ends in -a (नाम, कर्म, वर्त्म); nothing else does
    return sl[-1:] in ('i', 'u', 'f') and 'n' not in wmeta[w]['g']                                  # rows the round-3 sense rules (R3) refuse, by reason (the "before" junk counts)
SENS_REMOVED = []
# ---- R3: Amarakośa SECTIONS are not classes: these internal classes are a varga (chapter) of the Amarakośa, not an is-a relation.
# A row that has only such a class counts only when a second, different kind of source agrees.
SECTION_CLASSES = {'people', 'priests', 'trades'}      # chapter-only rules; the others are keyed to explicit Amarakośa head lists (RUL, WAR, ART, KIN in 03)
MWHW = None
def mw_headword(k):
    """True when Monier-Williams has the word as a headword at all (a Śabdakalpadruma/Vācaspatyam synonym MW does not know is a parse error or a variant: वनरः, समिरः)"""
    return k in mw_rows_all()
PLANT_RX = re.compile(r'\b(plants?|trees?|shrubs?|herbs?|grass(es)?|creepers?|flowers?|blossoms?|fruits?|roots?|seeds?|reeds?|bamboo|lotus|lil(y|ies)|jasmine|palm|vine|pepper|ginger|beans?|grains?|rice|barley|millet|pulse|cucumber|gourd|mango|fig|myrobalan|sandal|banyan|ebony|creeping|bulb|cane|sugar-cane|moss|fungus|mushroom|kind of (corn|pulse))\b|^(a |the )?(species of )?[A-Z][a-z]+ [a-z]+(\b|$)')
ANIMAL_RX = re.compile(r'\b(animals?|beasts?|deer|antelopes?|gazelle|birds?|snakes?|serpents?|fish(es)?|insects?|worms?|bees?|fl(y|ies)|ants?|frogs?|tortoises?|turtles?|crocodiles?|lizards?|monkeys?|apes?|dogs?|jackals?|cats?|horses?|mares?|ass(es)?|mules?|camels?|cows?|bulls?|ox(en)?|buffalo(es)?|goats?|sheep|rams?|elephants?|lions?|tigers?|leopards?|panthers?|bears?|boars?|hogs?|pigs?|hares?|rats?|mice|mouse|mongoose|porcupines?|parrots?|crows?|owls?|peacocks?|cuckoos?|cranes?|geese|goose|swans?|ducks?|herons?|vultures?|eagles?|hawks?|falcons?|kites?|pigeons?|doves?|sparrows?|partridges?|quails?|cocks?|hens?|bats?|mosquito(es)?|spiders?|scorpions?|leech(es)?|crabs?|sharks?|whales?|dolphins?|alligators?|chameleons?|creatures?|wolf|wolves|fox|rhinoceros|yak|gayal|musk|calf|kid|lamb|cattle|fowl|lark|myna|swallow|woodpecker|peahen|hound|chameleon|shell|conch|oyster|snail|bug|louse|lice|locust|moth|butterfly|wasp|hornet|firefly|cricket)\b')
DOMAIN_RX = {'plant': PLANT_RX, 'animal': ANIMAL_RX}
def domain_ok(k, doms):
    fs = first_sense(k)
    return not fs or any(DOMAIN_RX[d].search(fs) for d in doms)
def action_noun(e):
    st = e['stem']; return (e['g'] == 'n' and st.endswith(('ana', 'aRa', 'tva'))) or (e['g'] == 'f' and st.endswith(('ti', 'tA')))
class Bank:
    def __init__(self): self.m = {}
    def hit(self, k, g, route, ref, cls=None, nan=False, L=False, rank=None, cnt=0, head=None, ev=None):
        r = self.m.setdefault((k, g), {'routes': set(), 'refs': {}, 'prim': False, 'cnt': 0, 'L': True, 'heads': set(), 'akprim': False, 'ev': {}, 'Lr': {}})
        r['Lr'][route] = r['Lr'].get(route, True) and bool(L)
        r['routes'].add(route); r['refs'].setdefault(route, ref); r['cnt'] += cnt; r['ev'].setdefault(route, ev or head or '')
        if head: r['heads'].add(head)
        if not L: r['L'] = False
        if route == 'ak' and not nan: r['prim'] = True; r['akprim'] = True
        if route.startswith('mw') and rank == 0: r['prim'] = True
        if route.startswith(('skd', 'vcp')): r['prim'] = True     # the dictionary's first definition
def kind_of(route): return route.split(':')[0]
def accepted(rec): return bool(rec['routes'] & ALLOW) or len({kind_of(r) for r in rec['routes']}) >= 2
def dominant(e, rec, grp):
    """round 3: a DCS sense-tree route counts alone when the corpus annotators give the lemma that sense in at least half of its
    sense-tagged occurrences (नाभिः as a body part). A rare secondary sense (शङ्खम् as a body part) never passes this."""
    return bool(grp) and any(r.startswith('sb:') for r in rec['routes']) and e['semtot'] >= 5 and e['grp'].get(grp, 0) / e['semtot'] >= 0.5
def tail_rarity(e, rec, grp, kindprompt=False):
    n = e['n']; prim = rec['prim']
    # R4 (round 3): the number of a word's meanings never makes it rarer; an Amarakośa primary member of the group is a primary answer
    # whatever share of the corpus that sense has, and its familiarity is the lemma's corpus frequency
    if grp and e['semtot'] >= 5 and not rec['akprim']:
        g = e['grp'].get(grp, 0)
        if g / e['semtot'] >= 0.34: prim = True; f = max(g, n if rec['prim'] else g)
        else: prim = False; f = g
    elif prim: f = n
    else: f = min(n, 3)
    if not prim and rec['cnt']: f = max(f, min(rec['cnt'], 30))
    nf = len(e['att']); a = aksharas(e['nom']); ls = 1.0 if a <= 3 else 0.6 if a == 4 else 0.25 if a == 5 else 0.0
    fam = 0.60 * min(1.0, math.log10(1 + f) / 3.3) + 0.25 * min(1.0, (nf - 2) / 4) + 0.15 * ls
    r = (300 + round(499 * (1 - fam))) if prim else (800 + round(199 * (1 - fam)))
    if rec['L'] and len(rec['routes']) == 1 and kind_of(next(iter(rec['routes']))) == 'mw': r = max(r, 700)
    if rec['routes'] == {'mw:entry'} and rec['ev'].get('mw:entry', '').startswith('MW entry sense (entry)'): r = max(r, 650)      # round 16: the corpus count is the first headword's (सवनम् the soma pressing, not fire), so a later headword's sense is a deep answer
    return max(300, min(999, r)), prim
def best_ref(rec):
    for pref in ('ak', 'skd:s', 'skd:g', 'vcp:s', 'vcp:g'):
        if pref in rec['routes']: return rec['refs'][pref]
    return 'MW' if any(r.startswith('mw') for r in rec['routes']) else rec['refs'][sorted(rec['routes'])[0]]
HEADN = None; FIRST_ADDED = []; R5_FIRST = set(); R5_FIRST_SEEN = set()
def headnoun_index():
    """MW keys whose first sense is just 'a/an/the <noun>' (क्ष्माधरः 'a mountain', महीशः 'a king'), by that noun"""
    global HEADN
    if HEADN is None:
        HEADN = dd(list)
        for k, rows in sorted(mw_rows_all().items()):
            if not rows: continue
            clause = re.split(r'[,;(]', clean_gl(rows[0][0]))[0].strip().lower()
            mm = re.fullmatch(r'(?:a |an |the )?([a-z][a-z-]*(?: [a-z][a-z-]*)?)', clause)
            ls = rows[0][2]; nigh = bool(re.search(r'Naigh|Nigh|Uṇ\.|Sāy\.', ls)) and not re.search(r'RV|AV|VS|MBh|\bR\.|Kāv|Ragh|Pur|Hariv|\bMn\.|Śak|Kum|Bhaṭṭ|Kathās|Rājat', ls)
            if mm: HEADN[mm.group(1)].append((k, rows[0][1] or nigh))      # round 4: a sense the Nighaṇṭu alone gives counts as lexicographers' only
            if mm and not re.match(r'(?:a|an|the) ', clause): BARE1.add((k, mm.group(1)))      # round 12: a first sense with no article ("skilful, clever"), as an adjective's is
    return HEADN
BARE1 = set()
HEADN16 = None; R16_ADDED = []; R16_OKNEW = set(); R16_NK = dd(set); R16_ROW = {}; R17_NK = dd(set)
LOCK16 = set(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ids.lock.json'), encoding='utf-8'))['ids'])
MOD16 = re.compile(r'^(?:(?:she|he)-|(?:female|male|young) )(?=[a-z])')      # sex and age only: a she-goat is a goat, a small river is not a river
ID16 = re.compile(r'^(?:\([^)]*\)[,;]?\s*)*id\.?(?:\s*,?\s*L\.?)?$', re.I)
def headnoun_index16():
    """round 16 (अजा, छागी on the goat card): MW senses the first-row index above misses. (a) a later entry of the same key, with its
    own gender (अजा: first "N. of Prakṛti", then the entry "f. a she-goat"); (b) a head noun with a sex or age word (छागा "a she-goat",
    भेकी "a female frog"); (c) an entry that is only "id", read as the entry printed just before it, when that is the same word
    in another gender (छागी "id" after छागा "a she-goat"). Each is (key, its genders, L.-only); the first row of a key keeps its
    own index above, so (a) never re-reads it."""
    global HEADN16
    if HEADN16 is None:
        HEADN16 = dd(set)
        SRC_ = json.load(open(W + '/tmp/sources.json'))['mw']
        prev = None; seen_k = set()
        for r in SRC_:
            lx = str(r.get('lex') or '')
            if lx == 'inh': continue
            k = lk2(r['k1']); first_row = k not in seen_k; seen_k.add(k)
            parts = frozenset(x.split('#')[0] for x in lx.split(':') if x) & {'m', 'f', 'n'}
            gl = clean_gl(r['gl']); ls_ = ' '.join(r.get('ls') or [])
            L = bool(r.get('L_only')) or (bool(re.search(r'Naigh|Nigh|Uṇ\.|Sāy\.', ls_)) and not re.search(r'RV|AV|VS|MBh|\bR\.|Kāv|Ragh|Pur|Hariv|\bMn\.|Śak|Kum|Bhaṭṭ|Kathās|Rājat', ls_))      # as the index above: a Nighaṇṭu-only sense is lexicographers' only
            if ID16.match(gl) and prev and prev[0] != r['k1'] and len(os.path.commonprefix([prev[0], r['k1']])) >= max(2, len(r['k1']) - 2):
                gl, how = prev[1], 'id'      # (c) छागी after छागा
            else:
                how = 'entry'
            prev = (r['k1'], clean_gl(r['gl']) if how == 'entry' else gl)
            if not parts or len(parts) == 3: continue      # an adjective (m:f:n) or no gender: not a noun entry
            clause = re.split(r'[,;(]|\.\s', gl)[0].strip().lower().rstrip('.')
            mm = re.fullmatch(r'(?:a |an |the )?([a-z][a-z-]*(?: [a-z][a-z-]*)?)', clause)
            if not mm: continue
            noun = mm.group(1); bare = MOD16.sub('', noun)
            if bare != noun: HEADN16[bare].add((k, parts, L, 'mod'))      # (b)
            if how == 'id': HEADN16[bare].add((k, parts, L, 'id'))         # (c)
            elif not first_row and re.fullmatch(r'\d', str(r.get('e') or '')): HEADN16[bare].add((k, parts, L, 'entry'))   # (a) a headword of its own (MW H1-H4), not a sense or a gender of the entry above
            R16_ROW.setdefault(k, []).append((r['L'], r['k1'], r.get('e'), lx, r['gl'][:120], ls_[:60], how, gl[:80]))
        del SRC_
    return HEADN16
def kw_alts(kw):
    inner = re.sub(r'\\b|\^|\(a \)\?|\(the \)\?', '', kw or '')
    return sorted({a for a in re.split(r'[|()]', inner) if re.fullmatch(r'[a-z][a-z ]*[a-z]', a)})
BEARROWS = None
def bearer_rows():
    """round 8: every MW row among a word's first six that reads "N. of / epithet of / patr. of / metron. of X" (not L. only), once"""
    global BEARROWS
    if BEARROWS is None:
        pre = re.compile(r"^(?:\([^)]*\)\s*)?(?:‘[^’]*’,?\s*)?(?:(?:a |an )?(?:N\.|name|epithet|patr\.|metron\.|title|surname)\s+(?:of|for)\s+)")
        BEARROWS = []
        for k, rows in mw_rows_all().items():
            cur = ''
            for i, r_ in enumerate(rows[:6]):
                lx = cur if r_[3] == 'inh' else r_[3]; cur = lx
                if not r_[1] and pre.search(r_[0]): BEARROWS.append((k, i, r_[0], {x.split('#')[0] for x in lx.split(':') if x}))
    return BEARROWS
def bearer_hits(rx, g):
    pat = re.compile(r"^(?:\([^)]*\)\s*)?(?:‘[^’]*’,?\s*)?(?:(?:a |an )?(?:N\.|name|epithet|patr\.|metron\.|title|surname)\s+(?:of|for)\s+(?:the\s+)?(?:" + rx + r"))(?![\w'’-])")      # round 10 (review-sa-v4 P0-1): not a possessive
    seen = set()
    for k, i, gl, parts in bearer_rows():
        if k in seen or not pat.search(gl) or (parts and g not in parts): continue
        seen.add(k); yield k, i, gl
def collect(bank, p):
    if p.get('bearer'):      # round 8: the names of a person: MW "N. of / epithet of <the bearer>" (rank 0: a primary answer)
        g8 = p.get('bearer_g', 'm')
        for k, rank, gl in bearer_hits(p['bearer'], g8):
            if (k, g8) not in OK:
                e_ = LX.get((k, g8)); rn = rule_nom(e_['stem'], g8) if e_ else None
                if e_ and 'mw' in e_['att'] and rn and not UNTYPABLE.search(disp(rn) or '') and slp2deva(rn): OK[(k, g8)] = dict(e_, nom=undouble(rn), ok=True, ns=['mw', 'rule']); FIRST_ADDED.append(disp(rn))
            if (k, g8) in OK: bank.hit(k, g8, 'mw:bearer', 'MW', L=False, rank=rank, ev='MW: ' + gl[:60])
    if p['kind'] == 'syn' and p.get('kw'):                                   # round 4: the first-sense route
        for alt in kw_alts(p['kw']):
            for k, L in headnoun_index().get(alt, []):
                if p.get('adjcard') and ((k, alt) not in BARE1 or not LX.get((k, 'm'), {}).get('adjtoo')): continue      # round 12: an adjective card takes MW adjectives only
                for g in ('m' if p.get('adjcard') else 'mfn'):
                    if (k, g) not in OK and (k, g) in LX and 'mw' in LX[(k, g)]['att'] and not L:
                        e_ = LX[(k, g)]; rn = rule_nom(e_['stem'], g)          # MW headword + the certain rule nominative (क्ष्माधरः, महीशः, उडुराजः)
                        if rn and not UNTYPABLE.search(disp(rn) or '') and slp2deva(rn): OK[(k, g)] = dict(e_, nom=undouble(rn), ok=True, ns=['mw', 'rule']); FIRST_ADDED.append(disp(rn))
                        if p['id'] in R5SET and (k, g) in OK and (k, g) not in R5_FIRST_SEEN: R5_FIRST.add((k, g))      # round 5: kept out of the name routes below
                    if (k, g) in OK: bank.hit(k, g, 'mw:first', 'MW', L=L, rank=0, ev='first MW sense: ' + alt)
        if not p.get('adjcard') and p['id'] in LOCK16 and os.environ.get('R16', '1') == '1':      # a held card (snow, sleep) stays held: it ships only after its own review
            for alt in kw_alts(p['kw']):
                for k, parts, L, how in sorted(headnoun_index16().get(alt, []), key=lambda t: (t[0], sorted(t[1]), t[2], t[3])):
                    for g in sorted(parts):      # round 16: only the gender that entry itself gives (अजा f.)
                        if (k, g) not in OK and (k, g) in LX and 'mw' in LX[(k, g)]['att'] and not L:
                            e_ = LX[(k, g)]; rn = rule_nom(e_['stem'], g)
                            if rn and not UNTYPABLE.search(disp(rn) or '') and slp2deva(rn): OK[(k, g)] = dict(e_, nom=undouble(rn), ok=True, ns=['mw', 'rule']); FIRST_ADDED.append(disp(rn)); R16_OKNEW.add(lk2(OK[(k, g)]['nom']))
                        if (k, g) in OK:
                            bank.hit(k, g, 'mw:entry', 'MW', L=L, rank=0, ev='MW entry sense (%s): %s' % (how, alt))
                            R16_ADDED.append((p['id'], k, g, how)); R16_NK[p['id']].add(lk2(OK[(k, g)]['nom']))
    for h in p.get('heads', []):
        got = byCls.get(('syn:' + h, 'ak'), [])
        if not got: missing_keys.append((p['id'], 'head', h))
        for s in got:
            if p['kind'] == 'syn' and s.get('nan'): JUNK['ak nānārtha row in a synonym prompt'] += 1; continue      # R3: the nānārtha section never feeds a synonym prompt
            bank.hit(s['k'], s['g'], 'ak', s['ref'], nan=s.get('nan', False), head=h)
    for t in p.get('ep', []):
        for s in byCls.get(('syn:' + t, 'mw:ep'), []): bank.hit(s['k'], s['g'], 'mw:ep', 'MW', L=s.get('L', False), rank=s.get('rank'), ev=s.get('ev'))
    for c in p.get('ak', []):
        for s in byCls.get((c, 'ak'), []): bank.hit(s['k'], s['g'], 'aksec' if c in SECTION_CLASSES else 'ak', s['ref'], nan=s.get('nan', False), head=s.get('head'))
    for (cls, src), lst in sorted(byCls.items()):
        if src.startswith('mw:') and src != 'mw:ep' and src[3:] in p.get('mw', []):
            for s in lst: bank.hit(s['k'], s['g'], src, 'MW', L=s.get('L', False), rank=s.get('rank'), ev=s.get('ev'))
        if src.startswith('sb:') and src[3:] in p.get('sb', []):
            for s in lst: bank.hit(s['k'], s['g'], src, 'DCS', cnt=s.get('cnt', 0), ev=s.get('ev'))
    for a in p.get('skd', []):
        for d in defKeyIdx.get(('skd', dkey(a)), []): bank.hit(d['k'], d['g'], 'skd:s', 'ŚKD', ev=d['def'])
    for g_ in p.get('skdg', []):
        for t_ in ('विशेषः', 'भेदः'):
            for d in defKeyIdx.get(('skd', dkey(g_ + t_)), []): bank.hit(d['k'], d['g'], 'skd:g', 'ŚKD', ev=d['def'])
    for sfx in p.get('skdsuf', []):
        for (dn, df), lst in sorted(defIdx.items()):
            if dn == 'skd' and ' ' not in df and df.endswith(sfx) and len(df) > len(sfx) + 1:
                for d in lst: bank.hit(d['k'], d['g'], 'skd:g', 'ŚKD', ev=d['def'])
    for a in p.get('vcp', []):
        for d in defKeyIdx.get(('vcp', dkey(a)), []): bank.hit(d['k'], d['g'], 'vcp:s', 'VCP', ev=d['def'])
    for g_ in p.get('vcpg', []):
        for pre in ('', 'स्वनामख्याते', 'स्वनामप्रसिद्धे'):         # round 3: "स्वनामख्यातेपक्षिभेदे" = "a kind of bird known by its own name" (चकोरः)
            for d in defKeyIdx.get(('vcp', dkey(pre + g_)), []): bank.hit(d['k'], d['g'], 'vcp:g', 'VCP', ev=d['def'])
def veto(bank, p):
    """Amarakosha class precedence inside the plant and the animal domain: a word the Amarakosha files as a bird is not made a snake by one other source."""
    want = set(p.get('ak', []))
    for dom in DOMAINS:
        if not (want & dom) or len(want & dom) >= 3: continue
        for kg in sorted(bank.m):
            rec = bank.m[kg]; own = akClasses.get(kg, set()) & dom
            if own and not (own & want) and 'ak' not in rec['routes'] and len({kind_of(r) for r in rec['routes']}) < 2: del bank.m[kg]
def vocab_gender(v): return v['gender'] if v['pos'] == 'noun' and v['gender'] else 'mfn' if v['pos'] == 'adjective' else 'x'
def vt_hits(p):
    out = {}
    for topic, rx in p.get('vt', []):
        neg = bool(rx) and rx.startswith('!'); r = re.compile(rx[1:] if neg else rx, re.I) if rx else None
        for v in VOC:
            if topic != '*' and v['category'] != topic: continue
            if topic == '*' and v['pos'] != 'noun': continue
            if r is not None and (bool(r.search(v['en'])) == neg): continue
            if v['pos'] == 'adjective' and topic not in ('colours', 'feelings'): continue
            out[v['id']] = v
    if p.get('kw'):
        kws = {w for w in re.findall(r'[a-z]+', p['kw'].replace('\\b', ' ')) if len(w) > 1}     # the platform gloss must BE the word ("water"), not contain it ("water pot")
        for v in VOC:
            if v['pos'] != 'noun': continue
            segs = [re.sub(r'^(the|a|an) ', '', x.strip().lower()) for x in re.split(r'[,;(/]', v['en'])[:2]]
            if any(x in kws for x in segs): out[v['id']] = v
    return out
def band(level): return (min(level, 3) - 1) * 100
def new_member(w, rar, ref, nk, **kw):
    m = {'w': w, 'rar': rar, 'ref': ref, 'gl': None, 'hid': None, 'prim': True, 'sprim': True, 'akprim': False, 'routes': set(), 'nk': nk, 'band': None, 'emoji': None, 'place': 900, 'fam': False, 'cur': None, 'ev': '', 'lex': None}
    m.update(kw); return m
def add_lex(mem, e, rar, ref, prim, routes, gl=None, akprim=False, ev='', sprim=None):
    w = lexword(e)
    if w not in mem or rar < mem[w]['rar']:
        old = mem.get(w)
        mem[w] = new_member(w, rar, ref, lk2(e['nom']), gl=gl, prim=prim, sprim=prim if sprim is None else sprim, akprim=akprim, routes=set(routes) | (old['routes'] if old else set()), ev=ev, lex=(e['k'], e['g']))
    else: mem[w]['routes'] |= set(routes)
    return mem[w]
def add_vocab(mem, v):
    g = vocab_gender(v); stem = v['sa'] if g == 'x' else (v['stem'] or v['sa']); k = lk2(deva2slp(v['sa']) or '')      # an x row's stem is the form itself (त्वम्, not युष्मद्)
    freq = max([OK[kg]['n'] for kg in nomIdx.get(k, []) if kg[1] in g] or [0])
    w = word(v['sa'], stem, g, freq, True); old = mem.get(w)
    mem[w] = new_member(w, 0, 'pack:vocab', k, gl=v['en'], hid='vocab:' + v['id'], band=band(v['level']), emoji=v['emoji'], place=v['place'], routes={'pack'} | (old['routes'] if old else set()), lex=old['lex'] if old else None)
    if old and old['ref'].startswith('AK'): mem[w]['ref'] = old['ref']
def platformize(mem, p):
    """Where a member IS the platform item, it carries the platform band and headId.
    A platform word enters a prompt as a head through the platform's own gloss or topic (vt / kw above), or here: a word of the reviewed
    lists that is also a vocab noun, and a name that is the citation word of a platform declension table (रामः).  A common noun that merely
    shares its spelling with a name (कर्णः "ear" / Karṇa) or with a secondary sense (वनम् under "water") is NOT that item and gets no headId."""
    toks = set(re.findall(r'[a-zāīūṛṣśṇṭḍ]+', p['gloss'].lower())) - {'a', 'an', 'the', 'of', 'or', 'name', 'for', 'word', 'character'}
    own = {lk2(x) for x in p.get('own', [])}
    for w in sorted(mem):
        m = mem[w]
        if m['hid']: continue
        g = wmeta[w]['g']; nomdv = words[w][0]
        if p['kind'] in ('syn', 'kind') and m['fam']:
            v = next((v for v in vocByKey.get(m['nk'], []) if v['sa'] == nomdv and v['pos'] == 'noun' and v['gender'] in g and (toks & set(re.findall(r'[a-zāīūṛṣśṇṭḍ]+', v['en'].lower())))), None)      # पितामहः 'grandfather' is not the platform item in syn:brahma
            if v: m.update(hid='vocab:' + v['id'], band=band(v['level']), emoji=v['emoji'], place=v['place']); continue
        if p['kind'] in ('syn', 'lore') and (m['akprim'] or m['fam'] or m['cur'] is not None):
            sp = next((sp for sp in shByKey.get(m['nk'], []) if sp['gender'] in g and sp['nom'][0] == nomdv and (m['nk'] in own or toks & set(re.findall(r'[a-zāīūṛṣśṇṭḍ]+', (sp['en'] or '').lower())))), None)
            if sp: m.update(hid=f"shabda:{sp['id']}:1.1", band=band(sp['level']), place=950)
        if p['kind'] == 'shape':
            sp = next((sp for sp in shByKey.get(m['nk'], []) if sp['gender'] in g and sp['nom'][0] == nomdv), None)
            if sp: m.update(hid=f"shabda:{sp['id']}:1.1", band=band(sp['level']), place=950)
evidence = []; unconfirmed = []
MWR = None
APR9 = dd(list)      # round 9: Apte entries by stem key
def mw_rows_all():
    global MWR
    if MWR is None:
        MWR = dd(list)
        SRC_ = json.load(open(W + '/tmp/sources.json'))
        for r in SRC_['mw']: MWR[lk2(r['k1'])].append((r['gl'], bool(r.get('L_only')), str(r.get('ls') or ''), str(r.get('lex') or '')))      # round 6: + the grammar label
        for r in SRC_['ap90']:      # round 9: Apte 1890, by stem (saMBavaH -> saMBava), for rule (a)'s second opinion
            k1_ = r['k1']; ks_ = {lk2(k1_)}
            for suf_, to_ in (('aH', 'a'), ('aM', 'a'), ('am', 'a'), ('iH', 'i'), ('uH', 'u'), ('H', '')):
                if k1_.endswith(suf_): ks_.add(lk2(k1_[:-len(suf_)] + to_))
            for kk_ in ks_: APR9[kk_].append((k1_, r['gl']))
        del SRC_
    return MWR
class _G:
    def get(self, k, d=None): return [r_[0] for r_ in mw_rows_all().get(k, [])] or d
MWG_VIEW = _G()
def mw_glosses(): return MWG_VIEW
def clean_gl(gl):
    gl = gl.strip()
    for _ in range(5):
        g2 = re.sub(r"^(\([^)]*\)|‘[^’]*’|\{[^}]*\}|\[[^\]]*\])[,;]?\s*", '', gl)
        if g2 == gl: break
        gl = g2
    return gl
def first_sense(k):
    """the first sense Monier-Williams gives the word (leading etymology, brackets and quotes removed)"""
    rows = mw_rows_all().get(k, [])
    return clean_gl(rows[0][0]) if rows else ''
# ---- R6: curated/must-accept.json -- answers a teacher expects, each with source evidence. An entry that is not yet a member is
# added when the build can verify the word: a verified lexicon nominative, a platform word, a Dhātupāṭha/DCS verb form, or an MW
# headword printed in that form by the curator's cited source (plural-only words: आपः, दाराः). Anything else is listed with the reason.
MUSTJ = json.load(open(HERE + '/curated/must-accept.json', encoding='utf-8')) if os.path.exists(HERE + '/curated/must-accept.json') else {'prompts': {}}
ALLIDS = {p['id'] for p in PR.SYN + PR.KIND + PR.LOREP + PR.SHAPE + PR.VERB}
def acc_targets(pid):
    if pid in ALLIDS: return [pid]
    if pid in PR.HALF_OF: return [PR.HALF_OF[pid]]
    if pid in PR.SPLITS: return [h['id'] for h in PR.SPLITS[pid]]
    k, slug = pid.split(':', 1)
    return sorted(i for i in ALLIDS if i.startswith(k + ':') and slug in i.split(':')[1].split('-or-') + i.split(':')[1].split('-'))[:1]
MUSTACC = dd(list)
for pid_, lst_ in sorted(PR.DE_EXTRA.items()): MUSTACC[pid_] += lst_      # the data engineer's additions (not part of the curated gate)
# ---- v4 (notes/v4-spec.md, the contract with the coverage engineer): curated/recall-accept.json lists answers a learner gives that
# the build refused, each with its source. Every entry becomes a member of its card (its row is added to the pack if needed), is exempt
# from the round-6 rules like a must-accept answer, and has its rarity computed as for any member. gates.mts fails an entry whose card
# does not exist, whose word cannot be typed, or which is sensitive, refused by must-reject.json or missing from the final card.
RECALLJ = [x for f_ in ('recall-accept.json', 'kin-names.json', 'epic-names.json', 'sahasra-names.json') if os.path.exists(HERE + '/curated/' + f_) for x in json.load(open(HERE + '/curated/' + f_, encoding='utf-8'))]      # round 9: + kin-names.json (stream A, same contract); round 11: + epic-names.json (son / daughter names read in the epic and purāṇa texts, DCS)
RECALL_REF = {'AK': 'AK', 'MW': 'MW', 'Apte': 'MW', 'SKD': 'ŚKD', 'VCP': 'VCP', 'DCS': 'DCS', 'course': 'pack:vocab'}
for x_ in RECALLJ:
    src_ = x_.get('source') or {}
    MUSTACC[x_['card']].insert(0, {'sa': x_['word'], 'evidence': 'recall-accept: %s %s "%s"' % (src_.get('dict', ''), src_.get('ref', ''), src_.get('quote', '')), 'recall': x_})
for pid_, v_ in sorted(MUSTJ['prompts'].items()):
    for x in v_.get('accept', []):
        for t in acc_targets(pid_): MUSTACC[t].append(x)
ACC_UNRESOLVED = []; ACC_ADDED = []
CLOSEDJ = json.load(open(HERE + '/curated/closed-lists.json', encoding='utf-8'))['lists'] if os.path.exists(HERE + '/curated/closed-lists.json') else {}
CLOSED_TO = {'nakshatra': ['lore:nakshatra-or-rashi'], 'rashi': ['lore:nakshatra-or-rashi'], 'month': ['lore:month-or-season', 'kind:time'], 'season': ['lore:month-or-season', 'kind:time'],
             'veda': ['lore:sacred-text'], 'mahapurana': ['lore:sacred-text'], 'kanda': ['lore:sacred-text'], 'parvan': ['lore:sacred-text'], 'pandava': ['lore:pandava-or-kaurava', 'lore:mahabharata-character'],
             'kaurava': ['lore:pandava-or-kaurava', 'lore:mahabharata-character'], 'lower_world': ['lore:heaven-hell-world'], 'upper_world': ['lore:heaven-hell-world'], 'direction': ['kind:direction'], 'dikpala': ['lore:deity']}
for ln, spec_ in sorted(CLOSEDJ.items()):
    for it in spec_['items']:
        for x in [it] + it.get('variants', []):
            for t in CLOSED_TO.get(ln, []): MUSTACC[t].append(dict(x, closed=ln))
def printed_source(ev):
    """a curated entry whose evidence names a source that prints this form: an MW headword (by its key), Apte, the Vācaspatyam or the
    Śabdakalpadruma, a DCS lemma, an Amarakośa verse, or a compound of a confirmed member (X-अस्त्रम्, X-पुराणम्, X-काण्डम्, X-पर्व)"""
    mm = re.search(r'MW:([A-Za-z]+)', ev)
    return bool((mm and mw_headword(lk2(mm.group(1)))) or re.search(r'\b(AP|VCP|SKD|DCS|AK):', ev) or re.search(r'compound|-अस्त्रम्|-पुराणम्|-काण्डम्|-पर्व|X-', ev))
def ev_ref(ev):
    if 'AK:' in ev: return 'AK'          # round 4: the curator's verse numbers follow another edition; the reveal shows "Amarakośa" alone
    return 'pack:vocab' if ev.startswith('platform') else 'DP' if ev.startswith('DP') else 'DCS' if ev.startswith('DCS') else 'MW'
CURFIX = {'स्वः': ('svaH', ['x'])}      # svar, an indeclinable (the curated row cited sva "own")
def sl_ends(dv, *ends): return (deva2slp(dv) or '').endswith(ends)
def must_accept(p, mem):
    have = {m['nk'] for m in mem.values()} | {lk2(deva2slp(words[m['w']][1]) or '') for m in mem.values()}
    for x in MUSTACC.get(p['id'], []):
        sa = x['sa']; k = lk2(deva2slp(sa) or ''); ev = x.get('evidence', '')
        if UNTYPABLE.search(sa): ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'cannot be typed on the game keyboard (a vowel letter after a consonant)' + ('; the typable spelling is a member' if k in have else '')}); continue
        if not k or k in have: continue
        if sensitive(sa): ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'sensitive (R5)'}); continue
        if UNTYPABLE.search(sa): ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'cannot be typed on the game keyboard (a vowel letter after a consonant)'}); continue
        if len(aks(sa)) > 14 or aksharas(deva2slp(sa) or '') > 14: ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'longer than 14 akṣaras'}); continue
        if p['kind'] == 'shape' and not T(p['test'], sa, 'mfnx'): ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'does not have the shape the title states (curated entry conflicts with the card)'}); continue
        deep = 500 if x.get('doubt') else 0
        if x.get('recall'):      # v4: a recall-accept entry -- its own stem and gender, rarity as for any member
            r_ = x['recall']; g_ = r_.get('gender') or 'm'; g_ = g_ if set(g_) <= set('mfnx') and g_ else 'm'
            kg_ = sorted(kg for kg in nomIdx.get(k, []) if kg[1] in g_) or sorted(nomIdx.get(k, []))
            ref_ = RECALL_REF.get((r_.get('source') or {}).get('dict'), 'MW')
            rt_ = {'recall', 'curated'}
            if r_.get('hymn'): ref_ = r_['source']['ref']; rt_ = rt_ | {'hymn'}      # round 14: a sahasranāma's name, its locus the hymn's (Mahābhārata 13.135, 13.17; Brahmāṇḍapurāṇa)
            v_ = next((v for v in P['vocab'] if v['sa'] == sa and ' ' not in sa), None)
            if kg_: e_ = OK[kg_[0]]; add_lex(mem, e_, lex_tail_rar(e_), ref_, True, rt_, None, False, x['evidence'], sprim=False)
            elif v_ is not None and not r_.get('hymn'): w_ = word(sa, sa if vocab_gender(v_) == 'x' else (v_['stem'] or sa), vocab_gender(v_), 0, True); mem[w_] = new_member(w_, 299, 'pack:vocab', k, fam=True, famorder=10 ** 5, routes=set(rt_), ev=x['evidence'])      # a hymn's name is never a familiar answer of its card
            else: w_ = word(sa, r_.get('stem') or sa, g_, 0, True); mem[w_] = new_member(w_, 650, ref_, k, routes=set(rt_), ev=x['evidence'], sprim=False)
            have.add(k); ACC_ADDED.append(p['id'] + ' ' + sa + ' (recall-accept)'); continue
        kgs = sorted(nomIdx.get(k, []), key=lambda kg: (-len(OK[kg]['att']), -OK[kg]['n'], kg))      # round 9: one nominative, two genders: the better-attested row (अध्वर्युः m. the priest, not f. his wife)
        v = next((v for v in P['vocab'] if v['sa'] == sa and ' ' not in sa), None)
        if x.get('closed') and not x.get('doubt'):
            e = OK[kgs[0]] if kgs else None
            g0 = e['g'] if e else ('m' if sl_ends(sa, 'aH') else 'n' if sl_ends(sa, 'am') else 'f' if sl_ends(sa, 'A', 'I') else 'm')
            w = lexword(e) if e else word(sa, slp2deva((deva2slp(sa) or '')[:-1]) if sl_ends(sa, 'aH', 'am') else sa, g0, 0, True)
            if words[w][0] != sa and not e: ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'closed-list form differs from its row'}); continue
            mem[w] = new_member(w, 299, 'list:closed', lk2(deva2slp(words[w][0] if e else sa) or ''), cur=5000 + len(mem), routes={'curated'}, lex=(e['k'], e['g']) if e else None, ev='closed list ' + x['closed'] + ': ' + ev)
        elif kgs:
            e = OK[kgs[0]]; nf = len(e['att']); a = aksharas(e['nom'])
            fam = 0.6 * min(1.0, math.log10(1 + e['n']) / 3.3) + 0.25 * min(1.0, (nf - 2) / 4) + 0.15 * (1.0 if a <= 3 else 0.6 if a == 4 else 0.25 if a == 5 else 0.0)
            add_lex(mem, e, max(deep, 300 + round(499 * (1 - fam))), ev_ref(ev), True, {'curated'}, None, False, 'must-accept: ' + ev, sprim=False)
        elif v is not None and p['kind'] != 'verb':
            g = vocab_gender(v); w = word(sa, sa if g == 'x' else (v['stem'] or sa), g, 0, True)
            mem[w] = new_member(w, 299, 'pack:vocab', k, fam=True, famorder=10 ** 5, routes={'curated'}, ev='must-accept (platform word, sense not checked): ' + ev)
        elif p['kind'] == 'verb' or ev.startswith('DP') or '(lat3' in ev:
            if not re.search(r'[tw][ie]$', deva2slp(sa) or '') and p['kind'] == 'verb' and not ev: continue
            w = word(sa, sa, 'x', att(sa) if 'att' in globals() else 0, True)
            mem[w] = new_member(w, max(deep, 300 + round(699 * (1 - min(1.0, math.log10(1 + words[w][3]) / 3.0)))), 'DP' if ev.startswith('DP') else 'DCS', k, routes={'curated'}, ev='must-accept: ' + ev, sprim=False)
        elif printed_source(ev):
            st = (re.search(r'MW:([A-Za-z]+)', ev) or re.search(r'(?:AP|VCP|SKD):([A-Za-z]+)', ev) or re.search(r'DCS:([A-Za-z]+)', ev))
            st = st.group(1) if st else (deva2slp(sa) or '')
            sl0 = deva2slp(sa) or ''
            gs = sorted([g for g in 'mfn' if (lk2(st), g) in LX] or ['m'], key=lambda g: (g != 'm', g))
            byKey = [g for g in 'mfn' if rule_nom(st, g) == sl0]
            # a regular form names its own stem and gender (the cited key may be the compound's member: ऐन्द्रास्त्रम् <- MW:Endra + compound)
            if sa in CURFIX: st, gs = CURFIX[sa]
            elif byKey and lk2(st) != lk2(sl0): gs = byKey[:1]
            elif 'plural' in ev and sl0.endswith('AH'): st, gs = sl0[:-2] + 'a', ['m'] if (lk2(sl0[:-2] + 'a'), 'm') in LX or not (lk2(sl0[:-2] + 'A'), 'f') in LX else ['f']
            elif sl0.endswith('aH') and len(sl0) > 3: st, gs = sl0[:-1], ['m']
            elif sl0.endswith('am') and len(sl0) > 3: st, gs = sl0[:-1], ['n']
            elif sl0[-1:] in ('A', 'I') and (lk2(sl0), 'f') in LX or (sl0[-1:] in ('A', 'I') and not [g for g in 'mn' if (lk2(sl0), g) in LX]): st, gs = sl0, ['f']
            sl = deva2slp(sa) or ''; gs = sorted(gs, key=lambda g: (0 if (rule_nom(st, g) == sl or (g == 'n' and sl.endswith('m')) or (g == 'f' and sl[-1:] in 'AI') or (g == 'm' and sl.endswith('H') and not sl.endswith('AH'))) else 1, g))
            if not gs: ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'MW headword without a known gender', 'evidence': ev}); continue
            if st[-1:] in ('a', 'A', 'I') and rule_nom(st, gs[0]) not in (sl, None) and 'plural' not in ev:
                ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'this form needs a gender the sources do not attest for the word (e.g. a neuter of an adjective)', 'evidence': ev}); continue
            w = word(sa, sa if gs[0] == 'x' else slp2deva(st), gs[0], 0, True)
            mem[w] = new_member(w, max(deep, 650), ev_ref(ev), k, routes={'curated'}, ev='must-accept (form printed by the cited source): ' + ev, sprim=False)
        else:
            ACC_UNRESOLVED.append({'prompt': p['id'], 'sa': sa, 'reason': 'no verified nominative or form in the build sources', 'evidence': ev}); continue
        have.add(k); ACC_ADDED.append(p['id'] + ' ' + sa)
# ---- R2: curated/platform-classes.json places every platform word in the prompts its PRIMARY platform meaning fits, with its platform
# band and headId; a platform head the table does not file under a prompt loses the headId there (and leaves, unless a kośa source
# put it there in another sense). verb-classes.json does the same for verb forms (R8). must-reject.json is applied last (R6).
def cur_json(name, key):
    fn = HERE + '/curated/' + name
    return json.load(open(fn, encoding='utf-8')).get(key, {}) if os.path.exists(fn) else {}
PCLS = cur_json('platform-classes.json', 'words'); VCLS = cur_json('verb-classes.json', 'forms')
MREJ = cur_json('must-reject.json', 'prompts'); MREJ_AL = cur_json('must-reject.json', 'id_aliases')
VOCID = {v['id']: v for v in P['vocab']}; SHID = {sp_['id']: sp_ for sp_ in P['shabda']}; DHID = {d['id']: d for d in P['dhatus']}; PXID = {x['id']: x for x in P['prefixed']}
REJ = dd(set)
for pid_, lst in MREJ.items():
    for x in lst:
        for t in acc_targets(MREJ_AL.get(pid_, pid_)): REJ[t].add(x['sa'])
PLACE_LOG = C(); CONFLICTS = []
def lex_tail_rar(e):
    nf = len(e['att']); a = aksharas(e['nom']); fam = 0.6 * min(1.0, math.log10(1 + e['n']) / 3.3) + 0.25 * min(1.0, (nf - 2) / 4) + 0.15 * (1.0 if a <= 3 else 0.6 if a == 4 else 0.25 if a == 5 else 0.0)
    return 300 + round(499 * (1 - fam))
def platform_place(p, mem):
    if p['kind'] == 'shape': return
    if p['kind'] == 'verb':
        for w in list(mem):
            f = words[w][0]
            if f in VCLS and p['id'] not in VCLS[f]['prompts']: del mem[w]; PLACE_LOG['verb form not of this class (verb-classes.json)'] += 1
        have = {words[w][0] for w in mem}
        for f, x in sorted(VCLS.items()):
            if p['id'] not in x['prompts'] or f in have: continue
            ev = x['evidence']; hid = None; level = 9
            mm = re.match(r'platform:dhatu:(\S+)', ev); mp = re.match(r'platform:prefixed:(\S+)', ev); mv = re.match(r'platform:vocab:(\S+)', ev)
            if mm and mm.group(1) in DHID:
                d = DHID[mm.group(1)]; pada = 'P' if f in d['latP'][:1] else 'A' if f in d['latA'][:1] else None
                if pada: hid = f"dhatu:{d['id']}:lat.{pada}.1.1"; level = d['level']
            elif mp and mp.group(1) in PXID: hid = 'dhatu:prefixed:' + mp.group(1); level = PXID[mp.group(1)]['level']
            elif mv and mv.group(1) in VOCID: hid = 'vocab:' + mv.group(1); level = VOCID[mv.group(1)]['level']
            w = word(f, f, 'x', att(f), True)
            if hid: mem[w] = new_member(w, 0, 'pack:dhatu', lk2(deva2slp(f) or ''), gl=x.get('en'), hid=hid, band=band(level), place=700, routes={'pack'}, ev='verb-classes.json')
            else: mem[w] = new_member(w, max(300, min(999, 300 + round(699 * (1 - min(1.0, math.log10(1 + att(f)) / 3.0))))), 'DP' if ev.startswith('DP') else 'DCS', lk2(deva2slp(f) or ''), routes={'curated'}, ev='verb-classes.json: ' + ev, sprim=False)
            PLACE_LOG['verb form added (verb-classes.json)'] += 1
        return
    for w in list(mem):
        m = mem[w]; nomdv = words[w][0]
        if not m['hid'] or nomdv not in PCLS or p['id'] in PCLS[nomdv]['prompts']: continue
        e = OK.get(m['lex']) if m['lex'] else None
        if 'feed' in m['routes']:
            m.update(hid=None, band=None, emoji=None, rar=299, fam=True); PLACE_LOG['platform headId removed, kept as a member of a class below'] += 1
        elif e and (m['routes'] - {'pack', 'curated', 'feed', 'neuter'}):
            m.update(hid=None, band=None, emoji=None, rar=lex_tail_rar(e)); PLACE_LOG['platform headId removed, kośa sense kept'] += 1
        else: del mem[w]; PLACE_LOG['platform word removed (not this prompt by platform-classes.json)'] += 1
    have = {words[w][0] for w in mem if mem[w]['hid']}
    for nomdv, x in sorted(PCLS.items()):
        if p['id'] not in x['prompts'] or nomdv in have: continue
        pid_ = x['id']
        if pid_.startswith('vocab:') and pid_[6:] in VOCID: add_vocab(mem, VOCID[pid_[6:]]); PLACE_LOG['platform word placed'] += 1
        elif pid_.startswith('shabda:') and pid_[7:] in SHID:
            sp_ = SHID[pid_[7:]]; g = sp_['gender'] if sp_.get('gender') in ('m', 'f', 'n') else 'x'
            w = word(nomdv, nomdv if g == 'x' else sp_['stem'], g, 0, True); old = mem.get(w)
            mem[w] = new_member(w, 0, 'pack:vocab', lk2(deva2slp(nomdv) or ''), gl=sp_.get('en'), hid=f"shabda:{sp_['id']}:1.1", band=band(sp_['level']), place=950, routes={'pack'} | (old['routes'] if old else set()), lex=old['lex'] if old else None)
            PLACE_LOG['platform word placed'] += 1
def must_reject(p, mem):
    rej = REJ.get(p['id'], set())
    for w in [w for w in mem if words[w][0] in rej]:
        if any(x['sa'] == words[w][0] for x in MUSTACC.get(p['id'], [])): CONFLICTS.append(f"{p['id']}: {words[w][0]} is in must-accept AND must-reject (refused)")
        del mem[w]; PLACE_LOG['refused by must-reject.json'] += 1
def spread(lo, hi, i, n): return lo + (round((hi - lo) * i / (n - 1)) if n > 1 else 0)
JEWEL_RULE = {}      # card id -> finish()'s own (base_ok, clean) for that card: the export block at the end hands them to 05b_filters.py
def finish(p, mem, cat, rep):
    # ---- reviewed-familiar lists (second chance: a hand-keyed word confirmed by a keyword in its Monier-Williams article)
    famk = [lk2(x) for x in p.get('fam', [])]
    for i, fk in enumerate(famk):
        hit = [m for m in mem.values() if m['nk'] == fk]
        if not hit:
            rxs = p.get('famkw') or ('|'.join(sorted(w for w in re.findall(r'[a-z]+', (p.get('kw') or '').replace('\\b', ' ')) if len(w) > 2)) if p.get('kw') else None)
            got = None
            if rxs:
                rx = re.compile(rxs)
                for kg in sorted(nomIdx.get(fk, [])):
                    mm = next((rx.search(gl) for gl in mw_glosses().get(kg[0], []) if rx.search(gl)), None)
                    if mm: got = (kg, mm.group(0)); break
            if not got: rep['fam_missing'].append(p['fam'][i] + ('(not a verified word)' if not nomIdx.get(fk) else '(no keyword in MW)' if rxs else '(no keyword rule)')); continue
            e = OK[got[0]]; hit = [add_lex(mem, e, 999, 'MW', True, {'famlist'})]
            evidence.append({'list': 'familiar:' + p['id'], 'stem': slp2deva(e['stem']), 'gender': e['g'], 'nominative': disp(e['nom']), 'nominative_by': '+'.join(e['ns']), 'headword_in': [f for f in FAMS if f in e['att']], 'mw_gloss_keyword': got[1]})
        for m in hit: m['fam'] = True; m['famorder'] = i
    for o in OVR['overrides']:
        if o['prompt'] not in (p['id'], PR.SPLIT_OF.get(p['id'])) and not (o['prompt'] == '*' and o['action'] == 'drop'): continue
        ow = o['word']; ok_ = lk2(ow if ow.isascii() else (deva2slp(ow) or ''))
        for m in [m for m in mem.values() if m['nk'] == ok_]:
            if o['action'] == 'drop': del mem[m['w']]
            elif o['action'] == 'rarity': m['rar'] = o['value']; m['fam'] = False; m['fixed'] = True; m['prim'] = False
    platform_place(p, mem)                                                                                   # R2 / R8
    if p['kind'] != 'shape': must_accept(p, mem)                                                             # R6 (shape cards: before their second pass)
    must_reject(p, mem)
    for w in [w for w in mem if sensitive(words[w][0])]: SENS_REMOVED.append(p['id'] + ' ' + words[w][0]); del mem[w]      # R5
    for w in [w for w in mem if bare_stem(w)]: BARE_REMOVED.append(p['id'] + ' ' + words[w][0]); del mem[w]      # round 4 gate class
    for w in [w for w in mem if len(aks(words[w][0]) or [0] * aksharas(deva2slp(words[w][0]) or '')) > 14]: LONG_REMOVED.append(p['id'] + ' ' + words[w][0]); del mem[w]      # DATA-3: the entry holds 14 akṣaras
    platformize(mem, p)
    lastk = {lk2(x) for x in p.get('last', [])}
    for m in mem.values():
        if m['lex'] and m['lex'][0] in lastk: m['hid'] = None; m['band'] = None
    ck = lk2(p['chip']) if p.get('chip') else None
    heads = [m for m in mem.values() if m['hid']]
    for b, lo, hi in ((0, 0, 99), (100, 100, 139), (200, 200, 239)):
        hb = sorted([m for m in heads if m['band'] == b], key=lambda m: (0 if m['nk'] == ck else 1, 0 if m['emoji'] else 1, m['place'], words[m['w']][0]))
        for i, m in enumerate(hb): m['rar'] = spread(lo, hi, i, len(hb))
    rev = sorted([m for m in mem.values() if not m['hid'] and not m.get('fixed') and (m['fam'] or m['cur'] is not None)], key=lambda m: (m['cur'] if m['cur'] is not None else 10 ** 6, m.get('famorder', 10 ** 6), words[m['w']][0]))
    first, rest = (rev[:12], rev[12:]) if p['kind'] == 'lore' else (rev, [])
    flo_, fhi_ = p.get('famrange', (140, 199))      # round 14: Lalitā's familiar names (Pārvatī's too) rank after Pārvatī's own, so "Filed under" keeps pointing to पार्वती
    for i, m in enumerate(first): m['rar'] = spread(flo_, fhi_, i, len(first))
    for i, m in enumerate(rest): m['rar'] = spread(240, 299, i, len(rest))
    # ---- one spelling once; order
    bykey = {}
    for m in sorted(mem.values(), key=lambda m: (m['rar'], 0 if m['hid'] else 1, words[m['w']][0])):
        sk = AKS.get(words[m['w']][0], {}).get('key', words[m['w']][0])
        if sk not in bykey: bykey[sk] = m
    skey = lambda m: (m['rar'], 0 if m['nk'] == ck else 1, 0 if m['hid'] else 1, -words[m['w']][3], words[m['w']][0])
    ms = sorted(bykey.values(), key=skey)
    chip = None
    if p.get('chip') and ms:
        cm = next((m for m in ms if m['nk'] == ck), None)
        if cm is not None and ms[0] is not cm and not any(m['hid'] and m['band'] == 0 for m in ms):
            cm['rar'] = ms[0]['rar']; ms = sorted(ms, key=skey)
        chip = words[ms[0]['w']][0]
        if cm is None or ms[0] is not cm: rep['chip_note'] = f"configured label {p['chip']} is not member #1; the first member is shown instead"
    for i in range(1, len(ms)):                                   # no ties inside the first 20 (the commoner word in the DCS comes first); never out of order after that
        if i < 20:
            if ms[i]['rar'] <= ms[i - 1]['rar']: ms[i]['rar'] = min(999, ms[i - 1]['rar'] + 1)
        elif ms[i]['rar'] < ms[i - 1]['rar']: ms[i]['rar'] = ms[i - 1]['rar']
    n = len(ms); easy = sum(1 for m in ms if m['rar'] < 200)
    rep.update(n=n, heads=sum(1 for m in ms if m['hid']), easy=easy, first=[f"{words[m['w']][0]}:{m['rar']}{'*' if m['hid'] else ''}" for m in ms[:10]])
    floor = p.get('floor') or (15 if p['kind'] == 'verb' else 20)      # D3: the verb floor is 15; round 8: a names card 12, an Amarakośa synonym card 15
    nprim = sum(1 for m in ms if m['rar'] < 800)
    if p.get('minprim') and nprim < p['minprim']: rep['dropped'] = 'round 8: fewer than %d primary-sense answers (%d)' % (p['minprim'], nprim); return ms, None
    if n < floor or easy < 4:
        rep['dropped'] = ' and '.join(x for x in (('fewer than %d members (%d)' % (floor, n)) if n < floor else '', ('fewer than 4 answers with rarity < 200 (%d)' % easy) if easy < 4 else '') if x)
        return ms, None
    # ---- jewels: a primary sense per its source row, attested in DCS, 3-6 aksharas, not a word with a far more obvious meaning
    EPMAIN = {'lore:mahabharata-character': 'M', 'lore:pandava-or-kaurava': 'M', 'lore:ramayana-character': 'R', 'lore:vanara-or-rakshasa': 'R'}.get(p['id'])
    def epic_ok(m):
        if not EPMAIN or not m['lex']: return True
        ep = (NL.get(m['lex'][0]) or {}).get('ep', {}); r, mm = ep.get('R', 0), ep.get('M', 0)
        return (mm >= 5 and mm >= r) if EPMAIN == 'M' else (r >= 5 and 4 * r >= mm)
    NOJ = {lk2(o['word'] if o['word'].isascii() else (deva2slp(o['word']) or '')) for o in OVR['overrides'] if o['action'] == 'nojewel' and o['prompt'] in ('*', p['id'], PR.SPLIT_OF.get(p['id']))}
    NOJ |= {m_['nk'] for s_ in p.get('nojewelfrom', []) for m_ in BUILTMS.get(s_, [])}      # round 6: kind:flower takes no lotus word as its jewel
    def name_ok(m): return p['kind'] == 'lore' or not m['lex'] or sum(((NL.get(m['lex'][0]) or {}).get('ep') or {}).values()) < 10      # भरद्वाजः the lark is first of all a sage
    JTOK = ({w for w in re.findall(r'[a-z]+', p['gloss'].lower()) if len(w) > 2 and w not in ('name', 'word', 'kind', 'thing', 'used', 'the', 'and', 'for')} | set(kw_alts(p.get('kw'))))
    jdoms = {GROUP_OF.get(c) for c in p.get('ak', [])} & set(DOMAIN_RX)
    def sense_ok(m):
        # round 4: a jewel's FIRST MW sense (or its Amarakośa primary group) is the prompt's sense; no proper names in class prompts
        if p.get('jewelrx'):      # round 5: the DCS name-lemma's first bearer or the first MW sense must pass the card's own test
            k5 = m['lex'][0] if m['lex'] else m['nk']
            return bool(re.search(p['jewelrx'], ((NL.get(k5) or {}).get('en') or '').split(';')[0] + ' | ' + first_sense(k5)))
        if p['kind'] not in ('syn', 'kind') or m['akprim']: return True
        k = m['lex'][0] if m['lex'] else m['nk']; fs = first_sense(k)
        if not fs or (fs.startswith('N. of') and p['kind'] == 'kind'): return False
        if p.get('domrx'): return bool(re.search(p['domrx'], fs, re.I))      # round 5: the class's own first-sense test
        if p['kind'] == 'kind' and jdoms: return domain_ok(k, jdoms)
        return any(re.search(r'\b' + re.escape(t), fs.lower()) for t in JTOK)
    def base_ok(m): return sense_ok(m) and epic_ok(m) and name_ok(m) and m['rar'] < 800 and m['nk'] not in NOJ and not m['hid'] and not m['fam'] and m['cur'] is None and m['sprim'] and words[m['w']][3] > 0 and 3 <= nak(words[m['w']][0]) <= 6
    def clean(m):
        if m['nk'] in vocByKey or m['nk'] in shByKey: return False
        e = OK.get(m['lex']) if m['lex'] else None
        if e is None: return True
        if e['k'] in VOCSTEM: return False                                     # कम्बलम् next to the everyday कम्बलः
        for g2 in 'mfn':                                                      # another gender of the same stem with a meaning of its own
            o = LX.get((e['k'], g2))
            if g2 != e['g'] and o and (o.get('pheads') or o['n'] >= 300): return False
        if e.get('adjtoo') or e.get('adj'): return False
        if m['akprim']: return len(set(e.get('pheads', []))) <= 1
        return not e.get('heads') and e['n'] < 300
    JEWEL_RULE[p['id']] = (base_ok, clean)
    # jewels are tail words: at or above the 80th percentile of the prompt (of its primary-sense members where more than a fifth of the bank is secondary senses)
    # D1: a primary-sense tail member in the rarer half of the prompt's primary-sense tail (rarity 300-799); in a class prompt one with a gloss of its own first
    R16M = {m['w'] for m in ms if m.get('r16') or m['routes'] == {'mw:entry'} or m['nk'] in R17_NK[p['id']]}      # round 16: a word only an MW entry sense brings is an answer, never the prize (D1's median still counts it)
    ms_ = [m for m in ms if m['w'] not in R16M]
    tailp = sorted(m['rar'] for m in ms if 300 <= m['rar'] < 800); thr = tailp[len(tailp) // 2] if tailp else 10 ** 6
    if p['id'] in R5SET and tailp:      # round 5: D1 as content.test.ts reads it: at least half of the other primary-sense members strictly more familiar (a tie at the median is not)
        prim5 = sorted(m['rar'] for m in ms if m['rar'] < 800); need5 = (len(prim5) - 1) // 2
        thr = max(thr, next((r for r in sorted(set(prim5)) if sum(1 for x in prim5 if x < r) >= need5), thr))
    gfirst = p['kind'] == 'kind'
    jkey = lambda m: (0 if (m['gl'] or not gfirst) else 1, -m['rar'], words[m['w']][0])
    cands = sorted([m for m in ms_ if base_ok(m) and m['rar'] >= thr], key=jkey)
    tA = [m['w'] for m in cands if clean(m) and wmeta[m['w']]['ext2']]; tB = [m['w'] for m in cands if clean(m) and m['w'] not in tA]; tC = [m['w'] for m in cands if m['w'] not in tA and m['w'] not in tB]
    lo = 1 if all(nak(words[m['w']][0]) == 1 for m in ms) else 2      # a one-akṣara card has one-akṣara jewels
    tE = [m['w'] for m in sorted(ms_, key=lambda m: (0 if m['sprim'] else 1,) + jkey(m)) if thr <= m['rar'] < 800 and m['nk'] not in NOJ and not m['hid'] and not m['fam'] and m['cur'] is None and lo <= nak(words[m['w']][0]) <= 6]
    tD = [m['w'] for m in sorted(ms_, key=lambda m: (0 if m['sprim'] else 1,) + jkey(m)) if thr <= m['rar'] < 800 and sense_ok(m) and m['nk'] not in NOJ and not m['hid'] and not m['fam'] and m['cur'] is None and lo <= nak(words[m['w']][0]) <= 6 and m['w'] not in tA + tB + tC]
    last = ms_[int(0.8 * (len(ms_) - 1)):]                                 # closed lists where every member is head: the least familiar fifth, the rarest word in the corpus first
    tF = [] if tailp else [m['w'] for m in sorted(last, key=lambda m: (0 if 3 <= nak(words[m['w']][0]) <= 6 or p['kind'] == 'verb' else 1, words[m['w']][3], -m['rar'], words[m['w']][0])) if m['nk'] not in NOJ]
    u100 = sum(1 for m in ms if m['rar'] < 100)
    cat.append({'id': p['id'], 'kind': p['kind'], 'title': p['title'], 'label': PR.label_of(p), 'group': getattr(PR, 'GROUPS', {}).get(p['id'], p['id']), 'chip': chip, 'gloss': prompt_gloss(p['gloss']), 'daily': bool(p.get('daily', True)) and not (u100 < 3 and easy < 4),
                'members': [[m['w'], int(m['rar']), REF(m['ref']), GL(m['gl']), m['hid']] for m in ms], 'jewels': [], '_jc': (tA, tB, tC, tD, tF, tE), '_r16': R16M})
    return ms, cat[-1]
# ------------------------------------------------------------------ lore helpers
RY = []
for fn in sorted(glob.glob(os.path.dirname(os.path.dirname(KDIR)) + '/ramayana-yatra/content/names*.json')):
    for x in json.load(open(fn, encoding='utf-8'))['names']: RY.append(dict(x, file=os.path.basename(fn)))
RYSA = {x['sa'] for x in RY}
CLUSTER = re.compile(r'[^aAiIuUfFxXeEoOMH][^aAiIuUfFxXeEoOMH]$')
COMPOUND_TAIL = (('kARqa', 'n'), ('purARa', 'n'), ('parvan', 'n'), ('astra', 'n'), ('upanizad', 'f'), ('loka', 'm'), ('Acala', 'm'))
def member_ok(x):
    for v in (x, x[:-1] + 'a' if x.endswith(('A', 'o')) else None, x + 'n', x + 'a'):
        if v and (mw_headword(lk2(v)) or any((lk2(v), gg) in LX and ({'mw', 'skd', 'ap90', 'vcp'} & set(LX[(lk2(v), gg)]['att'])) for gg in 'mfn')): return v
    return None
def compound(stem, g):
    """round 3: X-काण्डम्, X-पुराणम्, X-पर्व, X-अस्त्रम्, X-उपनिषत्, X-लोकः count as confirmed when X is a confirmed headword (review systemic cause 1)"""
    for tail, tg in COMPOUND_TAIL:
        if stem.endswith(tail) and len(stem) > len(tail) + 1 and g == tg:
            first = member_ok(stem[:-len(tail)])
            nom = stem[:-1] + 't' if tail == 'upanizad' else rule_nom(stem, g)
            if first and nom: return first, nom
    return None
def xref_glosses(k):
    """MW glosses of the word and of the word an MW "= X" cross-reference points to (agastya "= agasti")"""
    out = list(mw_glosses().get(k, []))
    for gl in list(out):
        mm = re.match(r'^(?:\([^)]*\)\s*)?=\s*\{([^}]+)\}', gl)                 # "(3, 4) = {aga/sti}": accents and braces as MW prints them
        if mm: out += mw_glosses().get(lk2(re.sub(r'[^A-Za-z]', '', mm.group(1))), [])
    return out
def confirm(stem, g, spec, listname, pl=False):
    k = lk2(stem); e = LX.get((k, g)); why = None; nom = None; how = None
    cp = compound(stem, g) if (spec.get('closed') or spec.get('compound')) and (e is None or not e['ok']) else None
    if cp:
        e = {'k': k, 'g': g, 'stem': stem, 'n': (e or {}).get('n', 0), 'ns': ['rule', 'compound'], 'att': ['compound:' + cp[0]], 'ep': (e or {}).get('ep', {}), 'ok': True}
        evidence.append({'list': listname, 'stem': slp2deva(stem), 'gender': g, 'nominative': disp(cp[1]), 'nominative_by': 'rule; a compound of the confirmed headword ' + slp2deva(cp[0]), 'headword_in': [], 'closed_list': True})
        return e, cp[1]
    if e is None or not ({'mw', 'skd', 'ap90', 'vcp'} & set(e['att'])): why = 'not a dictionary headword with this gender'
    elif e['ok']: nom = e['nom']; how = '+'.join(e['ns'])
    elif 'mw' in e['att'] and rule_nom(stem, g): nom = rule_nom(stem, g); how = 'rule (regular vowel stem) + MW headword'
    elif e.get('nom') and disp(e['nom']) in RYSA and (e.get('nsc') or 0) >= 20 and not CLUSTER.search(e['nom']): nom = e['nom']; how = 'printed as a nominative in ramayana-yatra/content/names*.json + annotated as nominative singular in DCS (%d)' % e['nsc']
    elif e.get('nom') and disp(e['nom']) in RYSA and 'rule' in e['ns'] and e['n'] >= 20 and not CLUSTER.search(e['nom']): nom = e['nom']; how = 'regular -mat/-vat nominative (-mān/-vān) + printed as a nominative in ramayana-yatra/content/names*.json'
    else: why = 'consonant stem: no source in the clones prints its nominative'
    ep = (NL.get(k) or {}).get('ep', {}); lep = e['ep'] if e else {}
    epkw = spec.get('epkw'); epmw = next((mm.group(0) for gl in mw_glosses().get(k, []) for mm in [re.search(epkw, gl)] if mm), None) if epkw else None
    if pl and nom: nom = nom + 'H' if nom.endswith('A') else nom; how = (how or '') + '; plural citation as AK prints it'
    if spec.get('closed'): spec = {k_: v_ for k_, v_ in spec.items() if k_ not in ('kw', 'epic', 'epkw')}      # a closed canonical set: the list is the membership, the machine checks headword + nominative
    if not why and spec.get('epic') and not (any(ep.get(x, 0) >= 1 for x in spec['epic']) or any(lep.get(x, 0) >= 10 for x in spec['epic']) or (epmw and any(lep.get(x, 0) >= 3 for x in spec['epic']))): why = 'not attested as a name in DCS ' + '/'.join(spec['epic'])
    matched = None
    if not why and spec.get('kw'):
        rx = re.compile(spec['kw'])
        for gl in xref_glosses(k):
            mm = rx.search(gl)
            if mm: matched = mm.group(0); break
        if matched is None and not (spec.get('epic') and any(ep.get(x, 0) >= 3 for x in spec['epic'])): why = 'no gloss evidence for the list in Monier-Williams'
    if why: unconfirmed.append({'list': listname, 'stem': slp2deva(stem), 'gender': g, 'reason': why}); return None
    evidence.append({'list': listname, 'stem': slp2deva(stem), 'gender': g, 'nominative': disp(nom), 'nominative_by': how, 'headword_in': [f for f in FAMS if f in e['att']], 'dcs_name_lemma': {x: ep[x] for x in sorted(ep) if ep[x]}, 'dcs_lemma_in_epic': {x: lep[x] for x in sorted(lep) if lep[x]}, 'mw_gloss_keyword': matched})
    return e, nom
def ry_rows(prefixes):
    out = []
    for x in RY:
        pre = x['id'].split('.')[0]
        if pre not in prefixes: continue
        s = deva2slp(x['sa'])
        if not s: continue
        cands = [(lk2(s), g) for g in 'mfn' if (lk2(s), g) in LX] + list(nomIdxAll.get(lk2(s), []))
        good = []
        for kg in cands:
            e = LX[kg]
            if e['ok']: good.append((0, -e['n'], kg, e['nom'], '+'.join(e['ns'])))
            elif 'mw' in e['att'] and rule_nom(e['stem'], kg[1]): good.append((1, -e['n'], kg, rule_nom(e['stem'], kg[1]), 'rule + MW headword'))
            elif e.get('nom') and disp(e['nom']) == x['sa'] and ((e.get('nsc') or 0) >= 20 or ('rule' in e['ns'] and e['n'] >= 20)) and 'mw' in e['att'] and not CLUSTER.search(e['nom']): good.append((2, -e['n'], kg, e['nom'], 'printed in the names file + ' + ('DCS nominative (%d)' % e['nsc'] if (e.get('nsc') or 0) >= 20 else 'regular -mat/-vat nominative')))
        if not good: unconfirmed.append({'list': 'ramayana-yatra:' + pre, 'stem': x['sa'], 'gender': '?', 'reason': 'no verified dictionary entry for this form'}); continue
        good.sort(); _, _, kg, nom, how = good[0]
        out.append((x, LX[kg], nom, (NL.get(kg[0]) or {}).get('ep', {}), how))
    return out
NAMEKW = {'rel': re.compile(r'son|daughter|wife|brother|sister|father|mother|king|prince|princess|warrior|hero|queen|a man|a woman|Pāṇḍ|Kuru|Yādava|Kaurava'), 'king': re.compile(r'king|prince|ruler|a man|son of'), 'rishi': re.compile(r'Ṛṣi|ṛṣi|sage|Muni|teacher|author|seer|ascetic|Brahman|priest'), 'rakshasa': re.compile(r'Rākṣas|Rakṣas|demon'), 'asura': re.compile(r'Asura|Daitya|Dānava|demon'), 'monkey': re.compile(r'monkey|ape|Vānara'),
          'naga': re.compile(r'Nāga|serpent|snake'), 'apsaras': re.compile(r'Apsaras|nymph'), 'town': re.compile(r'town|city|capital|residence'), 'country': re.compile(r'country|people|tribe|kingdom|region|district|inhabitant'), 'weaponname': re.compile(r'weapon|sword|bow|missile|arrow|discus|club|conch')}
NAMEKW['tirtha'] = re.compile(r'Tīrtha|Tirtha|pilgrimage|sacred bathing|bathing-place|holy place')      # round 5: lore:tirtha (MW 'N. of a Tīrtha' x DCS)
# ------------------------------------------------------------------ build
catalog = []; reports = []; reads = dd(list)
ROWINFO = {}; BUILTMS = {}; R5ROW = {}
def close(p, mem, rep, mixf):
    ms, c = finish(p, mem, catalog, rep); rep['mix'] = mixf(ms); reports.append(rep)
    if c: BUILTMS[p['id']] = ms
    if c:
        for m in ms:
            info = (R5ROW if p['id'] in R5SET else ROWINFO).setdefault(m['w'], {'ref': m['ref'], 'lex': m['lex'], 'hid': None})      # round 5
            if m['hid'] and not info['hid']: info.update(hid=m['hid'], band=m['band'], emoji=m['emoji'], place=m['place'], gl=m['gl'])
        for m in ms:
            if m['hid'] or m['fam'] or m['cur'] is not None: continue
            for r in m['routes']: reads[r].append((p['id'], words[m['w']][0], m['rar'], m['ev'], '+'.join(sorted(m['routes']))))
mix_routes = lambda ms: dict(sorted(C(kind_of(r) for m in ms for r in (m['routes'] or {'pack'})).items()))
ANIMATE = {'kind:animal', 'kind:bird', 'kind:reptile', 'kind:insect', 'kind:water-creature', 'kind:celestial-being', 'kind:priest-or-scholar', 'kind:ruler-or-officer', 'kind:relative', 'kind:trade-or-craft'}
removed_names = []
CHIPK = {lk2(p['chip']) for p in PR.SYN + PR.KIND + PR.LOREP if p.get('chip') and p['id'] not in R5SET}      # round 5: as in round 4
LOREK = {lk2(it.split(':')[0]) for spec in PR.LORE.values() if not spec.get('r5') for it in spec['items'].split()}      # भरतः 'fire': first of all a name
# a word on a hand-keyed NAME list is a name in the class prompt that the list shadows (वासुकिः, कम्बलः among the reptiles; सुग्रीवः among the animals)
NAME_LISTS = {'kind:reptile': ['naga-apsaras', 'naga'], 'kind:insect': ['naga-apsaras'], 'kind:animal': ['vanara-rakshasa', 'vanara', 'rakshasa', 'ramayana', 'mbh'], 'kind:bird': ['ramayana', 'mbh'], 'kind:priest-or-scholar': ['sage', 'ramayana', 'mbh'],
              'kind:celestial-being': ['naga-apsaras', 'naga', 'apsaras', 'deity', 'vanara-rakshasa', 'vanara', 'rakshasa', 'ramayana', 'mbh'], 'kind:ruler-or-officer': ['ramayana', 'mbh', 'pandava', 'kaurava']}
NAMEK = {pid: {lk2(it.split(':')[0]) for ln in lists if ln in PR.LORE for it in PR.LORE[ln]['items'].split()} for pid, lists in NAME_LISTS.items()}
PROPER_HEADS = {'SezaH', 'vAsukiH', 'takzakaH', 'garuqaH', 'aruRaH', 'kuberaH', 'ErAvataH', 'uccEHSravAH', 'SukrAcAryaH', 'bfhaspatiH', 'nAradaH', 'mAtaliH', 'budDaH', 'SAkyamuniH', 'nalakUbaraH', 'sanatkumAraH', 'vyAsaH', 'vAlmIkiH', 'agastyaH', 'rAhuH_x'}
def nameonly(k, e):
    # a name and nothing else: the DCS knows the lemma only as "name of ..." (not of a class or a kind) AND every Monier-Williams sense of the stem is "N. of ..."
    nl = NL.get(k); gls = mw_glosses().get(k, [])
    if not nl or not gls or nl.get('n', 0) < 0.8 * max(1, e['n']): return False
    segs = [x.strip().lower() for x in nl['en'].split(';') if x.strip()]
    return all(x.startswith('name of') and not re.search(r'class|kind|species|sort|tribe|caste|people', x) for x in segs) and all(g.startswith('N. of') for g in gls)
ONE_BEING = ('vishnu', 'shiva', 'parvati', 'lalita', 'lakshmi', 'sarasvati', 'brahma', 'indra', 'kartikeya', 'ganesha', 'kama', 'yama', 'kubera', 'varuna', 'garuda', 'krishna', 'balarama', 'rama', 'arjuna', 'ganga', 'buddha', 'epic-hero')
BEING_HEADS = {h for p in PR.SYN if p['id'].split(':')[1] in ONE_BEING for h in p.get('heads', [])}      # a name of Kubera is an answer of syn:yama-kubera-varuna, not a kind of celestial being
def head_proper(h): return 'nAma' in h or 'diggaj' in h or h in PROPER_HEADS or h in BEING_HEADS or any(nameonly(kg[0], OK[kg]) for kg in nomIdx.get(lk2(h), []))
def proper_only(kg, e, rec):
    """True when the only sense that puts the word in this class prompt is a proper-name sense (वासुकिः is a named nāga, not a kind of reptile). Names belong to the lore prompts."""
    if nameonly(kg[0], e): return True
    tests = []
    for r in rec['routes']:
        ev = rec['ev'].get(r) or ''
        if r == 'ak': tests.append(bool(rec['heads']) and all(head_proper(h) for h in rec['heads']))
        elif r.startswith('mw'): tests.append(bool(re.match(r'N\. of|the \w+ [A-ZĀĪŪṚŚṢ]', ev)))
        elif r.startswith('sb'):
            if not re.fullmatch(r'[A-ZĀĪŪṚŚṢ]\S+', ev): tests.append(False)      # a one-word capitalised label may be a species or a name: it decides nothing
        else: tests.append(False)
    return bool(tests) and all(tests)
def semantic_members(p, grp, river_like=False):
    bank = Bank(); collect(bank, p)
    vtk = {lk2(deva2slp(v['sa']) or '') for v in vt_hits(p).values()} if p['kind'] == 'syn' else set()
    if p['kind'] == 'kind': veto(bank, p)
    mem = {}
    for kg in sorted(bank.m):
        rec = bank.m[kg]; e0 = OK[kg]
        if sensitive(disp(e0['nom'])): SENS_REMOVED.append(p['id'] + ' ' + disp(e0['nom'])); continue                         # R5
        for r_ in sorted(rec['routes']):
            why = None
            if kind_of(r_) == 'mw' and rec['Lr'].get(r_) and not rec['akprim']: why = 'MW sense known to lexicographers only (L.)'        # R3
            elif kind_of(r_) == 'sb' and (action_noun(e0) or nameonly(kg[0], e0)): why = 'DCS sense tree: an action noun or a proper name'
            elif kind_of(r_) in ('skd', 'vcp') and not mw_headword(kg[0]): why = 'Śabdakalpadruma/Vācaspatyam synonym of a word MW does not have'
            if why: rec['routes'].discard(r_); rec['akprim'] = rec['akprim'] and 'ak' in rec['routes']
            if why and not rec['routes']: JUNK[why] += 1
        if not rec['routes']: continue
        if rec['routes'] == {'aksec'}: JUNK['Amarakośa section only (no is-a evidence)'] += 1
        skdonly = kind_of(next(iter(rec['routes']))) in ('skd', 'vcp') and len({kind_of(r_) for r_ in rec['routes']}) == 1 and p['kind'] == 'syn'
        if skdonly: rec['prim'] = False      # R4: a Śabdakalpadruma/Vācaspatyam synonym alone is a secondary answer, never a jewel
        doms = {GROUP_OF.get(c) for c in p.get('ak', [])} & set(DOMAIN_RX)
        fs5 = first_sense(kg[0]) if p.get('domrx') else ''
        if fs5 and not re.search(p['domrx'], fs5, re.I):      # round 5: a class whose members' FIRST MW sense must name it (a fish, a deer, a spice)
            if p.get('domstrict') or {kind_of(r_) for r_ in rec['routes']} <= {'sb'}: JUNK['first MW sense is not the class (round 5)'] += 1; continue
            rec['prim'] = False; rec['akprim'] = False; rec['_deep'] = True
        if p['kind'] == 'kind' and doms and not domain_ok(kg[0], doms):
            if {kind_of(r_) for r_ in rec['routes']} <= {'sb'}: JUNK['DCS class row whose first MW sense is another thing'] += 1; continue      # round 4: वधूः, रघुः as animals
            rec['prim'] = False; rec['akprim'] = False; rec['_deep'] = True
        if not accepted(rec) and not dominant(e0, rec, grp): continue
        if river_like and rec['heads'] and rec['heads'] <= {'nadI', 'parvataH'}: continue
        if river_like and {kind_of(r) for r in rec['routes']} <= {'mw'} and not rec['prim'] and not (NL.get(kg[0]) or {}).get('en', '').startswith('name of'): continue      # round 3: करीषः, महानसः, शिवा
        if p['id'] in ANIMATE and ((kg[0] in NAMEK.get(p['id'], ()) and (not rec['akprim'] or (bool(rec['heads']) and all(head_proper(h) for h in rec['heads'])))) or proper_only(kg, OK[kg], rec)): removed_names.append(p['id'].split(':')[1] + ' ' + disp(OK[kg]['nom'])); continue      # खरः the donkey stays: its own Amarakośa row is a common noun
        if aksharas(OK[kg]['nom']) < 2 and not rec['akprim']: continue                         # one-letter words of the ekākṣara lexicons (च = moon) are not answers     # a word FOR river is not a river
        e = OK[kg]; rar, prim = tail_rarity(e, rec, grp, p['kind'] == 'kind'); gl = None
        if 'ak' in rec['routes'] and rec['routes'] <= {'ak', 'mw:entry'} and rec['heads'] <= set(getattr(PR, 'R17_HEADS', {}).get(p['id'], ())): R17_NK[p['id']].add(lk2(e['nom']))      # round 17: a word only a newly linked Amarakośa set brings
        if rec.get('_deep') or skdonly: rar = max(rar, 800 + min(199, max(0, rar - 300) * 199 // 699)); prim = False      # round 4: ≥ 800 (first MW sense is not the class; or a dictionary synonym alone)
        if p['kind'] == 'kind':
            for h in sorted(amPrimaryHeads.get(kg, ())):
                if h in SYNLAB and (h in rec['heads'] or len(amPrimaryHeads[kg]) == 1): gl = SYNLAB[h]; break
        if p['kind'] == 'kind' and gl is None:
            for h in sorted(set(amPrimaryHeads.get(kg, ())) & set(rec['heads'])):       # the synonym head of its own Amarakośa row, when that head is itself a verified word
                if '_' not in h and lk2(h) != lk2(e['nom']) and nomIdx.get(lk2(h)): gl = '= ' + disp(h); break
        if p['kind'] == 'syn' and rar < 800:
            nkq = lk2(e['nom'])
            if (nkq in vocByKey and nkq not in vtk) or ((nkq in CHIPK or e['k'] in LOREK) and nkq != lk2(p.get('chip') or '') and not rec['akprim']):      # माता 'cow', विष्णुः 'fire': correct, but not what the word first means
                rar = 800 + round((rar - 300) * 199 / 499); prim = False
        add_lex(mem, e, rar, 'MW' if skdonly else best_ref(rec), prim, rec['routes'], gl, rec['akprim'], ' | '.join(f'{r}={v}' for r, v in sorted(rec['ev'].items())), sprim=rec['prim'])
    return mem
KINDBUILT = []
for p in PR.SYN + PR.KIND:
    rep = {'id': p['id'], 'fam_missing': []}; grp = None
    for c in list(p.get('ak', [])) + ['syn:' + h for h in p.get('heads', [])]: grp = grp or GROUP_OF.get(c)
    mem = semantic_members(p, grp)
    for v in vt_hits(p).values(): add_vocab(mem, v)
    if p['kind'] == 'kind': KINDBUILT.append((p, mem, rep)); continue
    close(p, mem, rep, mix_routes)
LOREBUILT = []
for p in PR.LOREP:
    rep = {'id': p['id'], 'fam_missing': []}
    mem = semantic_members(p, {'lore:river': 'river', 'lore:mountain': 'mountain'}.get(p['id']), river_like=p['id'] in ('lore:river', 'lore:mountain'))
    for pid, epics in p.get('names', []):
        target = None
        if pid.startswith('rel:'): pid, target = 'rel', pid[4:]
        for x in LJ['names']:
            if x['p'] != pid or (x['k'], x['g']) not in OK or (x['k'], x['g']) in R5_FIRST: continue      # round 5: a word a round-5 synonym card added is no name here
            if target and not (x['rel'] and x['rel'][0] == 'son' and x['rel'][1].replace('-', '') == target): continue
            nl = NL.get(x['k'])
            if p.get('namerx') and not (nl and re.search(p['namerx'], nl['en'].split(';')[0])): continue      # round 5: the card's own first-bearer test
            if nl and not NAMEKW[pid].search(nl['en'].split(';')[0]):        # round 3: the FIRST bearer the DCS names must be of that kind (पराशरः is a sage before he is a nāga)
                if pid in ('naga', 'apsaras') and NAMEKW[pid].search(nl['en']): deepname = True       # round 4: a lesser nāga/apsaras of a common name (अश्वतरः, कम्बलः) stays, deep
                else: continue
            lesser = pid in ('naga', 'apsaras'); deepname = False
            if epics and not (nl and sum(nl['ep'].get(z, 0) for z in epics) >= (1 if lesser else 3)) and not (lesser and not nl): continue
            if lesser and not nl and x.get('rank') != 0: deepname = True                       # round 4: अश्वतरः, कम्बलः — a nāga only in a later MW sense: accepted deep
            e = OK[(x['k'], x['g'])]; f = sum(nl['ep'].get(z, 0) for z in epics) if (nl and epics) else e['n']
            fam = 0.7 * min(1.0, math.log10(1 + f) / 3.0) + 0.3 * min(1.0, (len(e['att']) - 2) / 4)
            add_lex(mem, e, max(800 if deepname else 300, min(999, (800 if deepname else 330) + round((199 if deepname else 669) * (1 - fam)))), ('DCS ' + {'R': 'Rāmāyaṇa', 'M': 'Mahābhārata'}.get(max(epics, key=lambda z: (nl['ep'].get(z, 0) if nl else 0, z)), 'epics')) if epics else 'MW', True, {'mwn:' + pid}, None, False, x['ev'] + ' || DCS: ' + (nl['en'] if nl else ''), sprim=(x.get('rank') == 0))
    if p.get('deityheads'):
        for h, info in sorted(HINFO.items()):
            if info['jati'] in ('devatA', 'ISvaraH') and info['varga'] == 'svargavargaH':
                for kg in nomIdx.get(lk2(h), []):
                    if h in amPrimaryHeads.get(kg, ()): add_lex(mem, OK[kg], tail_rarity(OK[kg], {'prim': True, 'routes': {'ak'}, 'cnt': 0, 'L': False}, None)[0], 'AK', True, {'akhead'}, None, True, 'head=' + h)
    if p.get('monthseason'):
        for h in sorted(HINFO):
            if h.endswith('mAsaH') or h.endswith('ftuH'):
                for s in byCls.get(('syn:' + h, 'ak'), []):
                    if not s.get('nan'): add_lex(mem, OK[(s['k'], s['g'])], tail_rarity(OK[(s['k'], s['g'])], {'prim': True, 'routes': {'ak'}, 'cnt': 0, 'L': False}, None)[0], s['ref'], True, {'ak'}, None, True, 'head=' + h)
    for v in vt_hits(p).values(): add_vocab(mem, v)
    order = 0
    for ln in p.get('lists', []):
        spec = PR.LORE[ln]
        for it in spec['items'].split():
            parts = it.split(':'); stem, g = parts[0], parts[1]; got = confirm(stem, g, spec, ln, pl=len(parts) > 2 and parts[2] == 'pl')
            if not got: continue
            e, nom = got; w = word(disp(nom), disp(e['stem']), e['g'], e['n'], len(set(e['ns']) - {'rule'}) >= 2); old = mem.get(w)
            lead, last = p.get('lead', []), p.get('last', [])
            cur = (-100 + lead.index(stem)) if stem in lead else (9000 + last.index(stem)) if stem in last else order
            if old is None or old['cur'] is None:
                mem[w] = new_member(w, 299, 'list:' + ln, lk2(nom), cur=cur, routes={'list'} | (old['routes'] if old else set()), lex=(e['k'], e['g']), hid=old['hid'] if old else None, band=old['band'] if old else None, gl=spec.get('gloss') or (old['gl'] if old else None), emoji=old['emoji'] if old else None, place=old['place'] if old else 900); order += 1
    for x, e, nom, ep, how in ry_rows(set(p.get('ry', []))):
        pre = x['id'].split('.')[0]
        if not ep.get('R'): unconfirmed.append({'list': 'ramayana-yatra:' + pre, 'stem': x['sa'], 'gender': e['g'], 'reason': 'not attested as a name in the DCS Rāmāyaṇa (a common noun in that game)'}); continue
        w = word(disp(nom), disp(e['stem']), e['g'], e['n'], len(set(e['ns']) - {'rule'}) >= 2); old = mem.get(w)
        evidence.append({'list': 'ramayana-yatra:' + x['id'], 'stem': x['sa'], 'gender': e['g'], 'nominative': disp(nom), 'nominative_by': how, 'headword_in': [f for f in FAMS if f in e['att']], 'dcs_name_lemma': {z: ep[z] for z in sorted(ep) if ep[z]}, 'copied_from': 'ramayana-yatra/content/' + x['file']})
        rgl = None if pre == 'place' else x['en']      # round 3: the place files hold scene titles ("Gate of Laṅkā"), not glosses
        if old is not None and old['cur'] is not None:
            if not old['gl']: old['gl'] = rgl
            continue
        mem[w] = new_member(w, 299, 'ramayana-yatra', lk2(nom), cur=1000 + (10000 - min(9999, max(sum(ep.values()), sum(e['ep'].values())))), gl=rgl, routes={'list'} | (old['routes'] if old else set()), lex=(e['k'], e['g']))
    if p.get('excl'):      # round 5: a word on one of these hand-keyed lists enters this card only through its own list
        EXK = {lk2(it.split(':')[0]) for ln in p['excl'] for it in PR.LORE[ln]['items'].split()}
        for w in [w for w in mem if mem[w]['cur'] is None and mem[w]['lex'] and mem[w]['lex'][0] in EXK]: removed_names.append('r5-excl ' + p['id'] + ' ' + words[w][0]); del mem[w]
    LOREBUILT.append((p, mem, rep))
# round 3: a character prompt holds every member of the person prompts (vānaras, rākṣasas, sages, nāgas, apsarases, Pāṇḍavas and
# Kauravas) that is attested in that epic: a hand-keyed item by the test of confirm() for that epic, any other name by a DCS name-lemma
# counted at least 3 times there. A hand-keyed item keeps the reviewed band (240-299); a tail name keeps its tail rarity.
INHERIT = {'lore:ramayana-character': ('R', ('lore:vanara-or-rakshasa', 'lore:sage', 'lore:naga', 'lore:apsaras')), 'lore:mahabharata-character': ('M', ('lore:pandava-or-kaurava', 'lore:vanara-or-rakshasa', 'lore:sage', 'lore:naga', 'lore:apsaras'))}
def epic_member(m, ep):
    # the name is used at least 3 times in that epic (a DCS name-lemma); a hand-keyed item may also pass by its lemma (10 times there)
    if m['ref'] == 'ramayana-yatra': return ep == 'R'
    if not m['lex']: return False
    nl = (NL.get(m['lex'][0]) or {}).get('ep', {}); lep = (LX.get(m['lex']) or {}).get('ep', {})
    return nl.get(ep, 0) >= 3 or (m['cur'] is not None and lep.get(ep, 0) >= 10)
BUILT_LORE = {p['id']: mem for p, mem, rep in LOREBUILT}; inherited = []
for tid, (ep, sources) in INHERIT.items():
    if tid not in BUILT_LORE: continue
    tmem = BUILT_LORE[tid]; order = 2000
    for sid in sources:
        for w in sorted(BUILT_LORE.get(sid, {})):
            m = BUILT_LORE[sid][w]
            if w in tmem or m['hid'] or not epic_member(m, ep): continue
            if m['cur'] is not None: tmem[w] = new_member(w, 299, m['ref'], m['nk'], cur=order, routes={'inherit'}, lex=m['lex'], gl=m['gl']); order += 1
            else: tmem[w] = new_member(w, m['rar'], m['ref'], m['nk'], prim=m['prim'], sprim=m['sprim'], routes={'inherit'}, lex=m['lex'], gl=m['gl'], ev='from ' + sid)
            inherited.append(f"{tid} <- {sid}: {words[w][0]}")
# R1: feeds by hierarchy (prompts.py FEEDS): a synonym prompt's primary members (built, rarity < 800) and a lore prompt's hand-keyed
# and confirmed members join the class above them; a member keeps the familiarity it had where it came from
fed = []
def feed(tmem, sid, src_members):
    for m in src_members:
        w = m['w']
        if w in tmem:                                  # already there (often as a platform head): remember that a class below vouches for it
            if m['rar'] < 300: tmem[w]['routes'].add('feed')
            continue
        if m['rar'] >= 800 or sensitive(words[w][0]): continue
        nm = new_member(w, m['rar'], m['ref'], m['nk'], prim=m['prim'], sprim=m['sprim'], routes={'feed'}, lex=m['lex'], gl=m['gl'] or PR_GLOSS.get(sid), ev='from ' + sid, r16=bool(m.get('r16') or m['routes'] == {'mw:entry'} or m['nk'] in R17_NK[sid]))
        if m['rar'] < 300: nm['rar'] = 299 if not m['hid'] else m['rar']; nm['fam'] = bool(m.get('fam')) or m['cur'] is not None or bool(m['hid'])
        tmem[w] = nm; fed.append(f"{sid} -> {words[w][0]}")
PR_GLOSS = {p['id']: p['gloss'] for p in PR.SYN + PR.LOREP}
KMEM = {p['id']: mem for p, mem, rep in KINDBUILT}
for tid, sources in sorted(PR.FEEDS.items()):
    tmem = KMEM.get(tid) or BUILT_LORE.get(tid)
    if tmem is None: continue
    for sid in sources:
        if sid in BUILTMS: feed(tmem, sid, [m for m in BUILTMS[sid] if tid not in PR.FEED_HEADS_ONLY or m['rar'] < 300])
        elif sid in BUILT_LORE: feed(tmem, sid, [m for m in BUILT_LORE[sid].values() if (m['cur'] is not None or m['rar'] < 800) and (sid not in getattr(PR, 'FEED_LORE_HEADS', ()) or m['rar'] < 300)])      # round 9: lore:sage gives the priest card its reviewed names only
        elif sid in KMEM and sid != tid: feed(tmem, sid, [KMEM[sid][w] for w in sorted(KMEM[sid])])
# R8: a colour word is also a neuter noun where the sources list the neuter (नीलम्, श्वेतम्, रक्तम्)
if 'kind:colour' in KMEM:
    cm = KMEM['kind:colour']
    for w in sorted(cm):
        m = cm[w]; k = lk2(deva2slp(words[w][1]) or '')
        if 'm' not in wmeta[w]['g'] or (k, 'n') not in OK: continue
        e = OK[(k, 'n')]; w2 = lexword(e)
        if w2 in cm or sensitive(words[w2][0]): continue
        cm[w2] = new_member(w2, m['rar'] + 1 if not m['hid'] else 299, m['ref'], lk2(e['nom']), prim=m['prim'], sprim=False, routes={'neuter'}, lex=(e['k'], e['g']), gl=m['gl'] or 'a colour', fam=bool(m['hid'] or m['fam']), ev='neuter of ' + words[w][0])
        fed.append('colour neuter -> ' + words[w2][0])
FLOWER_RX = re.compile(r'\b(flowers?|blossoms?)\b')
if 'kind:flower-or-creeper' in KMEM:
    tmem = KMEM['kind:flower-or-creeper']
    for sid in ('kind:tree', 'kind:herb-or-grass', 'kind:plant'):
        feed(tmem, sid, [KMEM[sid][w] for w in sorted(KMEM.get(sid, {})) if KMEM[sid][w]['lex'] and FLOWER_RX.search(first_sense(KMEM[sid][w]['lex'][0]))])
for p, mem, rep in KINDBUILT:      # round 5: a sub-card takes the members of a class card whose first MW sense (platform word: its gloss) names the narrower class
    if not p.get('subof'): continue
    src5 = KMEM.get(p['subof']) or {}; rx5 = re.compile(p['subrx'], re.I)
    feed(mem, p['subof'], [src5[w] for w in sorted(src5) if rx5.search((src5[w]['gl'] or '') if (src5[w]['hid'] or not src5[w]['lex']) else first_sense(src5[w]['lex'][0]))])
for p, mem, rep in KINDBUILT: close(p, mem, rep, mix_routes)
if 'lore:deity' in BUILT_LORE:
    tmem = BUILT_LORE['lore:deity']; order = 4000
    for sid in PR.DEITY_SYN:
        for m in BUILTMS.get(sid, []):
            w = m['w']
            if w in tmem or 'hymn' in m['routes']: continue      # round 14: a hymn's name (विश्वम्, अन्नम्) is a name of its god, not "a deity"
            if m['rar'] < 300: tmem[w] = new_member(w, 299, m['ref'], m['nk'], cur=order, routes={'inherit'}, lex=m['lex'], gl=m['gl']); order += 1
            else: tmem[w] = new_member(w, m['rar'], m['ref'], m['nk'], prim=m['prim'], sprim=m['sprim'], routes={'inherit'}, lex=m['lex'], gl=m['gl'], ev='from ' + sid)
            inherited.append(f"lore:deity <- {sid}: {words[w][0]}")
COMPOUNDS_ADDED = []
if 'lore:vanara-or-rakshasa' in BUILT_LORE:                  # round 4: the reverse union -- a vānara or rākṣasa of a character prompt (मन्दोदरी, तारा, रुमा)
    VRX = re.compile(r'monkey|ape\b|Vānara|Rākṣas|Rāvaṇa|Vālin|Su-?grīva|Hanumat')      # not "demon": Rāhu is an asura
    vm_ = BUILT_LORE['lore:vanara-or-rakshasa']
    for sid in ('lore:ramayana-character', 'lore:mahabharata-character'):
        for w in sorted(BUILT_LORE.get(sid, {})):
            m = BUILT_LORE[sid][w]
            if w in vm_ or not m['lex'] or m['rar'] >= 800: continue
            nl = NL.get(m['lex'][0]) or {}
            if VRX.search(nl.get('en', '')) or any(VRX.search(g) for g in xref_glosses(m['lex'][0])[:3]):
                vm_[w] = new_member(w, 299 if m['cur'] is not None else m['rar'], m['ref'], m['nk'], cur=7000 + len(vm_) if m['cur'] is not None else None, routes={'inherit'}, lex=m['lex'], gl=m['gl'], ev='from ' + sid)
                inherited.append(f"lore:vanara-or-rakshasa <- {sid}: {words[w][0]}")
if 'lore:mountain' in BUILT_LORE:
    mm_ = BUILT_LORE['lore:mountain']; order = 6000
    for w in sorted(mm_):
        m = mm_[w]
        if m['rar'] >= 800 or not m['lex']: continue
        st = (LX.get(m['lex']) or {}).get('stem') or m['lex'][0]
        for cand in ([st[:-1] + 'Acala', st + 'giri'] if st.endswith('a') else [st + 'Acala']):
            if not mw_headword(lk2(cand)): continue
            nom = rule_nom(cand, 'm'); w2 = word(disp(nom), disp(cand), 'm', 0, True)
            if w2 in mm_ or sensitive(words[w2][0]): continue
            if m['cur'] is not None or m['rar'] < 300: mm_[w2] = new_member(w2, 299, 'MW', lk2(nom), cur=order, routes={'compound'}, ev='X-acala/X-giri of ' + words[w][0]); order += 1
            else: mm_[w2] = new_member(w2, min(799, m['rar'] + 10), 'MW', lk2(nom), routes={'compound'}, ev='X-acala/X-giri of ' + words[w][0], sprim=False)
            COMPOUNDS_ADDED.append('mountain ' + words[w2][0])
if 'lore:astra' in BUILT_LORE:
    am_ = BUILT_LORE['lore:astra']
    for k, rows in sorted(mw_rows_all().items()):
        if not k.endswith('Astra') or len(k) < 7 or not any(re.search(r'missile|weapon', r_[0]) for r_ in rows): continue
        w2 = word(disp(k + 'm'), disp(k), 'n', 0, True)
        if w2 in am_ or sensitive(words[w2][0]): continue
        am_[w2] = new_member(w2, 650, 'MW', lk2(k + 'm'), routes={'compound'}, ev='an attested X-astra compound', sprim=False); COMPOUNDS_ADDED.append('astra ' + words[w2][0])
# ---- round 6 (review-sa-v3): a lore card takes rows the pack already holds on another card (prompts.py TAKE): the answer a learner
# types first (राधा on Kṛṣṇa's story, जानकी among the epic women). The row keeps its source and its reference and joins the card's
# reviewed band after the card's own list items (rarity 240-299). An optional gloss is the card's own.
TAKEN = []; TAKE_MISSING = []
for tid, lst in sorted(getattr(PR, 'TAKE', {}).items()):
    tmem = BUILT_LORE.get(tid)
    if tmem is None: TAKE_MISSING.append(tid + ': not a built lore card'); continue
    order = 8000
    for sid, dv, gl6 in lst:
        src = BUILT_LORE.get(sid) or ({m_['w']: m_ for m_ in BUILTMS[sid]} if sid in BUILTMS else None)
        m = next((src[w] for w in sorted(src) if words[w][0] == dv), None) if src else None
        for src2 in ([] if m is not None else list(BUILT_LORE.values()) + [{m_['w']: m_ for m_ in v_} for v_ in BUILTMS.values()]):
            m = next((src2[w] for w in sorted(src2) if words[w][0] == dv), None)
            if m is not None: break
        if m is None:      # a row a curated must-accept entry adds later (ताटका), or a lexicon row no built card holds yet: the same entry here
            x6 = next((x for pid_ in sorted(MUSTACC) for x in MUSTACC[pid_] if x.get('sa') == dv), None)
            if x6 is None and nomIdx.get(lk2(deva2slp(dv) or '')): x6 = {'sa': dv, 'evidence': 'lexicon (taken for ' + tid + ', named on ' + sid + ')'}
            if x6 is not None: MUSTACC[tid].append(dict(x6)); TAKEN.append(f'{tid} <- must-accept: {dv}'); continue
            TAKE_MISSING.append(f'{tid} <- {sid}: {dv}'); continue
        w = m['w']
        if (w in tmem and tmem[w]['cur'] is not None) or sensitive(dv): continue
        tmem[w] = new_member(w, 299, m['ref'], m['nk'], cur=order, routes={'take'}, lex=m['lex'], gl=gl6 or m['gl'], ev='from ' + sid); order += 1
        TAKEN.append(f'{tid} <- {sid}: {dv}')
for p, mem, rep in LOREBUILT: close(p, mem, rep, mix_routes)
# ---- round 6 (review-sa-v3, the two systemic fixes), over every syn / kind / lore card, old and new:
#  (a) a "dictionary" row (a Monier-Williams reverse lookup) at rarity 950 or more stays only when the headword's FIRST MW sense, or its
#      Amarakośa paryāya row, names the card;
#  (b) a familiar word (rarity under 300 on any card) whose first MW sense is elsewhere gets no secondary-sense (rarity 800+) membership
#      (चन्द्रः "gold", रामः "deer", रसः "poison" are farming answers, not meanings).
# Exempt: platform heads placed by platform-classes.json, reviewed-familiar and curated list items, Amarakośa primary paryāyas.
# A card that falls under its floor is dropped (never padded). What each rule removed: $KOSHA_WORK/tmp/r6_removed.json.
PBYID6 = {p_['id']: p_ for p_ in PR.SYN + PR.KIND + PR.LOREP}
MA6 = {pid_: {x['sa'] for x in lst_} for pid_, lst_ in MUSTACC.items()}
FAM6 = dd(set)      # word -> the cards where it is familiar (rarity under 300)
for c_ in catalog:
    if c_['kind'] in ('syn', 'kind', 'lore'):
        for m_ in c_['members']:
            if m_[1] < 300: FAM6[m_[0]].add(c_['id'])
def grp6(cid): return getattr(PR, 'GROUPS', {}).get(cid, cid)
def lore_rx6(p):
    if p.get('jewelrx') or p.get('namerx'): return p.get('jewelrx') or p.get('namerx')
    kws = [PR.LORE[ln]['kw'] for ln in p.get('lists', []) if ln in PR.LORE and PR.LORE[ln].get('kw')]
    return '|'.join('(?:%s)' % k for k in kws) or None
IAST6 = {'A': 'ā', 'I': 'ī', 'U': 'ū', 'f': 'ṛ', 'F': 'ṝ', 'x': 'ḷ', 'E': 'ai', 'O': 'au', 'M': 'ṃ', 'H': 'ḥ', 'K': 'kh', 'G': 'gh', 'N': 'ṅ', 'C': 'ch', 'J': 'jh', 'Y': 'ñ',
         'w': 'ṭ', 'W': 'ṭh', 'q': 'ḍ', 'Q': 'ḍh', 'R': 'ṇ', 'T': 'th', 'D': 'dh', 'P': 'ph', 'B': 'bh', 'S': 'ś', 'z': 'ṣ'}
def iast6(slp): t = ''.join(IAST6.get(c, c) for c in slp); return t[:1].upper() + t[1:]
def norm7(t): return ''.join(c_ for c_ in unicodedata.normalize('NFD', t) if not unicodedata.combining(c_))      # Durgā -> Durga, MW's Sitā -> Sita
XREF6 = re.compile(r'^(?:=|id\b|id\.|see\b|cf\b|\{\{Lbody)', re.I)
STUB7 = re.compile(r'^[,;.\s&c]*(see\b.*)?$', re.I)
TAIL9 = re.compile(r'^(?:(?:see\s+)?(?:above|below)|q\.?\s*v\.?)[\s.,;]*$', re.I)      # round 9: "= {X} above" is a pointer, not a sense
def expand9(abbr, k):
    """round 9: MW's abbreviated pointer against the headword: avani-p˚ (under avanIpati) -> avanipati, ˚vika (under AjIvaka) -> AjIvika"""
    a = re.sub(r'[^A-Za-z˚]', '', abbr)
    if a.count('˚') != 1 or len(a) < 3: return None
    if a.endswith('˚'):
        p = a[:-1]; js = [j for j in range(max(1, len(p) - 2), len(k)) if k[j - 1] == p[-1]]
        return p + k[js[0]:] if js else None
    sfx = a[1:]; ii = [i for i in range(1, len(k)) if k[i] == sfx[0]]
    return k[:ii[-1]] + sfx if ii else None
def first_sense6(k, g=None, depth=0, ptr9=True, one=False):
    """round 7: what MW says first about the headword: its first two sense rows, and for a noun also the first two rows of its own
    gender (अघोरः "not terrific", m. "a title of Śiva"). A stub ("See below") is skipped; a cross-reference ("= {X}") is followed once.
    None: nothing to judge ("id", "= {˚ka}", an article printed elsewhere, a noun whose own sense is such a pointer)."""
    rows = [r_ for r_ in mw_rows_all().get(k, []) if not r_[0].lstrip().startswith('{{')]
    if not rows: return None
    gls = [re.sub(r'^for\s*(?=\{)', '= ', clean_gl(r_[0])) for r_ in rows]
    def ok_(i): return i < len(gls) and not STUB7.match(gls[i]) and (len(gls[i]) >= 3 or bool(XREF6.match(gls[i])))      # "id" is a pointer, not a stub
    def resolve(t):
        mm = re.match(r'^=\s*\{([^}]+)\}[,;]?\s*(.*)$', t)
        if mm and len(mm.group(2)) > 2 and not re.match(r'^q\.?\s*v', mm.group(2)) and not (ptr9 and TAIL9.match(mm.group(2))): return mm.group(2)
        tgt = mm.group(1) if mm else None
        if tgt and ptr9 and '˚' in tgt: tgt = expand9(tgt, k)      # round 9: {avani-p˚} under avanIpati is avani-pati
        if tgt and '˚' not in tgt and not tgt.startswith('-') and depth < 2:
            t2 = lk2(re.sub(r'[^A-Za-z]', '', tgt))
            if t2 != k and t2 in mw_rows_all(): return first_sense6(t2, g, depth + 1, ptr9, one)
        return None
    i0 = next((i for i in range(len(gls)) if ok_(i)), None)
    if i0 is None: return None
    pick = None
    if g in ('m', 'f', 'n'):
        cur = ''
        for i, r_ in enumerate(rows):
            lx = cur if r_[3] == 'inh' else r_[3]; cur = lx
            parts = {x.split('#')[0] for x in lx.split(':') if x}
            if g in parts and not {'m', 'f', 'n'} <= parts and ok_(i): pick = i; break
    lead = pick if pick is not None else i0
    if XREF6.match(gls[lead]) and resolve(gls[lead]) is None: return None      # the word's own sense is a pointer we cannot follow
    out = []
    for i in ([lead] if one else [i0, i0 + 1] + ([pick, pick + 1] if pick is not None else [])):      # one: the word's own first row (round 9, rule (b))
        if not ok_(i): continue
        t = resolve(gls[i]) if XREF6.match(gls[i]) else gls[i]
        if t and t not in out: out.append(t)
    return ' | '.join(out) or None
LORE_RX6 = {'lore:deity': r'god|goddess|deity|divine|Śiva|Viṣṇu|Kṛṣṇa|Brahmā|Indra|Durgā|Pārvatī|Umā|Lakṣmī|Sarasvatī|Gaṇeśa|Skanda|Kārttikeya|Kāma|Yama|Kubera|Varuṇa|Agni|Sūrya|Rāma|Bala-?rāma|Gaṅgā|Garuḍa|Buddha|sun|moon|fire'}
EN9 = json.load(open(HERE + '/curated/sense-en.json', encoding='utf-8'))['en']      # round 9: the cards' English head nouns (stream B's spec.EN)
EN9_STOP = r'(?=$|\s*[,;.:(]|\s+(?:of|or|and|in|for|with|who|which|that|to|on|at|from|by|used|made|esp|i\.\s*e|e\.\s*g)\b)'
def en9(p, fs):
    """round 9: the first sense starts with one of the card's head nouns (a, an, the, kind of; up to two modifiers before it)"""
    rx = EN9.get(p['id'])
    if not rx or not fs: return False
    if rx.startswith('N\\.'): return bool(re.search(rx, fs))
    for seg in re.split(r'\s*[|;]\s*', fs):
        seg = re.sub(r'^\([^)]*\)\s*', '', seg.strip()); seg = re.sub(r'^‘[^’]*’[,;]?\s*', '', seg)
        for part in re.split(r',\s*', seg)[:4]:
            if re.match(r'^(?:(?:a|an|the|any|one|kind of|sort of|species of)\s+)*(?:[\w‘’\'-]+\s+){0,2}(?:' + rx + r')(?:s|es)?(?![-\w])' + EN9_STOP, part.strip(), re.I): return True
    return False
APG9 = {'m': ('aH',), 'n': ('am', 'aM'), 'f': ('A', 'I')}
def apte_first9(k, g=None):
    """round 9: Apte's first sense of the headword (one entry, one sense): the entry of the word's gender (its nominative headword or
    its label), or the noun's own section of an adjective entry ("a. Worshipping. {#--kaH#} A worshipper", "{%--n.%} Honey")"""
    mw_rows_all()
    for k1, t in [x for x in APR9.get(k, []) if not x[1].lstrip().startswith('{{')][:3]:      # {{Lbody=...}}: a continuation stub
        lab = re.match(r'^\s*\{%([^%]*)%\}', t); lab = lab.group(1).strip().rstrip('.') if lab else ''
        eg = next((x for x, ends in APG9.items() if k1.endswith(ends)), None) or (lab if lab in ('m', 'f', 'n') else 'a' if lab in ('a', 'p. p', 'pot. p', 'pres. p') else None)
        body = t
        if g and eg != g and eg is not None:
            sub = re.search(r'\{%--' + g + r'\.%\}|\{#--\w*' + {'m': r'[aiu]?H', 'f': r'[AI]', 'n': r'[aiu]?[Mm]'}[g] + r'#\}', t)
            if not sub: continue
            body = t[sub.end():]
        body = re.sub(r'^\s*(?:\{%[^%]*%\}\s*)*(?:\[[^\]]*\]\s*)?(?:\([^)]*\)\s*)?(?:\{@1@\}\s*)?', '', body)
        t1 = re.split(r'\{[#@%]', body, 1)[0]; t1 = re.sub(r'\b(?:[A-Z][a-zṇṣśā]*\.\s*)+\d[\d.\s]*', '', t1).strip(' ;,.')
        t1 = re.sub(r'^Ved\.\s*', '', t1)
        if len(t1) >= 3: return t1
        return None
    return None
def apte_ok9(p, afs):
    """round 9: Apte's first sense names the card -- by the card's head nouns only (Apte's capitals and parenthetical notes set aside),
    or, on a card of names, when it is itself a name ("N. of", "An epithet of") of the card's bearer"""
    if not afs: return False
    a = re.sub(r'\([^)]*\)?', '', afs).strip(); a = a[:1].lower() + a[1:]
    if en9(p, a): return True
    if p['kind'] == 'lore' or getattr(PR, 'BEARERS', {}).get(p['id']) or p.get('ep'):
        nm = re.match(r'^(?:n\.\s*of|an? epithet of|a name of|a title of|a form of)\s+[^,;.]*', a)      # "N. of the god of love", not "N. of a region ... Śekhara"
        return bool(nm) and judge6(p, nm.group(0), None)
    return False
R9ALL = frozenset(('ptr', 'en', 'apte'))
def sense6(p, m, r9=R9ALL, rule='a'):
    """True when the FIRST MW sense of the member's headword names the card; None when there is no first sense to judge.
    Round 9 (recall): the card's English head nouns also count (en: for rule (a) on the first two rows; for rule (b), a familiar word,
    on the word's first row only, and Apte must not say otherwise), Apte's first sense is a second opinion (apte), and MW's
    "= {X} above" pointers are followed (ptr)."""
    if m['hid'] or m['cur'] is not None or m['fam'] or m['akprim'] or words[m['w']][0] in MA6.get(p['id'], ()): return True      # a curated must-accept answer stays
    k = m['lex'][0] if m['lex'] else m['nk']; g = m['lex'][1] if m['lex'] else None
    fs = first_sense6(k, g, ptr9='ptr' in r9)
    if not fs: return None
    if judge6(p, fs, k): return True
    afs = apte_first9(k, g) if r9 & {'en', 'apte'} else None
    if 'en' in r9:
        if rule == 'a' and en9(p, fs): return True
        f1 = first_sense6(k, g, ptr9='ptr' in r9, one=True)
        if rule == 'b' and f1 and en9(p, f1) and apte_ok9(p, afs): return True      # a familiar word: both dictionaries
    if 'apte' in r9 and apte_ok9(p, afs): return True
    return False
def judge6(p, fs, k):
    if p['kind'] == 'lore':
        b7 = getattr(PR, 'BEARERS', {}).get(p['id'])
        if b7 and re.search(b7, norm7(fs), re.I): return True
        rx = LORE_RX6.get(p['id']) or lore_rx6(p)
        return True if not rx else bool(re.search(rx, fs) or re.search(rx, ((NL.get(k) or {}).get('en') or '').split(';')[0]))
    if p.get('domrx'): return bool(re.search(p['domrx'], fs, re.I))
    jd = {GROUP_OF.get(x) for x in p.get('ak', [])} & set(DOMAIN_RX)
    if p['kind'] == 'kind' and jd: return any(DOMAIN_RX[d].search(fs) for d in jd)
    if p.get('kw') and re.search(p['kw'], fs, re.I): return True
    b7 = getattr(PR, 'BEARERS', {}).get(p['id'])
    if b7 and re.search(b7, norm7(fs), re.I): return True      # round 7: MW's other names for the bearer ("a form of Durgā", "the god of love")
    if p.get('ep') and re.search('|'.join(re.escape(iast6(e_)[:4]) for e_ in p['ep']), fs): return True      # an epithet card: the first sense names its bearer (जनकतनया "Sītā")
    toks = {w for w in re.findall(r'[a-zāīūṛṣśṇṭḍ]+', p['gloss'].lower()) if len(w) > 2 and w not in ('name', 'word', 'kind', 'thing', 'used', 'the', 'and', 'for', 'any', 'his', 'her')} | set(kw_alts(p.get('kw')))
    return any(re.search(r'\b' + re.escape(t), fs.lower()) for t in toks)
R6_REMOVED = {}; R6_DROPPED = []; R9_SPARED = []; R9_NEWLY = []
for c_ in list(catalog):
    p_ = PBYID6.get(c_['id'])
    if p_ is None or c_['id'] not in BUILTMS: continue
    gone = {}
    for m in BUILTMS[c_['id']]:
        ra_ = m['rar'] >= 950 and pretty_ref(m['ref']) == 'dictionary'
        rb_ = m['rar'] >= 800 and FAM6.get(m['w']) and grp6(c_['id']) not in {grp6(x_) for x_ in FAM6[m['w']]} and not any(c_['id'] in getattr(PR, 'PARENT6', {}).get(x_, ()) for x_ in FAM6[m['w']])      # familiar on a card of the same group (कुररः, a bird of prey) is not "elsewhere"
        if not (ra_ or rb_): continue
        rl_ = 'a' if ra_ else 'b'; v_ = sense6(p_, m, rule=rl_)
        if v_ is False:
            gone[m['w']] = rl_
            if sense6(p_, m, frozenset(), rule=rl_) is not False:      # round 9: judged only now (a pointer followed to its target)
                k_ = m['lex'][0] if m['lex'] else m['nk']; g_ = m['lex'][1] if m['lex'] else None
                R9_NEWLY.append({'card': c_['id'], 'rule': rl_, 'sa': words[m['w']][0], 'rar': m['rar'], 'mw': first_sense6(k_, g_, ptr9=True) or ''})
        elif sense6(p_, m, frozenset(), rule=rl_) is False:      # round 9: kept only by the recall changes; which one
            why_ = next((c9 for c9 in ('ptr', 'en', 'apte') if sense6(p_, m, frozenset([c9]), rule=rl_) is not False), 'two together')
            k_ = m['lex'][0] if m['lex'] else m['nk']; g_ = m['lex'][1] if m['lex'] else None
            R9_SPARED.append({'card': c_['id'], 'rule': 'a' if ra_ else 'b', 'by': why_, 'sa': words[m['w']][0], 'rar': m['rar'], 'mw': first_sense6(k_, g_, ptr9=True) or '', 'mw_before': first_sense6(k_, g_, ptr9=False) or '', 'apte': apte_first9(k_, g_) or ''})
    if not gone: continue
    R6_REMOVED[c_['id']] = {r: sorted(words[w][0] for w, r_ in gone.items() if r_ == r) for r in ('a', 'b')}
    BUILTMS[c_['id']] = [m for m in BUILTMS[c_['id']] if m['w'] not in gone]
    c_['members'] = [m_ for m_ in c_['members'] if m_[0] not in gone]
    c_['_jc'] = tuple([w for w in t_ if w not in gone] for t_ in c_['_jc'])
    mr_ = c_['members']      # finish()'s order rule again: no ties inside the first 20, never out of order after that
    for i in range(1, len(mr_)):
        if i < 20:
            if mr_[i][1] <= mr_[i - 1][1]: mr_[i][1] = min(999, mr_[i - 1][1] + 1)
        elif mr_[i][1] < mr_[i - 1][1]: mr_[i][1] = mr_[i - 1][1]
    rr_ = {m_[0]: m_[1] for m_ in mr_}
    for m in BUILTMS[c_['id']]: m['rar'] = rr_[m['w']]
    if len(c_['members']) < (p_.get('floor') or 20):      # round 8: the card's own floor
        R6_DROPPED.append(c_['id']); catalog.remove(c_); BUILTMS.pop(c_['id'], None); JEWEL_RULE.pop(c_['id'], None)
        next(r_ for r_ in reports if r_['id'] == c_['id'])['dropped'] = 'round 6: fewer than %d members (%d) after the review rules' % (p_.get('floor') or 20, len(c_['members']))
LIVE6 = {m_[0] for c_ in catalog for m_ in c_['members']}
for w in [w for w in ROWINFO if w not in LIVE6]: del ROWINFO[w]
for w in [w for w in R5ROW if w not in LIVE6]: del R5ROW[w]
json.dump({'note': 'round 6: members removed by rule (a) dictionary rows at 950+ without the first sense, and (b) familiar words in a secondary sense', 'removed': R6_REMOVED, 'dropped': R6_DROPPED, 'r9_spared': R9_SPARED, 'r9_newly_removed': R9_NEWLY, 'taken': TAKEN, 'take_missing': TAKE_MISSING}, open(W + '/tmp/r6_removed.json', 'w'), ensure_ascii=False, indent=1, sort_keys=True)
# ---- verbs: class = the FIRST meaning word of the Dhatupatha entry
DH = json.load(open(W + '/src/ashtadhyayi-data/dhatu/data.txt', encoding='utf-8'))['data']; DF = json.load(open(W + '/src/ashtadhyayi-data/dhatu/dhatuforms_vidyut_shuddha_kartari.txt', encoding='utf-8'))
formAtt = C()
for v in json.load(open(W + '/tmp/dcs_lemma.json'))['lemmas'].values():
    for f, n in v.get('lat3', {}).items():
        s = iast2slp(f)
        if SLPOK.match(s): formAtt[nkey(s)] += n
def att(form): return formAtt.get(nkey(deva2slp(form) or ''), 0)
platIdx = {d['dhatupatha'] for d in P['dhatus'] if d['dhatupatha']}; platForms = {f for d in P['dhatus'] for f in d['latP'] + d['latA']} | {x['lat3s'] for x in P['prefixed']}
dhById = {d['id']: d for d in P['dhatus']}
PREFIXES = sorted(['अनु', 'अप', 'अपि', 'अभि', 'अव', 'आ', 'उत्', 'उद्', 'उप', 'दुर्', 'नि', 'निर्', 'निस्', 'निष्', 'परा', 'परि', 'प्र', 'प्रति', 'वि', 'सम्', 'सं', 'अधि', 'अति', 'उड्', 'अन्व', 'अभ्य', 'प्रत्य', 'व्य', 'उपा', 'समा', 'प्रत्या', 'अभ्या', 'व्या', 'समु', 'समुत्', 'अत्य', 'उज्', 'उच्'], key=lambda x: (-len(x), x))
PREFIX_EXCL = {'अवगच्छति', 'अनुभवति', 'उपविशति', 'प्रहरति', 'संहरति', 'विहरति', 'व्यवहरति', 'परिहरति', 'निर्वहति', 'अवगम्यते', 'प्रभवति', 'सम्भवति', 'उद्भवति', 'पराभवति', 'अभिभवति', 'आपतति', 'निपतति', 'प्रणमति', 'प्रतीक्षते', 'अपेक्षते', 'उपेक्षते', 'निरीक्षते', 'समीक्षते'}
PREFIXED_ADDED = []
# roots whose prefixed forms leave the class: dham "blows", bhuj P. "protects", ruc "shines", gal "drips", sad "sits/sinks", car "goes/serves", śās "rules"
PREFIX_ROOT_EXCL = {'धमति', 'भुनक्ति', 'रोचते', 'गलति', 'सीदति', 'चरति', 'शास्ति', 'स्पृणोति', 'याति'}
def in_class(artha, p): return bool(artha) and any(artha.startswith(x) for x in p['first']) and not any(artha.startswith(x) for x in p['notfirst'])
def tail_forms():
    for d in DH:
        if d['baseindex'] in platIdx: continue
        fr = DF.get(d['baseindex'], {})
        for key in ('plat', 'alat'):
            for f3 in sorted({x.strip() for x in (fr.get(key) or '').split(';')[0].split(',') if x.strip()}):      # round 3: every alternative (सृ: धावति, सरति)
                if f3 not in platForms and deva2slp(f3) and att(f3) >= 2: yield d, f3
for p in PR.VERB:
    rep = {'id': p['id'], 'fam_missing': []}; mem = {}
    def vrow(form, level, hid, gl, ref, place, rar=0, ev=''):
        w = word(form, form, 'x', att(form), True)
        if w in mem and mem[w]['hid']: return
        mem[w] = new_member(w, rar, ref, lk2(deva2slp(form) or ''), gl=gl, hid=hid, band=band(level) if hid else None, place=place, routes={'pack' if hid else 'dp'}, ev=ev)
    def trar(f3): return max(300, min(999, 300 + round(699 * (1 - min(1.0, math.log10(1 + att(f3)) / 3.0)))))
    if p['form'] == 'prefixed':
        for i, x in enumerate(P['prefixed']): vrow(x['lat3s'], x['level'], 'dhatu:prefixed:' + x['id'], x['en'], 'pack:dhatu', i, ev=x['upasarga'])
    elif p['form'] == 'ends_te':
        for i, d in enumerate(P['dhatus']):
            for f in d['latA'][:1]:
                if f.endswith('ते'): vrow(f, d['level'], f"dhatu:{d['id']}:lat.A.1.1", d['en'], 'pack:dhatu', i)
        for i, x in enumerate(P['prefixed']):
            if x['lat3s'].endswith('ते'): vrow(x['lat3s'], x['level'], 'dhatu:prefixed:' + x['id'], x['en'], 'pack:dhatu', 500 + i)
        for d, f3 in tail_forms():
            if f3.endswith('ते'): vrow(f3, 9, None, None, 'DP', 0, trar(f3), d.get('artha', ''))
    else:
        ren = re.compile(p['en'], re.I); inbase = set()
        al = set(p.get('also', []))
        for i, d in enumerate(P['dhatus']):
            inc = in_class(d['artha'], p) or bool(ren.search(re.split(r'[,;(]', d['en'])[0]))      # round 3: or the platform's own first gloss says so (चलति "to move", विशति "to enter")
            if inc: inbase.add(d['id'])
            for pada, fs in (('P', d['latP']), ('A', d['latA'])):
                for f in fs[:1]:
                    if inc or f in al: vrow(f, d['level'], f"dhatu:{d['id']}:lat.{pada}.1.1", d['en'], 'pack:dhatu', i, ev=d['artha'])
        for i, x in enumerate(P['prefixed']):           # round 3: a prefixed verb also by its own first platform gloss (a prefix changes the meaning: आरोहति "to climb")
            if ren.search(re.split(r'[,;(]', x['en'])[0]) or (x['base'] in inbase and any(ren.search(seg) for seg in re.split(r'[,;(]', x['en'])[:2])): vrow(x['lat3s'], x['level'], 'dhatu:prefixed:' + x['id'], x['en'], 'pack:dhatu', 500 + i, ev='base ' + dhById[x['base']]['artha'] + ' / ' + x['en'])
        for d, f3 in tail_forms():
            if in_class(d.get('artha', ''), p): vrow(f3, 9, None, None, 'DP', 0, trar(f3), d.get('artha', ''))
    if VCLS:                                   # round 4: a DCS-attested prefix + classed root keeps the root's class (VCLS rules where it lists the form)
        dropped_here = {o['word'] for o in OVR['overrides'] if o['prompt'] == p['id'] and o['action'] in ('drop', 'rarity')}
        RF = ({f for f, x in VCLS.items() if p['id'] in x['prompts']} | {words[w][0] for w in mem}) - dropped_here - PREFIX_ROOT_EXCL
        for key, cnt in sorted(formAtt.items()):
            if cnt < 2: continue
            f = slp2deva(key)
            if not f or f in VCLS or f in RF or f in PREFIX_EXCL or sensitive(f): continue
            for pre in PREFIXES:
                if pre in ('प्र', 'उप', 'अव', 'अप', 'परा') and f.startswith(pre + 'ा') and ('अ' + f[len(pre) + 1:] in RF or 'आ' + f[len(pre) + 1:] in RF):
                    vrow(f, 9, None, None, 'DCS', 0, max(500, trar(f)), 'prefix ' + pre + ' + vowel'); PREFIXED_ADDED.append(p['id'] + ' ' + f); break
                if f.startswith(pre) and f[len(pre):] in RF:
                    vrow(f, 9, None, None, 'DCS', 0, max(500, trar(f)), 'prefix ' + pre + ' + ' + f[len(pre):]); PREFIXED_ADDED.append(p['id'] + ' ' + f); break
    allv = [f"{words[m['w']][0]}({m['ev'][:22]})" for m in sorted(mem.values(), key=lambda m: (m['band'] if m['band'] is not None else 999, m['place'], m['rar']))]
    close(p, mem, rep, lambda ms: {'pack': sum(1 for m in ms if m['hid']), 'dhatupatha+dcs': sum(1 for m in ms if not m['hid'])})
    rep['all'] = allv
# ---- shape (round 3, D4): a shape card is the spelling filter over the whole verified word set -- every row any other prompt ships,
# every verified word of the shape pool and every platform word -- tested literally on the nominative, as its title reads
def aks(dv): return AKS.get(dv, {}).get('ak') or []
NUMPRE = ('द्वि', 'त्रि', 'चतुर्', 'चतुष्', 'चतुस्', 'चतुश्', 'चतुः', 'पञ्च'); DURPRE = ('दुर्', 'दुष्', 'दुस्', 'दुश्', 'दुः')
SHAPE_REJECT = {x['sa'] for pid_, lst in MREJ.items() if pid_.startswith('shape:') for x in lst}      # refused on a spelling card = not a word a learner may give at all (जः, दः): out of every shape card
def title_forms9(title):
    """round 9 (lead's decision on D4): the ending, prefix or cluster the title names, as written (and दुर्- as दुष्-, दुस्-, दुश्-, दुः-)"""
    plain = re.sub(r'\([^()]*\)', ' ', title)
    if re.search(r'\bof one (?:akṣara|syllable)\b|\bending in a consonant\b', plain): return set()
    runs = [r.strip('-') for r in re.findall(r'-?[\u0900-\u097f]+-?', plain)]
    if re.search(r'\bstarting with\b', plain): runs = [y for r in runs for y in ([r] + [r[:-2] + x for x in ('ष्', 'स्', 'श्', 'ः')] if r.endswith('र्') else [r])]
    return set(runs)
SHAPE_SELF = {p['test']: title_forms9(p['title']) for p in PR.SHAPE}      # round 9 (D4): a shape card asks for a word with that ending, so the word is longer than it: त्वम् is no answer to -त्वम्, पतिः none to -पतिः, महा none to महा-
def T(name, nom, g):
    if not nom or nom in SHAPE_REJECT or nom in SHAPE_SELF.get(name, ()): return False
    if name == 'ends_tvam': return nom.endswith('त्वम्')
    if name == 'ends_ta': return 'f' in g and nom.endswith('ता')
    if name == 'starts_maha': return nom.startswith('महा')
    if name == 'ends_pati': return nom.endswith('पतिः')
    if name == 'ends_kara': return nom.endswith('कारः') or nom.endswith('करः')
    if name == 'ends_ja': return nom.endswith('जः') or nom.endswith('जम्')
    if name == 'ends_da': return nom.endswith('दः')
    if name == 'starts_su': return nom.startswith('सु')
    if name == 'starts_dur': return nom.startswith(DURPRE)
    if name == 'starts_su_dur': return nom.startswith(('सु',) + DURPRE)
    if name == 'ends_man_van': return nom.endswith('मान्') or nom.endswith('वान्')
    if name == 'one_akshara': return len(aks(nom)) == 1 if nom in AKS else aksharas(deva2slp(nom) or '') == 1
    if name == 'has_jna': return 'ज्ञ' in nom
    if name == 'has_ksha': return 'क्ष' in nom
    if name == 'starts_number': return nom.startswith(NUMPRE)
    if name == 'starts_ri': return nom.startswith('ऋ')
    if name == 'starts_ai_au': return nom.startswith(('ऐ', 'औ'))
    if name == 'ends_consonant': return nom.endswith('्') and not nom.endswith('म्')
    if name == 'ends_ka': return nom.endswith('कः')
    if name == 'ends_nam': return 'n' in g and nom.endswith('नम्')
    raise KeyError(name)
# ---- round 13 (owner, 18 Dec: "too generic: a lot of words end in this but are not accepted"): the DICTIONARY STANDARD on the spelling
# cards. A shape card asks for a spelling, not a meaning, so it takes the words a dictionary has:
#  (1) every verified word of the lexicon: the pool no longer asks for three sources or five corpus hits, and adjectives count, cited in
#      the masculine (they counted on -मान्/-वान् only);
#  (2) a word of ONE dictionary, checked further (single-source plus morphology; the round-13 Sanskrit review's P0/P1 rules are in): Monier-
#      Williams prints it with its gender, or as an adjective (m. f. n., cited in the masculine); a regular vowel stem (-a m./n., -ā f., -i, -u)
#      or a -मत्/-वत् possessive with a verified base, whose nominative the rule engine gives, and no source prints another; the MW row that gives
#      the gender is not L., doubtful, a wrong reading, ifc. only, a cross-reference or an oblique case (and for n./f. not an adjective row);
#      the DCS does not contradict the gender; the content screen passes; and either the DCS uses it in that gender, or, on a formation card
#      (महा-, सु-/दुर्-, a number, -पतिः, -करः/-कारः, -जः, -दः), its other part is a verified word (भय + -दः, महा- + भय). Such a word is a
#      deep-sea word (rarity 800+), never a jewel, and left out when it is one slip or one ending from a course word (the matcher's corrections).
#      The one-akṣara card keeps the old pool. The cards that no dictionary can complete (-त्वम्, -ता) are retired in prompts.py.
SHAPE_POOL = [(kg, e) for kg, e in sorted(OK.items())]
def r13_old(e): return (len(e['att']) >= 3 or e['n'] >= 5) and (not e.get('adj') or disp(e['nom']).endswith(('मान्', 'वान्')))      # the shape pool before round 13 (adjectives only on -मान्/-वान्)
# the content screen (round 13 Sanskrit review P0-1): English MW glosses, and Devanagari fragments MW abbreviates inside compound glosses (u˚)
R13_GL = re.compile(r'\b(?:penis|vulva|pudend\w*|privities|harlot|prostitute|whore|courtezan\w*|excrement|excretions?|ordure|f[a]?eces|urine|urethra|semen|menstru\w*|menses|her courses|catamite|coitus|coition|copulat\w*|sexual\w*|cunnus|anus|rectum|diarrh\w*|prolapsus|breaking wind|adulter\w*|incest\w*|lustful|lewd\w*|libidin\w*|wanton\w*|naked|testicles?|scrotum|breasts?|nipples?|vagina|membrum|male organ|female organ|phallus|erotic|seducer|seduces|libertine|cuckold|unchaste|paramour|aphrodisiac|virility|outcast\w*|out-caste|Caṇḍāla|castes?|Śūdr\w*|Vaiśy\w*|Kshatriy\w*|Kṣatriy\w*|low-born|low origin|Niṣāda|Śabara|barbarian)\b', re.I)
R13_VARNA = re.compile(r'Brāhman|twice-born|\bcaste|varṇa|mixed tribe|eunuch|catamite|impoten')      # a sense that makes the word a varṇa word, or an unfit one (a name, "N. of a Brāhman", is not)
R13_FRAG = {'गुद': ('इङ्गुद', 'ऐङ्गुद', 'फल्गुद', 'वाल्गुद', 'वाग्गुद'), 'मूत्र': (), 'पुरीष': (), 'कुलटा': (), 'जारज': (), 'स्मरकूप': (), 'क्षत्रिय': ('नक्षत्रिय', 'क्षत्रियवरा')}
R13_DOUBT = re.compile(r'\(\?\)|w\.r\.|wrong reading|perhaps|prob\. |doubtful|v\.l\.')
# not a word of its own (review P1-2): used only at the end of a compound, a cross-reference or gaṇa entry, attested only in an oblique case, invented
R13_NOTWORD = re.compile(r"^\W*\(?\s*(?:only |mostly |generally )?ifc\.(?!\s*\))|\(only ifc\.?\)|\bonly ifc\b|^\W*\(ifc\.\)\s*(?:=|\w)|ifc\. =|^\W*in \{|^\W*See (?:p\.|\{|under)|^\W*g\. \{|\(only (?:in )?(?:acc|instr|dat|abl|gen|loc|voc)\b|\(\{I\} instr\.\)|invented to explain|wrong explanation|^\W*\?\W*$|:\s*\?\s*$|\(prob\.\)|\(for \{|often w\.r\.")
R13_NOTWORD_KEEP = {'gAnDAraka', 'Kadiraka', 'parisAraka'}      # names the pattern catches
R13_NAME = re.compile(r"^[\s(),;‘’]*(N\. of|of |patr\.|metron\.)")
R13_FORMATION = {'starts_maha', 'starts_su_dur', 'starts_number', 'ends_pati', 'ends_kara', 'ends_ja', 'ends_da'}
R13_NUMP = ('dvi', 'tri', 'catur', 'catuz', 'catus', 'catuS', 'paYca')
def r13_parts(s, t):
    """the other part of a formation card's word, as stem keys (महाभय -> भय; भयद -> भय; भयङ्कर -> भय; राजपति -> राज, राजन्)"""
    out = []
    if t == 'starts_maha' and s.startswith('mahA'): out = [s[4:]]
    elif t == 'starts_su_dur':
        if s.startswith('su'): out.append(s[2:])
        if s[:3] in ('dur', 'duz', 'dus', 'duS'): out.append(s[3:])
    elif t == 'starts_number': out = [s[len(x):] for x in R13_NUMP if s.startswith(x)]
    elif t == 'ends_kara':
        for suf in ('kAra', 'kara'):
            if s.endswith(suf): x = s[:-len(suf)]; out += [x] + ([x[:-1]] if x[-1:] in ('M', 'N') else [])
    else:
        suf = {'ends_pati': 'pati', 'ends_ja': 'ja', 'ends_da': 'da'}.get(t)
        if suf and s.endswith(suf): x = s[:-len(suf)]; out = [x] + ([x[:-1] + 'an'] if x.endswith('a') else [])
    return [o for o in out if len(o) >= 2]
R13_SENSK = {lk2(re.sub(r'(H|m)$', '', deva2slp(x) or '')) for x in SENS if deva2slp(x)}
R13_OKS = ({lk2(e['stem']) for e in OK.values()} | VOCSTEM) - R13_SENSK
R13_MW = dd(list); _l13 = {}
for r in json.load(open(W + '/tmp/sources.json'))['mw']:
    lx = r['lex']; hk = r['k1'] + '|' + str(r.get('h'))
    if lx == 'inh': lx = _l13.get(hk, '')
    elif lx: _l13[hk] = lx
    R13_MW[lk2(r['k1'])].append((r['k1'], r['gl'] or '', bool(r.get('L_only')), lx or ''))
R13_DCS = C(); R13_G = dd(C)      # corpus uses per stem key: in all, and per gender (review P1-1: a confirmation of the gender, not of a homonym)
for v in json.load(open(W + '/tmp/dcs_lemma.json'))['lemmas'].values():
    s_ = iast2slp(v['lemma'] or '')
    if s_ and SLPOK.match(s_):
        R13_DCS[lk2(s_)] += v['n']
        for gg, n_ in (v.get('g') or {}).items(): R13_G[lk2(s_)][{'Masc': 'm', 'Fem': 'f', 'Neut': 'n'}.get(gg, gg)] += n_
def r13_gender_ok(k, g):
    """the corpus does not contradict the cited gender: a word the DCS uses at least 5 times is never cited in a gender it does not show,
    nor in one it shows in under a tenth of its uses when another gender of the stem is a verified word (ज्ञानः beside ज्ञानम्)"""
    gc = R13_G.get(k, C()); tot = sum(gc.values())
    if tot >= 5 and gc[g] < 0.10 * tot and any((LX.get((k, o)) or {}).get('ok') for o in 'mfn' if o != g): return False
    return not (tot >= 5 and gc[g] == 0)
def r13_frag_bad(dv): return any(f in dv and not any(x in dv for x in exc) for f, exc in R13_FRAG.items())
def r13_content_ok(k, dv=''):
    """round 13's content screen for a word that enters a spelling card through the widening: no MW sense is sexual or scatological,
    none (but a name) makes it a varṇa word, and the word has none of the fragments R13_FRAG"""
    if dv and r13_frag_bad(dv): return False
    rows = R13_MW.get(k, [])
    return not any(R13_GL.search(r[1]) or (R13_VARNA.search(r[1]) and not r[1].lstrip(' (),;‘’').startswith('N. of')) for r in rows)
def r13_rows(k):
    """the MW rows that can confirm a one-dictionary word: in literature (not L.), not doubtful, a word of its own"""
    return [r for r in R13_MW.get(k, []) if not r[2] and not R13_DOUBT.search(r[1][:160]) and (k in R13_NOTWORD_KEEP or not R13_NOTWORD.search(r[1][:200]))]
def r13_lit(e):
    """round 13 (review P2-1): a word the widening takes is used in literature: the corpus has it, or MW gives it a sense that is not lexicographers' only"""
    return e['n'] >= 1 or any(not r[2] for r in R13_MW.get(e['k'], []))
def r13_isadjrow(lx): return {'m', 'n'} <= set(lx) and ('f' in lx or any(x.startswith('f#') for x in lx))
R13_ONE = []           # (nominative, stem (Devanagari), gender, corpus count, lexicon key or None, nominative SLP1, stem key)
for kg, e in sorted(LX.items()):
    if e['ok'] or e.get('adj') or 'mw' not in e['att']: continue
    st, g = e['stem'], e['g']; k = lk2(st)
    if g not in ('m', 'f', 'n') or len(st) < 3 or not ((st[-1] == 'a' and g in 'mn') or (st[-1] == 'A' and g == 'f') or st[-1] in 'iu'): continue
    rn = rule_nom(st, g)
    if not rn or (e.get('nom') and lk2(e['nom']) != lk2(rn)) or not r13_gender_ok(k, g): continue
    other_ok = any((LX.get((k, o)) or {}).get('ok') for o in 'mfn' if o != g)
    rows = [r for r in r13_rows(k) if g in r[3].split(':') and not (g in 'nf' and r13_isadjrow(r[3].split(':'))) and not (other_ok and R13_NAME.match(r[1]))]
    if not rows or not r13_content_ok(k, disp(rn)): continue
    R13_ONE.append((disp(rn), disp(st), g, R13_G.get(k, C())[g], kg, rn, k))
_have13 = {x[6] for x in R13_ONE if x[2] == 'm'} | {kg[0] for kg in OK if kg[1] == 'm'}      # the masculine is already a word (an adjective is cited in it)
for k, rows0 in sorted(R13_MW.items()):
    st = rows0[0][0]
    if k in _have13 or len(st) < 3 or not SLPOK.match(st): continue
    matvat = len(st) >= 5 and st.endswith(('mat', 'vat'))       # review P1-5: possessives in -मत्/-वत् (धनवान्), with a verified base and a corpus use
    if not (st.endswith('a') or matvat): continue
    rows = [r for r in r13_rows(k) if r13_isadjrow(r[3].split(':'))]
    if not rows or not r13_content_ok(k, disp(st + 'H')): continue
    if matvat:
        if R13_DCS.get(k, 0) < 1 or st[:-3] not in R13_OKS or any('pr. p.' in r[1] for r in R13_MW[k]): continue
        rn = rule_nom(st, 'm')
        if not rn or not rn.endswith('An'): continue
    else:
        rn = st + 'H'
        if not st.endswith('ta') and not r13_gender_ok(k, 'm'): continue      # a past participle (क्षतः) is an adjective of every gender
    R13_ONE.append((disp(rn), disp(st), 'mfn', R13_DCS.get(k, 0), None, rn, k))
# review P1-4: a new word one named slip or one ending away from a course word would hide the game's "did you mean" on every card
_T13 = str.maketrans({'A': 'a', 'I': 'i', 'U': 'u', 'F': 'f', 'E': 'e', 'O': 'o', 'K': 'k', 'G': 'g', 'C': 'c', 'J': 'j', 'W': 'w', 'Q': 'q', 'T': 't', 'D': 'd', 'P': 'p', 'B': 'b', 'w': 't', 'q': 'd', 'S': 's', 'z': 's', 'N': 'n', 'Y': 'n', 'R': 'n', 'm': 'n', 'M': 'n', 'v': 'b'})
_V13 = set('aAiIuUfFxXeEoO')
def r13_slipkey(dv):
    """match.ts's view of a slip: the first sound and the ending (from the last vowel on) exact, the sounds between folded"""
    s_ = nkey(deva2slp(dv) or '')
    if len(s_) < 3: return None
    j = max(i for i, ch in enumerate(s_) if ch in _V13) if any(ch in _V13 for ch in s_) else len(s_)
    return (s_[0], s_[1:j].translate(_T13), s_[j:]) if j > 1 else None
R13_VOC = {v['sa'] for v in P['vocab'] if v['pos'] != 'verb' and v.get('sa') and ' ' not in v['sa']}      # the course's words (VOCALL below)
R13_VOCSK = {r13_slipkey(x) for x in R13_VOC} - {None}
R13_VOCST = {lk2(deva2slp(v['stem']) or '') for v in P['vocab'] if v['pos'] != 'verb' and v.get('stem') and (deva2slp(v['stem']) or '')[-1:] in ('a', 'A')}
def r13_shadow(dv, stem_slp, n=0, verified=False):
    """a new word that hides one of the game's corrections of a course word: one slip away (सुक्ष्मः for सूक्ष्मः), or another ending of the
    same a-/ā-stem (ज्ञानः for ज्ञानम्). A word the corpus uses 20 times or more, or a verified word, is a word in its own right."""
    if dv in R13_VOC or n >= 20 or verified: return False
    return r13_slipkey(dv) in R13_VOCSK or (stem_slp[-1:] in ('a', 'A') and lk2(stem_slp) in R13_VOCST)
def r13_one_akshara(x_nom): return aksharas(deva2slp(x_nom) or '') == 1      # review P1-3: the one-akṣara card keeps the old pool (the new ones were bare members and roots)
R13_ONE = [x for x in R13_ONE if x[0] and not UNTYPABLE.search(x[0]) and not sensitive(x[0]) and aksharas(x[5]) <= 14 and not r13_shadow(x[0], deva2slp(x[1]) or '', x[3]) and not r13_one_akshara(x[0])]
def r13_fits(x, t):
    """a one-dictionary word on the shape card with test t: the spelling, and the second confirmation"""
    if not T(t, x[0], x[2]): return False
    return x[3] >= 1 or (t in R13_FORMATION and any(o in R13_OKS for o in r13_parts(x[6], t)))
R13_FITS = {p['test']: [x for x in R13_ONE if r13_fits(x, p['test'])] for p in PR.SHAPE}
_kv13 = open(os.path.dirname(os.path.dirname(os.path.dirname(KDIR))) + '/content/dhatu/data.ts', encoding='utf-8').read()
R13_KTAVATU = sorted(set(re.findall(r"ktavatu: '([\u0900-\u097f]+वान्)'", _kv13)))      # भूतवान्, पठितवान्, कृतवान् … (क्तवतु, 3.2.102)
R13_PLAT = [(f, f[:-3] + 'वत्', 'mfn', 0, None, deva2slp(f) or '', lk2(deva2slp(f[:-3] + 'वत्') or '')) for f in R13_KTAVATU if not sensitive(f)]
for p in PR.SHAPE:
    have_ = {x[0] for x in R13_FITS[p['test']]}
    R13_FITS[p['test']] += [x for x in R13_PLAT if x[0] not in have_ and T(p['test'], x[0], x[2])]
for p in PR.SHAPE:
    for x in R13_FITS[p['test']]: word(x[0], x[1], x[2], x[3])
R13_LOG = {p['id']: len(R13_FITS[p['test']]) for p in PR.SHAPE}
def r13_widen_ok(kg, e, nom, g):
    """a verified word that only round 13's widening brings onto the spelling cards passes its screens"""
    if r13_old(e): return True
    return r13_lit(e) and r13_content_ok(kg[0], nom) and r13_gender_ok(kg[0], 'm' if e.get('adj') else e['g']) and not r13_one_akshara(nom)      # a verified word is no slip-shadow (verification P1-d)
for kg, e in SHAPE_POOL:                   # genders final before any card is filtered (a row may be m. in one source and n. in another)
    nom = disp(e['nom']); g = 'mfn' if e.get('adj') else e['g']
    if not r13_widen_ok(kg, e, nom, g): continue
    if any(T(p['test'], nom, g) for p in PR.SHAPE): lexword(e)
for w_, i_ in sorted(R5ROW.items()): ROWINFO.setdefault(w_, i_)      # round 5: rows only round-5 cards ship
ROWS_BEFORE = sorted(ROWINFO)
def gcode(w): return 'x' if wmeta[w]['g'] == {'x'} else ''.join(c for c in 'mfn' if c in wmeta[w]['g'])
def shape_rar(f, nf, a):
    fam = 0.65 * min(1.0, math.log10(1 + f) / 3.3) + 0.25 * min(1.0, max(0, nf - 2) / 4) + 0.10 * (1.0 if a <= 3 else 0.6 if a == 4 else 0.2)
    return max(300, min(999, 300 + round(699 * (1 - fam))))
HYMN_LOCI = {'Mahābhārata 13.135', 'Mahābhārata 13.17', 'Brahmāṇḍapurāṇa'}
SHAPEBUILT = []; VOCALL = [v for v in P['vocab'] if v['pos'] != 'verb' and v.get('sa') and ' ' not in v['sa']]
for p in PR.SHAPE:
    rep = {'id': p['id'], 'fam_missing': []}; mem = {}
    for w in ROWS_BEFORE:
        nom = words[w][0]
        if not T(p['test'], nom, gcode(w)): continue
        info = ROWINFO[w]; nk = lk2(deva2slp(nom) or '')
        if info['hid']: mem[w] = new_member(w, 0, info['ref'], nk, gl=info['gl'], hid=info['hid'], band=info['band'], emoji=info['emoji'], place=info['place'], routes={'pack'}, lex=info['lex'])
        else:
            e = OK.get(info['lex']) if info['lex'] else None
            rar = shape_rar(e['n'], len(e['att']), aksharas(e['nom'])) if e else shape_rar(words[w][3], 2, aksharas(deva2slp(nom) or ''))
            ref_ = info['ref']
            if e and ref_ in HYMN_LOCI: ref_ = 'AK' if 'amara' in e['att'] else 'MW' if 'mw' in e['att'] else 'ŚKD'      # round 14 (review P2-7): a dictionary word cites its dictionary on a spelling card, not the hymn that also has it
            mem[w] = new_member(w, rar, ref_, nk, routes={'shape'}, lex=info['lex'], ev=p['test'])
    for kg, e in SHAPE_POOL:               # round 13: adjectives too (cited in the masculine)
        nom = disp(e['nom']); g = 'mfn' if e.get('adj') else e['g']
        if not T(p['test'], nom, g): continue
        if not r13_widen_ok(kg, e, nom, g): continue      # round 13: the widening passes its screens
        add_lex(mem, e, shape_rar(e['n'], len(e['att']), aksharas(e['nom'])), 'AK' if 'amara' in e['att'] else 'MW' if 'mw' in e['att'] else 'ŚKD', True, {'shape'}, None, False, p['test'])
    for x in R13_FITS[p['test']]:          # round 13 (2): one-dictionary words, a deep-sea rarity, never a jewel
        w = word(x[0], x[1], x[2], x[3])
        if w in mem: continue
        if x in R13_PLAT: mem[w] = new_member(w, shape_rar(x[3], 2, aksharas(x[5])), 'pack:dhatu', lk2(x[5]), sprim=False, routes={'shape'}, ev=p['test'] + ' (course verbs: क्तवतु)')
        else: mem[w] = new_member(w, max(800, shape_rar(x[3], 1, aksharas(x[5]))), 'MW', lk2(x[5]), sprim=False, routes={'shape'}, lex=x[4], ev=p['test'] + ' (one dictionary)')
    for v in VOCALL:                     # D4: every one-word platform head word that is not a verb (pronouns and particles too: ते, तत्)
        if v['sa'] in AKS and T(p['test'], v['sa'], vocab_gender(v)): add_vocab(mem, v)
    must_accept(p, mem)
    SHAPEBUILT.append((p, mem, rep))
# a row that one shape card brings into the pack (an adjective in -वान्) is tested by every other card too
for p, mem, rep in SHAPEBUILT:
    for p2, mem2, _ in SHAPEBUILT:
        for w in sorted(mem2):
            if w not in mem and T(p['test'], words[w][0], gcode(w)): mem[w] = dict(mem2[w], routes=set(mem2[w]['routes']), fam=False, cur=None)
for p, mem, rep in SHAPEBUILT: close(p, mem, rep, lambda ms: {'pack': sum(1 for m in ms if m['hid']), 'shape': sum(1 for m in ms if not m['hid'])})
# ------------------------------------------------------------------ write
for i, wm in enumerate(wmeta): words[i][2] = 'x' if wm['g'] == {'x'} else ''.join(c for c in 'mfn' if c in wm['g'])
built = os.environ.get('KOSHA_BUILT') or time.strftime('%Y-%m-%d')
# jewels: one word is the jewel of one prompt wherever another candidate exists; the smaller bank chooses first
taken = set(); repById = {r['id']: r for r in reports}
for c in sorted(catalog, key=lambda c: (c['id'] in R5SET, sum(1 for m_ in c['members'] if m_[0] not in c.get('_r16', ())), c['id'])):      # round 5: the older cards choose first, so their jewels stay (round 16: counted without the MW entry senses)
    tA, tB, tC, tD, tF, tE = c.pop('_jc'); c.pop('_r16', None); pick = [w for w in tA + tB if w not in taken][:3]
    if not pick: pick = [w for w in tC if w not in taken][:1] or [w for w in tD if w not in taken][:1] or [w for w in tF if w not in taken][:1]
    if not pick: pick = [w for w in tE if w not in taken][:1]; repById[c['id']]['jewel_note'] = 'no candidate passes the first-sense rule: rarest primary member'
    if not pick: pick = (tA + tB + tC + tD + tF + tE)[:1]; repById[c['id']]['jewel_note'] = 'no unused candidate: this jewel is shared with another prompt'
    taken.update(pick); c['jewels'] = pick; repById[c['id']]['jewels'] = [words[w][0] for w in pick]
NOJEWEL = [c['id'] for c in catalog if len(c['jewels']) == 0]
assert not NOJEWEL, NOJEWEL
# round 8: a card below the default floor (20; verbs 15) ships only at the floor prompts.py gives it, and ids.lock.json "floors" records it for the gates
_FL8 = json.load(open(HERE + '/ids.lock.json', encoding='utf-8')).get('floors', {}); _SH8 = {c['id'] for c in catalog}
_PF8 = {p['id']: p['floor'] for p in PR.SYN + PR.KIND + PR.LOREP + PR.SHAPE + PR.VERB if p.get('floor') and p['id'] in _SH8}
assert _PF8 == _FL8, ('ids.lock.json floors differ from prompts.py', sorted(set(_PF8.items()) ^ set(_FL8.items())))
used = sorted({m[0] for c in catalog for m in c['members']}); remap = {w: i for i, w in enumerate(used)}
for c in catalog:
    for m in c['members']: m[0] = remap[m[0]]
    c['jewels'] = [remap[w] for w in c['jewels']]
# round 11 (owner, 17 Dec: "no need for transliterated copy"): the Sanskrit names and terms in the cards' titles, labels and
# own glosses are written in Devanagari ("Name हनुमान् by any of his names", "a name of हनुमान्"). English plurals take the stem ("Rāgas" -> "राग"). Dictionary glosses are left as quoted.
DEVA_NAMES = {'Balarāma': 'बलराम', 'Bhīṣma': 'भीष्म', 'Brahmā': 'ब्रह्मा', 'Bṛhaspati': 'बृहस्पति', 'Dhṛtarāṣṭra': 'धृतराष्ट्र', 'Draupadī': 'द्रौपदी',
              'Garuḍa': 'गरुड', 'Gaṅgā': 'गङ्गा', 'Gaṇeśa': 'गणेश', 'Hanumān': 'हनुमान्', 'Karṇa': 'कर्ण', 'Kāma': 'काम', 'Kārttikeya': 'कार्त्तिकेय',
              'Kṛṣṇa': 'कृष्ण', 'Lakṣmī': 'लक्ष्मी', 'Lalitā': 'ललिता', 'Mahābhārata': 'महाभारत', 'Nakṣatra': 'नक्षत्र', 'Nāga': 'नाग', 'Purāṇa': 'पुराण', 'Pārvatī': 'पार्वती',
              'Pāṇḍava': 'पाण्डव', 'Kaurava': 'कौरव', 'Rāga': 'राग', 'Rāhu': 'राहु', 'Rākṣasa': 'राक्षस', 'Rāma': 'राम', 'Rāmāyaṇa': 'रामायण', 'Rāvaṇa': 'रावण',
              'Sarasvatī': 'सरस्वती', 'Sītā': 'सीता', 'Tīrtha': 'तीर्थ', 'Varuṇa': 'वरुण', 'Kubera': 'कुबेर', 'Viṣṇu': 'विष्णु', 'Vyāsa': 'व्यास', 'Vānara': 'वानर',
              'Yudhiṣṭhira': 'युधिष्ठिर', 'Rāginī': 'रागिणी', 'Rāśi': 'राशि', 'Āditya': 'आदित्य', 'Vasu': 'वसु', 'Rudra': 'रुद्र', 'Śiva': 'शिव',
              'Apsaras': 'अप्सराः', 'Graha': 'ग्रह',
              # round 15: names with no diacritic had slipped through ("Name Arjuna by any of his names")
              'Indra': 'इन्द्र', 'Yama': 'यम', 'Arjuna': 'अर्जुन', 'Buddha': 'बुद्ध'}
DEVA_RE = re.compile(r"(?<![\w])(" + '|'.join(sorted((re.escape(k[0]) if False else '[' + k[0] + k[0].lower() + ']' + re.escape(k[1:])) for k in DEVA_NAMES)) + r")(?:e?s)?(?![\w])")
# rewordings first (the Sanskrit review of round 11): an akṣara is one written syllable; "the Purāṇas" keeps its plural as
# "the पुराण texts"; गङ्गा without "the", like the other name cards; no Latin 's on a Devanagari name
DEVA_PRE = [('of one akṣara', 'of one syllable'), ('One-akṣara', 'One-syllable'), ('one-akṣara', 'one-syllable'), ('of the Purāṇas', 'of the Purāṇa texts'),
            ('the Gaṅgā', 'Gaṅgā'), ('the Buddha', 'Buddha'), ("of Kṛṣṇa's story", 'in the story of Kṛṣṇa'), ("Kṛṣṇa's story", 'Story of Kṛṣṇa')]
# the shape cards' own glosses, as their titles spell them (and one gloss that the rewording above would take over six words)
SHAPE_GLOSS = {'a word ending in -tvam': 'a word ending in -त्वम्', 'a feminine word ending in -tā': 'a feminine word ending in -ता',
               'a word starting with mahā-': 'a word starting with महा-', 'a word ending in -patiḥ': 'a word ending in -पतिः',
               'a -kāraḥ or -karaḥ word': 'a -कारः or -करः word', 'a -jaḥ or -jam word': 'a -जः or -जम् word',
               'a word ending in -daḥ': 'a word ending in -दः', 'a su- or dur- word': 'a सु- or दुर्- word',
               'a -mān or -vān word': 'a -मान् or -वान् word', 'a one-akṣara word': 'a word of one syllable',
               'a word containing jña': 'a word containing ज्ञ', 'a word containing kṣa': 'a word containing क्ष', 'a word starting with ṛ': 'a word starting with ऋ',
               'an ai- or au- word': 'an ऐ- or औ- word', "a figure of Kṛṣṇa's story": 'a figure of the कृष्ण story', 'a word ending in -kaḥ': 'a word ending in -कः', 'a neuter word ending in -nam': 'a neuter word ending in -नम्'}
def deva_names(t):
    if not isinstance(t, str): return t
    for a_, b_ in DEVA_PRE: t = t.replace(a_, b_)
    return DEVA_RE.sub(lambda m_: DEVA_NAMES[m_.group(1)[0].upper() + m_.group(1)[1:]], t)
for c in catalog: c['title'] = deva_names(c['title']); c['label'] = deva_names(c['label'])
for i_ in PG_IDX: glosses[i_] = SHAPE_GLOSS.get(glosses[i_]) or deva_names(glosses[i_])
# (the source names stay in Roman letters in the pack, where the gates read them: the reveal shows them in Devanagari, Game.tsx devaLocus)
pack = {'version': 1, 'built': built, 'words': [words[w] for w in used], 'refs': refs, 'glosses': glosses}
bp = json.dumps(pack, ensure_ascii=False, separators=(',', ':')).encode('utf-8'); bc = json.dumps(catalog, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
open(KDIR + '/pack.json', 'wb').write(bp); open(KDIR + '/catalog.json', 'wb').write(bc)
FINALK = {c['id']: {lk2(deva2slp(x) or '') for m in c['members'] for x in pack['words'][m[0]][:2]} for c in catalog}
why_ = {(x['prompt'], x['sa']): x for x in ACC_UNRESOLVED}; REFUSED_FINAL = []
for pid_, v_ in sorted(MUSTJ['prompts'].items()):
    for x in v_.get('accept', []):
        ts = acc_targets(pid_)
        if any(lk2(deva2slp(x['sa']) or '') in FINALK.get(t, ()) for t in ts): continue
        r_ = next((why_[(t, x['sa'])] for t in ts if (t, x['sa']) in why_), None)
        REFUSED_FINAL.append({'prompt': pid_, 'sa': x['sa'], 'reason': r_['reason'] if r_ else 'removed later in the build (an override, must-reject.json or sensitive words)', 'evidence': x.get('evidence', '')})
json.dump({'note': 'must-accept entries the FINAL catalogue refuses, with the reason (R6, DATA-5). The gate accepts exactly these as refused.', 'unresolved': REFUSED_FINAL}, open(HERE + '/must-accept-unresolved.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
os.makedirs(HERE + '/lore', exist_ok=True)
json.dump({'note': 'Machine confirmation of every hand-keyed or copied item (lore lists, reviewed-familiar lists). No dictionary text is stored: only where the headword was found, how the nominative was confirmed, DCS counts per epic (R, M, H) and the single keyword that matched a Monier-Williams gloss.', 'confirmed': evidence, 'not_confirmed': unconfirmed}, open(HERE + '/lore/evidence.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1, sort_keys=True)
json.dump({'note': 'round 16: MW entry senses the first-row index misses (a later entry, a sex/age head noun, an id entry)', 'added': sorted({(c, k, g, h) for c, k, g, h in R16_ADDED}), 'rows': {k: R16_ROW.get(k, []) for k in sorted({k for c, k, g, h in R16_ADDED})}}, open(W + '/tmp/r16_added.json', 'w'), ensure_ascii=False, indent=0)
json.dump({'reports': reports, 'missing_keys': missing_keys, 'sizes': {'pack_raw': len(bp), 'pack_gz': len(gzip.compress(bp, 9, mtime=0)), 'catalog_raw': len(bc), 'catalog_gz': len(gzip.compress(bc, 9, mtime=0))}, 'reads': dict(reads), 'words': len(used), 'untypable': untypable, 'names_removed_from_kind_prompts': removed_names, 'inherited': inherited, 'gloss_cut': GLOSS_CUT, 'junk_refused': dict(JUNK), 'fed': fed, 'bare_removed': BARE_REMOVED, 'compounds_added': COMPOUNDS_ADDED, 'first_sense_added': FIRST_ADDED, 'prefixed_added': PREFIXED_ADDED, 'placement': dict(PLACE_LOG), 'curated_conflicts': CONFLICTS, 'longer_than_14': LONG_REMOVED, 'must_accept_added': ACC_ADDED, 'sensitive_removed': SENS_REMOVED, 'round13_one_dictionary': R13_LOG}, open(W + '/tmp/catalog_report.json', 'w'), ensure_ascii=False)
print(json.dumps({'prompts': len(catalog), 'by_kind': dict(C(c['kind'] for c in catalog)), 'words': len(used), 'memberships': sum(len(c['members']) for c in catalog), 'pack_gz': len(gzip.compress(bp, 9, mtime=0)), 'catalog_gz': len(gzip.compress(bc, 9, mtime=0)), 'dropped': [r['id'] for r in reports if r.get('dropped')], 'lore_confirmed': len(evidence), 'lore_unconfirmed': len(unconfirmed)}, ensure_ascii=False))
# ------------------------------------------------------------------ export for 05b_filters.py (filter cards; added 16 Dec, filters engineer)
# Writes $KOSHA_WORK/tmp/jewel_tiers.json: for every syn / kind / lore prompt, the members that meet the jewel rule of finish(),
# by tier: A = base_ok + clean + two sources, B = base_ok + clean, C = base_ok (the tA / tB / tC of finish, WITHOUT its rarer-half
# threshold: a filter card takes the rarest of them inside its own overlap). base_ok and clean are finish()'s own closures for
# that card (JEWEL_RULE), so every per-card rule (domrx, jewelrx, nojewel overrides, epic and name tests) applies exactly as in
# finish(). Word indices are pack.json's. A failure here only leaves the sidecar out (05b then falls back to a rule it can read
# from the two files).
try:
    _JT = {}
    for c_ in catalog:
        if c_['kind'] not in ('syn', 'kind', 'lore') or c_['id'] not in BUILTMS or c_['id'] not in JEWEL_RULE: continue
        _base, _clean = JEWEL_RULE[c_['id']]
        tiers_ = {'A': [], 'B': [], 'C': []}
        for m in BUILTMS[c_['id']]:
            if m['w'] not in remap or not _base(m): continue
            cl_ = _clean(m)
            tiers_['A' if cl_ and wmeta[m['w']]['ext2'] else 'B' if cl_ else 'C'].append(remap[m['w']])
        _JT[c_['id']] = {t: sorted(v) for t, v in tiers_.items()}
    json.dump({'note': 'jewel-rule members per syn/kind/lore prompt (05_catalog.py export block, for 05b_filters.py); word indices of pack.json', 'built': built, 'words': len(used), 'prompts': _JT}, open(W + '/tmp/jewel_tiers.json', 'w'), ensure_ascii=False, sort_keys=True)
except Exception as _err:      # the sidecar is optional: never fail the catalogue build for it
    print('05_catalog.py: jewel_tiers.json not written:', repr(_err), file=sys.stderr)
