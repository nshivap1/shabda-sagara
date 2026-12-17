#!/usr/bin/env python3 -I
"""Final measurement: the same judged-correct probe sets, re-checked with the game's check() on the CURRENT build.
Baseline verdicts: $KOSHA_WORK/tmp/recall/measure_base.json (the build of 2026-12-16, before recall-accept.json).
Final verdicts:    $KOSHA_WORK/tmp/recall/measure_final.json (run measure.mts on measure_in.json first; see REPORT.md).
Writes recall/REPORT.final.md and splices it into recall/REPORT.md after the opening section.
Usage: python3 -I final.py"""
import sys, os, json, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decisions
HERE = os.path.dirname(os.path.abspath(__file__)); RW = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work') + '/tmp/recall'
B = json.load(open(RW + '/measure_base.json', encoding='utf-8'))
F = json.load(open(RW + '/measure_final.json', encoding='utf-8'))
TRI = json.load(open(RW + '/triage.json', encoding='utf-8'))
TRI_BY = {(c, r['sa']): r for c, rows in TRI.items() for r in rows}
def S(d): return {c: set(v.split()) for c, v in d.items()}
ADD, SEC, NOS = S(decisions.ADD), S(decisions.SEC), S(decisions.NOSRC)
RA = json.load(open(HERE + '/../curated/recall-accept.json', encoding='utf-8'))
RA_SET = {(e['card'], e['word']) for e in RA}
CORE = ('bs', 'review', 'course', 'AK')
CARDS = {}
for f in sorted(os.listdir(RW + '/cards')):
    d = json.load(open(RW + '/cards/' + f, encoding='utf-8')); CARDS[d['card']] = d

def base_judge(cid, sa):
    v = B.get(cid, {}).get(sa, 'refused:?')
    if v == 'accepted': return 'accepted'
    if sa in ADD.get(cid, ()): return 'add'
    if sa in NOS.get(cid, ()): return 'nosrc'
    if sa in SEC.get(cid, ()): return 'sec'
    t = TRI_BY.get((cid, sa))
    return 'curated' if t and t['cat'] in ('curated-no', 'untypable') else 'no'

# the fixed judged-correct core set of every card (same as REPORT.md "core")
rows = collections.defaultdict(list)
for cid, d in CARDS.items():
    allw = {w['sa'] for w in d['words']}
    words = {w['sa']: w for w in d['words'] if any(s in CORE for s in w['src'])}
    for extra in (ADD.get(cid, set()) | NOS.get(cid, set())) - allw:          # the judge's own additions count as core (as in report.py)
        words[extra] = {'sa': extra, 'src': ['judge']}
    for sa in sorted(words):
        j = base_judge(cid, sa)
        if j in ('accepted', 'add', 'nosrc'):
            rows[cid].append((sa, j, B.get(cid, {}).get(sa, ''), F.get(cid, {}).get(sa, 'refused:?')))

def source_on_disk(cid, sa, j):
    if j == 'accepted': return 'yes (was a member)'
    if j == 'add': return 'yes (recall-accept)' if (cid, sa) in RA_SET else 'yes (dropped from recall-accept)'
    return 'no'

agg = collections.defaultdict(collections.Counter); per = {}
for cid, rs in rows.items():
    c = collections.Counter()
    for sa, j, b, f in rs:
        c['n'] += 1; c['before'] += b == 'accepted'; c['final'] += f == 'accepted'; c['suggest'] += f.startswith('suggest')
        c['regress'] += b == 'accepted' and f != 'accepted'
    per[cid] = c; agg[cid.split(':')[0]].update(c); agg['all'].update(c)
def pct(a, n): return 100.0 * a / n if n else 100.0

# precision side-check: words judged secondary-sense or not-an-answer that the current build now accepts
sec_now = [(cid, sa) for cid, d in CARDS.items() for sa in SEC.get(cid, set()) if F.get(cid, {}).get(sa) == 'accepted']
no_now = [(cid, w['sa']) for cid, d in CARDS.items() for w in d['words'] if any(s in CORE for s in w['src'])
          and base_judge(cid, w['sa']) == 'no' and F.get(cid, {}).get(w['sa']) == 'accepted']

L = []; P = L.append
P('## Final: the current build (re-measured %s)' % json.load(open(HERE + '/../../pack.json'))['built'])
P('')
P('The same judged-correct core probe sets as below (every word judged correct before the fix: accepted then, added, or right with no source), re-checked with the game\'s own `check()` at level 3 on the integrated build (`recall-accept.json` now %d entries on %d cards, proposals 2-4 and the key fix applied by the data engineer). A suggestion is not a point and counts as refused.' % (len(RA), len({e['card'] for e in RA})))
P('')
P('| scope | judged correct | accepted before | recall before | accepted now | recall now | now a suggestion | accepted before, refused now |')
P('|---|---:|---:|---:|---:|---:|---:|---:|')
for k in ('syn', 'kind', 'lore', 'all'):
    c = agg[k]
    P('| %s | %d | %d | %.1f %% | %d | %.1f %% | %d | %d |' % (k, c['n'], c['before'], pct(c['before'], c['n']), c['final'], pct(c['final'], c['n']), c['suggest'], c['regress']))
P('')
pc = per.get('kind:priest-or-scholar', collections.Counter())
P('**kind:priest-or-scholar**: %d of %d (%.0f %%) before, **%d of %d (%.0f %%) now**. अर्चकः: %s.' % (pc['before'], pc['n'], pct(pc['before'], pc['n']), pc['final'], pc['n'], pct(pc['final'], pc['n']), F.get('kind:priest-or-scholar', {}).get('अर्चकः')))
miss = [(sa, f, source_on_disk('kind:priest-or-scholar', sa, j)) for sa, j, b, f in rows['kind:priest-or-scholar'] if f != 'accepted']
if miss: P('Still refused there: ' + '; '.join('%s (%s, source on disk: %s)' % m for m in miss) + '.')
reg = sorted({(sa, f) for cid, rs in rows.items() for sa, j, b, f in rs if b == 'accepted' and f != 'accepted'})
if reg: P('Accepted before, refused now: ' + ', '.join('%s (%s)' % r for r in reg) + ('. This is the wrong nominative of vidvas, removed by the data engineer as the side finding asked; विद्वान् is accepted on both cards.' if {r[0] for r in reg} == {'विद्वाः'} else '.'))
P('')
P('### Remaining refusals, worst cards first')
P('')
P('Every judged-correct word the current build still refuses, on the cards below 100 %. "Source" says whether a source on disk supports it.')
P('')
P('| card | recall now | refused, source on disk | refused, no source on disk |')
P('|---|---:|---|---|')
nos_total = src_total = 0
for cid in sorted(per, key=lambda c: (pct(per[c]['final'], per[c]['n']), c)):
    c = per[cid]
    if c['final'] == c['n']: continue
    ys = ['%s%s' % (sa, ' (suggest)' if f.startswith('suggest') else '') for sa, j, b, f in rows[cid] if f != 'accepted' and j != 'nosrc']
    ns = ['%s%s' % (sa, ' (suggest)' if f.startswith('suggest') else '') for sa, j, b, f in rows[cid] if f != 'accepted' and j == 'nosrc']
    src_total += len(ys); nos_total += len(ns)
    P('| %s | %.0f %% (%d/%d) | %s | %s |' % (cid, pct(c['final'], c['n']), c['final'], c['n'], ' '.join(ys) or '', ' '.join(ns) or ''))
P('')
P('Remaining refused: %d with a source on disk (the two entries the verifier dropped, व्रजः on syn:path and अब्दः on syn:cloud, and the wrong form विद्वाः), %d with none. The ones with none are modern or Hindustani words (proposal 6), the kinship kennings whose exact compound no source prints (proposal 4 as applied does not reach अञ्जनासुतः, धरणिसुता, शन्तनुसुतः, यमसुतः, द्रुपदसुता …), and three plays no source on disk names.' % (src_total, nos_total))
P('')
P('**Precision side-check.** Of the words judged right only in a secondary sense (`decisions.SEC`), %d are now accepted%s. Of the core probe words judged *not an answer*, %d are now accepted%s.' % (
    len(sec_now), (': ' + ', '.join('%s %s' % (c.split(':')[1], s) for c, s in sorted(sec_now)[:20]) + (' …' if len(sec_now) > 20 else '')) if sec_now else '',
    len(no_now), (': ' + ', '.join('%s %s' % (c.split(':')[1], s) for c, s in sorted(no_now)[:20]) + (' …' if len(no_now) > 20 else '')) if no_now else ''))
P('')
open(HERE + '/REPORT.final.md', 'w', encoding='utf-8').write('\n'.join(L) + '\n')

# splice into REPORT.md, after the opening section (before "The full card table is near the end")
rp = HERE + '/REPORT.md'; doc = open(rp, encoding='utf-8').read()
if '## Final: the current build' in doc:
    a = doc.index('## Final: the current build'); b = doc.index('The full card table is near the end')
    doc = doc[:a] + doc[b:]
mark = 'The full card table is near the end'
doc = doc.replace(mark, '\n'.join(L).rstrip() + '\n\n' + mark, 1)
open(rp, 'w', encoding='utf-8').write(doc)
json.dump({'agg': agg, 'per': per, 'sec_now': sec_now, 'no_now': no_now}, open(RW + '/final_stats.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('\n'.join(L[:16]))
