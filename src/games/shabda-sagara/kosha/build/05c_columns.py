"""
Śabdasāgaraḥ kośa — the column files the game loads (round 13, performance review r13 P1).

`pack.json` and `catalog.json` stay as they are: every tool and test reads them. The game imports instead
`pack.columns.json` and `catalog.columns.json`, the same data stored by column, which `kosha.ts` decodes back into the
very same rows (a unit test checks that the decoded files deep-equal the two originals).

Why: a module of 31,000 four-element array literals makes V8 write a 2.7 MB code cache in one main-thread task on a
return visit (194 ms at 4x CPU); stored by column it is a few long strings and number arrays (36 ms), and 150 KB
smaller gzipped.

pack.columns.json   { version, built, nom: "nominatives joined by \\n", stem: [n | "stem"], gender: "one letter per row",
                      freq: [..], refs, glosses }
  stem   a number n: the stem is the nominative less its last n code units (नीलम् -> नील, n = 2); else the stem itself
  gender m f n x, and a = mf, b = mn, c = fn, d = mfn
catalog.columns.json [{ ...the prompt without "members", w: [word], r: [rarity, each after the first as the change from
                      the one before], ref: [ref], g: {position: gloss}, h: {position: headId} }]
  g and h hold only the members whose gloss is not -1 / whose headId is not null.

Run after 05_catalog.py (python3 -I build/05c_columns.py from kosha/). Deterministic: the same inputs give the same bytes.
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__)); KD = os.path.dirname(HERE)
GCODE = {'m': 'm', 'f': 'f', 'n': 'n', 'x': 'x', 'mf': 'a', 'mn': 'b', 'fn': 'c', 'mfn': 'd'}

pack = json.load(open(os.path.join(KD, 'pack.json'), encoding='utf-8'))
cat = json.load(open(os.path.join(KD, 'catalog.json'), encoding='utf-8'))

noms, stems, genders, freqs = [], [], [], []
for nom, stem, g, f in pack['words']:
    assert '\n' not in nom, nom
    noms.append(nom)
    cut = len(nom) - len(stem)
    stems.append(cut if cut >= 0 and nom[:len(stem)] == stem and isinstance(stem, str) else stem)
    genders.append(GCODE[g])
    freqs.append(f)
cols = {'version': pack['version'], 'built': pack['built'], 'nom': '\n'.join(noms), 'stem': stems, 'gender': ''.join(genders),
        'freq': freqs, 'refs': pack['refs'], 'glosses': pack['glosses']}

ccols = []
for p in cat:
    q = {k: v for k, v in p.items() if k != 'members'}
    ms = p['members']
    q['w'] = [m[0] for m in ms]
    q['r'] = [m[1] - (ms[i - 1][1] if i else 0) for i, m in enumerate(ms)]
    q['ref'] = [m[2] for m in ms]
    q['g'] = {str(i): m[3] for i, m in enumerate(ms) if m[3] != -1}
    q['h'] = {str(i): m[4] for i, m in enumerate(ms) if m[4] is not None}
    ccols.append(q)

def write(name, obj):
    with open(os.path.join(KD, name), 'w', encoding='utf-8') as fh:
        json.dump(obj, fh, ensure_ascii=False, separators=(',', ':'))
        fh.write('\n')

write('pack.columns.json', cols)
write('catalog.columns.json', ccols)
print(json.dumps({'words': len(noms), 'stems_not_prefix': sum(1 for s in stems if isinstance(s, str)), 'prompts': len(ccols),
                  'pack_columns_bytes': os.path.getsize(os.path.join(KD, 'pack.columns.json')),
                  'catalog_columns_bytes': os.path.getsize(os.path.join(KD, 'catalog.columns.json'))}))
