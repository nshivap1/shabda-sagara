import json, sys, re
from collections import defaultdict, Counter
sys.path.insert(0, '/home/claude/kin2')
from config import REF, IDL, CARDS
from scan import join
FEM = {'putra': 'putrī', 'suta': 'sutā', 'tanaya': 'tanayā', 'ātmaja': 'ātmajā', 'nandana': 'nandinī', 'ja': 'jā', 'saṃbhava': 'saṃbhavā', 'sambhava': 'sambhavā', 'aurasa': 'aurasī', 'jāta': 'jātā'}
if __name__ == '__main__':
    IDS = {r: set(v.split()) for r, v in IDL.items()}
    occ = [json.loads(l) for l in open('occ.jsonl')]
    agg = defaultdict(lambda: {'n': 0, 'texts': Counter(), 'refs': Counter(), 'ex': [], 'groups': set(), 'kinds': Counter(), 'g': Counter()})
    for o in occ:
        fem = 'Gender=Fem' in o['feats']
        h = o['head']
        if fem and h in FEM: h = FEM[h]
        if not fem and h in ('sutā', 'tanayā', 'ātmajā', 'putrī', 'nandinī', 'jā', 'duhitṛ', 'kanyā'): fem = True
        stem = o['lemma'] if o['kind'] == 'lex' else join(o['parent'], h)
        if o['kind'] == 'lex' and fem and stem.endswith(tuple(FEM)) and not stem.endswith(tuple(FEM.values())):
            for m, f_ in FEM.items():
                if stem.endswith(m): stem = stem[:-len(m)] + f_; break
        a = agg[stem]; a['n'] += 1; a['texts'][o['text'].split(' ')[0]] += 1; a['kinds'][o['kind']] += 1; a['g']['f' if fem else 'm'] += 1
        ctx = set(o['ctx'])
        cands = sorted({r for g in o['groups'] for r in REF.get(g, [])})
        a['groups'].update(o['groups'])
        sc = {r: len(IDS.get(r, set()) & ctx) for r in cands}
        best = max(sc.values()) if sc else 0
        top = [r for r in cands if sc[r] == best and best > 0]
        if len(top) == 1: a['refs'][top[0]] += 1
        elif top: a['refs']['tie:' + '/'.join(top)] += 1
        else: a['refs']['?'] += 1
        if len(a['ex']) < 4: a['ex'].append(f"{o['chap']}: {o['sent']}  [{'/'.join(top) or '?'}]")
    out = []
    for stem, a in agg.items():
        out.append({'stem': stem, 'n': a['n'], 'texts': dict(a['texts']), 'refs': dict(a['refs']), 'groups': sorted(a['groups']), 'kinds': dict(a['kinds']), 'g': dict(a['g']), 'ex': a['ex']})
    out.sort(key=lambda x: (-x['n']))
    json.dump(out, open('agg.json', 'w'), ensure_ascii=False, indent=0)
    print(len(out), 'distinct stems')
    for x in out[:400]:
        print(x['n'], x['stem'], x['g'], x['refs'], x['texts'], x['kinds'])
