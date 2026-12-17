import json, sys
sys.path.insert(0, '/home/claude/samskuru/src/games/shabda-sagara/kosha/build')
from kosha_lib import iast2slp, lkey, deva2slp
B = '/home/claude/samskuru/src/games/shabda-sagara/kosha/'
CARDPAR = {'syn:wind': 'vayu', 'syn:earth': 'earth', 'syn:ganga': 'ganga', 'syn:indra': 'indra', 'syn:sun': 'sun', 'syn:ocean': 'ocean',
           'syn:fire': 'agni', 'syn:moon': 'moon', 'syn:shiva': 'shiva', 'syn:parvati': 'parvati', 'syn:mountain': 'mountain'}
EXPL = {
 'vayu': 'vāyu pavana māruta marut anila vāta samīraṇa prabhañjana mātariśvan gandhavaha sadāgati śvasana samīra nabhasvat pavamāna jagatprāṇa',
 'anjana': 'añjanā añjanī', 'kesarin': 'kesarin keśarin kesari',
 'janaka': 'janaka videha vaideha mithilādhipa mithileśa mithileśvara sīradhvaja videharāja videhādhipa maithila',
 'ganga': 'gaṅgā jāhnavī bhāgīrathī', 'shantanu': 'śaṃtanu śantanu śāntanu',
 'dharma': 'dharma dharmarāja yama', 'kunti': 'kuntī pṛthā', 'pandu': 'pāṇḍu', 'madri': 'mādrī', 'ashvin': 'aśvin nāsatya dasra aśvinī',
 'drupada': 'drupada yajñasena pāñcālarāja pāñcāleśvara pāñcāla', 'angiras': 'aṅgiras', 'simhika': 'siṃhikā', 'vipracitti': 'vipracitti',
 'dasharatha': 'daśaratha', 'kausalya': 'kausalyā', 'raghu': 'raghu kakutstha', 'vasudeva': 'vasudeva ānakadundubhi', 'devaki': 'devakī',
 'nanda': 'nanda', 'yashoda': 'yaśodā', 'rohini': 'rohiṇī', 'krittika': 'kṛttikā', 'vishravas': 'viśravas', 'kaikasi': 'kaikasī',
 'himavat': 'himavat himālaya himādri himācala himagiri himaśaila menā menakā girīndra girirāja nagarāja nagendra śailarāja śaileśvara adrirāja parvatarāja nageśvara',
 'mountain': 'giri śaila adri naga parvata acala bhūdhara mahīdhara dharādhara bhūbhṛt kṣitibhṛt aga',
 'bhrigu': 'bhṛgu', 'jahnu': 'jahnu', 'bhagiratha': 'bhagīratha', 'vinata': 'vinatā', 'kashyapa': 'kaśyapa kāśyapa mārīca',
 'satyavati': 'satyavatī', 'parashara': 'parāśara', 'radha': 'rādhā', 'adhiratha': 'adhiratha sūta', 'shuddhodana': 'śuddhodana', 'maya': 'māyā', 'chaya': 'chāyā', 'shiva': 'śiva hara śaṃkara śarva rudra maheśvara', 'parvati': 'umā pārvatī gaurī girijā',
 'agni': 'agni pāvaka vahni hutāśana anala', 'sun': 'sūrya ravi bhāskara vivasvat āditya arka savitṛ mārtaṇḍa', 'moon': 'soma candra indu śaśin candramas',
 'indra': 'indra śakra vāsava purandara maghavat mahendra devarāja surendra', 'earth': 'bhūmi pṛthivī mahī dharaṇī vasudhā medinī dharā bhū avani kṣiti',
 'ocean': 'samudra sāgara udadhi jaladhi ambudhi sindhu payonidhi kṣīroda ratnākara arṇava',
}
DROP = {'mitra', 'ina', 'Baga', 'mAsa', 'Bava', 'BIma', 'nIraja', 'Sukra', 'maNgala', 'sUra', 'ku', 'BU', 'ilA', 'gotrA', 'Ira', 'saDi', 'paci', 'kAla', 'hari', 'naga', 'aga'}
REF = {   # parent group -> candidate referents
 'vayu': ['hanuman', 'bhima'], 'anjana': ['hanuman'], 'kesarin': ['hanuman'], 'earth': ['sita', 'naraka', 'mangala'], 'janaka': ['sita'],
 'ganga': ['bhishma', 'kartikeya'], 'shantanu': ['bhishma'], 'dharma': ['yudhishthira'], 'kunti': ['yudhishthira', 'arjuna', 'bhima', 'karna'],
 'pandu': ['yudhishthira', 'arjuna', 'bhima', 'nakula', 'sahadeva'], 'indra': ['arjuna', 'valin', 'jayanta'], 'madri': ['nakula', 'sahadeva'],
 'ashvin': ['nakula', 'sahadeva'], 'drupada': ['draupadi', 'dhrishtadyumna', 'shikhandin'], 'angiras': ['brihaspati', 'utathya', 'samvarta'],
 'simhika': ['rahu'], 'vipracitti': ['rahu'], 'dasharatha': ['rama', 'lakshmana', 'bharata'], 'kausalya': ['rama'], 'raghu': ['rama', 'lakshmana', 'aja'],
 'vasudeva': ['krishna', 'balarama'], 'devaki': ['krishna', 'balarama'], 'nanda': ['krishna'], 'yashoda': ['krishna'], 'rohini': ['balarama', 'budha'],
 'shiva': ['ganesha', 'kartikeya'], 'parvati': ['ganesha', 'kartikeya'], 'agni': ['kartikeya'], 'krittika': ['kartikeya'],
 'sun': ['yama', 'shani', 'karna', 'sugriva', 'manu', 'yamuna'], 'vishravas': ['ravana', 'kubera', 'kumbhakarna', 'vibhishana'], 'kaikasi': ['ravana', 'kumbhakarna', 'vibhishana'],
 'himavat': ['parvati', 'ganga'], 'mountain': ['parvati', 'ganga'], 'ocean': ['lakshmi', 'moon'], 'bhrigu': ['lakshmi', 'shukra'], 'jahnu': ['ganga'],
 'bhagiratha': ['ganga'], 'vinata': ['garuda', 'aruna'], 'kashyapa': ['garuda', 'aruna'], 'satyavati': ['vyasa', 'chitrangada', 'vichitravirya'], 'parashara': ['vyasa'], 'radha': ['karna'], 'adhiratha': ['karna'], 'shuddhodana': ['buddha'], 'maya': ['buddha'], 'moon': ['budha'], 'chaya': ['shani'],
}
IDL = {   # referent -> DCS lemmas that identify it in context
 'hanuman': 'hanumant hanūmant hanumat āñjaneya kapi vānara plavaga plavaṃgama hari kapīndra', 'bhima': 'bhīma bhīmasena vṛkodara',
 'sita': 'sītā vaidehī maithilī jānakī', 'naraka': 'naraka', 'mangala': 'aṅgāraka maṅgala bhauma lohitāṅga graha',
 'bhishma': 'bhīṣma devavrata gāṅgeya śāntanava', 'kartikeya': 'skanda kumāra guha kārttikeya ṣaṇmukha mahāsena senānī',
 'yudhishthira': 'yudhiṣṭhira ajātaśatru dharmarāja', 'arjuna': 'arjuna phalguna kirīṭin savyasācin dhanaṃjaya bībhatsu jiṣṇu gāṇḍīva',
 'karna': 'karṇa rādheya vaikartana sūtaputra vasuṣeṇa', 'nakula': 'nakula', 'sahadeva': 'sahadeva', 'valin': 'vālin vāli', 'jayanta': 'jayanta',
 'draupadi': 'draupadī kṛṣṇā pāñcālī yājñasenī', 'dhrishtadyumna': 'dhṛṣṭadyumna', 'shikhandin': 'śikhaṇḍin',
 'brihaspati': 'bṛhaspati', 'utathya': 'utathya', 'samvarta': 'saṃvarta', 'rahu': 'rāhu svarbhānu saiṃhikeya',
 'rama': 'rāma rāghava kākutstha', 'lakshmana': 'lakṣmaṇa saumitri', 'bharata': 'bharata', 'aja': 'aja',
 'krishna': 'kṛṣṇa keśava govinda vāsudeva janārdana mādhava acyuta', 'balarama': 'baladeva balarāma saṃkarṣaṇa halin balabhadra',
 'budha': 'budha', 'ganesha': 'gaṇeśa vināyaka gaṇapati gajānana ekadanta heramba lambodara gaṇādhipa', 'yama': 'yama kṛtānta antaka vaivasvata dharmarāja',
 'shani': 'śanaiścara śani sauri', 'sugriva': 'sugrīva', 'manu': 'manu', 'yamuna': 'yamunā kālindī', 'ravana': 'rāvaṇa daśagrīva daśānana rākṣasendra',
 'kubera': 'kubera vaiśravaṇa dhanada dhaneśvara', 'kumbhakarna': 'kumbhakarṇa', 'vibhishana': 'vibhīṣaṇa', 'parvati': 'umā pārvatī gaurī girijā śivā devī',
 'ganga': 'gaṅgā jāhnavī bhāgīrathī nadī', 'lakshmi': 'lakṣmī śrī padmā kamalā', 'moon': 'candra soma indu śaśin', 'shukra': 'śukra uśanas kāvya',
 'garuda': 'garuḍa suparṇa vainateya tārkṣya khagendra', 'aruna': 'aruṇa anūru', 'vyasa': 'vyāsa kṛṣṇadvaipāyana dvaipāyana pārāśarya bādarāyaṇa', 'chitrangada': 'citrāṅgada', 'vichitravirya': 'vicitravīrya', 'buddha': 'buddha sugata tathāgata śākyamuni gautama siddhārtha bodhisattva',
}
CARDS = {'hanuman': ['syn:hanuman'], 'bhima': ['lore:pandava', 'syn:bhima'], 'karna': ['syn:karna'], 'vyasa': ['syn:vyasa'], 'sita': ['syn:sita'], 'bhishma': ['syn:bhishma'], 'yudhishthira': ['syn:yudhishthira', 'lore:pandava'],
         'arjuna': ['syn:arjuna', 'lore:pandava'], 'nakula': ['lore:pandava'], 'sahadeva': ['lore:pandava'], 'draupadi': ['syn:draupadi'],
         'brihaspati': ['syn:brihaspati', 'lore:graha'], 'rahu': ['syn:rahu', 'lore:graha'], 'rama': ['syn:rama'], 'krishna': ['syn:krishna'],
         'balarama': ['syn:balarama'], 'ganesha': ['syn:ganesha'], 'kartikeya': ['syn:kartikeya'], 'yama': ['syn:yama'], 'ravana': ['syn:ravana'],
         'kubera': ['syn:kubera-or-varuna'], 'parvati': ['syn:parvati'], 'lakshmi': ['syn:lakshmi'], 'ganga': ['syn:ganga'], 'garuda': ['syn:garuda'],
         'buddha': ['syn:buddha'], 'shani': ['lore:graha'], 'budha': ['lore:graha'], 'mangala': ['lore:graha'], 'shukra': ['lore:graha'], 'moon': ['syn:moon']}
if __name__ == '__main__':
    ps = {p['id']: p for p in json.load(open(B + 'catalog.json'))}; W = json.load(open(B + 'pack.json'))['words']
    par = {}
    for cid, g in CARDPAR.items():
        for m in ps[cid]['members']:
            if m[1] >= 800: continue
            s = deva2slp(W[m[0]][1]) or ''
            if s in DROP or len(s) < 3: continue
            par.setdefault(lkey(s), set()).add(g)
    for g, names in EXPL.items():
        for n in names.split(): par.setdefault(lkey(iast2slp(n)), set()).add(g)
    for k in list(par):
        if k in {lkey(x) for x in DROP}: del par[k]
    json.dump({k: sorted(v) for k, v in par.items()}, open('/home/claude/kin2/parents.json', 'w'), ensure_ascii=False)
    print(len(par), 'parent keys')
