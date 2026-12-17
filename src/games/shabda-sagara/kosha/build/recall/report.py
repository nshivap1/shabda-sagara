#!/usr/bin/env python3 -I
"""Measure recall with the game's own check() and write recall/REPORT.md, recall/measure.json and the judged probe sets
recall/cards/<card>.json (each word: sources, evidence, the game's verdict, the judge's verdict).

Probe set of a card = course words + brainstorm + earlier reviewers' probes + Amarakośa paryāyas of the concept ("core"),
plus the reverse-lookup words (MW / Apte first sense, DCS ≥ 100) that were reviewed ("extended").
Judge's verdict on a refused word: add (correct, source-supported -> recall-accept.json), nosrc (correct, no source on disk),
sec (correct only in a secondary sense: kept out by the precision guard), no (not an answer for this card), curated (sensitive /
must-reject / reviewed override). Recall = accepted / (accepted + add + nosrc).
Usage: python3 -I report.py [--no-run]"""
import sys, os, re, json, subprocess, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import decisions
HERE = os.path.dirname(os.path.abspath(__file__)); RW = os.environ.get('KOSHA_WORK', '/home/claude/kosha-work') + '/tmp/recall'; REPO = os.path.abspath(HERE + '/../../../../../..')
TRI = json.load(open(RW + '/triage.json', encoding='utf-8'))
STRICT = json.load(open(RW + '/strict.json', encoding='utf-8'))
def S(d): return {c: set(v.split()) for c, v in d.items()}
ADD, SEC, NOS = S(decisions.ADD), S(decisions.SEC), S(decisions.NOSRC)
RA = json.load(open(HERE + '/../curated/recall-accept.json', encoding='utf-8'))
RA_SET = {(e['card'], e['word']) for e in RA}
CARDS = {}
for f in sorted(os.listdir(RW + '/cards')):
    d = json.load(open(RW + '/cards/' + f, encoding='utf-8')); CARDS[d['card']] = d
os.makedirs(HERE + '/cards', exist_ok=True)
CORE = ('bs', 'review', 'course', 'AK')
def is_core(w): return any(s in CORE for s in w['src'])
TRI_BY = {(c, r['sa']): r for c, rows in TRI.items() for r in rows}
def reviewed(cid, w):
    """core words were all reviewed; a reverse-lookup word was reviewed when it was on the sheet (strict first sense, DCS ≥ 100)"""
    if is_core(w): return True
    t = TRI_BY.get((cid, w['sa']))
    return w['status'] == 'accepted' and False or bool(t and t['cat'] == 'strong' and t['dcs_n'] >= 100 and STRICT.get(cid + ' ' + w['sa']))

# ---- the game's verdicts
inp = {}
for cid, d in CARDS.items():
    inp[cid] = sorted({w['sa'] for w in d['words']} | ADD.get(cid, set()) | NOS.get(cid, set()) | SEC.get(cid, set()))
json.dump(inp, open('/tmp/recall_measure_in.json', 'w', encoding='utf-8'), ensure_ascii=False)
if '--no-run' not in sys.argv:
    subprocess.run(['node', '--import', 'tsx', 'src/games/shabda-sagara/kosha/build/recall/measure.mts', '/tmp/recall_measure_in.json', RW + '/measure.json'], cwd=REPO, check=True)
V = json.load(open(RW + '/measure.json', encoding='utf-8'))

def judge(cid, w, verdict):
    sa = w['sa']
    if verdict == 'accepted': return 'accepted'
    if sa in ADD.get(cid, ()): return 'add' if (cid, sa) in RA_SET else 'add?'
    if sa in NOS.get(cid, ()): return 'nosrc'
    if sa in SEC.get(cid, ()): return 'sec'
    t = TRI_BY.get((cid, sa))
    if t and t['cat'] in ('curated-no', 'untypable'): return 'curated'
    return 'no'

stats = {}; per_word = {}
for cid, d in CARDS.items():
    words = {w['sa']: w for w in d['words']}
    for extra in ADD.get(cid, set()) | NOS.get(cid, set()) | SEC.get(cid, set()):
        if extra not in words: words[extra] = {'sa': extra, 'src': ['judge'], 'status': '', 'why': '', 'note': []}
    st = collections.Counter(); rows = []
    for sa, w in sorted(words.items()):
        verdict = V.get(cid, {}).get(sa, 'refused:?')
        j = judge(cid, w, verdict)
        core = is_core(w) or 'judge' in w['src']
        rev = core or reviewed(cid, w) or j in ('add', 'nosrc', 'sec')
        w = dict(w, verdict=verdict, judge=j, core=core, reviewed=rev)
        rows.append(w)
        for scope, ok in (('core', core), ('ext', rev)):
            if not ok: continue
            st[scope + ':' + j] += 1
            if verdict.startswith('suggest'): st[scope + ':suggest'] += 1
    stats[cid] = st; per_word[cid] = rows
    keep = []
    for w in rows:
        if not w['reviewed'] and w['judge'] != 'accepted': continue          # unreviewed reverse-lookup hits are not part of the probe
        if not w['reviewed'] and not w['core']: continue
        k = {'sa': w['sa'], 'src': w['src'], 'game': w['verdict'], 'judge': w['judge'], 'core': w['core']}
        if w['judge'] != 'accepted':
            k['why'] = w.get('why', '')[:90]
            ev = w.get('ev') or {}
            k['ev'] = {x: [str(y)[:100] for y in ev.get(x, [])[:2]] for x in ('mw', 'ap', 'ak', 'skd', 'vcp') if ev.get(x)}
            if ev.get('dcs_n'): k['ev']['dcs_n'] = ev['dcs_n']
            if (cid, w['sa']) in RA_SET: k['accept'] = next(e['source'] for e in RA if e['card'] == cid and e['word'] == w['sa'])
        if w.get('note'): k['note'] = w['note'][:1]
        keep.append(k)
    body = ',\n'.join(json.dumps(k, ensure_ascii=False) for k in keep)
    open(HERE + '/cards/' + cid.replace(':', '__') + '.json', 'w', encoding='utf-8').write(
        '{"card": %s, "title": %s, "members": %d, "probe_words": %d, "words": [\n%s\n]}\n' % (json.dumps(cid), json.dumps(d['title'], ensure_ascii=False), d['members'], len(keep), body))

def rec(st, scope, after=False):
    a = st[scope + ':accepted'] + (st[scope + ':add'] if after else 0)
    n = st[scope + ':accepted'] + st[scope + ':add'] + st[scope + ':add?'] + st[scope + ':nosrc']
    return a, n
def pct(a, n): return 100.0 * a / n if n else 100.0

# ---- aggregate
agg = collections.defaultdict(collections.Counter)
for cid, st in stats.items():
    agg[cid.split(':')[0]].update(st); agg['all'].update(st)
lines = []
P = lines.append
P('# Recall audit of the daily cards (stream B, v4)')
P('')
P('Built by `recall/probe_build.py` → `triage.py` → `sheet.py` (judged by hand in `decisions.py`) → `make_accept.py` → `report.py`.')
P('Verdicts are the game\'s own `check()` at level 3 (`recall/measure.mts`), on the catalogue of %s.' % json.load(open(HERE + '/../../pack.json'))['built'])
P('')
P('**Probe set of a card** ("what players type"):')
P('1. the course\'s own words whose English gloss starts with the card\'s head noun (`spec.EN`), and the words `platform-classes.json` files under the card;')
P('2. the Amarakośa paryāyas of the card\'s concept (prompts.py heads + `spec.HEADS`; for kind and lore cards the members of the card\'s Amarakośa class that the corpus knows, DCS ≥ 20);')
P('3. reverse lookups: nouns whose first Monier-Williams row (or Apte\'s first sense) *is* the concept (head noun, ≤ 1 modifier), known to the corpus or to Apte (syn cards and the role / object kind cards);')
P('4. a teacher\'s brainstorm (`bs_*.py`, 3,000 words written before looking at the banks) and the earlier reviewers\' held-out probes (`/home/claude/sa-review`).')
P('')
P('**Core** = 1, 2 (synset heads), 4; every refused core word was judged. **Extended** = core + the reverse-lookup words that were judged (first MW row names the card and DCS ≥ 100). Words judged *not an answer* (wrong sense, wrong card, adjective) leave the denominator.')
P('Recall = accepted / (accepted + refused correct answers). "After" counts the `curated/recall-accept.json` entries as accepted (the 05 hook makes each one a member; the gate checks it).')
P('')
P('## Summary')
P('')
P('| scope | cards | probe words judged correct | accepted now | recall now | + recall-accept | recall after | correct, no source on disk | secondary sense (guard keeps out) |')
P('|---|---:|---:|---:|---:|---:|---:|---:|---:|')
for k in ('syn', 'kind', 'lore', 'all'):
    st = agg[k]
    for scope in ('core', 'ext'):
        a0, n = rec(st, scope); a1, _ = rec(st, scope, True)
        ncards = len([c for c in stats if k == 'all' or c.startswith(k + ':')])
        P('| %s %s | %d | %d | %d | %.1f %% | %d | %.1f %% | %d | %d |' % (k, scope, ncards, n, a0, pct(a0, n), st[scope + ':add'], pct(a1, n), st[scope + ':nosrc'], st[scope + ':sec']))
P('')
P('`curated/recall-accept.json`: **%d entries on %d cards** (%s).' % (len(RA), len({e['card'] for e in RA}), ', '.join('%s %d' % kv for kv in collections.Counter(e['source']['dict'] for e in RA).most_common())))
P('')
# worst cards
P('## Cards, worst first (core probe, recall now)')
P('')
P('| card | judged correct | accepted | recall now | added | recall after | no source | secondary | refused correct answers (sample) |')
P('|---|---:|---:|---:|---:|---:|---:|---:|---|')
order = sorted(stats, key=lambda c: (pct(*rec(stats[c], 'core')), c))
for cid in order:
    st = stats[cid]; a0, n = rec(st, 'core'); a1, _ = rec(st, 'core', True)
    if n == 0: continue
    miss = [w['sa'] for w in per_word[cid] if w['core'] and w['judge'] in ('add', 'nosrc', 'add?')][:8]
    P('| %s | %d | %d | %.0f %% | %d | %.0f %% | %d | %d | %s |' % (cid, n, a0, pct(a0, n), st['core:add'], pct(a1, n), st['core:nosrc'], st['core:sec'], ' '.join(miss)))
open(HERE + '/REPORT.body.md', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')

# ---- why the added words were refused (systemic causes)
cause = collections.Counter(); cause_ex = collections.defaultdict(list)
for e in RA:
    t = TRI_BY.get((e['card'], e['word'])); why = (t or {}).get('why', '')
    if why.startswith('in pack, no route'): c = 'in the pack, but no route to this card'
    elif why.startswith('rule (a)'): c = 'removed by round-6 rule (a)'
    elif why.startswith('rule (b)'): c = 'removed by round-6 rule (b)'
    elif why.startswith('lexicon ok but unused'): c = 'verified in the lexicon, taken by no card'
    elif why.startswith('lexicon refused'):
        m = re.search(r'attested by ([\w+]+)', why); c = 'not in the pack: lexicon refused it (attested by %s)' % ('MW only' if m and m.group(1) == 'mw' else 'one family' if m and '+' not in m.group(1) else 'several, nominative unconfirmed')
    elif why.startswith('not in the lexicon'): c = 'not in the pack: not in the lexicon at all'
    else: c = 'other: ' + why[:40]
    cause[c] += 1; cause_ex[c].append('%s %s' % (e['card'].split(':')[1], e['word']))
json.dump({'cause': cause, 'examples': {k: v[:40] for k, v in cause_ex.items()}}, open(RW + '/causes.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('\n'.join(lines[:30]))
for k, v in cause.most_common(): print(v, k, '|', ' · '.join(cause_ex[k][:10]))

# ---- compose REPORT.md: hand-written head, generated body (method, summary), hand-written tail, then the card table
_head, _tail = HERE + '/REPORT.head.md', HERE + '/REPORT.tail.md'
if os.path.exists(_head) and os.path.exists(_tail):
    body = open(HERE + '/REPORT.body.md', encoding='utf-8').read()
    cut = body.index('## Cards, worst first')
    method = body[:cut].replace('# Recall audit of the daily cards (stream B, v4)\n', '## Method and totals\n', 1)
    table = body[cut:].replace('## Cards, worst first', '## All daily cards, worst first', 1)
    open(HERE + '/REPORT.md', 'w', encoding='utf-8').write(open(_head, encoding='utf-8').read().rstrip() + '\n\n' + (open(HERE + '/REPORT.final.md', encoding='utf-8').read().rstrip() + '\n\n' if os.path.exists(HERE + '/REPORT.final.md') else '') + 'The full card table is near the end of this report.\n\n' + method.rstrip() + '\n\n' + open(_tail, encoding='utf-8').read().split('## Files and how to re-run')[0].rstrip() + '\n\n' + table.rstrip() + '\n\n## Files and how to re-run' + open(_tail, encoding='utf-8').read().split('## Files and how to re-run')[1])
    print('REPORT.md composed')
