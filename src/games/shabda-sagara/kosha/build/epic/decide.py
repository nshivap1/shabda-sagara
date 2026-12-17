import json, sys
from collections import Counter
sys.path.insert(0, '/home/claude/kin2')
from config import REF, CARDS, B, iast2slp, lkey, deva2slp
ps = {p['id']: p for p in json.load(open(B + 'catalog.json'))}; W = json.load(open(B + 'pack.json'))['words']
MEM = {cid: {lkey(deva2slp(W[m[0]][1]) or '') for m in ps[cid]['members']} | {lkey(deva2slp(W[m[0]][0]) or '') for m in ps[cid]['members']} for cid in ps}
agg = json.load(open('agg.json'))
FEMREF = {'sita', 'draupadi', 'parvati', 'ganga', 'lakshmi', 'yamuna'}
rows = []
for a in agg:
    refs = Counter()
    for k, v in a['refs'].items():
        if k == '?': continue
        if k.startswith('tie:'):
            for r in k[4:].split('/'): refs[r] += v / len(k[4:].split('/'))
        else: refs[k] += v
    fem = a['g'].get('f', 0) > a['g'].get('m', 0)
    cands = {r for g in a['groups'] for r in REF.get(g, [])}
    keep = []
    for r, v in refs.most_common():
        if (r in FEMREF) != fem: continue
        if r not in CARDS: continue
        keep.append((r, round(v, 1)))
    k = lkey(iast2slp(a['stem']))
    rows.append({'stem': a['stem'], 'n': a['n'], 'fem': fem, 'refs': keep, 'cands': sorted(cands), 'unassigned': a['refs'].get('?', 0),
                 'on': {c: (k in MEM[c] or lkey(iast2slp(a['stem'] + ('ḥ' if not fem else ''))) in MEM[c]) for r, _ in keep for c in CARDS[r]}, 'texts': a['texts'], 'ex': a['ex']})
json.dump(rows, open('rows.json', 'w'), ensure_ascii=False, indent=0)
for x in rows:
    if not x['refs']: continue
    print(x['n'], x['stem'], x['refs'], 'unassigned', x['unassigned'], 'ON:' + ','.join(c for c, v in x['on'].items() if v), '| NEW:' + ','.join(c for c, v in x['on'].items() if not v))
