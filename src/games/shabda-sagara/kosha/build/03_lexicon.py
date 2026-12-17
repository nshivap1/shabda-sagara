#!/usr/bin/env python3 -I
"""Verified lexicon + sense records.  tmp/sources.json, tmp/dcs_lemma.json, tmp/sembank.json  ->  tmp/lex.json
A *sense* is (word, gender, class, source, reference). Nothing here invents Sanskrit: stems come from sources; a
nominative is a source form, or a rule form for regular vowel stems that is then looked up in sources."""
import sys, os, json, re, time, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kosha_lib import *
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work'); t0 = time.time()
R = json.load(open(W + '/tmp/sources.json')); D = json.load(open(W + '/tmp/dcs_lemma.json'))['lemmas']; SB = json.load(open(W + '/tmp/sembank.json'))
DD = R['dcsdict']; dd = collections.defaultdict; C = collections.Counter; stat = C()
_ASP9 = dict(zip('kgcjwqtdpb', 'KGCJWQTDPB')); _DBL9 = re.compile(r'r([kgcjwqtdpbmyvlRnSzsNYh])(\1|[KGCJWQTDPB])')
def lk2(s): return _DBL9.sub(lambda m: 'r' + m.group(2) if m.group(2) == m.group(1) or _ASP9.get(m.group(1)) == m.group(2) else m.group(0), lkey(s))      # round 9: every doubled consonant after r, aspirates too (अर्त्थ = अर्थ, मूर्च्छा = मूर्छा)
# ---------------- sembank
child = SB['child']; lexi = SB['lex']; nm = SB['names']
def desc(cid, rels):
    seen = {cid}; st = [cid]
    while st:
        x = st.pop()
        for y, rel in child.get(x, []):
            if rel in rels and y not in seen: seen.add(y); st.append(y)
    return seen
GROUPS = {'animal': '575', 'plant': '576', 'river': '42465', 'mountain': '41988', 'water': '64492', 'sun': '42311', 'elephant': '12361', 'weapon': '22811', 'instrument': '18995', 'disease': '61365', 'body': '25729', 'deity': '42847'}
grpSet = {g: desc(c, ('~', 'i')) for g, c in GROUPS.items()}
lemTot = C(); lemGrp = dd(C)
for cpt, lm in lexi.items():
    gs = [g for g, st in grpSet.items() if cpt in st]
    for lid, cnt in lm.items():
        lemTot[lid] += cnt
        for g in gs: lemGrp[lid][g] += cnt
# ---------------- indexes
apSet = {lk2(r['k1']) for r in R['ap90']}
skdG = dd(set); skdDef = dd(list)
for r in R['skd']: skdG[lk2(r['hw'])].add(r['g']); skdDef[lk2(r['hw'])].append(r)
apX = {nkey(r['k1']) for r in R['ap90']}
skdX = dd(set)
for r in R['skd']: skdX[nkey(r['hw'])].add(r['g'])
shb = dd(list)
for r in R['shabda']:
    if r['g'] in 'mfn': shb[(lk2(r['stem']), r['g'])] += r['nom']
HG = {'P': 'm', 'M': 'm', 'S': 'f', 'N': 'n'}; halG = dd(set)
for r in R['hal']:
    for ch in r['graw']:
        if ch in HG and len(r['graw']) <= 2: halG[lk2(r['stem'])].add(HG[ch])
vcpG = dd(set)
for r in R['vcp']:
    for ch in (r['g'] if r['g'] in ('m', 'f', 'n', 'mf', 'mn') else ('A' if r['g'] == 'adj' else '')): vcpG[lk2(r['stem'])].add(ch)
GR = {'m': 'm', 'f': 'f', 'n': 'n', 'mn': 'mn', 'mf': 'mf', 'fn': 'fn', 'nf': 'fn', 'fm': 'mf', 'nm': 'mn', 'adj': 'A'}
dcsBy = dd(list); NL = {}
for lid, v in D.items():
    dc = DD.get(lid, {}); gr = GR.get(dc.get('gr', ''), None)
    s = iast2slp(v['lemma'])
    if not SLPOK.match(s): continue
    keys = {lk2(s)}
    if s.endswith('ant'): keys.add(lk2(s[:-3] + 'at'))
    if dc.get('en', '').startswith('name of') and dc.get('gr') in ('m', 'f', 'n'):
        for k in keys:
            cur = NL.get(k)
            if cur is None or sum(v['ep'].values()) > sum(cur['ep'].values()): NL[k] = {'ep': v['ep'], 'en': dc['en'][:60], 'g': dc['gr'], 'n': v['n']}
    if gr is None: continue
    e = {'id': lid, 'slp': s, 'gr': gr, 'n': v['n'], 'texts': v['texts'], 'nom': v['nom'], 'nomRec': v['nomRec'], 'ep': v.get('ep', {}), 'gc': v.get('g', {}), 'semtot': lemTot.get(lid, 0), 'grp': dict(lemGrp.get(lid, {}))}
    for k in keys: dcsBy[k].append(e)
# ---------------- Monier-Williams: genders, senses, adjectives in -mat / -vat
mwG = dd(set); mwS = []; last = {}; lastN = {}; mwAdj = set()
SENS = re.compile(r'\b(penis|vulva|pudend|privities|harlot|prostitute|whore|courtezan|excrement|ordure|f[a]?eces|urine|semen|menstru|catamite|coitus|copulat|sexual|outcast|Caṇḍāla|cunnus|anus)\b', re.I)
DOUBT = re.compile(r'\(\?\)|w\.r\.|wrong reading|perhaps|prob\. |doubtful')
def lead(g):
    g = g.strip()
    for _ in range(4):
        g2 = re.sub(r'^\([^)]*\)[,;]?\s*', '', g); g2 = re.sub(r'^‘[^’]*’[,;]?\s*', '', g2); g2 = re.sub(r'^\{[^}]*\}[,;]?\s*', '', g2)
        if g2 == g: break
        g = g2
    return g
fem_fix = []
for r in R['mw']:
    k1 = r['k1']; hk = k1 + '|' + r['h']; lex = r['lex']
    if lex == 'inh': lex = last.get(hk, '')
    elif lex: last[hk] = lex
    if not lex or not SLPOK.match(k1): continue
    parts = lex.split(':'); plain = {p for p in parts if p in ('m', 'f', 'n')}; alt = [p.split('#')[1] for p in parts if p.startswith('f#')]
    if 'm' in plain and 'n' in plain and ('f' in plain or alt):
        mwAdj.add(lk2(k1)); mwG[lk2(k1)].add('A'); continue
    gl = lead(r['gl'])
    if gl.startswith('of ') and lastN.get(hk): gl = 'N. ' + gl
    lastN[hk] = gl.startswith('N. of')
    targets = [(k1, g) for g in sorted(plain)]
    if alt and k1.endswith('a'):
        for x in alt:
            if x in ('A', 'I'):
                fs = k1[:-1] + x; mwG[lk2(fs)].add('f')
                if not plain: targets.append((fs, 'f'))
    for st, g in targets:
        mwS.append({'stem': st, 'g': g, 'gl': gl, 'L': r['L_only'], 'ls': r['ls'], 'amb': len(targets) > 1})
# feminine printed under an a-stem: accept the -A / -I stem only if another source has it
fixed = []
for s in mwS:
    st, g = s['stem'], s['g']
    if g == 'f' and st.endswith('a'):
        alts = [x for x in (st[:-1] + 'A', st[:-1] + 'I') if 'f' in skdG.get(lk2(x), ()) or 'f' in vcpG.get(lk2(x), ()) or any('f' in d['gr'] for d in dcsBy.get(lk2(x), [])) or (lk2(x), 'f') in shb]
        if len(alts) != 1: stat['mw_f_stem_dropped'] += 1; continue
        s = dict(s, stem=alts[0]); stat['mw_f_stem_recovered'] += 1
    mwG[lk2(s['stem'])].add(s['g']); fixed.append(s)
mwS = fixed
# ---------------- Amarakosha rows
U = R['uoh']; hk_ = dd(C); hp_ = dd(C)
for r in U:
    if r['kindof']: hk_[r['head']][r['kindof']] += 1
    if r['partof']: hp_[r['head']][r['partof']] += 1
def closure(first, table):
    out = []; x = first; seen = set()
    while x and x not in seen and len(out) < 7:
        seen.add(x); out.append(x); nx = table.get(x); x = nx.most_common(1)[0][0] if nx else None
    return out
MAN = lambda r, v: r['jati'] == 'manuzyaH' and r['varga'] == v
WAR = {'yodDA', 'senA', 'sEnyam'}
RUL = {'rAjA', 'samrAw', 'cakravartI', 'mantrI', 'aDikArI', 'praDAnodyogasTAH', 'sevakaH', 'kzatriyaH', 'jyOtizikaH', 'dUtaH', 'sAraTiH', 'purohitaH', 'aDipatiH', 'rAjYI', 'yuvarAjaH', 'dvArapAlaH', 'kaYcukI', 'cArapuruzaH'}
KIN = {'pitA', 'mAtA', 'BrAtA', 'BaginI', 'putraH', 'putrI', 'kanyA', 'patiH', 'patnI', 'SvaSuraH', 'SvaSrUH', 'jAmAtA', 'snuzA', 'pitAmahaH', 'pitAmahI', 'mAtAmahaH', 'mAtAmahI', 'pitfvyaH', 'mAtulaH', 'mAtulAnI', 'pOtraH', 'pOtrI', 'dOhitraH', 'nanAndA', 'devaraH', 'SyAlaH', 'sapatnI', 'banDuH', 'sagotraH', 'jYAtiH', 'BrAtfjAyA', 'BAgineyaH', 'BrAtrIyaH', 'svasrIyaH', 'pitarO', 'janakaH', 'jananI', 'apatyam', 'agrajaH', 'anujaH', 'prapitAmahaH', 'mAtfzvasA', 'pitfzvasA', 'yAtA', 'BrAtfvyaH'}
ART = {'nftyam', 'gItam', 'vAdyam', 'murajAdivAdyam', 'caturvAdyAH', 'nawaH', 'nawI', 'vIRA', 'tAlaH', 'krIqA', 'nftyaviSezaH', 'vAdyaviSezaH', 'gAnam', 'nAwyam', 'nartakaH', 'nartakI', 'svaraH', 'rAgaH'}
ONE = lambda r: r['upadhi'] != 'samUhaH' and 'samUhaH' not in r['head']      # a herd of cows is a group word, not an animal
RULES = [
 ('animals', lambda r, K, P: r['jati'] == 'stanapAyI' and ONE(r)), ('birds', lambda r, K, P: r['jati'] == 'pakzI' and ONE(r)), ('reptiles', lambda r, K, P: r['jati'] == 'sarIsfpaH' and ONE(r)), ('insects', lambda r, K, P: r['jati'] == 'kIwaH' and ONE(r)),
 ('aquatic', lambda r, K, P: r['jati'] in ('jalIyaH', 'uBayacaraH')), ('trees', lambda r, K, P: r['jati'] == 'vfkzaH'), ('creepers', lambda r, K, P: r['jati'] == 'latA'), ('herbs', lambda r, K, P: r['jati'] == 'ozaDiH'),
 ('grasses', lambda r, K, P: r['jati'] == 'tfRam'), ('waterplants', lambda r, K, P: r['jati'] == 'jalIyasasyaH'),
 ('flowers', lambda r, K, P: (bool({'puzpam', 'mallikA', 'kundam', 'avikasitapuzpam'} & set(K)) or r['head'] == 'puzpam') and r['upadhi'] != 'avayavaH'),      # a bud or a cluster is a part, not a flower plant
 ('plantparts', lambda r, K, P: r['varga'] == 'vanOzaDivargaH' and (r['upadhi'] == 'avayavaH' or 'vfkzaH' in P or r['kindof'] in ('patram', 'mUlamAtram', 'kAzWam'))),      # the mast and the rudder are 'wood' in the water chapter
 ('fruits', lambda r, K, P: 'vfkzaPalam' in K or r['head'] == 'Palam'),
 ('deities', lambda r, K, P: r['jati'] in ('devatA', 'ISvaraH')), ('celestials', lambda r, K, P: r['jati'] in ('devayoniH', 'alOkikacetanaH', 'alOkikaprARI')), ('sages', lambda r, K, P: r['jati'] == 'fziH' and r['head'] not in ('budDaH', 'SAkyamuniH')),
 ('heavenly', lambda r, K, P: r['jati'] in ('grahaH', 'nakzatram')), ('sky', lambda r, K, P: r['jati'] in ('AkASaH', 'vidyut', 'vAyuH')), ('time', lambda r, K, P: r['jati'] == 'kAlaH' and 'vegaH' not in K), ('directions', lambda r, K, P: r['jati'] == 'dik'),
 ('water', lambda r, K, P: r['jati'] == 'jalam'), ('rivers', lambda r, K, P: 'nadI' in K or r['head'] == 'nadI'), ('mountains', lambda r, K, P: 'parvataH' in K or r['head'] == 'parvataH'),
 ('land', lambda r, K, P: r['jati'] == 'pfTvI' and 'upakaraRam' not in K), ('natplaces', lambda r, K, P: r['jati'] == 'prAkftikasTAnam'), ('buildings', lambda r, K, P: r['jati'] == 'mAnavanirmitiH'), ('otherworlds', lambda r, K, P: r['jati'] == 'alOkikasTAnam'),
 ('minerals', lambda r, K, P: r['jati'] in ('DAtuH', 'mUlakam') or 'DAtuviSezaH' in K or 'ratnam' in K), ('fire', lambda r, K, P: r['jati'] in ('tejaH', 'dahanam', 'inDanajam') and not r['head'].endswith('uzRam')),
 ('relatives', lambda r, K, P: r['jati'] == 'manuzyaH' and (bool({'tanayaduhitroH_nAma', 'dampatI', 'banDuH', 'sagotraH'} & set(K)) or r['head'] in KIN)),
 ('people', lambda r, K, P: MAN(r, 'manuzyavargaH')),
 ('priests', lambda r, K, P: MAN(r, 'brahmavargaH') and r['head'] not in ('vaMSaH', 'gotram', 'kulam')),
 ('warriors', lambda r, K, P: MAN(r, 'kzatriyavargaH') and bool(WAR & set(K))),
 ('rulers', lambda r, K, P: MAN(r, 'kzatriyavargaH') and not (WAR & set(K)) and bool(RUL & (set(K) | {r['head']}))),
 ('trades', lambda r, K, P: (MAN(r, 'vESyavargaH') or MAN(r, 'SUdravargaH') or (r['upadhi'] == 'vfttiH' and r['varga'] not in ('brahmavargaH', 'kzatriyavargaH'))) and r['head'] not in ('nIcaH', 'mUrKaH', 'DUrtaH', 'KalaH', 'coraH')),
 ('body', lambda r, K, P: r['upadhi'] == 'avayavaH' and 'dehaH' in P), ('diseases', lambda r, K, P: 'rogaH' in K), ('emotions', lambda r, K, P: r['jati'] == 'mAnasikaBAvaH' and bool({'manovikAraH', 'SfNgArAdiH', 'icCA', 'navarasezvekaH'} & (set(K) | {r['head']}))), ('knowledge', lambda r, K, P: r['jati'] == 'budDiH'),
 ('speech', lambda r, K, P: r['jati'] in ('SabdaH', 'DvanyAtmakaH', 'varRAtmakaH', 'pOruzeyaH', 'apOruzeyaH')), ('colours', lambda r, K, P: r['jati'] == 'rUpam'),
 ('fragrance', lambda r, K, P: r['jati'] == 'ganDaH' or 'suganDadravyaBedaH' in K), ('measures', lambda r, K, P: r['jati'] == 'parimARaH' and bool({'mAnArTaH', 'parimARaH', 'mAnam'} & (set(K) | {r['head']}))),
 ('weapons', lambda r, K, P: (r['upadhi'] == 'AyuDam' or 'AyuDam' in K or 'sannAhaH' in K) and r['varga'] in ('kzatriyavargaH', 'svargavargaH')), ('clothing', lambda r, K, P: r['upadhi'] == 'vastram'), ('ornaments', lambda r, K, P: r['upadhi'] == 'ABaraRam'),
 ('vehicles', lambda r, K, P: r['upadhi'] in ('vAhanam', 'alOkikavAhanam') or r['jati'] == 'calanirjIvaH'), ('instruments', lambda r, K, P: r['upadhi'] == 'vAdyopakaraRam'),
 ('household', lambda r, K, P: r['upadhi'] in ('gArhikopakaraRam', 'gArhikopakaranam', 'upakaraRam') or (r['upadhi'] == 'AyuDam' and r['varga'] not in ('kzatriyavargaH', 'svargavargaH', 'nAnArTavargaH'))), ('food', lambda r, K, P: r['upadhi'] in ('pakvam', 'KAdyam')), ('produce', lambda r, K, P: r['upadhi'] == 'prAkftikaKAdyam' and 'samUhaH' not in K and 'rASiH' not in r['head']),
 ('drinks', lambda r, K, P: r['upadhi'] in ('pAnIyam', 'alOkikapAnIyam')), ('wealth', lambda r, K, P: r['upadhi'] == 'Danam'), ('groups', lambda r, K, P: r['upadhi'] == 'samUhaH'),
 ('army', lambda r, K, P: ('senA' in P or 'senA' in K) and r['jati'] != 'stanapAyI' and r['upadhi'] != 'avayavaH'), ('ritual', lambda r, K, P: 'yajYaH' in P or bool({'yajYaH', 'pUjA', 'dAnam', 'havyapAkaH'} & set(K))),
 ('arts', lambda r, K, P: r['varga'] == 'nAwyavargaH' and not (r['jati'] == 'manuzyaH' and r['head'] not in ART) and (r['jati'] in ('SabdaH', 'DvanyAtmakaH') or r['upadhi'] == 'vAdyopakaraRam' or bool(ART & (set(K) | {r['head']})))), ('fate', lambda r, K, P: r['jati'] == 'adfzwam'),
]
BLOCK_HEADS = {'purIzam', 'svEriRI', 'rajasvalA', 'caRqAlaH', 'mUtram', 'veSyA', 'yoniH', 'liNgam', 'napuMsakam', 'saNkaravarRaH', 'kulawA', 'jAraH'}
senses = []; cand = set(); headMembers = dd(set); amRows = dd(list)
def add(stem, g, cls, src, ref, **kw):
    cand.add((stem, g)); senses.append(dict(k=lk2(stem), g=g, cls=cls, src=src, ref=ref, **kw))
akadj = set()          # round 12: Amarakośa adjective rows (vi.), cited in the masculine like every adjective answer (शुक्लः, धवलः)
for r in U:
    if r['g'] == 'adj' and r['stem'] == 'avyaya': stat['ak_skipped_avyaya_label'] += 1; continue      # round 12 (Sanskrit review): "…तदव्ययम्" says a word is indeclinable; not a word of the group
    adjrow = r['g'] == 'adj' and r['varga'] != 'nAnArTavargaH'
    gs = ['m'] if adjrow else ([x for x in r['g'] if x in 'mfn'] if r['g'] in ('m', 'f', 'n', 'mn', 'mf', 'fn') else [])
    if not gs: stat['ak_skipped_' + r['g']] += 1; continue
    if adjrow: akadj.add(r['stem']); stat['ak_adjective_rows'] += 1
    if 'bahu' in r['graw'] or 'xvi' in r['graw']: stat['ak_skipped_plural_or_dual_only'] += 1; continue
    if r['stem'].endswith('nAmaka'): stat['ak_skipped_meta_entry'] += 1; continue
    K = closure(r['kindof'], hk_); P = closure(r['partof'], hp_); nan = r['varga'] == 'nAnArTavargaH'
    ref = 'AK ' + '.'.join(r['ref'].split('.')[:3]); blocked = r['head'] in BLOCK_HEADS or 'malam' in K
    for g in gs:
        cand.add((r['stem'], g)); amRows[(lk2(r['stem']), g)].append({'head': r['head'], 'nan': nan, 'ref': ref})
        if blocked: stat['ak_sense_blocked'] += 1; continue          # the sense, not the word
        for cid, test in RULES:
            if not adjrow and test(r, K, P): add(r['stem'], g, cid, 'ak', ref, head=r['head'], nan=nan)      # an adjective names no kind of thing
        add(r['stem'], g, 'syn:' + r['head'], 'ak', ref, head=r['head'], nan=nan, **({'adj': True} if adjrow else {})); headMembers[r['head']].add((lk2(r['stem']), g))
# ---------------- MW gloss patterns (class), epithets, proper names
A = r'(?:a|an|the|N\. of a|N\. of an|a kind of|a species of|a sort of|a partic\.|a particular|another)'
A2 = r'(?:a|an|the|a kind of|a species of|a sort of|a partic\.|a particular|another)'
E_ = r'(?![-\w])(?! or )'
PAT = [
 ('tree', 'trees', re.compile(r'^' + A + r' (?:\w+ )?tree' + E_ + r'|^the tree [A-Z]')),
 ('plant', 'plants', re.compile(r'^' + A + r' (?:\w+ )?(?:plant|shrub|creeper|herb)' + E_ + r'|^the plant [A-Z]|^N\. of (?:various|several|different) plants')),
 ('grass', 'grasses', re.compile(r'^' + A + r' (?:\w+ )?(?:grass|reed|cane|bamboo)' + E_)),
 ('flower', 'flowers', re.compile(r'^' + A + r' (?:\w+ )?(?:flower|jasmine|lotus|water-lily)' + E_)),
 ('bird', 'birds', re.compile(r'^' + A + r" (?:\w+ )?bird(?!')" + E_)),
 ('fish', 'aquatic', re.compile(r'^' + A + r' (?:\w+ )?fish' + E_)),
 ('snake', 'reptiles', re.compile(r'^' + A2 + r' (?:\w+ )?(?:snake|serpent|lizard)' + E_)),
 ('insect', 'insects', re.compile(r'^' + A + r' (?:\w+ )?(?:insect|bee|worm|ant|fly|spider|scorpion|locust)' + E_)),
 ('animal', 'animals', re.compile(r'^' + A2 + r' (?:\w+ )?(?:animal|deer|antelope|monkey|ape)' + E_)),
 ('river', 'rivernames', re.compile(r'^N\. of (?:a|the|several|various|two) (?:\w+ )?rivers?' + E_)),
 ('mountain', 'mountainnames', re.compile(r'^N\. of (?:a|the|several|various) (?:\w+ )?mountains?(?! (?:tribe|race|people))' + E_)),
 ('instrument', 'instruments', re.compile(r'^' + A + r' (?:\w+ )?(?:musical instrument|drum|lute|flute)' + E_)),
 ('weapon', 'weapons', re.compile(r'^' + A2 + r' (?:\w+ )?(?:weapon|missile|sword|arrow|spear|lance|javelin|dagger)' + E_)),
 ('gem', 'minerals', re.compile(r'^' + A + r' (?:\w+ )?(?:gem|jewel|precious stone|mineral|metal)' + E_)),
 ('disease', 'diseases', re.compile(r'^' + A + r' (?:\w+ )?(?:disease|fever)' + E_)),
 ('grain', 'produce', re.compile(r'^' + A + r' (?:\w+ )?(?:grain|rice|corn|pulse)' + E_)),
 ('perfume', 'fragrance', re.compile(r'^' + A + r' (?:\w+ )?(?:perfume|fragrant substance)' + E_)),
 ('ornament', 'ornaments', re.compile(r'^' + A + r' (?:\w+ )?ornament' + E_)),
 ('garment', 'clothing', re.compile(r'^' + A + r' (?:\w+ )?(?:garment|cloth)' + E_)),
]
EP = {'Viṣṇu': 'vizRuH', 'Kṛṣṇa': 'kfzRaH', 'Śiva': 'SivaH', 'Rudra': 'SivaH', 'Indra': 'indraH', 'Agni': 'agniH', 'the sun': 'sUryaH', 'the Sun': 'sUryaH', 'the moon': 'candraH', 'the Moon': 'candraH', 'Kāma-deva': 'kAmadevaH', 'Kāma': 'kAmadevaH', 'the god of love': 'kAmadevaH',
      'Durgā': 'pArvatI', 'Pārvatī': 'pArvatI', 'Umā': 'pArvatI', 'Lakṣmī': 'lakzmI', 'Skanda': 'kArtikeyaH', 'Kārttikeya': 'kArtikeyaH', 'Gaṇeśa': 'gaReSaH', 'Brahmā': 'brahmA', 'Yama': 'yamaH', 'Kubera': 'kuberaH', 'Arjuna': 'arjunaH', 'Garuḍa': 'garuqaH', 'Bala-rāma': 'balaBadraH', 'Bala-deva': 'balaBadraH', 'Varuṇa': 'varuRaH', 'Sarasvatī': 'sarasvatI', 'the Ganges': 'gaNgA', 'Gaṅgā': 'gaNgA', 'Buddha': 'budDaH', 'Hanumat': 'hanumAn', 'Bhīma': 'BImaH', 'Yudhi-ṣṭhira': 'yuDizWiraH', 'Rāma': 'rAmaH', 'Sītā': 'sItA', 'Rāvaṇa': 'rAvaRaH', 'Karṇa': 'karRavIraH', 'Draupadī': 'drOpadI', 'Bhīṣma': 'BIzmaH'}
epre = re.compile(r'^N\. of (' + '|'.join(re.escape(k) for k in sorted(EP, key=len, reverse=True)) + r")(?![\w'’-])")
NAMEP = [
 ('rel', re.compile(r'^N\. of (?:a|the|one of the)(?: \w+)? (son|daughter|wife|brother|sister|father|mother|sons|wives|daughters)s? of ((?:[A-ZĀĪŪṚŚṢ][\w-]+)(?: and [A-ZĀĪŪṚŚṢ][\w-]+)?)')),
 ('rakshasa', re.compile(r'^N\. of (?:a|an) (?:Rākṣasa|Rākṣasī|Rakshas)\b')), ('asura', re.compile(r'^N\. of (?:a|an) (?:Asura|Daitya|Dānava|demon)\b')), ('monkey', re.compile(r'^N\. of (?:a|an) (?:monkey|ape)\b')),
 ('rishi', re.compile(r'^N\. of (?:a|an) (?:\w+ )?(?:Ṛṣi|Muni|sage|Brahmarṣi|Devarṣi)\b')), ('town', re.compile(r'^N\. of (?:a|an|the) (?:\w+ )?(?:town|city|capital)\b')),
 ('country', re.compile(r'^N\. of (?:a|an|the) (?:\w+ )?(?:country|people|district|kingdom)\b')), ('king', re.compile(r'^N\. of (?:a|an) (?:\w+ )?(?:king|prince)\b')),
 ('naga', re.compile(r'^N\. of (?:a|an) (?:Nāga|serpent-demon|serpent-king|snake-demon)\b')), ('apsaras', re.compile(r'^N\. of (?:a|an) Apsaras\b')),
 ('tirtha', re.compile(r'^N\. of (?:a|an) (?:Tīrtha|sacred bathing-place|place of pilgrimage)\b')), ('weaponname', re.compile(r'^N\. of (?:a|an) (?:\w+ )?(?:weapon|missile|sword|bow|arrow|club|mythical weapon)\b')),
]
names = []; rankc = C()
for s in mwS:
    gl = s['gl']; rk = rankc[(s['stem'], s['g'])]; rankc[(s['stem'], s['g'])] += 1
    if SENS.search(gl[:90]): stat['mw_sense_blocked'] += 1; continue      # the sense, not the word
    doubt = bool(DOUBT.search(gl[:140]))
    for pid, cid, rx in PAT:
        if not doubt and rx.search(gl):
            add(s['stem'], s['g'], cid, 'mw:' + pid, 'MW', L=s['L'], amb=s['amb'], ev=gl[:70], rank=rk); stat['mw_' + pid] += 1; break
    m = epre.search(gl)
    if m and not doubt: add(s['stem'], s['g'], 'syn:' + EP[m.group(1)], 'mw:ep', 'MW', L=s['L'], amb=s['amb'], ev=gl[:70], rank=rk); stat['mw_ep'] += 1
    for pid, rx in NAMEP:
        m = rx.search(gl)
        if m and not doubt:
            cand.add((s['stem'], s['g'])); names.append({'k': lk2(s['stem']), 'stem': s['stem'], 'g': s['g'], 'p': pid, 'ev': gl[:80], 'ls': s['ls'], 'rank': rk, 'rel': [m.group(1).rstrip('s'), m.group(2).replace('-', '')] if pid == 'rel' else None}); break
    cand.add((s['stem'], s['g']))
# ---------------- DCS sense tree
INST = {'river', 'mountain', 'elephant', 'water', 'sun'}
SBC = [('56963', 'trees', 'tree'), ('6837', 'birds', 'bird'), ('42465', 'rivernames', 'river'), ('41988', 'mountainnames', 'mountain'), ('8019', 'reptiles', 'snake'), ('12408', 'aquatic', 'fish'), ('10403', 'insects', 'insect'), ('8751', 'animals', 'mammal'),
       ('22811', 'weapons', 'weapon'), ('18995', 'instruments', 'instrument'), ('61365', 'diseases', 'disease'), ('25729', 'body', 'bodypart'), ('63780', 'minerals', 'gem'), ('12361', 'syn:hastiH', 'elephant'), ('64492', 'syn:jalam', 'water'), ('42311', 'syn:sUryaH', 'sun'),
       ('17103', 'clothing', 'garment'), ('18011', 'ornaments', 'jewelry'), ('52706', 'herbs', 'herb'), ('576', 'plants', 'plant')]
for cid, cls, tag in SBC:
    for c in desc(cid, ('~', 'i') if tag in INST else ('~',)):
        for lid, cnt in lexi.get(c, {}).items():
            v = D.get(lid); dc = DD.get(lid)
            if not v or not dc or GR.get(dc['gr']) in (None, 'A'): continue
            s = iast2slp(v['lemma'])
            if not SLPOK.match(s): continue
            if s.endswith('ant'): s = s[:-3] + 'at'
            for g in GR[dc['gr']]: add(s, g, cls, 'sb:' + tag, 'DCS', cnt=cnt, ev=nm.get(c, ['', ''])[0][:40])
# ---------------- every noun the dictionaries list is a lexicon candidate (needed for the shape prompts)
for r in R['vcp']:
    if r['g'] in ('m', 'f', 'n', 'mf', 'mn'):
        for g in r['g']: cand.add((r['stem'], g))
adjc = set()
for r in R['shabda']:
    if r['g'] == 'm' and (r['stem'].endswith('mat') or r['stem'].endswith('vat')) and lk2(r['stem']) in mwAdj: adjc.add(r['stem'])
# ---------------- evaluate
LEGAL_FINAL = set('aAiIuUfFxXeEoOHMkwtpNRnml')      # sounds a finished word can end in
PAUSA = {'d': 't', 'D': 't', 'b': 'p', 'B': 'p', 'g': 'k', 'G': 'k', 'q': 'w', 'Q': 'w'}
GM = {'Masc': 'm', 'Fem': 'f', 'Neut': 'n'}; GN_ = {'m': 'Masc', 'f': 'Fem', 'n': 'Neut'}
def evaluate(stem, g, adj=False):
    k = lk2(stem); att = set(); e = {'stem': stem, 'g': g}
    am = amRows.get((k, g), [])
    if am: att.add('amara')
    if (g in mwG.get(k, ())) or (adj and 'A' in mwG.get(k, ())): att.add('mw')
    if g in halG.get(k, ()): att.add('hal')
    if (g in vcpG.get(k, ())) or (adj and 'A' in vcpG.get(k, ())): att.add('vcp')
    dl = [d for d in dcsBy.get(k, []) if g in d['gr'] or (adj and d['gr'] == 'A')]
    n = sum(d['n'] for d in dl); gcn = sum(d['gc'].get(GN_[g], 0) for d in dl); gall = sum(sum(d['gc'].values()) for d in dl)
    if gcn >= 2 and gcn >= 0.15 * gall: att.add('dcs')
    cands = dd(set); dscore = C(); r = rule_nom(stem, g)
    hw = lk2(stem) in apSet or g in skdG.get(lk2(stem), ())             # the stem itself is printed as a headword by Apte or the Śabdakalpadruma
    if r: cands[r].add('rule')
    if r and stem[-1] not in 'aAiIuUfFxXeEoO' and hw: cands[r].add('hw')
    for nom in shb.get((k, g), []): cands[nom].add('shabda')
    for d in dl:
        tot = C()
        for src, wgt in ((d['nom'], 2), (d['nomRec'], 1)):
            for key, cnt in src.items():
                G, form = key.split(':', 1)
                if GM.get(G) == g: tot[iast2slp(form)] += cnt * wgt
        for form, sc in tot.items():
            if sc >= 2 and SLPOK.match(form): cands[form].add('dcs'); dscore[form] += sc
    if g == 'f' and stem[-1] == 'I':
        # लक्ष्मीः श्रीः धीः ह्रीः भीः तन्त्रीः keep the visarga; नदी स्त्री do not.  The stem cannot tell, so a source that prints the nominative decides.
        v = stem + 'H'; shn = set(shb.get((k, g), []))
        pv = v in shn or g in skdX.get(nkey(v), ())                     # Apte prints these as stems, so only the declension tables and SKD count here
        pb = stem in shn or g in skdX.get(nkey(stem), ())
        mono = len(re.findall(r'[aAiIuUfFxXeEoO]', stem)) == 1 and stem != 'strI'      # श्रीः धीः ह्रीः भीः: one-syllable feminines always keep the visarga
        if (pv and not pb) or mono:
            sc = max(dscore.get(stem, 0), dscore.get(v, 0)); cands.pop(stem, None); cands[v].add('rule' if mono else 'printed'); dscore[v] = sc
            if lk2(stem) in apSet: cands[v].add('ap90')
            if 'dcs' in att: cands[v].add('dcs')
    if g == 'm' and re.search(r'[mv]at$', stem): cands[stem[:-2] + 'An'].add('rule')      # हनुमत् -> हनुमान्; counts only when a source prints it (below)
    # round 3: a regular vowel stem has exactly one nominative (नागा f. is नागा, never नागी): other candidate forms are another word
    if r and ((stem[-1] == 'a' and g in 'mn') or (stem[-1] in 'AI' and g == 'f')):
        okf = {lk2(r)} | ({lk2(stem + 'H')} if stem[-1] == 'I' else set())
        for form in list(cands):
            if lk2(form) not in okf: cands.pop(form); dscore.pop(form, None)
    # round 3: a consonant stem's nominative ends in a sound a word can end in. A printed form in -d/-bh/-s/-r is the stem
    # (शरद्, ककुभ्, भास्, वार्): it is replaced by its pausa form by rule -- final द्/ध्->त्, ब्/भ्->प्, ग्/घ्->क्, ड्/ढ्->ट् (8.2.39, 8.4.56),
    # and स्/र्->ः after a long vowel in a one-syllable stem (भाः, माः, वाः) -- or dropped. -पद् masculines are left to a printed
    # source: their nominative is -पात् (पद् 'foot' has no nominative at all, 6.1.63), never -पत्.
    if stem[-1] not in 'aAiIuUfFxXeEoO':
        for form in list(cands):
            if form[-1] in LEGAL_FINAL and not (stem.endswith('pad') and g == 'm' and form.endswith('pat')): continue
            cands.pop(form); dscore.pop(form, None)
            if stem.endswith('pad') and g == 'm': continue
            pf = None
            if form[-1] in PAUSA and lk2(form) == lk2(stem): pf = form[:-1] + PAUSA[form[-1]]
            elif form[-1] in 'sr' and lk2(form) == lk2(stem) and form[-2:-1] in ('A', 'I', 'U') and len(re.findall(r'[aAiIuUfFxXeEoO]', stem)) == 1: pf = form[:-1] + 'H'
            if pf:
                cands[pf].add('rule')
                if hw: cands[pf].add('hw')
                stat['pausa_nominative'] += 1
    best = None
    for form, srcs in list(cands.items()):
        fk = lk2(form)
        if fk in apSet: srcs.add('ap90')
        if g in skdG.get(fk, ()) or (adj and 'adj' in skdG.get(fk, ())): srcs.add('skd')
        key = (len(srcs), 'rule' in srcs or 'shabda' in srcs, dscore.get(form, 0), form)
        if best is None or key > best[0]: best = (key, form, srcs)
    if best:
        form, srcs = best[1], set(best[2])
        for f2, s2 in cands.items():
            if lk2(f2) == lk2(form): srcs |= s2
        if 'ap90' in srcs: att.add('ap90')
        if 'skd' in srcs: att.add('skd')
        e['nom'] = form; e['ns'] = sorted(srcs); e['nsc'] = dscore.get(form, 0)
    else: e['nom'] = None; e['ns'] = []
    ns = set(e['ns']); ok = len(att) >= 2 and len(ns) >= 2 and e['nom'] is not None and slp2deva(e['nom']) is not None
    if ok and stem[-1] not in 'aAiIuU' and not ('shabda' in ns or 'skd' in ns or ('ap90' in ns and e['nom'] != stem) or {'rule', 'hw'} <= ns or ('rule' in ns and len(ns) >= 2 and e['nom'] == rule_nom(stem, g))): ok = False
    if ok and e['nom'][-1] not in LEGAL_FINAL: ok = False                                  # round 3 gate: never a bare stem as a nominative
    if e.get('nom'): e['nom'] = undouble(e['nom'])
    e['stem'] = undouble(stem)
    if ok and re.search(r'[^aAiIuUfFxXeEoOMH][^aAiIuUfFxXeEoOMH]$', e['nom']): ok = False      # हनुमन्त् is a stem, not a nominative
    e['adjtoo'] = k in mwAdj
    e.update(att=sorted(att), n=n, texts=max([d['texts'] for d in dl] or [0]), semtot=sum(d['semtot'] for d in dl), ep={x: sum(d['ep'].get(x, 0) for d in dl) for x in 'RMH'}, ok=ok, adj=adj,
             heads=sorted({a['head'] for a in am}), pheads=sorted({a['head'] for a in am if not a['nan']}))
    grp = C()
    for d in dl:
        for gg, cc in d['grp'].items(): grp[gg] += cc
    e['grp'] = dict(grp)
    return e
lex = {}
for stem, g in sorted(cand):
    k = (lk2(stem), g)
    if k in lex and lex[k]['ok']: continue
    e = evaluate(stem, g)
    if k not in lex or e['ok']: lex[k] = e
for stem in sorted(adjc | akadj):
    k = (lk2(stem), 'm')
    if k in lex and lex[k]['ok'] and stem not in adjc: continue      # round 12: a -mat/-vat adjective stays one (mfn) when an Amarakośa row also verifies its masculine
    e = evaluate(stem, 'm', adj=True)
    if e['ok']: lex[k] = e
# ---------------- Sabdakalpadruma / Vacaspatyam definitions -> senses on verified words (looked up, never copied)
nomIdx = dd(list)
for (k, g), e in lex.items():
    if e['ok']: nomIdx[lk2(e['nom'])].append((k, g))
skdsense = []
for r in R['skd']:
    if r['g'] not in 'mfn' or not r['def']: continue
    for (k, g) in nomIdx.get(lk2(r['hw']), []):
        if g == r['g']: skdsense.append({'k': k, 'g': g, 'def': r['def'], 'cite': r['cite'], 'd': 'skd'})
for r in R['vcp']:
    if r['g'] not in ('m', 'f', 'n', 'mf', 'mn') or not r['def']: continue
    for g in r['g']:
        if (lk2(r['stem']), g) in lex and lex[(lk2(r['stem']), g)]['ok']: skdsense.append({'k': lk2(r['stem']), 'g': g, 'def': r['def'], 'cite': '', 'd': 'vcp'})
okn = sum(1 for e in lex.values() if e['ok'])
stat.update({'lexicon_candidates': len(lex), 'lexicon_verified': okn, 'senses': len(senses), 'names': len(names), 'defsenses': len(skdsense), 'seconds': round(time.time() - t0, 1)})
hinfo = {}
for r in U:
    hinfo.setdefault(r['head'], {'jati': C(), 'varga': C()}); hinfo[r['head']]['jati'][r['jati']] += 1; hinfo[r['head']]['varga'][r['varga']] += 1
hinfo = {h: {'jati': v['jati'].most_common(1)[0][0], 'varga': v['varga'].most_common(1)[0][0]} for h, v in hinfo.items()}
json.dump({'headinfo': hinfo, 'lex': [dict(e, k=k[0]) for k, e in lex.items()], 'senses': senses, 'names': names, 'defs': skdsense, 'NL': NL, 'heads': {h: len(v) for h, v in headMembers.items()}, 'stat': stat}, open(W + '/tmp/lex.json', 'w'), ensure_ascii=False)
print(json.dumps(stat, ensure_ascii=False))
