#!/usr/bin/env python3 -I
"""05b - filter cards: a meaning card (syn / kind / lore) crossed with one condition on the answer's written form.

Reads kosha/catalog.json and kosha/pack.json (written by 05_catalog.py) and writes
  kosha/filters.json        the cards, with a header the game's loader checks (kosha.ts refuses a stale file)
  kosha/FILTERS.md          every card with its bank, easy answers and jewel; the letters and endings used
  build/filters.lock.json   the ids ever shipped (an id that leaves is moved to "retired" with the reason)
  $KOSHA_WORK/tmp/filters_report.json   counts for the build report
Re-run it after every 05_catalog.py: it adds no word and changes no row, it only picks members of a base card.

Conditions (spec v3 part B):
  starts  the first letter of the nominative, as a learner reads it: each vowel on its own, a consonant by its first
          letter, but क्ष, त्र, ज्ञ, श्र are letters of their own (क्षमा starts with क्ष, not क)
  ends    a final member of a compound from ENDINGS below, compared on the nominative, and only where what precedes it is
          itself a real stem (Sanskrit review v3, P0-1 / P1-50): jaladaH = jala + daH, divAkaraH, girISaH = giri + ISaH
          by sandhi, but not AnandaH, modaH, gajaH or vyomakeSaH (keSa "hair", not ISa). The first member, its junction undone
          by sandhi (payodaH <- payas, jagadISaH <- jagat, vAcaspatiH <- vAc, BujaNgaH <- Buja), must be a stem of the pack or
          of the verified lexicon ($KOSHA_WORK/tmp/lex.json) of two syllables or more, or one of a few one-syllable first
          members (Ka "sky", dvi, BU ...). A vowel-initial ending carries its written tails for the game's check (ISaH: the
          vowel-sign tails of girISaH and gaReSaH).
A card is kept when: bank >= 12; the filter removes at least 40 % of the base; a jewel exists inside the overlap (a base
jewel, else the rarest member that meets the base build's jewel rule); no sensitive member; and its answers are not 80 %
or more inside another kept card's (the card on the broader base is kept; review v3 section F). It is `daily` when the base is
and it has >= 3 answers under rarity 300 (lead's decision of 16 Dec: no answer under 200 is required, because a filter card
may be one of the daily's two cards without a first-year word, and the game's hard cap keeps beginners' load as it was;
the spec's stricter rule, >= 1 under 200 as well, is counted in the report). At most PER_BASE cards per base (PER_BASE_BIG
for a base of BIG_BASE members or more), spread over letters and endings. Deterministic: no clock, no randomness, every
iteration sorted.

Devanagari in this file is written as \\u escapes or built from SLP1 with kosha_lib.slp2deva.
"""
import sys, os, json, gzip, re, collections
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from kosha_lib import slp2deva, deva2slp, aksharas
KD = os.path.dirname(HERE)
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work')

MIN_BANK = 12            # accepted answers in the overlap
MIN_REMOVED = 0.40       # the filter takes away at least this share of the base (else it is the base card again)
PER_BASE = 6             # cards per base
PER_BASE_BIG, BIG_BASE = 8, 500      # a base with this many members or more may have more cards (kind:tree, lore:deity …)
DAILY_U300 = 3           # daily: at least this many answers under rarity 300
STRICT_U200 = 1          # the spec's stricter daily rule adds this many under 200 (reported, not applied)
FILTER_KINDS = ('syn', 'kind', 'lore')

cat = json.load(open(KD + '/catalog.json', encoding='utf-8'))
pack = json.load(open(KD + '/pack.json', encoding='utf-8'))
WORDS = pack['words']
nom = lambda w: WORDS[w][0]

# ---------------------------------------------------------------- letters
VIRAMA = '\u094d'
VOWEL_LETTERS = ['\u0905', '\u0906', '\u0907', '\u0908', '\u0909', '\u090a', '\u090b', '\u0960', '\u090c', '\u090f', '\u0910', '\u0913', '\u0914']   # अ आ इ ई उ ऊ ऋ ॠ ऌ ए ऐ ओ औ
CONJUNCT_LETTERS = ['\u0915\u094d\u0937', '\u0924\u094d\u0930', '\u091c\u094d\u091e', '\u0936\u094d\u0930']                                          # क्ष त्र ज्ञ श्र
def is_consonant(ch): return '\u0915' <= ch <= '\u0939'
def first_letter(sa):
    """The letter a learner reads first: a vowel, a consonant, or one of the four conjunct letters. None for anything else."""
    for cj in CONJUNCT_LETTERS:
        if sa.startswith(cj): return cj
    if not sa: return None
    if sa[0] in VOWEL_LETTERS or is_consonant(sa[0]): return sa[0]
    return None
def letter_key(letter):
    s = deva2slp(letter) or ''
    return s if letter in VOWEL_LETTERS else s[:-1]      # क -> k (the inherent a dropped), क्ष -> kz, अ -> a

# ---------------------------------------------------------------- endings (SLP1; a vowel-initial ending lists its written tails)
def dv(slp): return slp2deva(slp)
def sign_tail(slp): return slp2deva('k' + slp)[1:]       # the ending written after a consonant: ISaH -> ीशः
ENDINGS = []      # (shown, [written tails])
# -gaH / -gA / -hA are left out (review v3 P1-50): their genuine compounds have irregular first members (uraga, vihaga, naga,
# vftrahA), so no stem test tells them from gaNgA, BfNgaH, kuliNgaH or durArohA
for s in ('patiH nATaH DaraH karaH kAraH jaH daH caraH vAhanaH niDiH sutaH priyaH muKaH locanaH varRaH GnaH DArI pAlaH rAjaH ketuH DvajaH '
          'pARiH garBaH jit Bft kft sTaH gAmI cArI putraH tanayaH sUnuH nandanaH yoniH BUH vAsI kaRWaH netraH bAhuH hastaH DanvA vAn mAn SAlI '
          'giriH SElaH kUwaH mAlI BAnuH candraH SayaH BakzaH pAH hfdayaH Batt rAwaH Bedi '
          'jA dA sutA priyA mAlA vatI matI DarA purI tanayA nandinI '
          'jam dam karam puram vanam patram sTAnam').split():
    ENDINGS.append((dv(s), [dv(s)]))
for s in 'ISaH ISvaraH indraH AlayaH AtmajaH AtmajA akzaH AnanaH AyuDaH acalaH aNkaH ariH ISA'.split():
    shown = dv(s)
    if s[0] in 'aA': tails = [sign_tail('A' + s[1:])]                       # a / ā + a / ā = ā: कमलाक्षः, हिमालयः, मुरारिः
    elif s[0] in 'iI': tails = [sign_tail('I' + s[1:]), sign_tail('e' + s[1:])]   # i / ī + ī = ī (गिरीशः); a / ā + i / ī = e (गणेशः)
    else: raise SystemExit('ending ' + s)
    ENDINGS.append((shown, tails))
def ends_with(sa, tails):
    """The nominative ends in one of the written tails and is longer than it: the ending is a proper part of the word."""
    return any(sa.endswith(t) and len(sa) > len(t) for t in tails)

# what precedes an ending must be a real stem (review v3 P0-1, P1-50): the pack's stems and nominatives, and the verified
# lexicon's stems (03_lexicon.py: two source families, or a Monier-Williams headword) when the build workspace has it
STEMS = set()
for w in WORDS:
    for x in (w[0], w[1]):
        k = deva2slp(x)
        if k: STEMS.add(k)
LEXF = W + '/tmp/lex.json'
STEM_SOURCE = 'pack.json'
if os.path.exists(LEXF):
    for e in json.load(open(LEXF, encoding='utf-8'))['lex']:
        if e.get('ok') or 'mw' in e.get('att', []): STEMS.add(e['stem'])
    STEM_SOURCE = 'pack.json + tmp/lex.json'
# one-syllable first members that do form these compounds (Ka-gaH, dvi-jaH, BU-DaraH, go-pAlaH, SrI-patiH, kzmA-patiH,
# vAk-patiH, ab-jam, BAs-karaH)
MONO_OK = {'Ka', 'dvi', 'tri', 'BU', 'go', 'nf', 'kzmA', 'SrI', 'vAc', 'ap', 'BAs', 'dyu'}
# X-keSaH is keSa "hair" where X is itself a stem (hari-, vyoma-, hema-, muYja-keSaH), never ISa, except in these genuine
# -ISa compounds (review v3 P0-1); lokeSaH (loka + ISa) is no keSa compound
KESA_OK = {slp2deva(x) for x in ('hfzIkeSaH', 'guqAkeSaH', 'dvArakeSaH')}
UNVOICED = {'d': ['t'], 'g': ['k', 'c'], 'q': ['w'], 'b': ['p'], 'j': ['c']}
def first_members(p, velar=False):
    """Stems a first member written p (SLP1, before a consonant-initial ending) may come from, its sandhi undone."""
    out = [p]
    if p.endswith('o'): out.append(p[:-1] + 'as')                       # payo-daH <- payas
    if p.endswith(('as', 'is', 'us')): out.append(p[:-2])               # vAcas-patiH <- vAc
    if p.endswith('H'): out.append(p[:-1] + 's')
    if p.endswith('r'): out.append(p[:-1] + 's')                        # jyotir- <- jyotis
    if p[-1:] in UNVOICED: out += [p[:-1] + x for x in UNVOICED[p[-1]]]   # jagad- <- jagat, vAg- <- vAc
    if p[-1:] in ('M', 'N') and len(p) >= 4 and velar: out.append(p[:-1])   # BujaM-gaH <- Buja (only before k / g)
    if p.endswith('a'): out.append(p + 'n')                             # rAja-, Atma- <- rAjan, Atman
    if p.endswith('A'): out.append(p[:-1] + 'a')                        # vetrA-vatI, SarA-vatI: the lengthened final
    if p.endswith('e'): out.append(p[:-1] + 'a')                        # paNke-jam: a locative first member
    if p.endswith('i') and len(p) >= 4: out.append(p[:-1])              # sarasi-jam <- saras
    return out
# a vowel-initial ending meets the first member's final by sandhi: (written junction, finals the first member may have;
# '' = a consonant-final first member)
JUNCTIONS = {'I': [('e', 'aA'), ('I', 'iI'), ('vI', 'uU'), ('I', '')], 'i': [('e', 'aA'), ('I', 'iI'), ('vi', 'uU'), ('i', '')],
             'A': [('A', 'aA'), ('yA', 'iI'), ('vA', 'uU'), ('A', '')], 'a': [('A', 'aA'), ('ya', 'iI'), ('va', 'uU'), ('a', '')]}
def real_stem(x): return x in STEMS and (aksharas(x) >= 2 or x in MONO_OK)
def ends_ok(sa, end):
    """The nominative sa is a compound of a real stem and the ending end (SLP1), sandhi taken into account."""
    n = deva2slp(sa) or ''
    if end == 'ISaH' and n.endswith('keSaH') and sa not in KESA_OK and any(real_stem(x) for x in first_members(n[:-5], True)): return False
    if end[0] not in 'aAiIuUfeEoO':
        if not n.endswith(end) or len(n) == len(end): return False
        return any(real_stem(x) for x in first_members(n[:-len(end)], end[0] in 'kKgG'))
    rest = end[1:]
    for junction, finals in JUNCTIONS.get(end[0], []):
        if not n.endswith(junction + rest): continue
        p = n[:-len(junction + rest)]
        if not p: continue
        if finals == '':
            if p[-1] in 'aAiIuUfFeEoOMH': continue
            if any(real_stem(x) for x in first_members(p)): return True
        elif any(real_stem(p + f) for f in finals): return True
    return False
ENDING_SLP = {shown: deva2slp(shown) for shown, _ in ENDINGS}

# ---------------------------------------------------------------- sensitive words (R5): the bases are clean already; checked again
SENSJ = json.load(open(HERE + '/curated/sensitive.json', encoding='utf-8')) if os.path.exists(HERE + '/curated/sensitive.json') else {'words': []}
SENS = {x['sa'] for x in SENSJ.get('words', [])}
if os.path.exists(HERE + '/sensitive-extra.json'): SENS |= {x['sa'] for x in json.load(open(HERE + '/sensitive-extra.json', encoding='utf-8'))['words']}
SFR = SENSJ.get('rule_fragments', {}); SEXC = set(SFR.get('except', {}))
def sensitive(sa): return sa in SENS or (sa not in SEXC and any(f in sa for f in SFR.get('contains', [])))

# ---------------------------------------------------------------- the base build's jewel rule
JT = None; JT_NOTE = ''
fn = W + '/tmp/jewel_tiers.json'
if os.path.exists(fn):
    j = json.load(open(fn, encoding='utf-8'))
    if j.get('built') == pack['built'] and j.get('words') == len(WORDS): JT = j['prompts']
    else: JT_NOTE = 'jewel_tiers.json is from another build (built %s, %s words): not used' % (j.get('built'), j.get('words'))
else: JT_NOTE = 'jewel_tiers.json not found (run 05_catalog.py with its export block)'
OVR = json.load(open(HERE + '/overrides.json', encoding='utf-8'))
def nojewel(pid):
    out = set()
    for o in OVR['overrides']:
        if o['action'] == 'nojewel' and o['prompt'] in ('*', pid):
            out.add(o['word'] if not o['word'].isascii() else (slp2deva(o['word']) or ''))
    return out
ALL_JEWELS = collections.Counter(w for c in cat for w in c['jewels'])
# never a filter card's jewel (review v3 P1-52): a spelling variant of a member (vetrAvatI beside vetravatI), and AsanA, which
# the base build took as a jewel for a sense ("abiding") that is not the card's
FILTER_NOJEWEL = {slp2deva(x) for x in ('vetrAvatI', 'AsanA')}
def akshara_count(sa): return aksharas(deva2slp(sa) or '')
def jewel_rank(c, w, r, head):
    """None when the member cannot be a jewel; else a sort key (smaller = better)."""
    if JT is not None:
        tiers = JT.get(c['id'])
        if tiers is None: return None
        t = next((i for i, k in enumerate('ABC') if w in TIERSET[c['id']][k]), None)
        if t is None: return None
    else:      # fallback: what the two files show of the rule (primary-sense tail word, not a platform word, attested, 3-6 aksharas)
        if not (300 <= r < 800) or head is not None or WORDS[w][3] <= 0 or not (3 <= akshara_count(nom(w)) <= 6) or nom(w) in NOJ[c['id']]: return None
        t = 0
    return (t, 1 if ALL_JEWELS[w] else 0, -r, nom(w))
TIERSET = {pid: {k: set(v) for k, v in t.items()} for pid, t in (JT or {}).items()}
NOJ = {c['id']: nojewel(c['id']) for c in cat}

# ---------------------------------------------------------------- titles
def base_core(title):
    """The base title without a closing parenthesis, and "by any of his names" made "by a name"."""
    m = re.match(r'^(.*?)\s*(\([^)]*\))\s*$', title)
    core, paren = (m.group(1), m.group(2)) if m else (title, '')
    core = re.sub(r' by any (of (his|her|their) names|name)$', ' by a name', core)
    return core, paren
FEMININE_END = ('\u093e', '\u0940', '\u0906', '\u0908')      # the vowel signs and letters of aa and ii: a feminine nominative
def filter_title(c, ftype, value):
    """The base title, the bracket dropped (the condition narrows enough; review v3 UX P1-4), then the condition, joined
    to the letter or ending by a no-break space so that the letter never sits alone on a line."""
    core, _ = base_core(c['title'])
    cond = ('starting with\u00a0' + value) if ftype == 'starts' else ('ending in\u00a0-' + value)
    if ftype == 'ends' and ' a god or a goddess' in core:      # review v3 P2-19: a gendered ending names one of the two
        core = core.replace(' a god or a goddess', ' a goddess' if value.endswith(FEMININE_END) else ' a god')
    return core + ' ' + cond
def filter_label(c, ftype, value):
    """The base label and the letter (with an ellipsis) or the ending, in Devanagari: the game shows it in the player's script."""
    base = c.get('label') or c['title']
    return base + ' \u00b7 ' + ((value + '\u2026') if ftype == 'starts' else ('-' + value))

# ---------------------------------------------------------------- ids and the lock
LOCKF = HERE + '/filters.lock.json'
LOCK = json.load(open(LOCKF, encoding='utf-8')) if os.path.exists(LOCKF) else {'ids': {}, 'retired': {}}
BYKEY = {v: k for k, v in LOCK['ids'].items()}
BASES = [c for c in cat if c['kind'] in FILTER_KINDS]
SLUGS = collections.Counter(c['id'].split(':', 1)[1] for c in BASES)
def base_key(c):
    slug = c['id'].split(':', 1)[1]
    return slug if SLUGS[slug] == 1 else c['kind'] + '-' + slug      # syn:tree and kind:tree both exist: flt:syn-tree, flt:kind-tree
def lock_key(base, ftype, value): return base + '|' + ftype + '|' + value
def card_id(c, ftype, value):
    k = lock_key(c['id'], ftype, value)
    if k in BYKEY: return BYKEY[k]
    key = letter_key(value) if ftype == 'starts' else (deva2slp(value) or '')
    return 'flt:%s:%s-%s' % (base_key(c), ftype, key)

# ---------------------------------------------------------------- candidates
def distinct(members):
    """One answer per nominative (homographs are one answer in the game), with its lowest rarity."""
    best = {}
    for i, m in enumerate(members):
        s = nom(m[0])
        if s not in best or m[1] < best[s]: best[s] = m[1]
    return best
cands = collections.defaultdict(list); why_not = collections.Counter(); EXAMPLES = collections.defaultdict(list)
for c in BASES:
    if not c['daily']: why_not['base is not daily (%s)' % c['id']] += 1; continue
    base_n = len(distinct(c['members']))
    conds = [('starts', L, (lambda sa, L=L: first_letter(sa) == L)) for L in VOWEL_LETTERS + CONJUNCT_LETTERS + [chr(x) for x in range(0x0915, 0x093a)]]
    conds += [('ends', shown, (lambda sa, t=tails, e=ENDING_SLP[shown]: ends_with(sa, t) and ends_ok(sa, e)), tails) for shown, tails in ENDINGS]
    for cond in conds:
        ftype, value, test = cond[0], cond[1], cond[2]
        tails = cond[3] if len(cond) > 3 else None
        pick = [i for i, m in enumerate(c['members']) if test(nom(m[0]))]
        if not pick: continue
        sub = [c['members'][i] for i in pick]
        bank = distinct(sub)
        if len(bank) < MIN_BANK: why_not['bank under %d' % MIN_BANK] += 1; continue
        if len(bank) > (1 - MIN_REMOVED) * base_n: why_not['removes under 40 %'] += 1; continue
        if any(sensitive(s) for s in bank): why_not['sensitive member'] += 1; continue
        pw = {m[0] for m in sub}
        jewels = [w for w in c['jewels'] if w in pw and nom(w) not in FILTER_NOJEWEL]
        if not jewels:
            ranked = sorted((k, m[0]) for m in sub for k in [jewel_rank(c, m[0], m[1], m[4])] if k is not None and nom(m[0]) not in FILTER_NOJEWEL)
            jewels = [ranked[0][1]] if ranked else []
        if not jewels: why_not['no jewel in the overlap'] += 1; continue
        u300 = sum(1 for r in bank.values() if r < 300); u200 = sum(1 for r in bank.values() if r < 200); u100 = sum(1 for r in bank.values() if r < 100)
        daily = u300 >= DAILY_U300
        f = {'type': ftype, 'value': value}
        if tails is not None and tails != [value]: f['tails'] = tails
        cands[c['id']].append({'base': c, 'ftype': ftype, 'value': value, 'filter': f, 'pick': pick, 'jewels': jewels, 'bank': len(bank), 'u100': u100, 'u200': u200, 'u300': u300,
                               'daily': daily, 'strict': daily and u200 >= STRICT_U200, 'removed': 1 - len(bank) / base_n, 'locked': lock_key(c['id'], ftype, value) in BYKEY})

# ---------------------------------------------------------------- choose: at most PER_BASE per base, round robin over the bases so that no letter or ending dominates
BASE_N = {c['id']: len(c['members']) for c in BASES}
def cap(bid): return PER_BASE_BIG if BASE_N[bid] >= BIG_BASE else PER_BASE
def words_of(x): return {x['base']['members'][i][0] for i in x['pick']}
def choose(refused):
    usage = collections.Counter(); chosen = collections.defaultdict(list)
    for rnd in range(PER_BASE_BIG):
        for bid in sorted(cands):
            if len(chosen[bid]) >= cap(bid): continue
            left = [x for x in cands[bid] if x not in chosen[bid] and lock_key(bid, x['ftype'], x['value']) not in refused]
            if not left: continue
            have = collections.Counter(x['ftype'] for x in chosen[bid])
            left = [x for x in left if have[x['ftype']] < cap(bid) - 2] or left      # both kinds of condition where the base has both
            left.sort(key=lambda x: (not x['locked'], not x['daily'], usage[(x['ftype'], x['value'])], -min(x['u300'], 8), -round(x['removed'], 2), x['ftype'], x['value']))
            x = left[0]; chosen[bid].append(x); usage[(x['ftype'], x['value'])] += 1
    return chosen
# a card whose answers are 80 % or more inside another chosen card's is refused (only two cards of one condition can share
# answers); of two near-identical cards the one on the narrower base goes. Choose again until no such pair is left.
CONTAINED = 0.8
refused = {}
while True:
    chosen = choose(refused)
    by_cond = collections.defaultdict(list)
    for v in chosen.values():
        for x in v: by_cond[(x['ftype'], x['value'])].append(x)
    loser = None
    for cond in sorted(by_cond):
        xs = sorted(by_cond[cond], key=lambda x: x['base']['id'])
        for i, a in enumerate(xs):
            for b in xs[i + 1:]:
                wa, wb = words_of(a), words_of(b); both = len(wa & wb)
                a_in, b_in = both >= CONTAINED * len(wa), both >= CONTAINED * len(wb)
                if not (a_in or b_in): continue
                # a daily card is kept over one that is not (rarities differ by base); else the narrower base goes
                if a['daily'] != b['daily']: lose, keep = (b, a) if a['daily'] else (a, b)
                elif a_in and b_in: lose, keep = sorted((a, b), key=lambda x: (BASE_N[x['base']['id']], x['base']['id']))
                else: lose, keep = (a, b) if a_in else (b, a)
                loser = (lose, keep); break
            if loser: break
        if loser: break
    if loser is None: break
    lose, keep = loser
    refused[lock_key(lose['base']['id'], lose['ftype'], lose['value'])] = '%d %% of its answers are on %s' % (round(100 * len(words_of(lose) & words_of(keep)) / len(words_of(lose))), keep['base']['id'] + ' ' + keep['ftype'] + ' ' + keep['value'])

records = []; locked_now = {}
for c in BASES:
    for x in sorted(chosen.get(c['id'], []), key=lambda x: (x['ftype'] != 'starts', x['value'])):
        fid = card_id(c, x['ftype'], x['value'])
        records.append({'id': fid, 'base': c['id'], 'filter': x['filter'], 'title': filter_title(c, x['ftype'], x['value']), 'label': filter_label(c, x['ftype'], x['value']),
                        'daily': bool(x['daily']), 'pick': x['pick'], 'jewels': x['jewels']})
        locked_now[fid] = lock_key(c['id'], x['ftype'], x['value']); x['id'] = fid
ids = [r['id'] for r in records]
assert len(ids) == len(set(ids)), 'duplicate filter id'
assert not (set(ids) & {c['id'] for c in cat}), 'a filter id equals a catalogue id'

# ---------------------------------------------------------------- the header the loader checks
def fnv1a(s):
    h = 0x811c9dc5
    b = s.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8); h = (h * 0x01000193) & 0xffffffff
    return h
used_bases = sorted({r['base'] for r in records})
BYID = {c['id']: c for c in cat}
header = {c_id: [len(BYID[c_id]['members']), fnv1a('\n'.join(nom(m[0]) for m in BYID[c_id]['members']))] for c_id in used_bases}
out = {'version': 1, 'built': pack['built'], 'words': len(WORDS), 'bases': header, 'filters': records}
raw = json.dumps(out, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
open(KD + '/filters.json', 'wb').write(raw)

# lock: every id ever shipped stays; one that left is retired with the reason
retired = dict(LOCK.get('retired', {}))
for fid, key in sorted(LOCK['ids'].items()):
    if fid in locked_now: retired.pop(fid, None); continue
    base, ftype, value = key.split('|')
    still = [x for x in cands.get(base, []) if x['ftype'] == ftype and x['value'] == value]
    if key in refused: retired[fid] = 'refused: ' + refused[key]; continue
    retired[fid] = 'not chosen: the base has %d better cards' % cap(base) if still else ('the base %s is gone or not daily' % base if base not in BYID or not BYID[base]['daily'] else 'no longer passes the floors (bank, 40 %% removed, jewel, sensitive)')
allids = dict(LOCK['ids']); allids.update(locked_now)
json.dump({'note': 'Filter-card ids that exist in a shipped build (05b_filters.py). An id never changes meaning: it stays here, and one that leaves filters.json is listed under "retired" with the reason.',
           'ids': dict(sorted(allids.items())), 'retired': dict(sorted(retired.items()))}, open(LOCKF, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

# ---------------------------------------------------------------- report and FILTERS.md
gz = len(gzip.compress(raw, 9, mtime=0))
by_type = collections.Counter(r['filter']['type'] for r in records); by_type_daily = collections.Counter(r['filter']['type'] for r in records if r['daily'])
by_kind = collections.Counter(BYID[r['base']]['kind'] for r in records); by_kind_daily = collections.Counter(BYID[r['base']]['kind'] for r in records if r['daily'])
letters = collections.Counter(r['filter']['value'] for r in records if r['filter']['type'] == 'starts')
endings = collections.Counter(r['filter']['value'] for r in records if r['filter']['type'] == 'ends')
cand_count = sum(len(v) for v in cands.values())
def card_rows(r):
    c = BYID[r['base']]; ms = [c['members'][i] for i in r['pick']]
    return ms
STRICT_IDS = {x['id'] for v in chosen.values() for x in v if x['strict']}
summary = {'cards': len(records), 'daily': sum(r['daily'] for r in records), 'daily_if_strict': len(STRICT_IDS), 'refused_as_contained': refused, 'stems': STEM_SOURCE + ' (%d stems)' % len(STEMS),
           'candidates_daily': sum(x['daily'] for v in cands.values() for x in v), 'candidates_daily_strict': sum(x['strict'] for v in cands.values() for x in v), 'by_type': dict(by_type), 'by_type_daily': dict(by_type_daily), 'by_kind': dict(by_kind), 'by_kind_daily': dict(by_kind_daily),
           'bases_with_cards': len(used_bases), 'candidates': cand_count, 'refused': dict(why_not), 'letters': dict(letters.most_common()), 'endings': dict(endings.most_common()),
           'raw_bytes': len(raw), 'gzip_bytes': gz, 'jewel_rule': 'jewel_tiers.json (05_catalog.py export)' if JT is not None else 'fallback rule: ' + JT_NOTE,
           'hard': sum(1 for r in records if all(m[1] >= 100 for m in card_rows(r))), 'hard_daily': sum(1 for r in records if r['daily'] and all(m[1] >= 100 for m in card_rows(r))),
           'longest_title': max((r['title'] for r in records), key=len, default='')}
os.makedirs(W + '/tmp', exist_ok=True)
json.dump(summary, open(W + '/tmp/filters_report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

KINDNAME = {'syn': 'synonym cards (`syn`)', 'kind': 'class cards (`kind`)', 'lore': 'epic and lore cards (`lore`)'}
L = ['<!-- generated by kosha/build/05b_filters.py; do not edit by hand -->', '', '# शब्दसागरः — filter cards (build of %s)' % pack['built'], '',
     'A filter card is a meaning card crossed with one condition on how the answer is written (after Krillion\'s "a broad class plus one filter"). '
     'Its answers are exactly the members of the base card that meet the condition, with the same rarity, source and gloss; nothing is added. '
     'The game keeps at most one filter or shape card in a daily, never next to its own base card. Rules: `build/05b_filters.py`.', '',
     '- **starts** — the first letter of the nominative: each vowel on its own, a consonant by its first letter, but क्ष, त्र, ज्ञ and श्र are letters of their own.',
     '- **ends** — a final member of a compound, compared on the nominative, and only where what precedes it is a real stem of two syllables or more (the pack or the verified lexicon; sandhi undone: पयोदः ← पयस्, जगदीशः ← जगत्): जलदः counts for -दः, आनन्दः and मोदः do not; -केशः is never -ईशः (except हृषीकेशः, गुडाकेशः, द्वारकेशः). A vowel-initial ending is matched by how it is written after a consonant (-ईशः: गिरीशः, गणेशः).',
     '- kept when the bank is at least %d, the filter removes at least %d %% of the base, a jewel is inside the overlap, and no member is sensitive; `daily` when the base is and at least %d answers are under rarity 300 (a filter card may be one of the daily\'s two cards without a first-year word). At most %d cards per base, %d for a base of %d members or more.' % (MIN_BANK, round(MIN_REMOVED * 100), DAILY_U300, PER_BASE, PER_BASE_BIG, BIG_BASE),
     '- with the stricter rule of the spec (also one answer under rarity 200) %d of the %d daily cards would stay daily.' % (len(STRICT_IDS), sum(r['daily'] for r in records)), '',
     '| | cards | daily |', '|---|---|---|', '| starts | %d | %d |' % (by_type['starts'], by_type_daily['starts']), '| ends | %d | %d |' % (by_type['ends'], by_type_daily['ends']), '| **total** | **%d** | **%d** |' % (len(records), summary['daily']), '',
     'By base kind: ' + ' · '.join('%s %d (%d daily)' % (k, by_kind[k], by_kind_daily[k]) for k in FILTER_KINDS) + '. Jewels: ' + summary['jewel_rule'] + '. File: %d bytes, %d gzip.' % (len(raw), gz), '',
     'Letters used: ' + ' · '.join('%s %d' % kv for kv in letters.most_common()), '', 'Endings used: ' + ' · '.join('-%s %d' % kv for kv in endings.most_common()), '']
for k in FILTER_KINDS:
    rs = [r for r in records if BYID[r['base']]['kind'] == k]
    L += ['## Filter cards on %s — %d' % (KINDNAME[k], len(rs)), '', '| id | title | bank | easy (< 200) | daily | five easiest answers | jewel |', '|---|---|---|---|---|---|---|']
    for r in rs:
        ms = card_rows(r); b = distinct(ms)
        L.append('| `%s` | %s | %d | %d | %s | %s | %s |' % (r['id'], r['title'], len(b), sum(1 for v in b.values() if v < 200), 'yes' if r['daily'] else 'no', ' · '.join(nom(m[0]) for m in ms[:5]), ' · '.join(nom(w) for w in r['jewels'])))
    L.append('')
open(KD + '/FILTERS.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')
print(json.dumps({k: summary[k] for k in ('cards', 'daily', 'daily_if_strict', 'by_type', 'by_type_daily', 'by_kind', 'by_kind_daily', 'gzip_bytes', 'jewel_rule', 'hard', 'hard_daily')}, ensure_ascii=False))
