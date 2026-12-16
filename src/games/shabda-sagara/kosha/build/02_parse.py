#!/usr/bin/env python3 -I
"""Parse every cloned source into one intermediate file tmp/sources.json. Data are read, never executed."""
import sys, os, json, re, time, random, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kosha_lib import *
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work'); S = W + '/src'; t0 = time.time(); R = {}; stats = {}
# ---------- A. UoH Amarakosha knowledge net
GEN = {'puM.':'m','swrI.':'f','napuM.':'n','vi.':'adj','avya.':'ind','puM-napuM.':'mn','swrI-puM.':'mf','puM-xvi.':'m','swrI-napuM.':'fn','puM-bahu.':'m','swrI-bahu.':'f','napuM-avya.':'n','swrI-xvi.':'f'}
uoh = []
for i, l in enumerate(open(S + '/samsaadhanii_scl/amarakosha/DBM/all_kANdas', encoding='utf-8')):
    l = l.rstrip('\n')
    if i == 0 or not l.strip(): continue
    f = l.split(','); f += [''] * (16 - len(f))
    st = wx2slp(f[0].strip())
    if not SLPOK.match(st): stats.setdefault('uoh_badstem', []).append(f[0]); continue
    uoh.append({'stem': st, 'ref': f[1], 'g': GEN.get(f[2], '?'), 'graw': f[2], 'varga': wx2slp(f[3]), 'head': wx2slp(f[4]), 'partof': wx2slp(f[5]), 'kindof': wx2slp(f[6]),
                'rel': {k: wx2slp(f[j]) for j, k in [(7,'janya'),(8,'pati'),(9,'sva'),(10,'vais'),(11,'samb'),(12,'vrtti')] if f[j]}, 'jati': wx2slp(f[13]), 'upadhi': wx2slp(f[14])})
R['uoh'] = uoh
R['uoh_onto'] = [[wx2slp(x) for x in l.strip().split(',')] for l in open(S + '/samsaadhanii_scl/amarakosha/DBM/rules_onto', encoding='utf-8') if l.strip()]
# ---------- B/C. ashtadhyayi.com amara + halayudha
LG = {'P':'m','S':'f','N':'n','A':'ind'}
def ash(fn):
    out = []; d = json.load(open(fn, encoding='utf-8'))['data']
    for v in d:
        for w in v.get('words', []):
            st = deva2slp(w['word'])
            if not st or not SLPOK.match(st): stats.setdefault('ash_bad', []).append(w['word']); continue
            out.append({'stem': st, 'graw': w.get('linga', ''), 'ref': v['num'], 'artha': w.get('artha', ''), 'syn': len(w.get('synonyms', []))})
    return out
R['asham'] = ash(S + '/ashtadhyayi-data/kosha/amara.json'); R['hal'] = ash(S + '/ashtadhyayi-data/kosha/halayudha.json')
# ---------- G. ashtadhyayi.com shabda tables
sh = []
for x in json.load(open(S + '/ashtadhyayi-data/shabda/data2.txt', encoding='utf-8'))['data']:
    st = deva2slp(x['word']); forms = x.get('forms', '').split(';')
    if not st or not forms or not forms[0]: continue
    noms = [deva2slp(a) for a in forms[0].split('-')]
    if any(a is None for a in noms): continue
    sh.append({'stem': st, 'g': LG.get(x['linga'], '?'), 'nom': noms, 'artha': x.get('artha', ''), 'en': x.get('artha_eng', '')})
R['shabda'] = sh
# ---------- D. Monier-Williams (Cologne csl-orig, SLP1)
mw = []; cur = None; body = []
hre = re.compile(r'^<L>([^<]+)<pc>([^<]*)<k1>([^<]*)<k2>([^<]*)(?:<h>([^<]*))?<e>([^<\n]*)')
def clean(t):
    t = re.sub(r'<info[^>]*/>', '', t)
    t = re.sub(r'<ls[^>]*>.*?</ls>', '', t)
    t = re.sub(r'<s>(.*?)</s>', lambda m: '{' + m.group(1) + '}', t)
    t = re.sub(r'<lex[^>]*>.*?</lex>', '', t)
    t = re.sub(r'<[^>]+>', '', t)
    t = re.sub(r'\s+', ' ', t).strip(' ;,.')
    return t
for line in open(S + '/csl-orig/v02/mw/mw.txt', encoding='utf-8'):
    if line.startswith('<L>'):
        m = hre.match(line); cur = m.groups() if m else None; body = []
    elif line.startswith('<LEND>'):
        if cur:
            raw = ' '.join(body); lex = re.findall(r'<info[^>]*\blex="([^"]*)"', raw)
            g = raw.split('¦', 1)
            txt = g[1] if len(g) > 1 else raw
            onlyL = bool(re.search(r'<ls>L\.</ls>', txt)) and len(re.findall(r'<ls', txt)) == len(re.findall(r'<ls>L\.</ls>', txt))
            lsl = sorted(set(re.match(r'[^\s,;.0-9]+\.?', x).group(0) for x in re.findall(r'<ls[^>]*>([^<]+)</ls>', txt) if re.match(r'[^\s,;.0-9]+\.?', x)))[:8]
            mw.append({'L': cur[0], 'k1': cur[2], 'h': cur[4] or '', 'e': cur[5], 'lex': lex[0] if lex else '', 'gl': clean(txt)[:260], 'L_only': onlyL, 'nls': len(re.findall(r'<ls', txt)), 'ls': lsl})
        cur = None
    elif cur is not None: body.append(line.strip())
R['mw'] = mw
# ---------- E. Apte 1890 (nominative headwords, SLP1)
ap = []; cur = None; body = []
for line in open(S + '/csl-orig/v02/ap90/ap90.txt', encoding='utf-8'):
    if line.startswith('<L>'):
        m = re.match(r'^<L>([^<]+)<pc>([^<]*)<k1>([^<]*)<k2>([^<\n]*)', line); cur = m.groups() if m else None; body = []
    elif line.startswith('<LEND>'):
        if cur:
            raw = ' '.join(body); t = raw.split('¦', 1)[1] if '¦' in raw else raw
            ap.append({'k1': cur[2], 'k2': cur[3], 'gl': re.sub(r'\s+', ' ', re.sub(r'<[^>]+>', '', t))[:200]})
        cur = None
    elif cur is not None: body.append(line.strip())
R['ap90'] = ap
# ---------- F. Sabdakalpadruma (nominative Devanagari headword + gender tag)
skd = []; d = json.load(open(S + '/ashtadhyayi-data/kosha/skd.json', encoding='utf-8'))['data']
SG = {'पुं':'m','क्ली':'n','स्त्री':'f','त्रि':'adj','व्य':'ind','न':'n'}
def strip_paren(rest):
    rest = rest.lstrip(' ,')
    for _ in range(3):
        if not rest.startswith('('): break
        depth = 0
        for i, ch in enumerate(rest):
            if ch == '(': depth += 1
            elif ch == ')':
                depth -= 1
                if depth == 0: rest = rest[i + 1:].lstrip(' ,'); break
        else: break
    return rest
SKDRX = re.compile(r'^([^\s,।(]+)\s*,\s*(?:\[[^\]]*\]\s*,?\s*)?(पुं|क्ली|स्त्री|त्रि|व्य)\s*(?=[,।(])')
for k, v in d['text'].items():
    t = v[0]; m = SKDRX.match(t)
    if not m: stats['skd_nomatch'] = stats.get('skd_nomatch', 0) + 1; continue
    hw = deva2slp(m.group(1))
    if not hw: stats['skd_badhw'] = stats.get('skd_badhw', 0) + 1; continue
    rest = strip_paren(t[m.end():].lstrip(' ,।'))
    df = rest.split('।')[0].strip().replace('-', '')
    src = ''
    ms = re.search(r'।\s*इति\s+([^।॥]{2,24})', rest)
    if ms: src = ms.group(1).strip()
    skd.append({'hw': hw, 'g': SG[m.group(2)], 'def': df[:40], 'cite': src})
R['skd'] = skd
# ---------- F2. Vacaspatyam (stem + gender + first definition, which stands in the locative)
vcp = []; dv = json.load(open(S + '/ashtadhyayi-data/kosha/vcp.json', encoding='utf-8'))['data']
VG = {'पु०': 'm', 'पुं०': 'm', 'स्त्री०': 'f', 'स्त्री': 'f', 'न०': 'n', 'त्रि०': 'adj', 'अव्य०': 'ind', 'पुंस्त्री०': 'mf', 'पुंन०': 'mn'}
for k, v in dv['text'].items():
    t = v[0]; tok = t.split(None, 2)
    if len(tok) < 3 or tok[1] not in VG: stats['vcp_nomatch'] = stats.get('vcp_nomatch', 0) + 1; continue
    st = deva2slp(tok[0])
    if not st or not SLPOK.match(st): continue
    segs = tok[2].split('।')
    df = strip_paren(segs[1]) if len(segs) > 1 else ''
    df = re.sub(r'^[०-९]+\s*', '', df.strip()).replace('-', '')
    w1 = df.split()[0] if df.split() else ''
    vcp.append({'stem': st, 'g': VG[tok[1]], 'def': w1[:30]})
R['vcp'] = vcp
# ---------- H. DCS dictionary
dd = {}
for i, l in enumerate(open(S + '/dcs/dcs/data/conllu/lookup/dictionary.csv', encoding='utf-8')):
    if i == 0: continue
    f = l.rstrip('\n').split('\t')
    if len(f) >= 5: dd[f[0]] = {'w': f[1], 'gr': f[2], 'en': f[4]}
R['dcsdict'] = dd
for k in ('uoh', 'asham', 'hal', 'shabda', 'mw', 'ap90', 'skd', 'vcp'): stats[k] = len(R[k])
stats['dcsdict'] = len(dd); stats['seconds'] = round(time.time() - t0, 1)
json.dump(R, open(W + '/tmp/sources.json', 'w'), ensure_ascii=False)
print(json.dumps({k: (v if not isinstance(v, list) else v[:8]) for k, v in stats.items()}, ensure_ascii=False))
