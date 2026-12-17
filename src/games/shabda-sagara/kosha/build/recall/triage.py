#!/usr/bin/env python3 -I
"""Triage every refused / not-in-pack probe word: what do the sources say its MAIN sense is, and does that sense name the card?
Writes recall/triage.json: card -> [{sa, cat, src, mw, ap, ak, dcs_n, why}]
  cat = curated-no   sensitive / must-reject / reviewed override drop: the build refuses it on purpose (kept refused)
        strong       the word's first Monier-Williams row (of its gender) or Apte's first sense names the card
        akconcept    an Amarakośa paryāya of the card's concept whose main sense is not contradicted
        weak         a source knows the word, but its main sense is not the card's (homonym / secondary sense)
        nosource     no dictionary on disk knows the word (closed world: cannot be accepted)
        untypable    the keyboard cannot type it
"""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recall_lib import *          # noqa
import spec
from probe_build import head_rx, clean_gl, mw_noun_first, ap_firsts, BAD

NAME_CARDS = {k for k in spec.EN if k.startswith('syn:') and k.split(':')[1] in (
    'vishnu shiva parvati lakshmi sarasvati brahma indra kartikeya ganesha kama yama kubera-or-varuna garuda krishna balarama rama arjuna ganga buddha epic-hero ravana hanuman sita bhishma yudhishthira draupadi brihaspati rahu').split()}

def name_rx(en):
    return re.compile(r"^(?:(?:‘[^’]{0,60}’|'[^']{0,60}'|\([^)]{0,80}\)|\{[^}]{0,40}\})[,;:]?\s*)*(?:(?:N\. of|name of|a name of|an epithet of|epithet of|a title of|title of|a surname of|surname of|patr\. of|metron\. of)\s+)?(?:the god\s+|the goddess\s+|the river\s+|god\s+)?(?:%s)\b" % en)

def rows_of(stem, g):
    """the word's leading MW rows: the first two overall and the first two of its gender"""
    gr = [x for x in mw_gender_rows(stem) if not re.match(r'^see (below|above)', x[0]['gl'])]
    first = [x[0]['gl'] for x in gr[:2]]
    if g: first += [x[0]['gl'] for x in gr if g in x[1] and not x[2]][:2]
    return first, [x[0]['gl'] for x in gr]

def judge(cid, w):
    sa = w['sa']; stem = w['stem'] or (deva2slp(sa) or ''); g = w.get('g')
    why = w['why']
    if w['status'] == 'untypable': return 'untypable'
    if why in ('sensitive', 'must-reject') or why.startswith('override'): return 'curated-no'
    en = spec.EN.get(cid)
    rx = name_rx(en) if cid in NAME_CARDS else (head_rx(en) if en else None)
    first, allrows = rows_of(stem, g)
    ev = w.get('ev') or {}
    has = bool(allrows or ev.get('ap') or ev.get('ak') or ev.get('skd') or ev.get('vcp') or ev.get('dcs'))
    if not has: return 'nosource'
    if rx is None: return 'weak'
    mwok = any(rx.search(clean_gl(x)) for x in first[:1] + first[2:3]) or (cid in NAME_CARDS and any(rx.search(clean_gl(x)) for x in first))
    apok = any(rx.search(clean_gl(f)) for e in AP.get(lk2(stem), []) for f in ap_firsts(e['text'], e['k1'])[:2])
    if mwok or apok: return 'strong'
    if 'AK' in w['src']: return 'akconcept'
    return 'weak'

if __name__ == '__main__':
    out = {}
    import glob
    for f in sorted(glob.glob(RW + '/cards/*.json')):
        d = json.load(open(f, encoding='utf-8')); cid = d['card']; rows = []
        for w in d['words']:
            if w['status'] == 'accepted': continue
            cat = judge(cid, w)
            ev = w.get('ev') or {}
            rows.append({'sa': w['sa'], 'cat': cat, 'src': w['src'], 'why': w['why'][:90], 'stem': w['stem'], 'g': w.get('g'),
                         'mw': [clean_gl(x)[:100] for x in ev.get('mw', [])[:2]], 'ap': [x[:110] for x in ev.get('ap', [])[:1]], 'ak': ev.get('ak', [])[:2],
                         'skd': ev.get('skd', [])[:1], 'vcp': ev.get('vcp', [])[:1], 'dcs_n': ev.get('dcs_n', 0), 'note': w['note'][:1]})
        out[cid] = rows
    json.dump(out, open(RW + '/triage.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    import collections
    c = collections.Counter((r['cat'], 'core' if any(s in ('bs', 'review', 'course', 'AK') for s in r['src']) else 'rev') for v in out.values() for r in v)
    for k in sorted(c): print(k, c[k])
