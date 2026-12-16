#!/usr/bin/env python3 -I
"""DCS (Hellwig, CC BY 4.0) -> per-lemma frequency, text dispersion, gender, attested nom.sg. forms, word senses.
Reads CoNLL-U as data only. Usage: python3 -I 01_dcs_freq.py <conllu/files dir> <out.json>"""
import sys, os, json, time
from collections import defaultdict, Counter
root, out = sys.argv[1], sys.argv[2]
t0 = time.time()
L = {}
EPIC = {'Rāmāyaṇa': 'R', 'Mahābhārata': 'M', 'Harivaṃśa': 'H', 'Bhāgavatapurāṇa': 'B', 'Viṣṇupurāṇa': 'V'}
tok_by_text = Counter()
ntok = 0; nfiles = 0
for text in sorted(os.listdir(root)):
    td = os.path.join(root, text)
    if not os.path.isdir(td): continue
    for fn in os.listdir(td):
        if not fn.endswith('.conllu'): continue
        nfiles += 1
        with open(os.path.join(td, fn), encoding='utf-8') as fh:
            for line in fh:
                if not line or line[0] == '#' or line[0] == '\n': continue
                f = line.rstrip('\n').split('\t')
                if len(f) < 10 or not f[0].isdigit(): continue
                misc = f[9]
                lid = None; uns = None; rec = False; sem = None
                for kv in misc.split('|'):
                    if kv.startswith('LemmaId='): lid = kv[8:]
                    elif kv.startswith('Unsandhied='): uns = kv[11:]
                    elif kv == 'UnsandhiedReconstructed=True': rec = True
                    elif kv.startswith('WordSem='): sem = kv[8:]
                if lid is None: continue
                ntok += 1; tok_by_text[text] += 1
                e = L.get(lid)
                if e is None:
                    e = L[lid] = {'lemma': f[2], 'n': 0, 'texts': set(), 'pos': Counter(), 'g': Counter(), 'nom': Counter(), 'nomRec': Counter(), 'sem': Counter(), 'ep': Counter(), 'lat3': Counter()}
                e['n'] += 1; e['texts'].add(text); e['pos'][f[3]] += 1
                if text in EPIC: e['ep'][EPIC[text]] += 1
                feats = f[5]
                if feats and feats != '_':
                    fd = dict(x.split('=', 1) for x in feats.split('|') if '=' in x)
                    g = fd.get('Gender')
                    if g: e['g'][g] += 1
                    if f[3] == 'VERB' and uns and fd.get('Tense') == 'Pres' and fd.get('Mood') == 'Ind' and fd.get('Person') == '3' and fd.get('Number') == 'Sing' and 'VerbForm' not in fd: e['lat3'][uns] += 1
                    if fd.get('Case') == 'Nom' and fd.get('Number') == 'Sing' and uns and g:
                        (e['nomRec'] if rec else e['nom'])[g + ':' + uns] += 1
                if sem:
                    for s in sem.split(','): e['sem'][s] += 1
res = {}
for lid, e in L.items():
    res[lid] = {'lemma': e['lemma'], 'n': e['n'], 'texts': len(e['texts']), 'pos': dict(e['pos']), 'g': dict(e['g']),
                'nom': dict(e['nom'].most_common(6)), 'nomRec': dict(e['nomRec'].most_common(6)), 'sem': dict(e['sem'].most_common(8)), 'ep': dict(e['ep']), 'lat3': dict(e['lat3'].most_common(6))}
json.dump({'meta': {'tok_by_text': dict(tok_by_text.most_common(400)), 'files': nfiles, 'tokens': ntok, 'lemmas': len(res), 'seconds': round(time.time() - t0, 1)}, 'lemmas': res}, open(out, 'w'), ensure_ascii=False)
print(json.dumps({'files': nfiles, 'tokens': ntok, 'lemmas': len(res), 'seconds': round(time.time() - t0, 1)}))
