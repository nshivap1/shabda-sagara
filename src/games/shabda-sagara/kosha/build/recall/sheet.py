#!/usr/bin/env python3 -I
"""Write the judging sheet: per card, the refused probe words of tiers A (course / brainstorm / reviewers), B (Amarakośa paryāyas)
and C (reverse lookups, DCS ≥ 100), one line each. '*' marks a word whose FIRST Monier-Williams row names the card."""
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from triage import *   # noqa
t = json.load(open(RW + '/triage.json', encoding='utf-8'))
def tier(r):
    core = any(s in ('bs', 'review', 'course') for s in r['src'])
    if r['cat'] in ('curated-no', 'untypable'): return None
    if core: return 'A'
    if 'AK' in r['src']: return 'B'
    if r['cat'] == 'strong' and r['dcs_n'] >= 100: return 'C'
    return None
def strict(cid, r):
    en = spec.EN.get(cid)
    if not en: return False
    rx = name_rx(en) if cid in NAME_CARDS else head_rx(en)
    gr = [x for x in mw_gender_rows(r['stem'] or '') if not re.match(r'^see (below|above)', x[0]['gl'])]
    return bool(gr) and bool(rx.search(clean_gl(gr[0][0]['gl'])))
out = []; flags = {}
for cid in sorted(t, key=lambda c: (c.split(':')[0] == 'lore', c)):
    rows = [r for r in t[cid] if tier(r)]
    if not rows: continue
    out.append('## %s (%d)' % (cid, len(rows)))
    for r in sorted(rows, key=lambda r: (tier(r), -r['dcs_n'])):
        s = strict(cid, r); flags[cid + ' ' + r['sa']] = s
        src = ''.join(s_[0] for s_ in r['src'])
        mw = ' / '.join(x[:48] for x in r['mw'][:2])
        ap = re.sub(r'\{[#%@][^}]*\}|\[[^\]]*\]|\{@--?\d+@\}', '', (r['ap'] or [''])[0]).strip()[:40]
        ak = (r['ak'] or [''])[0].split('head=')[-1][:16] if r['ak'] else ''
        why = 'NP' if r['why'].startswith(('lexicon', 'not in')) else 'P' if r['why'].startswith('in pack') else r['why'][:6]
        out.append('%s%s %s %d %s %s| %s%s%s' % (tier(r), '*' if s else ' ', r['sa'], r['dcs_n'], src, why, mw, (' |ap ' + ap) if ap and not s else '', (' |ak ' + ak) if ak else ''))
open(RW + '/sheet.txt', 'w', encoding='utf-8').write('\n'.join(out) + '\n')
json.dump(flags, open(RW + '/strict.json', 'w', encoding='utf-8'), ensure_ascii=False)
print(len(out), sum(flags.values()))
