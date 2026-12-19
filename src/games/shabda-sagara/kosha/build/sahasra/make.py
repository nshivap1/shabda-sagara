#!/usr/bin/env python3 -I
"""Round 14: the names of three sahasranāmas, as answers of their god's card (owner, 18 Dec: "every name" counts).

Sources (all on disk in this folder or in the DCS corpus):
  vishnu.names.txt  the Viṣṇusahasranāma (Mahābhārata 13.135): the names of the nāmāvalī of sanskritdocuments.org
                    (vishnaam.itx, sha256 00f61971…) kept only where the stotra of the same site (vsahasranew.itx, 38def221…)
                    has that nominative at that place (extract.js does the alignment in a browser page; the list it wrote
                    has sha256 bec04324…). Two documents typed apart must agree on every name.
  lalita.names.txt  the Lalitāsahasranāma (Brahmāṇḍapurāṇa, Lalitopākhyāna) the same way: lalitaa1000.itx (63af631a…)
                    against lalita.itx (1baf7f36…); the list has sha256 61394f22….
  DCS MBh 13.17     the Śivasahasranāma of the Mahābhārata (Taṇḍin's hymn), lemmatised and tagged by the DCS: every
                    nominative singular from "sthiraḥ sthāṇuḥ" to "śrīmāñ śrīvardhano jagat" (the names), its form rebuilt
                    from the DCS analysis (a compound: its written form with the last member's unsandhied form).
The Viṣṇu list is also checked against the DCS text of MBh 13.135 (the DCS holds the first part of the chapter).

Writes ../curated/sahasra-names.json (the recall-accept contract: card, word, stem, gender, source, note) and
$KOSHA_WORK/tmp/sahasra_report.json (every name left out, with the reason). Deterministic.
"""
import sys, os, re, json, collections
HERE = os.path.dirname(os.path.abspath(__file__)); BUILD = os.path.dirname(HERE); sys.path.insert(0, BUILD)
from kosha_lib import slp2deva, deva2slp, iast2slp, aksharas, nkey
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work')
DCS = W + '/src/dcs/dcs/data/conllu/files/Mahābhārata/'

def read_list(fn):
    out = []
    for ln in open(HERE + '/' + fn, encoding='utf-8'):
        n, nom = ln.split()
        out.append((int(n), nom))
    return out

# ---- DCS: the tokens of a chapter, words rebuilt (a range line and its parts, or one token)
def dcs_words(path, start, stop=None):
    sents = []; on = False; cur = None
    for line in open(path, encoding='utf-8'):
        if line.startswith('# text = '):
            t = line[9:].strip()
            if start in t: on = True
            if stop and stop in t: on = False
            if on: cur = {'text': t, 'tok': []}; sents.append(cur)
            continue
        if not on or line.startswith('#') or not line.strip() or cur is None: continue
        cur['tok'].append(line.rstrip('\n').split('\t'))
    for s in sents:
        toks = s['tok']; i = 0; ws = []
        while i < len(toks):
            f = toks[i]
            if '-' in f[0]:
                a, b = map(int, f[0].split('-')); parts = toks[i + 1:i + 2 + b - a]; i += 2 + b - a
                ws.extend(range_words(f[1], parts))
                continue
            i += 1
            uns = re.search(r'Unsandhied=([^|]+)', f[9])
            ws.append({'form': uns.group(1) if uns else f[1], 'feats': f[5], 'lemma': f[2], 'cpd': False})
        s['words'] = ws
    return sents

PREFIX = {'a', 'an', 'su', 'sa', 'ati', 'na', 'dus', 'nis'}      # uncased first members the DCS writes apart (a-dīna, su-chattra, sa-phala-udaya, na-eka-ātman)
PARTICLE = {'ca', 'eva', 'tu', 'hi', 'api', 'tathā', 'iti', 'vai', 'ha', 'atha'}
LEAD = {'hi': ('hy', 'hi'), 'tu': ('tv', 'tu')}      # a particle before the word in one written token: its spelling there
def range_words(surf, parts):
    """the words of one written token (a range line): its runs of compound members, each ending in a cased word. A run of more than
    one part is rebuilt from the written token (its last member in its unsandhied form) where the token can be cut there: the run starts
    the token, or only hi / tu stand before it; a run inside the token (naikasānucaraś-calaḥ) is left out rather than guessed"""
    def cased(p): return 'Case=' in p[5] and 'Case=Cpd' not in p[5]
    def unsand(p):
        m = re.search(r'Unsandhied=([^|]+)', p[9]); return m.group(1) if m else p[1]
    runs = []; cur = []
    for p in parts:
        cur.append(p)
        if cased(p) or (p[2] in PARTICLE and 'Case=' not in p[5]) or p is parts[-1]: runs.append(cur); cur = []
    out = []; before = []
    for r in runs:
        last = r[-1]
        if len(r) == 1:
            out.append({'form': unsand(last), 'feats': last[5], 'lemma': last[2], 'cpd': False})
        elif cased(last) and all('Case=Cpd' in p[5] or (p[2] in PREFIX and 'Case=' not in p[5]) for p in r[:-1]):
            sf = surf; ok = True
            for q in before:
                if q[2] not in LEAD: ok = False; break
                pre = next((x for x in LEAD[q[2]] if sf.startswith(x)), None)
                if pre is None: ok = False; break
                sf = sf[len(pre):]
            fin = unsand(last); stub = last[1][:max(1, len(last[1]) - 2)]; j = sf.rfind(stub); whole = (sf[:j] + fin) if j > 0 else None
            if whole is None and stub[:1] in 'aāiīuūṛeo' and len(stub) > 2:      # a vowel-initial last member fused with the one before (sa-phala-udaya = saphalodayaḥ)
                j = sf.rfind(stub[1:]); whole = (sf[:j] + fin[1:]) if j > 0 else None
            out.append({'form': whole if ok else None, 'feats': last[5], 'lemma': '-'.join(p[2] for p in r), 'cpd': True})
        before.extend(r)
    return out

def feat(w, k):
    m = re.search(k + r'=(\w+)', w['feats']); return m.group(1) if m else ''

SHIVA_FORM = {'ahar': 'ahaH'}      # the DCS's unsandhied ahar is the nominative ahaḥ ("muhūrto 'haḥ")
SHIVA_NOT_NAME = {'paramam', 'param'}      # "akṣaraṃ paramaṃ brahma", "paraṃ brahma": the adjective of brahma, not a name of its own
def shiva_names():
    sents = dcs_words(DCS + 'Mahābhārata-1697-MBh, 13, 17-9233.conllu', 'sthiraḥ sthāṇuḥ', 'yathāpradhānaṃ bhagavān')
    out = []; seen = set(); phrase = []
    for s in sents:
        ws = s['words']
        for i, w in enumerate(ws):
            if feat(w, 'Case') != 'Nom' or feat(w, 'Number') != 'Sing' or feat(w, 'Gender') not in ('Masc', 'Neut') or not w['form']: continue
            prv = [x for x in ws[:i] if x['lemma'] not in PARTICLE][-1:]; nxt = [x for x in ws[i + 1:] if x['lemma'] not in PARTICLE][:1]
            near = prv + nxt      # the neighbours, particles (ca, tu, hi) skipped: "bandhanas tv asurendrāṇām" 
            if any(feat(x, 'Case') == 'Gen' for x in near):      # "brahmavidāṃ varaḥ", "sthāvarāṇāṃ patiḥ": the head of a phrase, not a name by itself
                phrase.append(w['form'] + ' (' + s['text'] + ')'); continue
            f0 = re.sub(r"^['’]", 'a', w['form'])      # "...o 'rthārtha...": the avagraha stands for the word's own a
            slp = SHIVA_FORM.get(iast2slp(f0), iast2slp(f0))
            if not slp or slp in SHIVA_NOT_NAME: continue
            g = 'm' if feat(w, 'Gender') == 'Masc' else 'n'
            if (slp, g) in seen: continue
            seen.add((slp, g)); out.append({'slp': slp, 'g': g, 'verse': s['text'], 'lemma': w['lemma']})
    return out, phrase

def vishnu_dcs():
    sents = dcs_words(DCS + 'Mahābhārata-1815-MBh, 13, 135-9424.conllu', 'viśvaṃ viṣṇur')
    return {iast2slp(w['form']) for s in sents for w in s['words'] if w['form'] and feat(w, 'Case') == 'Nom' and feat(w, 'Number') == 'Sing'}, sents

# ---- what a name must be to be an answer
UNTYPABLE = re.compile(r'.[\u0905-\u0914\u0960\u0961\u090c]')
SENSJ = json.load(open(BUILD + '/curated/sensitive.json', encoding='utf-8'))
SENS = {x['sa'] for x in SENSJ['words']} | {x['sa'] for x in json.load(open(BUILD + '/sensitive-extra.json', encoding='utf-8'))['words']}
FR = SENSJ['rule_fragments']
def sensitive(dv): return dv in SENS or (dv not in FR.get('except', {}) and any(f in dv for f in FR['contains']))
# The hymns' own words that a teenage word game leaves out (rule R5 and the owner's content rules): erotic and genital words, the
# words of drink and intoxication, and varṇa words. SLP1 fragments, matched on the nominative; the reason goes to the report.
HYMN_OUT = [
    (r'stana|kuca|nitamba|jaGana|romAli', 'body words of the erotic description (R5)'),
    (r'^rati|mahArati|kAmakalA|kAmakeli|ramaRalampawA|SfNgArarasa|nityaklinnA|^kAmI$|vilAsinI|^BoginI$|lolAkzIkAma|^subIjaH$', 'erotic sense (R5)'),      # review r14: लोलाक्षीकामरूपिणी, सुबीजः (as महाबीजः)
    (r'Bag[aA](?!v)', 'bhaga, an erotic sense (R5): kept only in bhagavat'),      # review r14 P0-1: भगाराध्या
    (r'(?<!pa)yoni', 'yoni, a genital sense (R5: महायोनिः, वियोनिजः are on the list)'),
    (r'liNg', 'liṅga, a genital sense (R5: महालिङ्गः is on the list)'),
    (r'(?<!p)retA|(?<!p)retas', 'retas "semen" (R5: रेतस्वान् is on the list)'),
    (r'meQra|vfzaRa|muzka|SiSna', 'genital words (R5)'),
    (r'madaSAlinI|madaGUrRita|madavihvalA|pAnAlasA|^mattA$|kAdambarIpriyA', 'drink and intoxication'),
    (r'brAhmaR|brahmaRya|^vipra|dvija|kzatriy|SUdra|vEzy|varRASrama', 'a varṇa word (owner: no caste or varṇa words)'),
]
HYMN_KEEP = {'suBagA'}      # subhagā "fortunate, beloved": not bhaga's erotic sense
def hymn_out(slp):
    if slp in HYMN_KEEP: return None
    for rx, why in HYMN_OUT:
        if re.search(rx, slp): return why
    return None
MR = json.load(open(BUILD + '/curated/must-reject.json', encoding='utf-8'))
# Another god's familiar name (rarity under 200 on that god's card: हरिः, शक्रः on the Śiva card, रुद्रः, स्कन्दः on the Viṣṇu card) stays
# off the card, as the reviewer's probes already keep विष्णुः off Śiva's and शिवः, ब्रह्मा off Viṣṇu's: the hymns call their god by every
# god's name, and a player who types हरिः for Śiva has most likely mixed up the cards. Read from the shipped catalogue (a hymn's name never
# gets a rarity under 200, so the answer does not depend on this round). Kept: the god's own forms (Kṛṣṇa, Balarāma, Rāma for Viṣṇu;
# Pārvatī for Lalitā) and three general words (कालः "time", ईश्वरः "lord", प्रद्युम्नः the vyūha of Viṣṇu).
DEITY = ['syn:vishnu', 'syn:shiva', 'syn:parvati', 'syn:lalita', 'syn:lakshmi', 'syn:sarasvati', 'syn:brahma', 'syn:indra', 'syn:kartikeya', 'syn:ganesha',
         'syn:kama', 'syn:yama', 'syn:kubera-or-varuna', 'syn:krishna', 'syn:balarama', 'syn:rama', 'syn:ganga']
OWN = {'syn:vishnu': {'syn:vishnu', 'syn:krishna', 'syn:balarama', 'syn:rama'}, 'syn:shiva': {'syn:shiva'}, 'syn:lalita': {'syn:lalita', 'syn:parvati'}}
GENERAL = {'कालः', 'ईश्वरः', 'प्रद्युम्नः'}
_CAT = {c['id']: c for c in json.load(open(os.path.dirname(BUILD) + '/catalog.json', encoding='utf-8'))}
_PW = json.load(open(os.path.dirname(BUILD) + '/pack.json', encoding='utf-8'))['words']
EASY = {c: {_PW[m[0]][0] for m in _CAT[c]['members'] if m[1] < 200} for c in DEITY if c in _CAT}
def other_god(card, dv):
    if dv in GENERAL: return None
    hit = sorted(c for c, v in EASY.items() if c not in OWN[card] and dv in v)
    return ('a familiar name of another god (%s)' % ', '.join(hit)) if hit else None
def refused(card, dv): return any(x['sa'] == dv for p, l in MR['prompts'].items() if p == card or MR.get('id_aliases', {}).get(p) == card for x in l)
# round 13 keeps a wrong-gender form out of the pack where it would shadow the verified word (अक्षरः for अक्षरम्: the game's
# "wrong ending" correction needs it unknown); a hymn's name of that spelling stays out too
SLIPS = {x['sa'] for l in MR['prompts'].values() for x in l if 'misspelling' in x.get('reason', '')}

def spell(slp):
    """the pack's spelling: a class nasal for an anusvāra before a stop or a nasal (as 05_catalog.py's disp), and a nominative's final
    stop voiceless (the DCS's unsandhied sucāravid, sahasrapād are the nominatives सुचारवित्, सहस्रपात्)"""
    s = re.sub(r'M([nm])', r'\1\1', nkey(slp))
    return re.sub(r'[dgbqDGBQ]$', lambda m: {'d': 't', 'g': 'k', 'b': 'p', 'q': 'w', 'D': 't', 'G': 'k', 'B': 'p', 'Q': 'w'}[m.group(0)], s)

def stem_of(nom, g):
    """the stem a nominative shows (the hymns' nāmāvalīs give the dative; these are the classes found there)"""
    if g == 'n':
        if nom.endswith('am'): return nom[:-1]
        if nom == 'brahma': return 'brahman'
        if nom.endswith('aH'): return nom[:-2] + 'as'      # श्रेयः = श्रेयस्
        if nom.endswith(('iH', 'uH')): return nom[:-1] + 's'      # हविः, ज्योतिः
        return nom
    if g == 'f':
        if nom.endswith(('A', 'I')): return nom
        if nom.endswith(('iH', 'UH', 'IH')): return nom[:-1]
        return nom
    if nom.endswith('AH'): return nom[:-2] + 'as'
    if re.search(r'(vapu|cakzu|Danu|Ayu)H$', nom): return nom[:-1] + 's'      # s-stems (review r14 P1-2): नारसिंहवपुस्, सर्वतश्चक्षुस्, महाधनुस्
    if re.search(r'([aA]rci|havi|jyoti|roci|Soci)H$', nom): return nom[:-1] + 's'      # सहस्रार्चिस्, महाहविस्
    if nom == 'vidvAn': return 'vidvas'
    if nom.endswith(('IH', 'UH')): return nom[:-1]      # अनन्तश्रीः, देवासुरगणाग्रणीः: the stem has no visarga
    if nom.endswith(('aH', 'iH', 'uH')): return nom[:-1]
    if nom.endswith('hA'): return nom[:-1] + 'an'
    if nom.endswith('tA') or nom.endswith('zwA'): return nom[:-1] + 'f'      # त्वष्टा = त्वष्टृ
    if nom.endswith('A'): return nom[:-1] + 'an'
    if nom.endswith('I'): return nom[:-1] + 'in'
    if nom.endswith(('mAn', 'vAn')): return nom[:-2] + 'at'
    if nom == 'mahAn': return 'mahat'
    return nom

GENDER_FIX = {'kftiH': 'f', 'sidDiH': 'f', 'BUtiH': 'f', 'stutiH': 'f', 'SreyaH': 'n', 'haviH': 'n', 'jyotiH': 'n'}      # review r14 P2-4
def gender_of(nom, card):
    if card == 'syn:lalita': return 'm' if re.search(r'(niDi|SevaDi|damBoli)H$', nom) else 'f'      # भक्तनिधिः, रसशेवधिः, -दम्भोलिः are masculine
    if nom in GENDER_FIX: return GENDER_FIX[nom]
    if nom.endswith('am') or nom in ('brahma', 'sat', 'asat', 'bfhat'): return 'n'
    return 'm'

def main():
    rows = []; left = []
    V = read_list('vishnu.names.txt'); L = read_list('lalita.names.txt')
    S, phrase = shiva_names()
    vd, vsents = vishnu_dcs()
    # the DCS text of 13.135 stops at verse 36 ("anukūlaḥ śatāvartaḥ padmī padmanibhekṣaṇaḥ", name 345) and skips some verses:
    # compare the names up to 345, spelled alike (anusvāra as m, a final voiced stop as voiceless: DCS vedavid = vedavit)
    norm = lambda x: re.sub(r'[dgbq]$', lambda m: {'d': 't', 'g': 'k', 'b': 'p', 'q': 'w'}[m.group(0)], nkey(x).replace('M', 'm'))
    dn = {norm(x) for x in vd if x}
    vin = [(n, nom, norm(nom) in dn) for n, nom in V if n <= 345]; vagree = sum(1 for x in vin if x[2])
    def take(card, n, nom, g, src, ref, quote):
        nom = spell(nom)
        dv = slp2deva(nom)
        why = None
        if not dv: why = 'no Devanagari form'
        elif UNTYPABLE.search(dv): why = 'cannot be typed on the game keyboard'
        elif aksharas(nom) > 14: why = 'longer than 14 akṣaras (the game types at most 14)'
        elif aksharas(nom) < 2: why = 'one akṣara'
        elif sensitive(dv): why = 'on the sensitive list (R5)'
        else: why = hymn_out(nom)
        if not why and refused(card, dv): why = 'refused by must-reject.json'
        if not why and dv in SLIPS: why = 'a wrong-gender spelling of a verified word (round 13: refused as a misspelling)'
        if not why: why = other_god(card, dv)
        if why: left.append({'card': card, 'n': n, 'word': dv, 'why': why}); return
        rows.append({'card': card, 'word': dv, 'stem': slp2deva(stem_of(nom, g)), 'gender': g,
                     'source': {'dict': src, 'ref': ref, 'quote': quote},
                     'note': 'round 14: a name of the %s (owner, 18 Dec: every name of the hymn counts)' % {'syn:vishnu': 'Viṣṇusahasranāma', 'syn:shiva': 'Śivasahasranāma', 'syn:lalita': 'Lalitāsahasranāma'}[card],
                     'hymn': True})
    seen = set()
    for n, nom in V:
        if ('syn:vishnu', nom) in seen: continue
        seen.add(('syn:vishnu', nom))
        take('syn:vishnu', n, nom, gender_of(nom, 'syn:vishnu'), 'VSN', 'Mahābhārata 13.135', 'name %d (nāmāvalī and stotra agree)' % n)
    for n, nom in L:
        if ('syn:lalita', nom) in seen: continue
        seen.add(('syn:lalita', nom))
        take('syn:lalita', n, nom, gender_of(nom, 'syn:lalita'), 'LSN', 'Brahmāṇḍapurāṇa', 'name %d of the nāmāvalī as extracted (from about 852 the file\'s own numbers run 1 to 3 higher: review r14 P2-5)' % n)
    for i, x in enumerate(S):
        if ('syn:shiva', x['slp']) in seen: continue
        seen.add(('syn:shiva', x['slp']))
        take('syn:shiva', i + 1, x['slp'], GENDER_FIX.get(x['slp'], x['g']), 'DCS', 'Mahābhārata 13.17', x['verse'])
    rows.sort(key=lambda r: (r['card'], r['word']))
    json.dump(rows, open(BUILD + '/curated/sahasra-names.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    by = collections.Counter(r['card'] for r in rows); lb = collections.Counter((x['card'], x['why']) for x in left)
    rep = {'kept': dict(by), 'left_out': {f'{c}: {w}': k for (c, w), k in sorted(lb.items())}, 'left': left,
           'shiva_phrase_heads_skipped': phrase, 'shiva_names': len(S),
           'vishnu_vs_dcs': {'names_compared': len(vin), 'in_dcs': vagree, 'not_in_dcs': [f'{n} {nom}' for n, nom, ok in vin if not ok]}}
    json.dump(rep, open(W + '/tmp/sahasra_report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(json.dumps({'kept': dict(by), 'left_out': sum(lb.values()), 'shiva_dcs_names': len(S), 'phrase_heads': len(phrase),
                      'vishnu_vs_dcs': f'{vagree}/{len(vin)}'}, ensure_ascii=False))

main()
