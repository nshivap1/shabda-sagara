#!/usr/bin/env python3 -I
"""DCS sembank lookup files -> tmp/sembank.json (concept names, child relations, lexicalisations with counts)."""
import json, re, collections
L = '/home/claude/kosha-work/src/dcs/dcs/data/conllu/lookup/'
names = {}
for i, l in enumerate(open(L + 'word-senses.csv', encoding='utf-8')):
    f = l.rstrip('\n').split('\t')
    if i and len(f) >= 2: names[f[0]] = (f[1], f[2] if len(f) > 2 else '')
child = collections.defaultdict(list)
for l in open(L + 'sembank-relations.csv', encoding='utf-8'):
    f = l.rstrip('\n').split('\t')
    if len(f) >= 3: child[f[0]].append((f[1], f[2].strip('"')))
lex = collections.defaultdict(dict); cur = None; lem = None
for l in open(L + 'sembank-attestations.xml', encoding='utf-8'):
    m = re.search(r'<concept id="(\d+)"', l)
    if m: cur = m.group(1); continue
    m = re.search(r'<lexicalization lemma="(\d+)" id="([^"]*)"', l)
    if m: lem = m.group(1); lex[cur].setdefault(lem, 0); continue
    m = re.search(r'<n text="[^"]*">\s*(\d+)</n>', l)
    if m and cur: lex[cur][lem] = lex[cur].get(lem, 0) + int(m.group(1))
json.dump({'names': names, 'child': child, 'lex': lex}, open('/home/claude/kosha-work/tmp/sembank.json', 'w'), ensure_ascii=False)
print(len(names), 'concepts', sum(len(v) for v in child.values()), 'relations', len(lex), 'lexicalised', sum(len(v) for v in lex.values()), 'pairs')
