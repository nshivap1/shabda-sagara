#!/usr/bin/env python3 -I
"""Write curated/recall-accept.json from decisions.ADD: for each (card, word) the stem, gender and the source row on disk that
gives the word the card's meaning (Monier-Williams row, Apte 1890 sense, Amarakośa verse, Śabdakalpadruma / Vācaspatyam
definition, or the course's own gloss). Refuses an entry that is untypable, sensitive, on must-reject for the card, longer
than 14 akṣaras or without any source row. Prints what it refused.
Contract: notes/v4-spec.md ({card, word, stem, gender, source: {dict, ref, quote}, note})."""
import sys, os, re, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from recall_lib import *          # noqa
import spec, decisions
from triage import name_rx, NAME_CARDS
from probe_build import head_rx, clean_gl, ap_firsts

PSPEC = json.load(open(RW + '/_promptspec.json', encoding='utf-8'))
SENSES_BY = dd(list)
for _s in LEXJ['senses']: SENSES_BY[lk2(_s['k'])].append(_s)
SRC_OVERRIDE = {}
try:
    from src_override import SRC as _SRC
    SRC_OVERRIDE = {(c, w): v for (c, w), v in _SRC.items()}
except ImportError: pass
TRI = json.load(open(RW + '/triage.json', encoding='utf-8'))
TRI_BY = {(c, r['sa']): r for c, rows in TRI.items() for r in rows}
NOTES = {
 ('kind:priest-or-scholar', 'अर्चकः'): 'named by the owner (16 Dec): the officiant of image worship, today the temple priest (ŚKD: पूजकः, अर्चनाकारकः, with the verse on the arcaka\'s tapas bringing the god into the image); MW and Apte "a worshipper"',
 ('kind:priest-or-scholar', 'पूजकः'): 'the performer of pūjā (ŚKD पूजाकर्त्ता, VCP पूजाकारके); modern usage the temple priest; MW "a worshipper"',
 ('kind:priest-or-scholar', 'याजकः'): 'Amarakośa 2.7.17 ṛtvij paryāya (ऋत्विक् is already a member); Apte "a sacrificing priest"',
 ('kind:priest-or-scholar', 'पुरोधाः'): 'Amarakośa 2.8.5 paryāya of पुरोहितः (already a member)',
}
GEN_OK = set('mfn')

def gender_of(stem, sa, g):
    if g in GEN_OK: return g
    for st, gg in stem_of(sa):
        if lk2(st) == lk2(stem) and gg in GEN_OK: return gg
    s = deva2slp(sa) or ''
    return 'n' if s.endswith('am') else 'f' if s.endswith(('A', 'I')) else 'm'

def card_rx(cid):
    en = spec.EN.get(cid)
    if not en: return None
    return name_rx(en) if cid in NAME_CARDS else head_rx(en)

def mw_row_for(stem, rx):
    rows = MW_ROWS.get(lk2(stem), [])
    if rx:
        for r in rows:
            if rx.search(clean_gl(r['gl'])): return r
    return None

LORE_KW = {
 'lore:aditya-vasu-rudra': r'Vasu|Āditya|Rudra', 'lore:apsaras': r'Apsaras|nymph', 'lore:astra': r'arrow|weapon|missile|thunderbolt|Indra',
 'lore:asura': r'Asura|Daitya|Dānava|demon', 'lore:deity': r'god|goddess|deity|Durgā|Śiva|Viṣṇu|incarnation|avatār|form of', 'lore:divine-animal': r'Śiva|serpent|Śeṣa|attendant',
 'lore:epic-city': r'city|town|capital|Oujein|Ujjayinī|country', 'lore:epic-place': r'city|town|village|country|forest|Khāṇḍava|Bharata',
 'lore:epic-woman': r'Ganges|Gaṅgā|wife|mother|daughter', 'lore:goddess': r'goddess|Durgā|Sarasvatī|form of|small-pox',
 'lore:heaven-hell-world': r'heaven|hell|residence|abode|city|paradise', 'lore:janapada': r'people|country|district|kingdom',
 'lore:king': r'king|prince', 'lore:krishna-story': r'Kṛṣṇa|Kaṃsa|Daitya|Asura|cowherd|Agha', 'lore:mahabharata-character': r'Ganges|Gaṅgā|son|Bhīṣmaka|brother',
 'lore:mahabharata-place': r'city|town|country|place of pilgrimage|Tīrtha|Khāṇḍava|Virāṭa', 'lore:metre': r'metre', 'lore:mountain': r'mountain|Himālaya|Malaya',
 'lore:nakshatra-or-rashi': r'Nakṣatra|Mṛga', 'lore:naraka': r'hell', 'lore:poet': r'poet|author|Bāṇa|Amaru|Bhaṭṭi',
 'lore:raga': r'Rāga|Rāgiṇī|scale|music', 'lore:rakshasa': r'Rakṣas|Rākṣasa|Asura', 'lore:ramayana-character': r'charioteer|Indra',
 'lore:ramayana-place': r'place of pilgrimage|confluence|mountain|Tīrtha', 'lore:river': r'river', 'lore:sage': r'sage|Ṛṣi|Muni|teacher|author|Vyāsa',
 'lore:tirtha': r'place of pilgrimage|Tīrtha|city|mouth of the Ganges|Oujein', 'lore:vanara-or-rakshasa': r'Sugrīva|monkey', 'lore:vedic-deity': r'Agni|Rudra|deity|serpent',
 'lore:vidya': r'history|legend|Veda|rhetoric|poetics|logic|architecture|science', 'lore:yajna': r'sacrifice|offering|oblation|devotional|ceremon|Homa',
}
def loose_rx(cid):
    en = spec.EN.get(cid) or LORE_KW.get(cid)
    return re.compile(r'(?<![\w-])(%s)(?![\w-])' % en) if en else None

def ak_row_for(cid, stem):
    """an Amarakośa row of the word whose synset head is the card's concept (prompts.py heads + spec.HEADS) or whose class is the card's"""
    import json as _j
    ps = PSPEC.get(cid, {})
    heads = set((ps.get('heads') or []) + spec.HEADS.get(cid, []))
    rows = UOH_BY_STEM.get(lk2(stem), [])
    for a in rows:
        if a['head'] in heads: return a
    cls = set(ps.get('ak') or [])
    if cls:
        for sns in SENSES_BY.get(lk2(stem), []):
            if sns['src'] == 'ak' and sns['cls'] in cls and not sns['nan']:
                for a in rows:
                    if a['head'] == sns['head']: return a
    return None

def ak_src(a):
    hd = slp2deva(a['head'].split('_')[0]) or a['head']
    return {'dict': 'AK', 'ref': 'Amarakośa %s' % '.'.join(a['ref'].split('.')[:3]), 'quote': 'paryāya under the head %s' % hd}

def source_for(cid, sa, stem, g):
    if (cid, sa) in SRC_OVERRIDE: return SRC_OVERRIDE[(cid, sa)]
    rx = card_rx(cid); lx = loose_rx(cid)
    # 1. a Monier-Williams row that names the card (strict head noun, then anywhere in the row)
    rows = MW_ROWS.get(lk2(stem), [])
    for test in ([rx] if rx else []) + ([lx] if lx else []):
        for r in rows:
            gl = clean_gl(r['gl'])
            if test is rx and test.search(gl) or test is lx and test.search(gl[:140]):
                return {'dict': 'MW', 'ref': 'MW L%s %s' % (r['L'], r['k1']), 'quote': gl[:118]}
    # 2. an Apte 1890 sense that names the card
    for test in ([rx] if rx else []) + ([lx] if lx else []):
        for e in AP.get(lk2(stem), []) + AP.get(lk2(deva2slp(sa) or ''), []):
            for f in ap_firsts(e['text'], e['k1'])[:6]:
                if test.search(clean_gl(f)): return {'dict': 'Apte', 'ref': 'Apte 1890 p.%s %s' % (e['pc'], e['k1']), 'quote': clean_gl(f)[:118]}
            t = re.sub(r'\{[#%@][^}]*\}|\[[^\]]*\]', ' ', e['text'])
            m = test.search(t[:400]) if test is lx else None
            if m:
                a0 = max(0, t.rfind('.', 0, m.start()) + 1); return {'dict': 'Apte', 'ref': 'Apte 1890 p.%s %s' % (e['pc'], e['k1']), 'quote': re.sub(r'\s+', ' ', t[a0:a0 + 118]).strip()}
    # 3. the Amarakośa verse of the card's concept
    a = ak_row_for(cid, stem)
    if a: return ak_src(a)
    # 4. the course
    for v in PLAT['vocab']:
        if v['sa'] == sa: return {'dict': 'course', 'ref': 'vocab:' + v['id'], 'quote': v['en'][:118]}
    return None

out = []; refused = []
for cid, words in decisions.ADD.items():
    if cid not in CARDS: refused.append((cid, '*', 'no such card')); continue
    for sa in words.split():
        if UNTYPABLE.search(sa): refused.append((cid, sa, 'untypable')); continue
        if sensitive(sa): refused.append((cid, sa, 'sensitive')); continue
        if sa in MUSTREJ.get(cid, ()): refused.append((cid, sa, 'must-reject')); continue
        if aksharas(deva2slp(sa) or '') > 14: refused.append((cid, sa, '> 14 akṣaras')); continue
        if on_card(cid, sa): refused.append((cid, sa, 'already a member')); continue
        t = TRI_BY.get((cid, sa))
        stem, g = (t['stem'], t['g']) if t and t.get('stem') else (None, None)
        if not stem or not (MW_ROWS.get(lk2(stem)) or AP.get(lk2(stem)) or UOH_BY_STEM.get(lk2(stem))):
            cands = stem_of(sa)
            pick = next(((st, gg) for st, gg in cands if MW_ROWS.get(lk2(st)) or AP.get(lk2(st)) or UOH_BY_STEM.get(lk2(st))), cands[0] if cands else (deva2slp(sa), None))
            stem, g = pick
        g = gender_of(stem, sa, g)
        src = source_for(cid, sa, stem, g)
        if not src: refused.append((cid, sa, 'no source row on disk')); continue
        src = dict(src); st_o = src.pop('stem', None); g_o = src.pop('gender', None)
        ent = {'card': cid, 'word': sa, 'stem': st_o or slp2deva(stem) or sa, 'gender': g_o or g, 'source': src}
        note = NOTES.get((cid, sa))
        if note: ent['note'] = note
        out.append(ent)
out.sort(key=lambda e: (e['card'], e['word']))
json.dump(out, open(BUILD + '/curated/recall-accept.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('entries', len(out), 'cards', len({e['card'] for e in out}))
import collections
print(collections.Counter(e['source']['dict'] for e in out))
for r in refused: print('REFUSED', *r)
