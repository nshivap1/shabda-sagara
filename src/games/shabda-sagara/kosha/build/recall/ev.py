#!/usr/bin/env python3 -I
"""Show the sources for words on a card: python3 -I ev.py <card> <word> …  (judging aid)"""
import sys, os, json, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recall_lib import *  # noqa
card = sys.argv[1]
for sa in sys.argv[2:]:
    st, why = status(card, sa)
    cand = stem_of(sa)
    print('##', sa, '|', st, '|', why[:80], '| stems:', cand[:3])
    for stem, g in (cand[:2] or [(deva2slp(sa), None)]):
        e = evidence(sa, stem, g)
        print('   [%s %s] n=%s' % (stem, g, e['dcs_n']))
        for k in ('mw', 'ap', 'ak', 'akash', 'skd', 'vcp', 'dcs'):
            if e[k]: print('     %-5s %s' % (k, ' // '.join(x[:150] for x in e[k][:3])))
