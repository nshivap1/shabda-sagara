"""Scan DCS narrative texts (epics, purāṇas, epic kāvya) for "son/daughter of X" names: a compound whose last member is a kin
head (putra, suta, tanaya, ātmaja, nandana, sūnu, ja, ...) and whose preceding member(s) name a parent in PARENTS.
Split compounds (CoNLL-U multiword ranges) and lexicalised lemmas both count.  -> occ.jsonl (one line per occurrence)."""
import json, os, re, sys, unicodedata
from multiprocessing import Pool
sys.path.insert(0, '/home/claude/samskuru/src/games/shabda-sagara/kosha/build')
from kosha_lib import iast2slp, lkey
F = '/home/claude/kosha-work/src/dcs/dcs/data/conllu/files/'
TEXTS = ['Mahābhārata', 'Rāmāyaṇa', 'Harivaṃśa', 'Bhāgavatapurāṇa', 'Viṣṇupurāṇa', 'Agnipurāṇa', 'Garuḍapurāṇa', 'Kūrmapurāṇa', 'Liṅgapurāṇa',
         'Matsyapurāṇa', 'Narasiṃhapurāṇa', 'Varāhapurāṇa', 'Skandapurāṇa', 'Skandapurāṇa (Revākhaṇḍa)', 'Śivapurāṇa', 'Kālikāpurāṇa',
         'Devīmāhātmya', 'Bhāratamañjarī', 'Kumārasaṃbhava', 'Kirātārjunīya', 'Buddhacarita', 'Saundarānanda', 'Lalitavistara']
TEXTS = [unicodedata.normalize('NFC', t) for t in TEXTS]
HEADS = {'putra': 'm', 'suta': 'm', 'tanaya': 'm', 'ātmaja': 'm', 'nandana': 'm', 'sūnu': 'm', 'ja': 'm', 'aurasa': 'm', 'saṃbhava': 'm',
         'sambhava': 'm', 'putrī': 'f', 'sutā': 'f', 'tanayā': 'f', 'ātmajā': 'f', 'nandinī': 'f', 'nandin': 'm', 'jā': 'f', 'duhitṛ': 'f',
         'kanyā': 'f', 'saṃbhavā': 'f', 'putrikā': 'f', 'dārikā': 'f', 'jāta': 'm'}
PAR = json.load(open('/home/claude/kin2/parents.json'))      # lkey(slp) of a parent stem -> [group, ...]
def pk(iast): return lkey(iast2slp(iast))
NMEM = {}
def nmem(p): return NMEM.get(p, 1)
def parent_of(lemmas):
    """the parent named by the last 1..3 members before the head: their lemmas joined (with the common vowel sandhi)"""
    out = []
    for n in (1, 2, 3):
        if len(lemmas) < n: break
        s = lemmas[-n]
        for x in lemmas[-n + 1:] if n > 1 else []: s = join(s, x)
        k = pk(s)
        if k in PAR: out.append((s, PAR[k])); NMEM[s] = n
    return out
VJ = {('a', 'a'): 'ā', ('a', 'ā'): 'ā', ('ā', 'a'): 'ā', ('ā', 'ā'): 'ā', ('a', 'i'): 'e', ('a', 'ī'): 'e', ('ā', 'i'): 'e', ('ā', 'ī'): 'e',
      ('a', 'u'): 'o', ('a', 'ū'): 'o', ('ā', 'u'): 'o', ('ā', 'ū'): 'o', ('i', 'i'): 'ī', ('i', 'ī'): 'ī', ('ī', 'i'): 'ī', ('u', 'u'): 'ū',
      ('a', 'ṛ'): 'ar', ('ā', 'ṛ'): 'ar', ('a', 'e'): 'ai', ('a', 'ai'): 'ai', ('a', 'o'): 'au', ('a', 'au'): 'au', ('ā', 'au'): 'au', ('ā', 'e'): 'ai'}
def join(a, b):
    if not a or not b: return a + b
    if (a[-1], b[0]) in VJ: return a[:-1] + VJ[(a[-1], b[0])] + b[1:]
    if a[-1] in 'iī' and b[0] in 'aāuūeo': return a[:-1] + 'y' + b
    if a[-1] in 'uū' and b[0] in 'aāiīeo': return a[:-1] + 'v' + b
    if a.endswith('an') and b[0] not in 'aāiīuūeo': return a[:-2] + 'a' + b          # n-stems drop n before a consonant
    if a.endswith(('as',)) and b[0] in 'sś': return a[:-1] + 'ḥ' + b
    if a.endswith('t') and b[0] in 'gjdbaāiīuūeoy': return a[:-1] + 'd' + b
    return a + b
LEXSPLIT = sorted(HEADS, key=len, reverse=True)
def lex_split(lemma):
    """a lexicalised lemma 'pavanātmaja' -> [(parent, group, head)]"""
    out = []
    for h in LEXSPLIT:
        if not lemma.endswith(h) or len(lemma) <= len(h) + 1: continue
        pre = lemma[:-len(h)]
        cands = [pre]
        if h[0] in 'āa' and pre and pre[-1] not in 'aāiīuū': cands += [pre + 'a', pre + 'ā']      # pavana + ātmaja -> pavanātmaja
        if pre.endswith('v'): cands += [pre[:-1] + 'u', pre[:-1] + 'ū']                          # vāyv-ātmaja
        if pre.endswith('y'): cands += [pre[:-1] + 'i', pre[:-1] + 'ī']
        if pre.endswith('d'): cands += [pre[:-1] + 't']
        if pre.endswith('ḥ'): cands += [pre[:-1] + 's']
        if pre.endswith('a'): cands += [pre + 'n', pre[:-1] + 'ā', pre[:-1] + 'as']
        if pre.endswith('e'): cands += [pre[:-1] + 'i']
        for c in cands:
            if pk(c) in PAR: out.append((c, PAR[pk(c)], h)); break
        if out: break
    return out
def scan(text):
    occ = []; d = F + text + '/'
    for fn in sorted(f_ for f_ in os.listdir(d) if f_.endswith('.conllu')):
        chap = re.sub(r'^.*?-\d{4}-(.*)-\d+\.conllu$', r'\1', fn)
        sents = []; cur = None; start = len(occ)
        for line in open(d + fn, encoding='utf-8'):
            line = line.rstrip('\n')
            if line.startswith('# text = '): cur = {'text': line[9:], 'toks': [], 'lem': []}; sents.append(cur)
            elif line.startswith('# sent_id = ') and cur: cur['sid'] = line[12:]
            elif line and line[0].isdigit() and cur is not None:
                c = line.split('\t'); cur['toks'].append(c)
                if '-' not in c[0] and c[2] != '_': cur['lem'].append(c[2])
        for si, s in enumerate(sents):
            toks = s['toks']; i = 0
            while i < len(toks):
                c = toks[i]
                if '-' in c[0]:
                    a, b = map(int, c[0].split('-')); mem = [t for t in toks[i + 1:i + 1 + (b - a + 1)]]
                    lem = [t[2] for t in mem]; i += 1 + len(mem)
                    if len(lem) < 2: continue
                    # the head may be the last member, or followed by more members (pavanātmaja-vikrama): only the last member counts
                    h = lem[-1]
                    if h in HEADS and 'Case=Cpd' not in mem[-1][5]:
                        ncpd = 0      # members before the head that are compound members (a genitive "mārutasya aurasaḥ" is a phrase, not a name)
                        for t in reversed(mem[:-1]):
                            if 'Case=Cpd' in t[5]: ncpd += 1
                            else: break
                        pm = parent_of(lem[len(lem) - 1 - ncpd:-1]) if ncpd else []
                        # the name is the whole compound: the parent must take every compound member before the head
                        # (mahā-indra-sūnu attests mahendrasūnu, not indrasūnu; himavad-giri-putrikā attests neither giriputrikā)
                        pm = [(p_, g_) for p_, g_ in pm if p_ == ' '.join(lem[len(lem) - 1 - ncpd:-1]) or len(pm) and (p_, g_) == pm[-1] and nmem(p_) == ncpd]
                        for par, grp in pm:
                            occ.append({'text': text, 'chap': chap, 'sid': s.get('sid'), 'si': si, 'form': c[1], 'parent': par, 'head': h,
                                        'groups': grp, 'feats': mem[-1][5], 'kind': 'split', 'pre': len(lem) - 1 - (par.count('-') + 1)})
                    continue
                i += 1
                lm = c[2]
                if lm in ('_',) or 'Case=Cpd' in c[5]: continue
                for par, grp, h in lex_split(lm):
                    occ.append({'text': text, 'chap': chap, 'sid': s.get('sid'), 'si': si, 'form': c[1], 'parent': par, 'head': h, 'groups': grp,
                                'feats': c[5], 'kind': 'lex', 'lemma': lm})
            # context for every occurrence in this sentence: lemmas of the sentence and the 4 sentences either side
        for o in occ[start:]:
            si = o['si']; ctx = set()
            for s2 in sents[max(0, si - 4): si + 5]: ctx.update(s2['lem'])
            o['ctx'] = sorted(ctx); o['sent'] = sents[si]['text']
    return occ
if __name__ == '__main__':
    with Pool(2) as p: res = p.map(scan, TEXTS)
    with open('/home/claude/kin2/occ.jsonl', 'w') as f:
        for r in res:
            for o in r: f.write(json.dumps(o, ensure_ascii=False) + '\n')
    print(sum(map(len, res)), 'occurrences')
