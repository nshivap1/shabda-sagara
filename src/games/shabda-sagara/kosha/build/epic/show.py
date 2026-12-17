import json, sys
sys.path.insert(0, '/home/claude/kin2')
from agg import FEM  # noqa
from scan import join
occ = [json.loads(l) for l in open('occ.jsonl')]
want = sys.argv[1].split(',')
N = int(sys.argv[2]) if len(sys.argv) > 2 else 4
for w in want:
    xs = []
    for o in occ:
        fem = 'Gender=Fem' in o['feats']; h = o['head']
        if fem and h in FEM: h = FEM[h]
        stem = o['lemma'] if o['kind'] == 'lex' else join(o['parent'], h)
        if o['kind'] == 'lex' and fem:
            for m, f_ in FEM.items():
                if stem.endswith(m) and not stem.endswith(f_): stem = stem[:-len(m)] + f_; break
        if stem == w: xs.append(o)
    print(f'== {w} ({len(xs)})')
    for o in xs[:N]: print('   ', o['chap'], '|', o['sent'][:150])
