#!/usr/bin/env python3 -I
"""Build the per-card probe sets (what players type) for every daily syn / kind / lore card and classify each word.

Sources of probe words, per card:
  course  the course's own words (platform vocab / śabda) whose English gloss starts with the card's head noun (spec.EN)
  AK      Amarakośa paryāyas: members of the card's synset heads (prompts.py heads + spec.HEADS); for kind and lore cards the
          members of the card's Amarakośa class that the corpus knows (DCS ≥ 20)
  MW/AP   reverse lookups: nouns whose FIRST Monier-Williams sense (or Apte's) starts with the head noun, known to the corpus
          (DCS ≥ 10) or to Apte
  bs      the brainstorm (bs_*.py) and the earlier reviewers' held-out probes (/home/claude/sa-review)
Writes recall/cards/<card>.json and recall/probe_all.json.
Usage: python3 -I probe_build.py [card-prefix]
"""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recall_lib import *          # noqa
import spec, bs_syn, bs_kind, bs_lore
PSPEC = json.load(open(RW + '/_promptspec.json', encoding='utf-8'))
BS = {}; BS.update(bs_syn.BS); BS.update(bs_kind.BS); BS.update(bs_lore.BS)
ONLY = sys.argv[1] if len(sys.argv) > 1 else ''
DAILY = [c for c in CAT if c['kind'] in ('syn', 'kind', 'lore') and c.get('daily') and c['id'].startswith(ONLY)]

# ---------------------------------------------------------------- earlier reviewers' probes (correct columns only)
LOCK = json.load(open(BUILD + '/ids.lock.json', encoding='utf-8'))
def resolve(pid):
    if pid in CARDS: return [pid]
    if pid in LOCK.get('half_of', {}): return [LOCK['half_of'][pid]] if LOCK['half_of'][pid] in CARDS else []
    if pid in LOCK.get('split', {}): return [x for x in LOCK['split'][pid] if x in CARDS]
    k, slug = pid.split(':', 1)
    u = [c for c in CARDS if c.startswith(k + ':') and (slug in c.split(':')[1].split('-or-') or slug in c.split(':')[1].split('-'))]
    return u[:1]
REV = dd(set)
SA = '/home/claude/sa-review/'
for f in ['verify/probe3.txt', 'verify/p0.txt', 'verify/cand.txt', 'verify/extra.txt', 'syn/probe-full.txt', 'syn/probe-rest.txt', 'kind/probe1.txt', 'kind/probe3.txt']:
    if not os.path.exists(SA + f): continue
    for line in open(SA + f, encoding='utf-8'):
        if '|' not in line: continue
        parts = line.rstrip('\n').split('|'); head = parts[0].strip().split()
        if not head or ':' not in head[0]: continue
        inline = len(head) > 1
        good = (' '.join(head[1:]) + ' ' + parts[1]) if inline else (parts[1] + ' ' + (parts[2] if len(parts) > 2 else ''))
        for t in resolve(head[0]):
            for w in good.split():
                if re.fullmatch('[\u0900-\u097f]+', w): REV[t].add(w)
cur = ''
for line in open(SA + 'lore/accept1.txt', encoding='utf-8'):
    m = re.match(r'^## (\S+)', line)
    if m: cur = m.group(1); continue
    m = re.match(r'^([\u0900-\u097f]+):', line)
    if m and cur:
        for t in resolve(cur): REV[t].add(m.group(1))

# ---------------------------------------------------------------- head-noun matching
def head_rx(en):
    """strict: the sense IS the concept -- optional ‘gloss’, article, ONE modifier, the head noun, then the end of the clause"""
    return re.compile(r"^(?:(?:‘[^’]{0,60}’|'[^']{0,60}'|\([^)]{0,80}\)|\{[^}]{0,40}\})[,;:]?\s*)*(?:(?:a|an|the|any)\s+)?(?:(?:kind|sort|species|variety) of\s+(?:a\s+|an\s+)?)?(?:[\w’'-]+[\s-]+)?(?:%s)(?:s|es)?\s*(?:$|[,;(.:=]|or\b|and\b|of\b|in\b|who\b|with\b|\[)" % en, re.I)
BAD = re.compile(r'^(of |N\. of|name of|patr\.|metron\.|du\.|pl\.|f\. of|wife of|son of|daughter of|relating to|belonging to|like|resembling|made of|consisting of|full of|fit for|having|possessing|=)', re.I)

def clean_gl(gl):
    gl = re.sub(r'^\s*(\(fr\.[^)]*\)|\(cf\.[^)]*\)|\{[^}]*\}|[ˆ˚]\S*)\s*[,;]?\s*', '', gl)
    gl = re.sub(r'^\s*(m\.|f\.|n\.|mfn\.)\s*', '', gl)
    return gl.strip()

def mw_noun_first(k):
    """(gender, gloss) of the first two rows of each noun gender of the key, skipping adjective rows"""
    out = []
    gr = mw_gender_rows(k)
    for g in 'mfn':
        rows = [x[0]['gl'] for x in gr if g in x[1] and not x[2] and not re.match(r'^see (below|above)', x[0]['gl'])][:1]
        for r in rows: out.append((g, r))
    return out

AP_NOUN = re.compile(r'\{#--(\w{1,4})#\}\s*([^{]*)')
def ap_firsts(text, stem=''):
    """Apte: the first sense of the entry and, for an adjective entry, of its own noun section ({#--kaH#} after arcaka, not a
    compound section such as {#--kamalaM#})"""
    t = re.sub(r'\[[^\]]*\]', '', text)
    t = re.sub(r'\{%[^%]*%\}', '', t)
    t = re.sub(r'\{@--?\d+@\}', '', t)
    firsts = [re.split(r'[;.]', t.strip(), maxsplit=1)[0].strip()]
    for m in AP_NOUN.finditer(text):
        mk = m.group(1)
        if stem and not re.fullmatch(r'%s(H|M|A|I)' % re.escape(stem[-2:] if stem[-1:] == 'a' and len(stem) > 1 else stem[-1:]), mk): continue
        firsts.append(re.split(r'[;.]', re.sub(r'\{@--?\d+@\}', '', m.group(2)).strip(), maxsplit=1)[0].strip())
    return [f for f in firsts if f]

def nom_of(stem, g):
    e = LEX.get((lk2(stem), g))
    if e and e.get('nom'): return e['nom']
    return rule_nom(stem, g)

# reverse indexes built once: MW noun first senses and Apte first senses
MW_FIRST = []                 # (k1, g, gloss)
for k, rows in MW_ROWS.items():
    k1 = rows[0]['k1']
    for g, gl in mw_noun_first(k):
        c = clean_gl(gl)
        if not BAD.match(c): MW_FIRST.append((k1, g, c))
AP_FIRST = []                 # (key, ent, first)
for kk, ents in AP.items():
    for e in ents:
        for f in ap_firsts(e['text'], e['k1'])[:2]:
            c = clean_gl(f)
            if not BAD.match(c): AP_FIRST.append((kk, e, c))

def ev_short(sa, stem, g):
    e = evidence(sa, stem, g)
    return {'mw': [x[:110] for x in e['mw'][:3]], 'ap': [x[:140] for x in e['ap'][:1]], 'ak': (e['ak'] + e['akash'])[:3], 'skd': e['skd'][:1], 'vcp': e['vcp'][:1],
            'dcs': e['dcs'][:1], 'dcs_n': e['dcs_n']}

def build(card):
    cid = card['id']; ps = PSPEC.get(cid, {}); en = spec.EN.get(cid)
    rx = head_rx(en) if en else None
    words = {}
    def add(sa, src, stem=None, g=None, note=''):
        sa = unicodedata.normalize('NFC', sa)
        if not sa or not re.fullmatch('[\u0900-\u097f]+', sa): return
        w = words.setdefault(sa, {'sa': sa, 'src': [], 'stem': stem, 'g': g, 'note': []})
        if src not in w['src']: w['src'].append(src)
        if stem and not w['stem']: w['stem'], w['g'] = stem, g
        if note: w['note'].append(note)
    # (i) course words
    if rx:
        for v in PLAT['vocab']:
            if v['pos'] == 'verb' or ' ' in v['sa']: continue
            if any(rx.search(x.strip()) for x in re.split(r'[,;]', v['en'])): add(v['sa'], 'course', note='course: ' + v['en'])
        for s in PLAT['shabda']:
            if s.get('nom') and s.get('en') and rx.search(s['en']): add(s['nom'][0], 'course', note='course: ' + s['en'])
    for sa, info in PCLS.items():
        if cid in info.get('prompts', []): add(sa, 'course', note='course (platform-classes)')
    # (ii) Amarakośa
    for h in (ps.get('heads') or []) + spec.HEADS.get(cid, []):
        for r in UOH_BY_HEAD.get(h, []):
            if r['g'] not in ('m', 'f', 'n'): continue
            nom = nom_of(r['stem'], r['g'])
            if nom: add(dv(nom), 'AK', r['stem'], r['g'], 'AK %s %s' % (r['ref'], h))
    if card['kind'] in ('kind', 'lore'):
        for s in LEXJ['senses']:
            if s['src'] == 'ak' and s['cls'] in (ps.get('ak') or []) and not s['nan']:
                if dcs_n(s['k']) < 20: continue
                nom = nom_of(s['k'], s['g'])
                if nom: add(dv(nom), 'AK-class', s['k'], s['g'], '%s %s' % (s['ref'], s['head']))
    # (iii) reverse lookups (syn and kind)
    if rx and (card['kind'] == 'syn' or cid in spec.KIND_REVERSE):
        for k1, g, c in MW_FIRST:
            if not rx.search(c): continue
            n = dcs_n(k1)
            apok = any(rx.search(clean_gl(f)) for e in AP.get(lk2(k1), []) for f in ap_firsts(e['text'], e['k1'])[:2])
            if n < 20 and not (n >= 3 and apok): continue
            nom = nom_of(k1, g)
            if nom: add(dv(nom), 'MW', k1, g, 'MW %s. "%s"' % (g, c[:80]))
        for kk, e, c in AP_FIRST:
            if not rx.search(c): continue
            k1 = e['k1']
            # Apte headwords are stems or nominatives
            if k1.endswith(('aH', 'H')): st, g = (k1[:-2] + 'a', 'm') if k1.endswith('aH') else (k1[:-1], 'm')
            elif k1.endswith(('aM', 'am')): st, g = k1[:-2] + 'a', 'n'
            elif k1.endswith(('A', 'I')): st, g = k1, 'f'
            else: continue
            if dcs_n(st) < 3 or not (UOH_BY_STEM.get(lk2(st)) or dcs_n(st) >= 20 or any(rx.search(clean_gl(x)) for _, x in mw_noun_first(st))): continue
            nom = nom_of(st, g)
            if nom: add(dv(nom), 'AP', st, g, 'Apte "%s"' % c[:80])
    # (iv) brainstorm and the earlier reviewers' probes
    for w in BS.get(cid, '').split(): add(w, 'bs')
    for w in sorted(REV.get(cid, ())): add(w, 'review')
    out = []
    for sa, w in sorted(words.items()):
        st, why = status(cid, sa)
        stem, g = w['stem'], w['g']
        if not stem:
            cand = stem_of(sa); stem, g = cand[0] if cand else (deva2slp(sa), None)
        rec = {'sa': sa, 'src': w['src'], 'status': st, 'why': why, 'stem': stem, 'g': g, 'note': w['note'][:3]}
        if st != 'accepted': rec['ev'] = ev_short(sa, stem, g)
        out.append(rec)
    return out

if __name__ == '__main__':
    os.makedirs(RW + '/cards', exist_ok=True)
    allc = {}
    for c in DAILY:
        ws = build(c)
        allc[c['id']] = ws
        json.dump({'card': c['id'], 'title': c['title'], 'members': len(c['members']), 'words': ws}, open(RW + '/cards/' + c['id'].replace(':', '__') + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        n = len(ws); a = sum(1 for w in ws if w['status'] == 'accepted')
        print('%-34s %4d probe  %4d accepted  %5.1f%%' % (c['id'], n, a, 100 * a / max(1, n)), flush=True)
