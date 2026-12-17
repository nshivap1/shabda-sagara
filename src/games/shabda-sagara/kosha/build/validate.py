#!/usr/bin/env python3 -I
"""Schema validation of pack.json + catalog.json against notes/v2-spec.md §3. Usage: python3 -I validate.py [dir]"""
import sys, json, os, re, unicodedata
d = sys.argv[1] if len(sys.argv) > 1 else os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
pack = json.load(open(os.path.join(d, 'pack.json'), encoding='utf-8')); cat = json.load(open(os.path.join(d, 'catalog.json'), encoding='utf-8'))
_LK8 = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ids.lock.json'); FLOORS8 = json.load(open(_LK8, encoding='utf-8')).get('floors', {}) if os.path.exists(_LK8) else {}      # round 8: cards below the default floor
err = []
def E(m):
    if len(err) < 40: err.append(m)
DEVA = re.compile(r'^[ऀ-ॿ]+$'); GEN = {'m', 'f', 'n', 'mf', 'mn', 'fn', 'mfn', 'x'}
if set(pack) != {'version', 'built', 'words', 'refs', 'glosses'}: E(f'pack keys {sorted(pack)}')
if pack.get('version') != 1: E('version')
if not re.match(r'^\d{4}-\d\d-\d\d$', str(pack.get('built'))): E('built')
seen = set()
for i, w in enumerate(pack['words']):
    if not (isinstance(w, list) and len(w) == 4): E(f'word {i} shape'); continue
    nom, stem, g, f = w
    if not (isinstance(nom, str) and DEVA.match(nom) and nom == unicodedata.normalize('NFC', nom)): E(f'word {i} nominative {nom!r}')
    if not (isinstance(stem, str) and DEVA.match(stem) and stem == unicodedata.normalize('NFC', stem)): E(f'word {i} stem {stem!r}')
    if g not in GEN: E(f'word {i} gender {g}')
    if not (isinstance(f, int) and f >= 0): E(f'word {i} freq')
    if (nom, stem, g) in seen: E(f'word {i} duplicate row {nom}')
    if re.search(r'[\u0915-\u0939]\u094d[\u0915-\u0939]\u094d$', nom): E(f'word {i} nominative {nom} ends in a consonant cluster (a bare stem?)')
    if g != 'x' and re.search(r'[गघजझडढदधबभयरवशषसह]\u094d$', nom): E(f'word {i} nominative {nom} ends in a stem consonant (round 3)')
    if re.search(r'र\u094d([क-ह])\u094d\1', nom + ' ' + stem) and nom not in ('कार्त्तिकः',): E(f'word {i} {nom}/{stem}: doubled consonant after र् (round 3)')      # कार्त्तिकः: the platform vocab's own spelling
    seen.add((nom, stem, g))
for nme in ('refs', 'glosses'):
    if not all(isinstance(x, str) and x for x in pack[nme]): E(nme + ' entries')
    if len(set(pack[nme])) != len(pack[nme]): E(nme + ' duplicates')
ids = set(); nW, nR, nG = len(pack['words']), len(pack['refs']), len(pack['glosses']); kinds = {}
for p in cat:
    if set(p) - {'label', 'group'} != {'id', 'kind', 'title', 'chip', 'gloss', 'daily', 'members', 'jewels'}: E(f"{p.get('id')} keys"); continue
    if 'group' in p and not (isinstance(p['group'], str) and re.match(r'^[a-z0-9:-]+$', p['group'])): E(f"{p['id']} group")      # round 6: the card's near-duplicate family (its own id when it has none)
    if 'label' in p and not (isinstance(p['label'], str) and 1 <= len(p['label'].split()) <= 3): E(f"{p['id']} label")
    pid = p['id']
    if pid in ids: E(f'{pid} duplicate id')
    ids.add(pid); kinds[p['kind']] = kinds.get(p['kind'], 0) + 1
    if p['kind'] not in ('syn', 'kind', 'lore', 'shape', 'verb') or not re.match(r'^' + p['kind'] + r':[a-z0-9-]+$', pid): E(f'{pid} id/kind')
    t = p['title']
    if not t.startswith('Name ') or len(t.split()) > 12 or t.count('(') > 1 or (('(' in t) and len(t[t.index('(') + 1:t.index(')')].split()) > 5): E(f'{pid} title {t!r}')
    if not (p['chip'] is None or (isinstance(p['chip'], str) and DEVA.match(p['chip']))): E(f'{pid} chip')
    if not (isinstance(p['gloss'], int) and 0 <= p['gloss'] < nG): E(f'{pid} gloss')
    if not isinstance(p['daily'], bool): E(f'{pid} daily')
    mem = p['members']; wi = [m[0] for m in mem]
    if len(set(wi)) != len(wi): E(f'{pid} duplicate member')
    spell = [pack['words'][i][0] for i in wi if 0 <= i < nW]
    last = -1
    for m in mem:
        if not (isinstance(m, list) and len(m) == 5): E(f'{pid} member shape'); break
        w, r, ref, g, h = m
        if not (isinstance(w, int) and 0 <= w < nW): E(f'{pid} wordIndex'); break
        if not (isinstance(r, int) and 0 <= r <= 999): E(f'{pid} rarity {r}'); break
        if r < last: E(f'{pid} members not sorted by rarity'); break
        last = r
        if not (isinstance(ref, int) and 0 <= ref < nR): E(f'{pid} refIndex'); break
        if not (isinstance(g, int) and -1 <= g < nG): E(f'{pid} glossIndex'); break
        if not (h is None or (isinstance(h, str) and re.match(r'^(vocab|dhatu|shabda|samasa):', h))): E(f'{pid} headId {h}'); break
        if h is not None and r >= 300: E(f'{pid} a head word outside 0-299 at word {w} (rarity {r}, headId {h})'); break
    if not (1 <= len(p['jewels']) <= 3) or not set(p['jewels']) <= set(wi): E(f'{pid} jewels')
    if p['chip'] is not None and mem and pack['words'][mem[0][0]][0] != p['chip']: E(f"{pid} chip {p['chip']} is not member #1 ({pack['words'][mem[0][0]][0]})")
    seen_headless = False
    for m in mem:
        if m[4] is None: seen_headless = True
        elif m[1] < 100 and seen_headless: E(f'{pid} a level-1 platform word sits after a word without headId (word {m[0]})'); break
    if len(mem) < FLOORS8.get(pid, 15 if p['kind'] == 'verb' else 20) or sum(1 for m in mem if m[1] < 200) < 4: E(f'{pid} below the floors (members {len(mem)})')      # D3: verbs 15; round 8: ids.lock.json floors (names 12, Amarakośa synonyms 15)
    if len(t.split()) > 10: E(f'{pid} title over 10 words')
print(json.dumps({'ok': not err, 'words': nW, 'refs': nR, 'glosses': nG, 'prompts': len(cat), 'kinds': kinds, 'memberships': sum(len(p['members']) for p in cat), 'errors': err}, ensure_ascii=False))
sys.exit(1 if err else 0)
