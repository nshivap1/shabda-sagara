"""Coverage (recall) audit helpers for शब्दसागरः -- stream B of notes/v4-spec.md.

Read-only over the build's inputs and outputs: pack.json, catalog.json, curated/*.json, $KOSHA_WORK/tmp/{sources,lex,r6_removed}.json,
the raw Cologne files (MW, Apte 1890) and the ashtadhyayi.com Śabdakalpadruma / Vācaspatyam JSON. Nothing here is imported by the game.
Run every script with `python3 -I`.
"""
import json, os, re, sys, pickle, collections, unicodedata
HERE = os.path.dirname(os.path.abspath(__file__))
KOSHA = os.path.dirname(os.path.dirname(HERE))           # .../kosha
BUILD = os.path.dirname(HERE)
sys.path.insert(0, BUILD)
from kosha_lib import deva2slp, slp2deva, nkey, lkey, rule_nom, aksharas  # noqa: E402
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work')
SRC = W + '/src'
RW = W + '/tmp/recall'                 # intermediates of the audit (triage, sheet, measurements, the platform dump)
os.makedirs(RW, exist_ok=True)
dd = collections.defaultdict


def lk2(s): return re.sub(r'r([kgcjwqtdpbmyvlRnSz])\1', r'r\1', lkey(s))


def skey(dv):
    """the platform's spellingKey on SLP1 (anusvāra before a stop -> class nasal, final -> m)"""
    s = deva2slp(unicodedata.normalize('NFC', dv))
    return nkey(s) if s else None


def dv(slp): return slp2deva(slp)



def ensure_promptspec():
    """recall's own snapshot of prompts.py selectors (heads, Amarakośa classes, keywords) -> $KOSHA_WORK/tmp/recall/_promptspec.json"""
    import importlib
    import prompts as PR
    allp = PR.SYN + PR.KIND + PR.LOREP + getattr(PR, 'R5_SYN', []) + getattr(PR, 'R5_KIND', []) + getattr(PR, 'R5_LORE', [])
    out = {p['id']: {k: p.get(k) for k in ('title', 'heads', 'ak', 'kw', 'vt', 'mw', 'lists', 'fam', 'famkw', 'domrx', 'sb') if p.get(k)} for p in allp}
    json.dump(out, open(RW + '/_promptspec.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
if not os.path.exists(RW + '/_promptspec.json'): ensure_promptspec()
if not os.path.exists(RW + '/platform-now.json'):
    raise SystemExit('run first (repository root): node --import tsx src/games/shabda-sagara/kosha/build/dump_platform.mts ' + RW + '/platform-now.json')

# ------------------------------------------------------------------ the build's output
PACK = json.load(open(KOSHA + '/pack.json', encoding='utf-8'))
CAT = json.load(open(KOSHA + '/catalog.json', encoding='utf-8'))
WORDS = PACK['words']
CARDS = {c['id']: c for c in CAT}
PACK_BY_KEY = dd(list)                 # spelling key of nominative or stem -> word indexes
for i, w in enumerate(WORDS):
    for f in {w[0], w[1]}:
        k = skey(f)
        if k: PACK_BY_KEY[k].append(i)
CARD_KEYS = {}                         # card -> key -> (word index, rarity)
CARDS_OF_WORD = dd(list)               # word index -> [(card, rarity)]
for c in CAT:
    ks = {}
    for m in c['members']:
        w = WORDS[m[0]]
        for f in (w[0], w[1]):
            k = skey(f)
            if k and k not in ks: ks[k] = (m[0], m[1])
        CARDS_OF_WORD[m[0]].append((c['id'], m[1]))
    CARD_KEYS[c['id']] = ks


def on_card(card, sa):
    k = skey(sa)
    return CARD_KEYS.get(card, {}).get(k) if k else None


def in_pack(sa):
    k = skey(sa)
    return PACK_BY_KEY.get(k, []) if k else []


# ------------------------------------------------------------------ curated lists
CUR = BUILD + '/curated/'
SENSJ = json.load(open(CUR + 'sensitive.json', encoding='utf-8'))
SENS = {x['sa'] for x in SENSJ['words']}
try: SENS |= {x['sa'] for x in json.load(open(BUILD + '/sensitive-extra.json', encoding='utf-8'))['words']}
except FileNotFoundError: pass
SENS_FR = SENSJ['rule_fragments']['contains']; SENS_EXC = set(SENSJ['rule_fragments'].get('except', {}))
def sensitive(sa): return sa in SENS or (sa not in SENS_EXC and any(f in sa for f in SENS_FR))
MRJ = json.load(open(CUR + 'must-reject.json', encoding='utf-8'))
MUSTREJ = dd(set)
for pid, lst in MRJ['prompts'].items():
    for x in lst: MUSTREJ[MRJ.get('id_aliases', {}).get(pid, pid)].add(x['sa']); MUSTREJ[pid].add(x['sa'])
MAJ = json.load(open(CUR + 'must-accept.json', encoding='utf-8'))
MUSTACC = dd(set)
for pid, v in MAJ['prompts'].items():
    for x in v.get('accept', []): MUSTACC[pid].add(x['sa'])
OVR = dd(dict)
for o in json.load(open(BUILD + '/overrides.json', encoding='utf-8'))['overrides']:
    wv = o['word']; d = wv if re.search('[\u0900-\u097f]', wv) else (slp2deva(wv) or wv)
    OVR[o['prompt']][skey(d) or d] = o
REMOVED = json.load(open(W + '/tmp/r6_removed.json', encoding='utf-8'))['removed']
REMOVED_KEY = {c: {skey(x): r for r in ('a', 'b') for x in v.get(r, [])} for c, v in REMOVED.items()}
UNTYPABLE = re.compile(r'.[\u0905-\u0914\u0960\u0961\u090c]')
PLAT = json.load(open(RW + '/platform-now.json', encoding='utf-8'))
PCLS = json.load(open(CUR + 'platform-classes.json', encoding='utf-8'))['words']


# ------------------------------------------------------------------ sources (lookup only)
_SP = W + '/tmp/recall_sources.pkl'
SRCS = pickle.load(open(_SP, 'rb')) if os.path.exists(_SP) else json.load(open(W + '/tmp/sources.json', encoding='utf-8'))
MW_ROWS = dd(list)                     # lk2(k1) -> rows in file order
for r in SRCS['mw']: MW_ROWS[lk2(r['k1'])].append(r)


def mw_gender_rows(k):
    """MW rows of a key with the gender each row speaks of ('inh' inherits the previous row's)"""
    out = []; prev = ''
    for r in MW_ROWS.get(lk2(k), []):
        lx = r.get('lex') or ''
        if lx == 'inh' or lx == '': lx = prev
        prev = lx
        gs = set()
        for part in lx.split(':'):
            g = part.split('#')[0]
            if g in ('m', 'f', 'n'): gs.add(g)
            elif g == 'mfn': gs |= {'m', 'f', 'n'}
        adj = lx.startswith('m:f:n') or lx.startswith('mfn')
        out.append((r, gs, adj))
    return out


def mw_first(k, g=None, n=2):
    """the first n sense rows overall plus, for a noun of gender g, its first n rows of that gender (the round-6/7 reader)"""
    rows = [x for x in mw_gender_rows(k) if not re.match(r'^see (below|above)', x[0]['gl'])]
    first = [x[0]['gl'] for x in rows[:n]]
    if g:
        first += [x[0]['gl'] for x in rows if g in x[1] and not x[2]][:n]
    return first


def mw_all(k): return [r['gl'] for r in MW_ROWS.get(lk2(k), [])]


# Apte 1890 from the raw file: key (stem, nominative and k1 forms) -> cleaned entry text
AP = dd(list)
def _apclean(t):
    t = re.sub(r'<ls[^>]*>.*?</ls>', '', t); t = re.sub(r'<lbinfo[^>]*/>', '', t); t = re.sub(r'<[^>]+>', '', t)
    return re.sub(r'\s+', ' ', t).strip()
_cur = None; _body = []
for line in open(SRC + '/csl-orig/v02/ap90/ap90.txt', encoding='utf-8'):
    if line.startswith('<L>'):
        m = re.match(r'^<L>([^<]+)<pc>([^<]*)<k1>([^<]*)<k2>', line); _cur = m.groups() if m else None; _body = []
    elif line.startswith('<LEND>'):
        if _cur:
            raw = ' '.join(_body); t = raw.split('¦', 1)[1] if '¦' in raw else raw
            k1 = _cur[2]; ent = {'k1': k1, 'pc': _cur[1], 'L': _cur[0], 'text': _apclean(t)}
            keys = {lk2(k1)}
            for suf, rep in (('aH', 'a'), ('aM', 'a'), ('am', 'a'), ('iH', 'i'), ('uH', 'u'), ('H', '')):
                if k1.endswith(suf): keys.add(lk2(k1[:-len(suf)] + rep))
            for kk in keys: AP[kk].append(ent)
        _cur = None
    elif _cur is not None: _body.append(line.strip())


def ap_text(k): return [e['text'] for e in AP.get(lk2(k), [])]


# Amarakośa (UoH knowledge net) by stem and by synset head; ashtadhyayi.com Amarakośa by stem
UOH_BY_STEM = dd(list); UOH_BY_HEAD = dd(list)
for r in SRCS['uoh']: UOH_BY_STEM[lk2(r['stem'])].append(r); UOH_BY_HEAD[r['head']].append(r)
ASHAM_BY_STEM = dd(list)
for r in SRCS['asham']: ASHAM_BY_STEM[lk2(r['stem'])].append(r)
SKD_BY = dd(list)
for r in SRCS['skd']: SKD_BY[lk2(r['hw'])].append(r)
VCP_BY = dd(list)
for r in SRCS['vcp']: VCP_BY[lk2(r['stem'])].append(r)
DCS_BY = dd(list)
_IA = [('ai', 'E'), ('au', 'O'), ('kh', 'K'), ('gh', 'G'), ('ch', 'C'), ('jh', 'J'), ('ṭh', 'W'), ('ḍh', 'Q'), ('th', 'T'), ('dh', 'D'), ('ph', 'P'), ('bh', 'B'),
       ('ā', 'A'), ('ī', 'I'), ('ū', 'U'), ('ṛ', 'f'), ('ṝ', 'F'), ('ḷ', 'x'), ('ṃ', 'M'), ('ḥ', 'H'), ('ṅ', 'N'), ('ñ', 'Y'), ('ṭ', 'w'), ('ḍ', 'q'), ('ṇ', 'R'), ('ś', 'S'), ('ṣ', 'z')]
def ia2slp(s):
    s = unicodedata.normalize('NFC', s)
    for a, b in _IA: s = s.replace(a, b)
    return s
for k, v in SRCS['dcsdict'].items(): DCS_BY[lk2(ia2slp(v['w']))].append(v)

LEXJ = json.load(open(W + '/tmp/lex.json', encoding='utf-8'))
LEX = {}; LEX_BY_K = dd(list)
for e in LEXJ['lex']: LEX[(lk2(e['stem']), e['g'])] = e; LEX_BY_K[lk2(e['stem'])].append(e)
NAMES_BY_K = dd(list)
for e in LEXJ['names']: NAMES_BY_K[lk2(e['stem'])].append(e)


def stem_of(sa):
    """(stem SLP1, gender) guesses for a typed nominative: regular endings first, then the lexicon's printed nominatives"""
    s = deva2slp(sa) or ''
    out = []
    for e in LEX_BY_K.get(lk2(s), []): out.append((e['stem'], e['g']))
    k = nkey(s)
    for st, g in [(s[:-1], 'm'), (s[:-1], 'n')] if s.endswith(('aH', 'am')) else []:
        if rule_nom(st, g) and nkey(rule_nom(st, g)) == k: out.append((st, g))
    if s.endswith(('A', 'I')): out.append((s, 'f'))
    if s.endswith(('iH', 'uH')): out += [(s[:-1], 'm'), (s[:-1], 'f')]
    if s.endswith('UH'): out.append((s[:-1], 'f'))
    if s.endswith(('i', 'u')): out.append((s, 'n'))
    for e in LEXJ_NOM.get(k, []): out.append((e['stem'], e['g']))
    seen = []; [seen.append(x) for x in out if x not in seen]
    return seen


LEXJ_NOM = dd(list)
for e in LEXJ['lex']:
    if e.get('nom'): LEXJ_NOM[nkey(e['nom'])].append(e)


def dcs_n(stem):
    return max([e.get('n', 0) for e in LEX_BY_K.get(lk2(stem), [])] or [0])


def evidence(sa, stem=None, g=None):
    """every source row on disk for the word: MW first senses, Apte, AK, ŚKD, VCP, DCS"""
    if stem is None:
        cand = stem_of(sa); stem, g = cand[0] if cand else (deva2slp(sa), None)
    ev = {'mw': mw_first(stem, g), 'ap': [t[:220] for t in ap_text(stem)] + [t[:220] for t in ap_text(deva2slp(sa) or '') if lk2(deva2slp(sa) or '') != lk2(stem)],
          'ak': ['%s %s head=%s' % (r['ref'], r['g'], r['head']) for r in UOH_BY_STEM.get(lk2(stem), [])],
          'akash': ['%s %s' % (r['ref'], r['artha']) for r in ASHAM_BY_STEM.get(lk2(stem), [])],
          'skd': ['%s %s' % (r['g'], r['def']) for r in SKD_BY.get(lk2(deva2slp(sa) or ''), [])],
          'vcp': ['%s %s' % (r['g'], r['def']) for r in VCP_BY.get(lk2(stem), [])],
          'dcs': ['%s: %s' % (r['gr'], r['en'][:120]) for r in DCS_BY.get(lk2(stem), [])], 'dcs_n': dcs_n(stem), 'stem': stem, 'g': g}
    return ev


def status(card, sa):
    """accepted / refused (in pack, not on card) / not-in-pack, with the reason the build gives"""
    if UNTYPABLE.search(sa): return 'untypable', 'a vowel letter after a consonant'
    if on_card(card, sa): return 'accepted', 'rarity %d' % on_card(card, sa)[1]
    if sensitive(sa): return 'refused', 'sensitive'
    if sa in MUSTREJ.get(card, ()): return 'refused', 'must-reject'
    k = skey(sa)
    rm = REMOVED_KEY.get(card, {}).get(k)
    if rm: return 'refused', 'rule (%s)' % rm
    o = OVR.get(card, {}).get(k)
    if o and o.get('action') == 'drop': return 'refused', 'override: ' + o.get('reason', '')[:80]
    ix = in_pack(sa)
    if ix: return 'refused', 'in pack, no route to this card (on: %s)' % ', '.join(sorted({c for i in ix for c, _ in CARDS_OF_WORD[i]}))[:160]
    cand = stem_of(sa)
    for st, g in cand:
        e = LEX.get((lk2(st), g))
        if e: return 'not-in-pack', ('lexicon ok but unused' if e['ok'] else 'lexicon refused: attested by %s, nominative by %s' % ('+'.join(e['att']), '+'.join(e['ns'])))
    return 'not-in-pack', 'not in the lexicon'
