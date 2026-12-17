"""The owner's decision (17 Dec): names of epic characters may be sourced from the texts themselves. -> curated/epic-names.json
Every entry: a 'son / daughter of X' name found in the DCS text of the epics, purāṇas or epic kāvya, its referent read in context."""
import json, sys, re
sys.path.insert(0, '/home/claude/kin2')
from config import B, iast2slp, lkey, deva2slp
from scan import join
sys.path.insert(0, B + 'build'); from kosha_lib import slp2deva
P, Y, A, G = 'lore:pandava', 'syn:yudhishthira', 'syn:arjuna', 'lore:graha'
D = {}
def put(cards, *stems):
    for s in stems: D.setdefault(s, []).extend(c for c in cards if c not in D.get(s, []))
put([Y, A, P], 'pāṇḍuputra', 'kuntīputra', 'pāṇḍunandana', 'pāṇḍusuta', 'kuntīsuta', 'pṛthāsuta', 'pāṇḍutanaya', 'pāṇḍusūnu')
put([P], 'mādrīputra', 'mādrīsuta', 'mādrītanaya', 'dharmaputra', 'dharmasuta', 'dharmaja', 'dharmasūnu', 'dharmātmaja', 'dharmanandana', 'dharmatanaya')
put([P], 'pavanātmaja', 'mārutātmaja', 'vāyuputra', 'vāyusuta', 'anilātmaja', 'vātātmaja', 'vāyutanaya', 'samīraja', 'pavananandana', 'vāyunandana', 'samīrātmaja')
put(['syn:hanuman'], 'samīraja', 'gandhavahātmaja', 'prabhañjanasuta')
put([A, P], 'śakrātmaja', 'śakrasūnu', 'śakranandana', 'śakraputra', 'śakratanaya', 'indrasūnu', 'indrātmaja', 'mahendraputra',
    'devendranandana', 'vāsavanandana', 'puraṃdarasuta', 'śatamanyuja', 'ākhaṇḍalasuta', 'śakrasambhava', 'vāsavātmaja', 'vajradharātmaja',
    'pākaśāsananandana', 'vāsavaja', 'śakrasuta', 'indrasuta')
put(['syn:sita'], 'vaidehasutā')
put(['syn:bhishma'], 'bhāgīrathīputra', 'śaṃtanusuta', 'bhāgīrathīsuta', 'jāhnavīputra', 'saridvarāsuta', 'siddhasindhusuta', 'śantanunandana')
put(['syn:draupadi'], 'drupadakanyā', 'pāñcālaputrī', 'drupadaputrī', 'pāñcālakanyā')
put(['syn:rama'], 'daśarathātmaja')
put(['syn:krishna'], 'devakīsuta', 'vasudevasuta', 'vasudevātmaja', 'vasudevaputra', 'vasudevaja', 'devakītanaya')
put(['syn:balarama'], 'rohiṇīsuta')
put(['syn:kartikeya'], 'agniputra', 'pāvakātmaja', 'rudrasūnu', 'jvalanātmaja', 'hutāśanasuta', 'kṛttikāsuta', 'vahninandana', 'analaputra', 'umātmaja',
    'gaurīnandana', 'agnisūnu', 'kṛttikāputra')
put(['syn:garuda'], 'vinatātmaja', 'vinatāsuta', 'vinatāsūnu', 'kaśyapasuta')
put(['syn:parvati'], 'śailarājasutā', 'girīndrajā', 'parvatātmajā', 'parvatarājakanyā', 'giriputrī', 'bhūdharātmajā', 'himādrijā', 'girinandinī',
    'śailarājatanayā', 'himavatputrī', 'girirājaputrī', 'himaśailaputrī', 'parvatarājasambhavā', 'menajā', 'himaśailasutā', 'adrisutā',
    'mahīdhraputrī', 'śailanandinī', 'himādrisambhavā', 'śailarājaduhitṛ', 'śailaduhitṛ', 'girikanyā', 'parvatarājaputrī', 'śailendranandinī', 'śailendraputrī')
put(['syn:ganga'], 'śailarājasutā', 'bhagīrathasutā', 'jahnukanyā', 'śailendraduhitṛ')
put(['syn:lakshmi'], 'bhṛgusutā')
put(['syn:rahu', G], 'siṃhikāsuta'); put([G], 'siṃhikāputra')
put(['syn:brihaspati', G], 'aṅgiraḥsuta')
put([G], 'sūryaputra', 'sūryātmaja', 'bhūmiputra', 'kṣitisuta', 'somaputra', 'somasuta', 'somaja', 'bhṛgusuta', 'bhṛgusūnu')
put(['syn:buddha'], 'śuddhodanasuta')
put(['syn:karna'], 'sūryaja', 'tapanasambhava', 'ādityatanaya', 'ādityanandana', 'ravitanaya', 'tapanātmaja', 'rādhāsuta', 'sūryaputra')
put(['syn:vyasa'], 'parāśarasuta', 'satyavatīputra', 'parāśarātmaja', 'satyavatīsūnu', 'parāśarasūnu', 'satyavatīsuta')
put(['syn:kubera-or-varuna'], 'viśravātmaja')
REFSET = {P: {'yudhishthira', 'arjuna', 'bhima', 'nakula', 'sahadeva'}, Y: {'yudhishthira'}, A: {'arjuna'}, G: {'rahu', 'brihaspati', 'shani', 'budha', 'mangala', 'shukra'},
          'syn:hanuman': {'hanuman'}, 'syn:sita': {'sita'}, 'syn:bhishma': {'bhishma'}, 'syn:draupadi': {'draupadi'}, 'syn:rama': {'rama'}, 'syn:krishna': {'krishna'},
          'syn:balarama': {'balarama'}, 'syn:kartikeya': {'kartikeya'}, 'syn:garuda': {'garuda'}, 'syn:parvati': {'parvati'}, 'syn:ganga': {'ganga'},
          'syn:lakshmi': {'lakshmi'}, 'syn:bhima': {'bhima'}, 'syn:karna': {'karna'}, 'syn:vyasa': {'vyasa'}, 'syn:rahu': {'rahu'}, 'syn:brihaspati': {'brihaspati'}, 'syn:buddha': {'buddha'}, 'syn:kubera-or-varuna': {'kubera'}}
# the passage I read for a name whose context score found no referent (chapter, words of the sentence)
MANUAL = {('samīraja', 'syn:hanuman'): 'MBh, 1, 216', ('samīraja', P): 'MBh, 1, 138', ('vāyutanaya', 'syn:hanuman'): 'MBh, 3, 147', ('vāyutanaya', P): ('MBh, 3, 147', 'bhīmasena'), ('vāyusuta', P): 'MBh, 3, 146',
          ('kaśyapasuta', 'syn:garuda'): 'KūPur', ('girikanyā', 'syn:parvati'): 'MPur, 154', ('śailarājasutā', 'syn:ganga'): 'MBh, 3, 108',
          ('śailarājasutā', 'syn:parvati'): 'MBh, 12, 274', ('śailaduhitṛ', 'syn:parvati'): 'Rām, Bā, 34', ('śailendraduhitṛ', 'syn:ganga'): 'Rām, Bā, 36',
          ('sūryaputra', G): ('MBh, 6, 3', 'bhāgyaṃ'), ('sūryātmaja', G): 'GarPur', ('kṣitisuta', G): 'GarPur', ('somaputra', G): 'Rām, Utt, 79', ('somaja', G): 'Rām, Utt, 80',
          ('bhṛgusuta', G): 'GarPur', ('bhṛgusūnu', G): 'LiPur', ('aṅgiraḥsuta', 'syn:brihaspati'): 'LiPur', ('aṅgiraḥsuta', G): 'LiPur',
          ('rohiṇīsuta', 'syn:balarama'): 'HV, 58', ('vinatāsūnu', 'syn:garuda'): 'MBh, 5, 110', ('bhagīrathasutā', 'syn:ganga'): 'MBh, 5, 179',
          ('drupadakanyā', 'syn:draupadi'): 'MBh, 1, 198', ('pāñcālakanyā', 'syn:draupadi'): 'MBh, 4, 1', ('drupadaputrī', 'syn:draupadi'): 'MBh, 14, 69',
          ('jahnukanyā', 'syn:ganga'): 'MBh, 13, 14', ('devakītanaya', 'syn:krishna'): 'KūPur', ('vasudevaja', 'syn:krishna'): 'HV, 65',
          ('śuddhodanasuta', 'syn:buddha'): 'AgniPur', ('viśravātmaja', 'syn:kubera-or-varuna'): 'Rām, Utt, 3', ('siddhasindhusuta', 'syn:bhishma'): 'BhāMañj',
          ('jāhnavīputra', 'syn:bhishma'): 'MBh, 6, 115', ('saridvarāsuta', 'syn:bhishma'): 'MBh, 12, 161', ('vāsavātmaja', A): 'MBh, 1, 115',
          ('vajradharātmaja', A): 'MBh, 1, 207', ('pākaśāsananandana', A): 'MBh, 2, 25', ('vāsavaja', A): 'MBh, 4, 49', ('indrasūnu', A): 'Kir',
          ('agnisūnu', 'syn:kartikeya'): 'BCar', ('vāsavātmaja', P): 'MBh, 1, 115', ('indrasūnu', P): 'Kir', ('ādityatanaya', 'syn:karna'): 'MBh, 18, 3', ('sūryaputra', 'syn:karna'): 'MBh, 18, 4', ('samīraja', 'syn:bhima'): 'MBh, 1, 138', ('vāyusuta', 'syn:bhima'): 'MBh, 3, 146', ('vāyutanaya', 'syn:bhima'): ('MBh, 3, 147', 'bhīmasena'), ('vajradharātmaja', P): 'MBh, 1, 207', ('pākaśāsananandana', P): 'MBh, 2, 25',
          ('vāsavaja', P): 'MBh, 4, 49', ('śantanunandana', 'syn:bhishma'): 'BhāMañj', ('śailendranandinī', 'syn:parvati'): 'KūPur', ('śailendraputrī', 'syn:parvati'): 'BCar', ('menajā', 'syn:parvati'): 'LiPur', ('parvatarājaputrī', 'syn:parvati'): 'MBh, 1, 179'}
FEM = {'putra': 'putrī', 'suta': 'sutā', 'tanaya': 'tanayā', 'ātmaja': 'ātmajā', 'nandana': 'nandinī', 'ja': 'jā', 'saṃbhava': 'saṃbhavā', 'sambhava': 'sambhavā'}
IDS = {}
from config import IDL
for r, v in IDL.items(): IDS[r] = set(v.split())
occ = [json.loads(l) for l in open('occ.jsonl')]
def stem_of(o):
    fem = 'Gender=Fem' in o['feats']; h = o['head']
    if fem and h in FEM: h = FEM[h]
    s = o['lemma'] if o['kind'] == 'lex' else join(o['parent'], h)
    if o['kind'] == 'lex' and fem:
        for m, f_ in FEM.items():
            if s.endswith(m) and not s.endswith(f_): s = s[:-len(m)] + f_; break
    return s
from config import REF
BY = {}
for o in occ:
    s = stem_of(o)
    cands = sorted({r for g in o['groups'] for r in REF.get(g, [])}); ctx = set(o['ctx'])
    sc = {r: len(IDS.get(r, set()) & ctx) for r in cands}; best = max(sc.values()) if sc else 0
    o['top'] = [r for r in cands if sc[r] == best and best > 0]
    BY.setdefault(s, []).append(o)
ALIAS = {'viśravātmaja': 'viśravasātmaja', 'śantanunandana': 'śantanunandana'}
def nom(stem, fem):
    if stem.endswith('duhitṛ'): return stem[:-1] + 'ā', 'f'
    if fem: return stem, 'f'
    return stem + 'ḥ', 'm'
def deva(iast):
    s = iast2slp(iast); d = slp2deva(s)
    # the pack writes a class nasal, not anusvāra, before a stop (सम्भवा, शन्तनुः)
    d = re.sub('ं(?=[कखगघ])', 'ङ्', d); d = re.sub('ं(?=[चछजझ])', 'ञ्', d); d = re.sub('ं(?=[टठडढ])', 'ण्', d)
    d = re.sub('ं(?=[तथदध])', 'न्', d); d = re.sub('ं(?=[पफबभ])', 'म्', d)
    return d
ps = {p['id']: p for p in json.load(open('/home/claude/kin2/before/catalog.json'))}; W = json.load(open('/home/claude/kin2/before/pack.json'))['words']
MEM = {cid: {lkey(deva2slp(W[m[0]][1]) or '') for m in ps[cid]['members']} | {lkey(deva2slp(W[m[0]][0]) or '') for m in ps[cid]['members']} for cid in ps}
out = []; miss = []
for stem, cards in D.items():
    xs = BY.get(stem) or BY.get(ALIAS.get(stem, ''), [])
    if not xs: miss.append(stem); continue
    fem = stem.endswith(('ā', 'ī', 'duhitṛ'))
    nm, g = nom(stem if stem != 'viśravātmaja' else 'viśravātmaja', fem)
    for c in cards:
        if lkey(iast2slp(nm)) in MEM.get(c, ()) or lkey(iast2slp(stem)) in MEM.get(c, ()): continue
        pick = None
        if (stem, c) in MANUAL:
            mv = MANUAL[(stem, c)]; ch, wd = (mv if isinstance(mv, tuple) else (mv, ''))
            pick = next((o for o in xs if ch in o['chap'] and wd in o['sent']), None)
        sg = [o for o in xs if 'Number=Sing' in o['feats']] + [o for o in xs if 'Number=Sing' not in o['feats']]
        if pick is None: pick = next((o for o in sg if len(o['top']) == 1 and o['top'][0] in REFSET[c]), None)
        if pick is None: pick = next((o for o in sg if set(o['top']) & REFSET[c]), None)
        if pick is None and c in (Y, A, P, 'syn:bhima'): pick = next((o for o in sg if set(o['top']) & REFSET[P]), None)
        if pick is None: miss.append(f'{stem} {c}: no passage'); continue
        texts = sorted({o['text'] for o in xs})
        out.append({'card': c, 'word': deva(nm), 'stem': deva(stem), 'gender': g,
                    'source': {'dict': 'DCS', 'ref': f"DCS {pick['chap']} (sent {pick['sid']})", 'quote': pick['sent'][:120]},
                    'note': f"round 11: son / daughter of the parent, in the text itself ({len(xs)}x: {', '.join(texts)}); owner decision 17 Dec: names may come from the epics and purāṇas",
                    'iast': nm, 'form': pick['form']})
json.dump(out, open('epic-names.draft.json', 'w'), ensure_ascii=False, indent=1)
print(len(out), 'entries;', len({x['word'] for x in out}), 'words;', 'missing:', miss)
for x in out: print(x['card'], x['word'], x['iast'], '|', x['form'], '|', x['source']['ref'])
