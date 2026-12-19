#!/usr/bin/env python3
"""03b - the list of Devanagari strings (nominative and stem of every verified lexicon entry) that 04_aksharas.mts
runs through the platform's own akshara splitter, validator and spelling key.
  python3 -I 03b_wordlist.py        (reads $KOSHA_WORK/tmp/lex.json, writes $KOSHA_WORK/tmp/words_for_aksharas.json)"""
import json, os, sys, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kosha_lib import slp2deva, nkey, undouble
W = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work')
L = json.load(open(W + '/tmp/lex.json'))
out = set()
for e in L['lex']:
    if not e.get('ok'): continue
    for s in (e['nom'], e['stem']):
        d = slp2deva(re.sub(r'M([nm])', r'\1\1', nkey(undouble(s)))) if s else None
        if d: out.add(d)
# round 3: platform words and the sister game's names too, so that every row of the pack has the platform's akṣara split (श्वः on the one-akṣara card)
import glob
P = json.load(open(W + '/tmp/platform2.json'))
for v in P['vocab']: out.update(x for x in (v.get('sa'), v.get('stem')) if x)
for d in P['dhatus']: out.update(d['latP'] + d['latA'])
for x in P['prefixed']: out.add(x['lat3s'])
for sp in P['shabda']: out.update(sp.get('nom') or [])
for fn in sorted(glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'ramayana-yatra', 'content', 'names*.json'))):
    for x in json.load(open(fn, encoding='utf-8'))['names']: out.add(x['sa'])
# round 14: the curated answer files (recall-accept contract), whose words may not be lexicon rows (the hymns' names)
for f_ in ('recall-accept.json', 'kin-names.json', 'epic-names.json', 'sahasra-names.json'):
    p_ = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'curated', f_)
    if os.path.exists(p_):
        for x in json.load(open(p_, encoding='utf-8')): out.update(y for y in (x.get('word'), x.get('stem')) if y)
out = {x for x in out if x and ' ' not in x}
json.dump(sorted(out), open(W + '/tmp/words_for_aksharas.json', 'w'), ensure_ascii=False)
print(json.dumps({'words': len(out)}))
