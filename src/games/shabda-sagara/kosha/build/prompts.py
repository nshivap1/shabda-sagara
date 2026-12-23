"""The prompt catalogue as data.  Read by 05_catalog.py.

Everything Sanskrit in this file is a LOOKUP KEY, never content: a prompt's members are whatever the sources attest
for these keys. Keys are SLP1 (Amarakosha heads, nominatives to lift, lore stems) or Devanagari exactly as the two
Sanskrit dictionaries print their one-word definitions (nominative in the Sabdakalpadruma, locative in the Vacaspatyam).
A key that matches nothing contributes nothing and is reported by the build.

Selector fields of a prompt
  heads   Amarakosha synonym-set heads (the UoH knowledge net's head words)
  ak      internal Amarakosha classes (RULES in 03_lexicon.py)
  mw      Monier-Williams gloss-pattern ids;  ep = "N. of X" epithet targets
  sb      DCS sense-tree tags
  skd     one-word definitions in the Sabdakalpadruma (synonym);  skdg = genus words before -विशेषः / -भेदः;  skdsuf = last member of a one-word definition
  vcp     one-word definitions in the Vacaspatyam (locative);     vcpg = genus definitions (-भेदे)
  vt      platform vocab topics, optionally with a regular expression on the platform's own English gloss
  kw      regular expression on the platform gloss of ANY vocab noun (synonym prompts)
  topics  vocab topics in which a kosha-verified primary sense may count as a head word
  fam     nominatives (SLP1) lifted into the reviewed-familiar band 100-199 -- the override table, see REVIEW.md
  lore    hand-keyed lists (LORE below);  names = Monier-Williams proper-name patterns x DCS name-lemmas of an epic
"""
NATURE = ['nature']; BEASTS = ['animals', 'birds']; FOLK = ['people', 'family', 'professions']; THINGS = ['house', 'kitchen', 'clothing', 'school', 'transport', 'places', 'food', 'modern']
MIND = ['feelings', 'qualities', 'school', 'time']

def S(pid, title, chip, gloss, heads=(), ep=(), sb=(), skd=(), vcp=(), kw=None, topics=(), fam='', daily=True, famkw=None):
    return dict(famkw=famkw, id='syn:' + pid, kind='syn', title=title, chip=chip, gloss=gloss, heads=list(heads), ep=list(ep), sb=list(sb), skd=list(skd), vcp=list(vcp), kw=kw, topics=list(topics), fam=fam.split(), daily=daily)

SYN = [
 # ---- common nouns
 S('water', 'Name a word for water', 'jalam', 'water', ['jalam'], sb=['water'], skd=['जलम्'], vcp=['जले'], kw=r'\bwater\b', topics=NATURE + ['food'], fam='nIram toyam vAri salilam ambu udakam payaH amBaH'),
 S('sun', 'Name a word for the sun', 'sUryaH', 'the sun', ['sUryaH'], ep=['sUryaH'], sb=['sun'], skd=['सूर्य्यः', 'सूर्यः'], vcp=['सूर्य्ये', 'सूर्ये'], kw=r'\bsun\b', topics=NATURE, fam='raviH BAskaraH divAkaraH AdityaH BAnuH dinakaraH savitA arkaH praBAkaraH mArtaRqaH'),
 S('moon', 'Name a word for the moon', 'candraH', 'the moon', ['candraH'], ep=['candraH'], skd=['चन्द्रः'], vcp=['चन्द्रे'], kw=r'\bmoon\b', topics=NATURE, fam='induH SaSI somaH SaSANkaH viDuH niSAkaraH candramAH himAMSuH suDAMSuH SaSaDaraH'),
 S('fire', 'Name a word for fire', 'agniH', 'fire', ['agniH'], ep=['agniH'], skd=['अग्निः', 'वह्निः'], vcp=['वह्नौ', 'अग्नौ'], kw=r'\bfire\b', topics=NATURE, fam='analaH pAvakaH vahniH hutASanaH jvalanaH kfSAnuH dahanaH vESvAnaraH'),
 S('wind', 'Name a word for wind', 'vAyuH', 'wind', ['vAyuH'], skd=['वायुः'], vcp=['वायौ'], kw=r'\b(wind|air)\b', topics=NATURE, fam='pavanaH anilaH samIraH mArutaH vAtaH marut samIraRaH'),
 S('earth', 'Name a word for the earth', 'BUmiH', 'the earth', ['BUmiH'], skd=['पृथिवी'], vcp=['पृथिव्याम्', 'भूमौ'], kw=r'\bearth\b', topics=NATURE, fam='pfTivI DarA vasuDA vasunDarA mahI DaraRI avaniH medinI pfTvI DaritrI kzitiH BUH'),
 S('sky', 'Name a word for the sky', 'AkASaH', 'the sky', ['AkASaH'], skd=['आकाशः', 'आकाशम्'], vcp=['आकाशे'], kw=r'\bsky\b', topics=NATURE, fam='gaganam naBaH vyoma ambaram antarikzam Kam viyat'),
 S('ocean', 'Name a word for the ocean', 'samudraH', 'the ocean', ['samudraH'], skd=['समुद्रः'], vcp=['समुद्रे'], kw=r'\b(ocean|sea)\b', topics=NATURE, fam='sAgaraH sinDuH jalaDiH udaDiH ratnAkaraH arRavaH payoDiH vAriDiH jalaniDiH amBoDiH'),
 S('river', 'Name a word for a river', 'nadI', 'a river', ['nadI'], skd=['नदी'], vcp=['नद्याम्'], kw=r'\briver\b', topics=NATURE, fam='sarit taraNgiRI tawinI nimnagA ApagA sravantI'),
 S('mountain', 'Name a word for a mountain', 'parvataH', 'a mountain', ['parvataH'], skd=['पर्व्वतः', 'पर्वतः'], vcp=['पर्वते', 'पर्व्वते'], kw=r'\b(mountain|hill)\b', topics=NATURE, fam='giriH SElaH acalaH adriH nagaH BUDaraH SiKarI mahIDraH'),
 S('cloud', 'Name a word for a cloud', 'meGaH', 'a cloud', ['meGaH'], skd=['मेघः'], vcp=['मेघे'], kw=r'\bcloud\b', topics=NATURE, fam='jaladaH GanaH vAridaH payodaH jImUtaH ambudaH jalaDaraH vArivAhaH balAhakaH'),
 S('night', 'Name a word for night', 'rAtriH', 'night', ['rAtriH'], skd=['रात्रिः'], vcp=['रात्रौ'], kw=r'\bnight\b', topics=NATURE + ['time'], fam='niSA rajanI yAminI SarvarI viBAvarI kzapA triyAmA kzaRadA'),
 S('lotus', 'Name a word for a lotus', 'padmam', 'a lotus', ['padmam', 'kuvalayam', 'utpalam'], skd=['पद्मम्'], vcp=['पद्मे'], kw=r'\blotus\b', topics=NATURE, fam='kamalam paNkajam aravindam nalinam rAjIvam utpalam ambujam sarojam SatapatraM puRqarIkam kuvalayam'),
 S('tree', 'Name a word for a tree (not a species)', 'vfkzaH', 'a tree', ['vfkzaH'], skd=['वृक्षः'], vcp=['वृक्षे'], kw=r'^(a )?tree\b', topics=NATURE, fam='taruH pAdapaH drumaH mahIruhaH viwapI SAKI BUruhaH agaH'),
 S('gold', 'Name a word for gold', 'suvarRam', 'gold', ['suvarRam'], skd=['स्वर्णम्', 'सुवर्णम्'], vcp=['स्वर्णे', 'सुवर्णे'], kw=r'\bgold\b', topics=NATURE + THINGS, fam='kanakam hema kAYcanam hiraRyam svarRam jAtarUpam cAmIkaram'),
 S('king', 'Name a word for a king', 'rAjA', 'a king', ['rAjA', 'samrAw', 'cakravartI'], skd=['राजा'], vcp=['नृपे', 'राजनि'], kw=r'\bking\b', topics=FOLK, fam='nfpaH BUpaH BUpatiH narapatiH narendraH mahIpatiH pArTivaH BUpAlaH nfpatiH kzitipaH'),
 S('elephant', 'Name a word for an elephant', 'gajaH', 'an elephant', ['hastiH', 'hastinI'], sb=['elephant'], skd=['हस्ती'], vcp=['गजे', 'हस्तिनि'], kw=r'\belephant\b', topics=BEASTS, fam='karI kuYjaraH dvipaH vAraRaH dantI dviradaH hastI mataNgajaH iBaH'),
 S('horse', 'Name a word for a horse', 'aSvaH', 'a horse', ['aSvaH'], skd=['घोटकः', 'अश्वः'], vcp=['अश्वे', 'घोटके'], kw=r'\bhorse\b', topics=BEASTS, fam='hayaH turagaH vAjI GowakaH turaNgaH sEnDavaH turaNgamaH'),
 S('snake', 'Name a word for a snake', 'sarpaH', 'a snake', ['sarpaH'], skd=['सर्पः'], vcp=['सर्पे'], kw=r'\b(snake|serpent)\b', topics=BEASTS, fam='BujaNgaH ahiH nAgaH pannagaH uragaH vyAlaH vizaDaraH PaRI BujagaH BujaNgamaH'),
 S('bird', 'Name a word for a bird (not a species)', 'pakzI', 'a bird', ['pakzI'], skd=['पक्षी'], vcp=['खगे', 'पक्षिणि', 'विहगे'], kw=r'^(a )?bird\b', topics=BEASTS, fam='KagaH vihagaH vihaNgaH dvijaH SakuntaH aRqajaH pataNgaH vihaNgamaH SakuniH patatrI'),
 S('lion', 'Name a word for a lion', 'siMhaH', 'a lion', ['siMhaH'], skd=['सिंहः'], vcp=['सिंहे'], kw=r'\blion\b', topics=BEASTS, fam='kesarI mfgendraH mfgarAjaH paYcAnanaH kaRWIravaH haryakzaH'),
 S('monkey', 'Name a word for a monkey', 'vAnaraH', 'a monkey', ['vAnaraH'], skd=['वानरः'], vcp=['वानरे'], kw=r'\bmonkey\b', topics=BEASTS, fam='kapiH markawaH plavaNgaH SAKAmfgaH kISaH plavagaH plavaNgamaH valImuKaH'),
 S('bee', 'Name a word for a bee', 'BramaraH', 'a bee', ['BramaraH'], skd=['भ्रमरः'], vcp=['भ्रमरे'], kw=r'\bbee\b', topics=BEASTS, fam='maDukaraH aliH BfNgaH zawpadaH maDupaH dvirePaH maDuvrataH maDuliw'),
 S('arrow', 'Name a word for an arrow', 'bARaH', 'an arrow', ['bARaH'], skd=['बाणः', 'शरः'], vcp=['बाणे', 'शरे'], kw=r'\barrow\b', topics=THINGS, fam='SaraH izuH viSiKaH sAyakaH nArAcaH mArgaRaH patrI SilImuKaH'),
 S('house', 'Name a word for a house', 'gfham', 'a house', ['gfham'], skd=['गृहम्'], vcp=['गृहे'], kw=r'\b(house|home)\b', topics=THINGS, fam='geham sadanam Bavanam AlayaH niketanam mandiram AgAram nilayaH sadma veSma'),
 S('body', 'Name a word for the body', 'SarIram', 'the body', ['dehaH'], skd=['शरीरम्', 'देहः'], vcp=['देहे', 'शरीरे'], kw=r'\bbody\b', topics=['body'], fam='SarIram kAyaH tanuH vapuH gAtram kalevaram dehaH kalevaraH'),
 S('eye-or-ear', 'Name a word for the eye or the ear', 'netram', 'the eye or the ear', ['netram', 'karRaH'], skd=['नेत्रम्', 'चक्षुः'], vcp=['नेत्रे'], kw=r'\b(eye|ear)\b', topics=['body'], fam='nayanam locanam cakzuH akzi dfk Srotram SravaRam SrutiH'),
 S('woman', 'Name a word for a woman', 'nArI', 'a woman', ['strI'], skd=['नारी', 'स्त्री'], kw=r'\bwoman\b', topics=FOLK, fam='nArI vanitA lalanA aNganA yozit abalA mahilA kAminI ramaRI vAmA'),
 S('friend-or-enemy', 'Name a word for a friend or an enemy', 'mitram', 'a friend or an enemy', ['SatruH', 'mitram', 'saKA', 'suhft', 'vayasyaH'], skd=['शत्रुः', 'मित्रम्'], vcp=['शत्रौ', 'मित्रे'], kw=r'\b(friend|enemy)\b', topics=FOLK, fam='ariH ripuH vErI arAtiH mitram suhft saKA vayasyaH dvizan'),
 S('forest-or-garden', 'Name a word for a forest or a garden', 'vanam', 'a forest or a garden', ['vanam', 'udyAnam', 'upavanam', 'ArAmaH'], skd=['वनम्', 'अरण्यम्', 'उद्यानम्'], vcp=['वने', 'अरण्ये', 'उद्याने'], kw=r'\b(forest|garden)\b', topics=NATURE + ['places'], fam='araRyam kAnanam vipinam awavI kAntAraH upavanam ArAmaH udyAnam gahanam'),
 S('war', 'Name a word for war or battle', 'yudDam', 'war', ['yudDam'], skd=['युद्धम्'], vcp=['युद्धे'], kw=r'\b(war|battle)\b', topics=FOLK + MIND, fam='saNgrAmaH raRaH samaraH AhavaH saMyugaH samit AjiH saMKyam'),
 S('wise-person', 'Name a word for a wise or learned person', 'paRqitaH', 'a learned person', ['vidvAn'], skd=['पण्डितः'], vcp=['पण्डिते'], kw=r'\b(scholar|learned|wise)\b', topics=FOLK + ['qualities'], fam='paRqitaH buDaH sUriH kovidaH manIzI prAjYaH vidvAn DImAn vicakzaRaH kaviH'),
 S('path', 'Name a word for a road or path', 'mArgaH', 'a road', ['mArgaH'], skd=['पथः', 'मार्गः'], vcp=['पथि', 'मार्गे'], kw=r'\b(road|path|way)\b', topics=THINGS + NATURE, fam='panTAH aDvA vartma padavI saraRiH padDatiH vITI'),
 S('ray-or-light', 'Name a word for a ray or for light', 'kiraRaH', 'a ray of light', ['kiraRaH', 'praBA'], skd=['किरणः', 'दीप्तिः'], vcp=['किरणे', 'दीप्तौ'], kw=r'\b(ray|light|lustre)\b', topics=NATURE, fam='raSmiH karaH aMSuH mayUKaH marIciH praBA dyutiH kAntiH dIptiH BAH tviw'),
 S('sound', 'Name a word for a sound', 'SabdaH', 'a sound', ['SabdaH'], skd=['शब्दः', 'ध्वनिः'], vcp=['शब्दे', 'ध्वनौ'], kw=r'\b(sound|noise)\b', topics=MIND, fam='DvaniH nAdaH ravaH svanaH nisvanaH GozaH ninAdaH svaraH ArAvaH'),
 S('wealth', 'Name a word for wealth', 'Danam', 'wealth', ['dravyam', 'Danam'], skd=['धनम्'], vcp=['धने'], kw=r'\b(wealth|money|riches)\b', topics=THINGS + MIND, fam='Danam vittam arTaH draviRam vasu sampat riktham svam'),
 S('sin-or-merit', 'Name a word for sin or for merit', 'pApam', 'sin or merit', ['pApam', 'DarmaH', 'puRyam'], skd=['पापम्', 'पुण्यम्'], vcp=['पापे', 'पुण्ये'], kw=r'\b(sin|merit)\b', topics=MIND, fam='pAtakam aGam duritam kalmazam enaH kilbizam puRyam sukftam DarmaH'),
 S('sacrifice', 'Name a word for a sacrifice or an offering', 'yajYaH', 'a sacrifice', ['yajYaH', 'pUjA', 'dAnam'], skd=['यज्ञः', 'पूजा', 'दानम्'], vcp=['यज्ञे', 'दाने'], kw=r'\b(sacrifice|worship|offering|gift)\b', topics=MIND + FOLK, fam='yAgaH kratuH maKaH aDvaraH savaH pUjA arcA dAnam'),
 S('demon', 'Name a word for a demon', 'rAkzasaH', 'a demon', ['rAkzasaH', 'asuraH'], skd=['राक्षसः', 'असुरः', 'दैत्यः'], vcp=['राक्षसे', 'असुरे', 'दैत्ये'], kw=r'\bdemon\b', topics=FOLK, fam='dAnavaH dEtyaH rAkzasaH niSAcaraH asuraH yAtuDAnaH rajanIcaraH kravyAdaH'),
 S('god', 'Name a word for a god (any god)', 'devaH', 'a god', ['devaH'], skd=['देवः', 'देवता'], vcp=['देवे'], kw=r'^(a )?(god|deity)\b', topics=FOLK, fam='suraH amaraH devatA tridaSaH vibuDaH nirjaraH gIrvARaH divOkAH'),
 S('heaven-or-hell', 'Name a word for heaven or for hell', 'svargaH', 'heaven or hell', ['svargaH', 'narakaH', 'narakaBedaH'], skd=['स्वर्गः', 'नरकः'], vcp=['स्वर्गे', 'नरके'], kw=r'\b(heaven|hell)\b', topics=MIND + NATURE, fam='nAkaH tridivam suralokaH dyOH narakaH nirayaH triviSwapam'),
 S('lightning-or-thunderbolt', 'Name a word for lightning or the thunderbolt', 'vidyut', 'lightning or thunderbolt', ['taqit', 'indrasya_vajrAyuDam'], skd=['विद्युत्', 'वज्रम्'], vcp=['विद्युति', 'वज्रे'], kw=r'\b(lightning|thunderbolt)\b', topics=NATURE, fam='vidyut capalA caYcalA SampA sOdAminI taqit vajram kuliSam aSaniH paviH'),
 S('crow-or-owl', 'Name a word for a crow or an owl', 'kAkaH', 'a crow or an owl', ['kAkaH', 'ulUkaH'], skd=['काकः', 'पेचकः'], vcp=['काके', 'पेचके', 'उलूके'], kw=r'\b(crow|owl)\b', topics=BEASTS, fam='vAyasaH DvANkzaH kAkaH ulUkaH pecakaH karawaH balipuzwaH'),
 S('dog-or-jackal', 'Name a word for a dog or a jackal', 'SvA', 'a dog or a jackal', ['SunakaH', 'jambukaH'], skd=['कुक्कुरः', 'शृगालः'], vcp=['कुक्कुरे', 'शृगाले'], kw=r'\b(dog|jackal)\b', topics=BEASTS, fam='SvA kukkuraH SunakaH sArameyaH SfgAlaH jambukaH krozwA gomAyuH'),
 S('cow-or-bull', 'Name a word for a cow or a bull', 'gOH', 'a cow or a bull', ['gOH', 'vfzaBaH'], skd=['गौः', 'वृषः', 'वृषभः'], vcp=['गवि', 'वृषे', 'वृषभे'], kw=r'\b(cow|bull|ox)\b', topics=BEASTS, fam='DenuH gOH vfzaH balIvardaH vfzaBaH surABiH ukzA anaqvAn'),
 S('boar-or-buffalo', 'Name a word for a boar, pig or buffalo', 'varAhaH', 'a boar or a buffalo', ['varAhaH', 'mahizaH'], skd=['शूकरः', 'महिषः'], vcp=['शूकरे', 'वराहे', 'महिषे'], kw=r'\b(boar|pig|buffalo)\b', topics=BEASTS, fam='varAhaH SUkaraH sUkaraH mahizaH kolaH'),
 S('peacock-or-cuckoo', 'Name a word for a peacock or a cuckoo', 'mayUraH', 'a peacock or a cuckoo', ['mayUraH', 'kokilaH'], skd=['मयूरः', 'कोकिलः'], vcp=['मयूरे', 'कोकिले'], kw=r'\b(peacock|cuckoo)\b', topics=BEASTS, fam='barhI SiKI kekI nIlakaRWaH mayUraH kokilaH pikaH parapuzwaH kalakaRWaH'),
 S('fish-or-frog', 'Name a word for a fish or a frog', 'matsyaH', 'a fish or a frog', ['matsyaH', 'maRqUkaH'], skd=['मत्स्यः', 'भेकः'], vcp=['मत्स्ये', 'भेके', 'मण्डूके'], kw=r'\b(fish|frog)\b', topics=BEASTS, fam='matsyaH mInaH JazaH BekaH maRqUkaH darduraH'),
 S('sword-or-bow', 'Name a word for a sword or a bow', 'KaqgaH', 'a sword or a bow', ['KaqgaH', 'DanuH'], skd=['खड्गः', 'धनुः'], vcp=['खड्गे', 'धनुषि'], kw=r'\b(sword|bow)\b', topics=THINGS, fam='asiH KaqgaH kfpARaH karavAlaH nistriMSaH DanuH cApaH kArmukam SarAsanam kodaRqam'),
 S('darkness-or-day', 'Name a word for darkness or for day', 'dinam', 'darkness or day', ['anDakAraH', 'divasaH'], skd=['अन्धकारः', 'दिनम्', 'दिवसः'], vcp=['अन्धकारे', 'दिने', 'दिवसे'], kw=r'\b(darkness|day)\b', topics=NATURE + ['time'], fam='tamaH timiram DvAntam dinam divasaH ahaH vAsaraH anDakAraH'),
 S('death-or-killing', 'Name a word for death or killing', 'mftyuH', 'death or killing', ['maraRam', 'mAraRam'], skd=['मरणम्', 'मृत्युः', 'मारणम्'], vcp=['मरणे', 'मृत्यौ', 'मारणे'], kw=r'\b(death|killing)\b', topics=MIND, fam='mftyuH niDanam maraRam paYcatvam nASaH vaDaH hiMsA'),
 S('anger-or-fear', 'Name a word for anger or for fear', 'kroDaH', 'anger or fear', ['kopaH', 'Bayam'], skd=['क्रोधः', 'भयम्'], vcp=['क्रोधे', 'कोपे', 'भये'], kw=r'\b(anger|fear)\b', topics=MIND, fam='kroDaH kopaH rozaH amarzaH manyuH BItiH Bayam trAsaH sADvasam'),
 S('joy-or-sorrow', 'Name a word for joy or for sorrow', 'AnandaH', 'joy or sorrow', ['AnandaH', 'duHKam'], skd=['आनन्दः', 'दुःखम्', 'हर्षः'], vcp=['आनन्दे', 'हर्षे', 'दुःखे'], kw=r'\b(joy|happiness|sorrow|grief)\b', topics=MIND, fam='harzaH AnandaH pramodaH modaH sukham duHKam SokaH vyaTA kazwam pIqA'),
 S('desire', 'Name a word for desire or a wish', 'icCA', 'desire', ['spfhA'], skd=['इच्छा', 'अभिलाषः'], vcp=['इच्छायाम्', 'अभिलाषे'], kw=r'\b(desire|wish)\b', topics=MIND, fam='icCA kAmaH spfhA vAYCA tfzRA lipsA aBilAzaH manoraTaH AkANkzA'),
 S('mind', 'Name a word for the mind or intellect', 'manaH', 'the mind', ['manas', 'budDiH'], skd=['मनः', 'बुद्धिः'], vcp=['मनसि', 'बुद्धौ'], kw=r'\b(mind|intellect|intelligence)\b', topics=MIND, fam='manaH cittam cetaH mAnasam svAntam budDiH matiH DIH prajYA meDA manIzA'),
 S('servant-or-thief', 'Name a word for a servant or a thief', 'dAsaH', 'a servant or a thief', ['dAsaH', 'coraH'], skd=['भृत्यः', 'दासः', 'चौरः'], vcp=['भृत्ये', 'दासे', 'चौरे'], kw=r'\b(servant|thief)\b', topics=FOLK, fam='BftyaH dAsaH kiNkaraH sevakaH anucaraH cOraH coraH taskaraH stenaH dasyuH'),
 S('child', 'Name a word for a child or the young of an animal', 'SiSuH', 'a child', ['SiSuH'], skd=['शिशुः', 'बालकः'], vcp=['शिशौ', 'बालके'], kw=r'\b(child|baby|boy|girl)\b', topics=FOLK, fam='SiSuH bAlaH arBakaH qimBaH SAvakaH potaH bAlakaH kumAraH'),
 S('person', 'Name a word for a man or a person', 'manuzyaH', 'a man, a person, a human being', ['manuzyaH', 'puruzaH'], skd=['मनुष्यः', 'पुरुषः'], vcp=['मनुष्ये', 'पुरुषे'], kw=r'\b(man|person|human being|human)\b', topics=FOLK, fam='manuzyaH naraH puruzaH mAnavaH janaH mAnuzaH martyaH manujaH pumAn'),
 S('town', 'Name a word for a town or a village', 'nagaram', 'a town or a village', ['nagaram', 'grAmaH'], skd=['नगरम्', 'ग्रामः'], vcp=['नगरे', 'ग्रामे'], kw=r'\b(city|town|village)\b', topics=THINGS, fam='purI puram nagarI pattanam'),
 S('wife-or-husband', 'Name a word for a wife or a husband', 'patnI', 'a wife or a husband', ['patnI', 'patiH', 'BartA'], skd=['भार्य्या', 'पत्नी', 'स्वामी', 'पतिः'], kw=r'\b(wife|husband)\b', topics=FOLK, fam='BAryA patnI jAyA dArAH kalatram gfhiRI patiH BartA kAntaH svAmI'),
 S('army', 'Name a word for an army', 'senA', 'an army', ['senA'], skd=['सेना', 'सैन्यम्'], vcp=['सेनायाम्', 'सैन्ये'], kw=r'\barmy\b', topics=FOLK, fam='senA sEnyam balam vAhinI pftanA camUH anIkam DvajinI'),
 S('multitude', 'Name a word for a group or multitude', 'samUhaH', 'a multitude', ['samUhaH'], skd=['समूहः'], vcp=['समूहे'], kw=r'\b(group|crowd|multitude|heap)\b', topics=MIND + FOLK, fam='samUhaH gaRaH vfndam nivahaH saNGaH nikaraH kadambakam vrajaH cayaH oGaH'),
 # ---- names of one being
 S('vishnu', 'Name a name for Viṣṇu', 'vizRuH', 'a name of Viṣṇu', ['vizRuH'], ep=['vizRuH'], skd=['विष्णुः'], vcp=['विष्णौ'], fam='vizRuH nArAyaRaH hariH keSavaH mADavaH govindaH acyutaH janArdanaH vAsudevaH dAmodaraH mukundaH padmanABaH hfzIkeSaH upendraH cakrapARiH', famkw=r'Viṣṇu|Kṛṣṇa'),
 S('shiva', 'Name a name for Śiva', 'SivaH', 'a name of Śiva', ['SivaH'], ep=['SivaH'], skd=['शिवः', 'महादेवः'], vcp=['शिवे', 'महादेवे'], fam='SivaH SaNkaraH SamBuH maheSvaraH mahAdevaH rudraH ISvaraH haraH paSupatiH nIlakaRWaH tryambakaH ISAnaH BavaH SUlI giriSaH', famkw=r'Śiva|Rudra'),
 S('parvati', 'Name a name for Pārvatī or Durgā', 'pArvatI', 'a name of Pārvatī', ['pArvatI'], ep=['pArvatI'], skd=['दुर्गा', 'पार्व्वती', 'पार्वती'], vcp=['दुर्गायाम्', 'पार्वत्याम्'], fam='pArvatI umA gOrI durgA BavAnI SivA aparRA kAlI caRqI ambikA girijA', famkw=r'Durgā|Pārvatī|Umā|Śiva'),
 S('lalita', 'Name Lalitā by any of her names', 'lalitA', 'a name of Lalitā', [], fam='lalitA BavAnI ambikA umA gOrI durgA SivA aparRA', famkw=r'Durg|Lalit|Pārvatī|Umā|wife of Śiva'),      # round 14: the Lalitāsahasranāma's names (curated/sahasra-names.json)
 S('lakshmi-or-sarasvati', 'Name a name for Lakṣmī or Sarasvatī', 'lakzmIH', 'a name of Lakṣmī or Sarasvatī', ['lakzmI', 'sarasvatI'], ep=['lakzmI', 'sarasvatI'], skd=['लक्ष्मीः', 'सरस्वती'], vcp=['लक्ष्म्याम्', 'सरस्वत्याम्'], fam='lakzmIH SrIH kamalA padmA ramA indirA sarasvatI BAratI vARI SAradA vAk gIH', famkw=r'Lakṣmī|Sarasvatī|goddess of (fortune|speech|eloquence)|speech'),
 S('brahma', 'Name a name for Brahmā', 'brahmA', 'a name of Brahmā', ['brahmA'], ep=['brahmA'], skd=['ब्रह्मा'], vcp=['चतुर्मुखे'], fam='brahmA pitAmahaH prajApatiH viDAtA svayamBUH caturAnanaH viriYciH DAtA hiraRyagarBaH vizwaraSravAH kamalAsanaH', famkw=r'Brahmā|creator'),
 S('indra', 'Name a name for Indra', 'indraH', 'a name of Indra', ['indraH'], ep=['indraH'], skd=['इन्द्रः'], vcp=['इन्द्रे'], fam='indraH SakraH vAsavaH purandaraH maGavA devarAjaH sureSaH SacIpatiH vajrI AKaRqalaH sahasrAkzaH pAkaSAsanaH', famkw=r'Indra'),
 S('kartikeya-or-ganesha', 'Name a name for Kārttikeya or Gaṇeśa', 'gaReSaH', 'a name of Kārttikeya or Gaṇeśa', ['kArtikeyaH', 'gaReSaH'], ep=['kArtikeyaH', 'gaReSaH'], skd=['कार्त्तिकेयः', 'गणेशः'], vcp=['कार्त्तिकेये', 'गणेशे'], fam='kArtikeyaH skandaH kumAraH zaRmuKaH guhaH senAnIH mahAsenaH gaReSaH gaRapatiH vinAyakaH gajAnanaH lambodaraH ekadantaH heramBaH', famkw=r'Skanda|Kārttikeya|Gaṇeśa|god of war'),
 S('kama', 'Name a name for Kāma, the god of love', 'kAmaH', 'a name of Kāma', ['kAmadevaH'], ep=['kAmadevaH'], skd=['कामदेवः'], vcp=['कामदेवे'], fam='kAmaH madanaH manmaTaH anaNgaH kandarpaH smaraH mAraH pradyumnaH kAmadevaH puzpaDanvA', famkw=r'Kāma|god of love'),
 S('yama-kubera-varuna', 'Name a name for Yama, Kubera or Varuṇa', 'yamaH', 'a name of Yama, Kubera or Varuṇa', ['yamaH', 'kuberaH', 'varuRaH'], ep=['yamaH', 'kuberaH', 'varuRaH'], skd=['यमः', 'कुवेरः', 'कुबेरः', 'वरुणः'], vcp=['यमे', 'कुवेरे', 'कुबेरे', 'वरुणे'], fam='yamaH DarmarAjaH kAlaH antakaH kftAntaH vEvasvataH kuberaH DanadaH vESravaRaH DanapatiH varuRaH pASI', famkw=r'Yama|Kubera|Varuṇa|god of (death|wealth)'),
 S('garuda', 'Name a name for Garuḍa', 'garuqaH', 'a name of Garuḍa', ['garuqaH'], ep=['garuqaH'], skd=['गरुडः'], vcp=['गरुडे'], fam='garuqaH vEnateyaH suparRaH garutmAn tArkzyaH KageSvaraH', famkw=r'Garuḍa'),
 S('krishna-or-balarama', 'Name a name for Kṛṣṇa or Balarāma', 'kfzRaH', 'a name of Kṛṣṇa or Balarāma', ['balaBadraH'], ep=['kfzRaH', 'balaBadraH'], skd=['श्रीकृष्णः', 'बलदेवः', 'बलरामः'], vcp=['श्रीकृष्णे', 'बलदेवे', 'बलरामे'], fam='kfzRaH gopAlaH govindaH mADavaH vAsudevaH keSavaH murAriH yAdavaH acyutaH balaBadraH balarAmaH halAyuDaH saNkarzaRaH baladevaH', famkw=r'Kṛṣṇa|Bala-?rāma|Bala-?deva|Viṣṇu'),
 S('rama-or-arjuna', 'Name a name for Rāma or Arjuna', 'rAmaH', 'a name of Rāma or Arjuna', [], ep=['rAmaH', 'arjunaH'], skd=['श्रीरामः'], vcp=['श्रीरामे'], fam='rAmaH rAGavaH dASaraTiH rAmacandraH kAkutsTaH raGunandanaH sItApatiH raGupatiH raGunATaH arjunaH pArTaH DanaYjayaH PalgunaH kirIwI savyasAcI guqAkeSaH vijayaH bIBatsuH', famkw=r'Rāma|Arjuna|Pāṇḍ|Daśa-?ratha|Pṛthā|Raghu'),
 S('ganga', 'Name a name for the Gaṅgā', 'gaNgA', 'a name of the Gaṅgā', ['gaNgA'], ep=['gaNgA'], skd=['गङ्गा'], vcp=['गङ्गायाम्'], fam='gaNgA BAgIraTI jAhnavI mandAkinI tripaTagA suranadI vizRupadI', famkw=r'Ganges|Gaṅgā'),
 S('buddha', 'Name a name for the Buddha', 'budDaH', 'a name of the Buddha', ['budDaH', 'SAkyaH'], ep=['budDaH'], skd=['बुद्धः'], vcp=['बुद्धे'], fam='budDaH taTAgataH sugataH SAkyamuniH sidDArTaH gOtamaH jinaH SAkyasiMhaH', famkw=r'Buddha|Śākya'),
 S('epic-hero', 'Name an epithet of a hero or heroine of the epics', None, 'an epithet of an epic hero or heroine', [], ep=['hanumAn', 'rAvaRaH', 'BIzmaH', 'sItA', 'BImaH', 'drOpadI', 'karRavIraH', 'yuDizWiraH'], skd=['हनूमान्', 'हनुमान्', 'रावणः', 'भीमसेनः', 'सीता', 'द्रौपदी', 'भीष्मः', 'युधिष्ठिरः'], vcp=['हनुमति', 'रावणे', 'भीमसेने', 'सीतायाम्', 'द्रौपद्याम्', 'भीष्मे', 'युधिष्ठिरे'], fam='mArutiH pavanasutaH ANjaneyaH vAyuputraH daSAnanaH laNkeSaH daSagrIvaH vfkodaraH jAnakI vEdehI mETilI pAYcAlI yAjYasenI gANgeyaH devavrataH rADeyaH DarmarAjaH', famkw=r'Hanumat|Rāvaṇa|Bhīṣma|Sītā|Bhīma|Draupadī|Karṇa|Yudhi|Janaka|Drupada|Pāṇḍ|Kuntī|Rādhā|Gaṅgā|wind'),
]

def K(pid, title, chip, gloss, ak=(), mw=(), sb=(), skdg=(), skdsuf=(), vcpg=(), vt=(), topics=(), fam='', daily=True, famkw=None):
    return dict(famkw=famkw, id='kind:' + pid, kind='kind', title=title, chip=chip, gloss=gloss, ak=list(ak), mw=list(mw), sb=list(sb), skdg=list(skdg), skdsuf=list(skdsuf), vcpg=list(vcpg), vt=list(vt), topics=list(topics), fam=fam.split(), daily=daily)

REPT = r'\b(snake|serpent|lizard|crocodile|chameleon|scorpion)\b'; INSECT = r'\b(ant|bee|fly|mosquito|spider|insect|worm|butterfly|moth|locust|louse|bug|cricket|wasp|leech|firefly)\b'
AQUA = r'\b(fish|frog|turtle|tortoise|crab|crocodile|shark|conch|shell|dolphin|whale)\b'
BUILD = r'\b(house|home|room|door|window|wall|roof|floor|stair|staircase|kitchen|courtyard|gate|pillar|temple|palace|school|shop|market|hospital|library|building|hall|hut|fort|bridge|bathroom|verandah|veranda|office|station|hostel|theatre|museum|bank|post office|hotel|classroom)\b'
JEWEL = r'\b(ring|necklace|bracelet|bangle|earring|ornament|jewel|garland|crown|anklet)\b'
KIND = [
 K('tree', 'Name a tree', 'vfkzaH', 'a tree', ['trees'], ['tree'], ['tree'], skdg=['वृक्ष', 'फलवृक्ष', 'पुष्पवृक्ष', 'क्षुद्रवृक्ष', 'देवतरु'], skdsuf=['वृक्षः'], vcpg=['वृक्षभेदे', 'देवतरुभेदे'], vt=[('nature', r'\btree\b'), ('fruits', r'\btree\b')], topics=NATURE, fam='AmraH vawaH aSvatTaH pippalaH nimbaH aSokaH candanaH tAlaH bilvaH kadambaH SAlaH nArikelaH KadiraH palASaH nyagroDaH devadAruH jambUH udumbaraH', famkw=r'\btree\b|Ficus|Mangifera|Azadirachta'),
 K('flower-or-creeper', 'Name a flower or a creeper', 'latA', 'a flower or a creeper', ['creepers', 'flowers'], ['flower'], skdg=['लता', 'पुष्प'], vcpg=['लताभेदे', 'पुष्पभेदे'], vt=[('nature', r'\b(flower|creeper|vine|jasmine|rose|lotus|blossom)\b')], topics=NATURE, fam='mallikA jAtI mAlatI yUTikA campakaH kundam vallI mADavI kumudam SePAlikA ketakI japA', famkw=r'flower|jasmine|creeper|lotus|Jasminum|Michelia|Pandanus|rose'),
 K('herb-or-grass', 'Name a medicinal herb or a grass', 'ozaDiH', 'a herb or a grass', ['herbs', 'grasses'], ['grass'], ['herb'], skdg=['क्षुप', 'क्षुद्रक्षुप', 'तृण', 'ओषधि'], vcpg=['क्षुपभेदे', 'तृणभेदे', 'ओषधिभेदे'], vt=[('nature', r'\b(grass|herb|bamboo|reed)\b')], topics=NATURE, fam='darBaH kuSaH dUrvA tulasI haridrA SaraH vaMSaH kASaH muYjaH pippalI SuRWI', famkw=r'grass|herb|basil|plant|pepper|ginger|turmeric'),
 K('plant', 'Name a plant (tree, herb, creeper or grass)', None, 'a plant', ['trees', 'creepers', 'herbs', 'grasses', 'waterplants', 'flowers'], ['tree', 'plant', 'grass', 'flower'], ['tree', 'herb', 'plant'], skdg=['वृक्ष', 'फलवृक्ष', 'पुष्पवृक्ष', 'क्षुद्रवृक्ष', 'लता', 'क्षुप', 'क्षुद्रक्षुप', 'तृण', 'ओषधि'], skdsuf=['वृक्षः'], vcpg=['वृक्षभेदे', 'लताभेदे', 'क्षुपभेदे', 'तृणभेदे', 'ओषधिभेदे'], vt=[('nature', r'\b(tree|flower|creeper|vine|grass|herb|bamboo|plant|lotus)\b')], topics=NATURE, daily=False),
 K('produce', 'Name a grain, a fruit, a vegetable or a natural food', 'Palam', 'a grain, fruit, vegetable or natural food', ['produce', 'fruits'], ['grain'], skdg=['शाक', 'धान्य', 'फल', 'शस्य', 'कन्द'], vcpg=['शाकभेदे', 'धान्यभेदे', 'फलभेदे', 'कन्दभेदे'], vt=[('fruits', None), ('vegetables', None), ('food', r'\b(rice|wheat|grain|barley|lentil|bean|pulse|sesame|corn|flour)\b')], topics=['fruits', 'vegetables', 'food']),
 K('bird', 'Name a bird', 'pakzI', 'a bird', ['birds'], ['bird'], ['bird'], skdg=['पक्षि'], skdsuf=['पक्षी'], vcpg=['पक्षिभेदे', 'खगभेदे'], vt=[('birds', '!' + INSECT)], topics=['birds']),
 K('animal', 'Name an animal (a land mammal)', 'paSuH', 'an animal', ['animals'], ['animal'], ['mammal'], skdg=['मृग', 'पशु'], vcpg=['मृगभेदे', 'पशुभेदे'], vt=[('animals', '!' + REPT[:-3] + '|' + INSECT[3:-3] + '|' + AQUA[3:])], topics=['animals']),
 K('reptile-or-insect', 'Name a reptile or an insect', 'kIwaH', 'a reptile or an insect', ['reptiles', 'insects'], ['snake', 'insect'], ['snake', 'insect'], skdg=['कीट', 'सर्प'], vcpg=['कीटभेदे', 'सर्पभेदे'], vt=[('animals', REPT[:-3] + '|' + INSECT[3:]), ('birds', INSECT)], topics=BEASTS),
 K('water-creature-or-plant', 'Name a water creature or a water plant', 'matsyaH', 'a water creature or a water plant', ['aquatic', 'waterplants'], ['fish'], ['fish'], skdg=['मत्स्य', 'जलजन्तु'], vcpg=['मत्स्यभेदे', 'जलजन्तुभेदे'], vt=[('animals', AQUA), ('nature', r'\b(lotus|water-lily)\b')], topics=BEASTS + NATURE),
 K('body-part', 'Name a part of the body', 'aNgam', 'a part of the body', ['body'], sb=['bodypart'], vt=[('body', None)], topics=['body']),
 K('relative', 'Name a relative', 'banDuH', 'a relative', ['relatives'], vt=[('family', None)], topics=['family']),
 K('trade-or-craft', 'Name a worker in a trade or a craft', 'SilpI', 'a trade or craft', ['trades'], vt=[('professions', r'!\b(king|queen|minister|prince|princess|emperor|priest)\b')], topics=['professions', 'people']),
 K('ruler-or-officer', 'Name a ruler or a royal officer', 'rAjA', 'a ruler or royal officer', ['rulers'], vt=[('professions', r'\b(king|queen|minister|prince|princess|emperor|messenger|charioteer|guard)\b'), ('people', r'\b(king|queen|minister|prince|princess|emperor)\b')], topics=['professions', 'people']),
 K('priest-or-scholar', 'Name a priest, ascetic or scholar', 'paRqitaH', 'a priest, ascetic or scholar', ['priests', 'sages'], vt=[('professions', r'\b(priest|teacher|scholar|sage|ascetic|monk|poet|student)\b'), ('people', r'\b(sage|ascetic|monk|scholar|teacher|student|guru)\b'), ('school', r'\b(teacher|student|pupil|scholar)\b')], topics=['professions', 'people', 'school']),
 K('ritual-thing', 'Name a thing used in sacrifice or worship', 'yajYaH', 'something used in ritual', ['ritual'], topics=MIND, fam='haviH homaH yUpaH vediH samit Ajyam sruvaH sruk dakziRA AhutiH caruH puroqASaH', famkw=r'sacrific|oblation|ladle|post|butter|fee|offering|altar|cake'),
 K('weapon', 'Name a weapon or a piece of armour', 'AyuDam', 'a weapon', ['weapons'], ['weapon'], ['weapon'], skdg=['अस्त्र', 'बाण', 'शस्त्र'], vcpg=['अस्त्रभेदे'], vt=[('*', r'\b(sword|bow|arrow|weapon|spear|mace|shield|armour|armor)\b')], topics=THINGS, fam='KaqgaH DanuH SaraH bARaH gadA cakram SUlam kavacam asiH paraSuH SaktiH tomaraH vajram triSUlam musalam', famkw=r'weapon|club|mace|discus|armour|mail|pestle|sword|bow|arrow|spear|trident|axe|thunderbolt'),
 K('instrument', 'Name a musical instrument', 'vAdyam', 'a musical instrument', ['instruments'], ['instrument'], ['instrument'], skdg=['वाद्य', 'वीणा'], vcpg=['वाद्यभेदे'], vt=[('*', r'\b(flute|drum|lute|musical instrument|vīṇā|veena|conch)\b')], topics=THINGS, fam='vIRA mfdaNgaH dunduBiH veRuH SaNKaH BerI QakkA pawahaH GaRwA vaMSaH muralI paRavaH qamaruH', famkw=r'instrument|conch|bell|flute|drum|pipe|lute'),
 K('ornament', 'Name an ornament', 'BUzaRam', 'an ornament', ['ornaments'], ['ornament'], ['jewelry'], skdg=['हार'], vt=[('clothing', JEWEL), ('*', JEWEL)], topics=['clothing'], fam='BUzaRam ABaraRam alaNkAraH', famkw=r'ornament|decoration'),
 K('clothing', 'Name a garment or a kind of cloth', 'vastram', 'a garment', ['clothing'], ['garment'], ['garment'], skdg=['वस्त्र'], vt=[('clothing', '!' + JEWEL)], topics=['clothing']),
 K('building', 'Name a building, a road or a built place', 'gfham', 'a building, road or built place', ['buildings'], vt=[('house', BUILD), ('places', BUILD), ('places', r'\b(hermitage|prison|market|library|school|college|hospital|station|park|garden|museum|office|shop|bank|court|factory|airport|city|town|village)\b'), ('school', r'^(a |the )?(school|library|classroom|hostel|college|university)\b')], topics=['house', 'places', 'school']),
 K('school-thing', 'Name a person, thing or subject at school', 'pustakam', 'a school word', vt=[('school', None)], topics=['school']),      # round 14: the course's school words (people, things, subjects)
 K('household', 'Name a household object or a tool', 'pAtram', 'a household object', ['household'], vt=[('house', '!' + BUILD), ('kitchen', r'!\b(kitchen)\b')], topics=['house', 'kitchen']),
 K('vehicle', 'Name a vehicle or a boat', 'yAnam', 'a vehicle', ['vehicles'], vt=[('transport', r'!\b(road|path|station|ticket|journey|travel|driver|bridge|way|street|traveller|passenger)\b')], topics=['transport']),
 K('food-or-drink', 'Name a food or a drink', 'annam', 'a food or a drink', ['food', 'drinks'], skdg=['व्यञ्जन', 'पिष्टक', 'मांसव्यञ्जन', 'मद्य'], vt=[('food', None)], topics=['food', 'kitchen']),
 K('gem-or-metal', 'Name a gem, a metal or a mineral', 'ratnam', 'a gem, metal or mineral', ['minerals'], ['gem'], ['gem'], skdg=['मणि', 'धातु', 'रत्न', 'उपरत्न', 'उपधातु'], vt=[('*', r'\b(gold|silver|iron|copper|gem|jewel|diamond|pearl|coral|metal|brass|bronze|lead|tin)\b')], topics=NATURE + THINGS, fam='suvarRam rajatam tAmram loham lohaH mOktikam pravAlaH vajram marakatam nIlaH mARikyam hIrakaH', famkw=r'copper|pearl|sapphire|gem|metal|ruby|diamond|emerald|coral|iron|silver|gold'),
 K('colour', 'Name a colour', 'varRaH', 'a colour', ['colours'], vt=[('colours', None)], topics=['colours']),
 K('feeling', 'Name a feeling or a state of mind', 'BAvaH', 'a feeling', ['emotions'], vt=[('feelings', None)], topics=['feelings']),
 K('disease', 'Name a disease or an ailment', 'rogaH', 'a disease', ['diseases'], ['disease'], ['disease'], skdg=['रोग', 'क्षुद्ररोग', 'नेत्ररोग'], vcpg=['रोगभेदे'], vt=[('*', r'\b(fever|disease|illness|cough|headache|cold|wound)\b')], topics=['body', 'feelings'], fam='jvaraH kAsaH rogaH vyADiH kuzWam SUlam kzayaH atisAraH SvAsaH pAmA vraRaH', famkw=r'disease|sickness|pain|dysentery|asthma|fever|cough|wound|sore|consumption|leprosy'),
 K('time', 'Name a word of time (unit, season, day, when)', 'kAlaH', 'a word of time', ['time'], vt=[('time', None), ('days', None), ('months', None), ('avyaya', r'^(today|tomorrow|yesterday|in the morning|in the evening|now|always|daily|at night|by day|the day after tomorrow|the day before yesterday)\b')], topics=['time', 'days', 'months']),
 K('measure', 'Name a measure, a weight or a quantity', 'mAnam', 'a measure', ['measures'], skdg=['परिमाण'], topics=MIND, fam='yojanam hastaH kroSaH aNgulam droRaH palam prasTaH tulA BAraH mAnam mAtrA ADakaH', famkw=r'measure|distance|cubit|weight|finger|quantity|standard'),
 K('sky-thing', 'Name a thing seen in the sky', 'AkASaH', 'something in the sky', ['heavenly', 'sky'], vt=[('nature', r'\b(sun|moon|star|sky|cloud|planet|rainbow|lightning|wind)\b')], topics=NATURE, fam='nakzatram grahaH vidyut indraDanuH tArakA', famkw=r'star|planet|lightning|rainbow|asterism|sky'),
 K('celestial-being', 'Name a kind of celestial or mythical being', 'ganDarvaH', 'a celestial being', ['celestials'], topics=FOLK, fam='ganDarvaH apsarAH yakzaH rAkzasaH kinnaraH asuraH dAnavaH dEtyaH sidDaH piSAcaH vidyADaraH BUtam guhyakaH', famkw=r'Apsaras|nymph|demi-?god|demon|spirit|being|Gandharva|Yakṣa'),
 K('place-in-nature', 'Name a place in nature', 'vanam', 'a place in nature', ['natplaces'], vt=[('nature', r'\b(forest|mountain|river|lake|pond|sea|ocean|cave|shore|bank|island|desert|hill|garden|valley|waterfall|spring|well)\b')], topics=NATURE + ['places']),
 K('land', 'Name a kind of land, soil or field', 'BUmiH', 'a kind of land', ['land'], vt=[('nature', r'\b(earth|land|soil|field|ground|dust|sand|mud)\b')], topics=NATURE + ['places'], fam='kzetram maruH kedAraH sTalam urvarA', famkw=r'ground|land|soil|field|desert'),
 K('fragrance', 'Name a perfume or a fragrant substance', 'ganDaH', 'a fragrant substance', ['fragrance'], ['perfume'], skdg=['गन्धद्रव्य', 'सुगन्धिद्रव्य'], vcpg=['गन्धद्रव्यभेदे'], topics=THINGS, fam='candanam kastUrI karpUraH karpUram kuNkumam aguru DUpaH ganDaH kesaraH', famkw=r'saffron|incense|perfume|fragran|musk|camphor|sandal|filament'),
 K('army-term', 'Name a soldier or a part of an army', 'senA', 'a soldier or part of an army', ['army', 'warriors'], vt=[('professions', r'\b(soldier|warrior)\b'), ('people', r'\b(soldier|warrior|hero)\b')], topics=FOLK, fam='senA yoDaH raTaH padAtiH senApatiH DvajaH vyUhaH sAraTiH vIraH raTI BawaH senAnIH', famkw=r'army|general|banner|flag|standard|soldier|warrior|chariot|battle|array'),
 K('art-or-skill', 'Name a word from dance, music or drama', 'nawaH', 'a word of dance, music or drama', ['arts'], topics=MIND + FOLK, fam='nftyam gItam vAdyam nAwyam nawaH nartakI tAlaH layaH rAgaH svaraH aBinayaH raNgaH nartakaH gAnam sUtraDAraH nAwakam', famkw=r'danc|music|song|sing|drama|actor|play|stage|gestur|time|note|melody|instrument'),
 K('speech-word', 'Name a word about speech, sound or writing', 'vAk', 'a word about speech', ['speech'], vt=[('school', r'\b(word|sentence|letter|language|speech|story|poem|verse|book|question|answer|name|song)\b')], topics=['school']),
 K('wealth-kind', 'Name a kind of wealth, payment or treasure', 'Danam', 'a kind of wealth', ['wealth'], topics=THINGS + MIND, fam='Danam niDiH koSaH vetanam mUlyam fRam Sulkam dravyam vittam BfTiH BftiH', famkw=r'debt|wages|hire|toll|tax|treasure|wealth|price|money'),
 K('direction', 'Name a direction or a region of space', 'dik', 'a direction', ['directions'], vt=[('directions', r'\b(east|west|north|south|direction|quarter)\b')], topics=['directions'], fam='pUrvA dakziRA paScimA uttarA prAcI pratIcI udIcI dik ASA avAcI', famkw=r'east|west|south|north|quarter|direction|region'),
 K('group', 'Name a word for a herd, flock or collection', 'gaRaH', 'a group or collection', ['groups'], topics=MIND, fam='gaRaH samUhaH yUTam kulam vfndam saNGaH vargaH senA rASiH nikaraH'),
 K('fire-or-light', 'Name a kind of fire, flame or light', 'dIpaH', 'a fire, flame or light', ['fire'], vt=[('*', r'\b(fire|flame|lamp|light|spark|ember|torch)\b')], topics=NATURE + THINGS, fam='jvAlA arciH sPuliNgaH DUmaH aNgAraH ulkA', famkw=r'spark|smoke|charcoal|flame|fire|meteor|coal'),
 K('plant-part', 'Name a part of a plant', 'patram', 'a part of a plant', ['plantparts', 'fruits'], vt=[('nature', r'\b(leaf|root|branch|flower|fruit|seed|bark|bud|thorn|trunk|sprout)\b'), ('fruits', r'^(a )?fruit\b')], topics=NATURE + ['fruits']),
]

# ------------------------------------------------------------------ lore: hand-keyed lists (stem:gender, SLP1)
# Each item is only a QUERY. It enters a prompt when the build confirms it: a Monier-Williams headword of that gender,
# a verified nominative, and -- where the list says so -- a DCS name-lemma occurring in that epic and/or a gloss keyword.
LORE = {
 'mbh': dict(epic='M', items='arjuna:m kfzRa:m yuDizWira:m BIma:m duryoDana:m karRa:m drOpadI:f BIzma:m droRa:m nakula:m sahadeva:m kuntI:f BImasena:m gAnDArI:f DftarAzwra:m pARqu:m vidura:m aBimanyu:m Sakuni:m duHSAsana:m aSvatTAman:m kfpa:m mAdrI:f Gawotkaca:m SiKaRqin:m Dfzwadyumna:m drupada:m virAwa:m uttara:m uttarA:f suBadrA:f satyavatI:f SaMtanu:m SAMtanu:m vyAsa:m saMjaya:m jayadraTa:m Salya:m kIcaka:m hiqimbA:f ekalavya:m parikzit:m parIkzit:m janamejaya:m balarAma:m sAtyaki:m kftavarman:m BUriSravas:m vikarRa:m yuyutsu:m ambA:f ambikA:f ambAlikA:f citrANgadA:f ulUpI:f baBruvAhana:m jarAsaMDa:m SiSupAla:m vESampAyana:m Bagadatta:m suSarman:m pARqava:m kOrava:m pArTa:m DanaMjaya:m vfkodara:m vAsudeva:m keSava:m kuru:m Barata:m'),
 'ramayana': dict(epic='R', items='rAma:m sItA:f lakzmaRa:m hanumat:m rAvaRa:m Barata:m daSaraTa:m sugrIva:m viBIzaRa:m kumBakarRa:m SatruGna:m vAlin:m kOsalyA:f kEkeyI:f sumitrA:f aNgada:m jAmbavat:m indrajit:m mandodarI:f SUrpaRaKA:f mArIca:m jawAyu:m jawAyus:m sampAti:m SabarI:f guha:m janaka:m viSvAmitra:m vasizWa:m vAlmIki:m agastya:m ahalyA:f UrmilA:f manTarA:f sumantra:m lava:m kuSa:m tAqakA:f Kara:m dUzaRa:m nala:m nIla:m suzeRa:m tArA:f rumA:f anasUyA:f atri:m BaradvAja:m SaraBaNga:m sutIkzRa:m kabanDa:m virADa:m akza:m prahasta:m trijawA:f meGanAda:m rAGava:m jAnakI:f vEdehI:f mAruti:m daSagrIva:m'),
 'vanara-rakshasa': dict(epic='RM', kw=r'monkey|ape|Rākṣas|demon|Rāvaṇa', items='hanumat:m sugrIva:m rAvaRa:m vAlin:m aNgada:m kumBakarRa:m viBIzaRa:m jAmbavat:m indrajit:m SUrpaRaKA:f mArIca:m nala:m nIla:m meGanAda:m Kara:m dUzaRa:m mEnda:m dvivida:m suzeRa:m triSiras:m akza:m prahasta:m tAqakA:f subAhu:m virADa:m kabanDa:m hiqimba:m baka:m Gawotkaca:m mahodara:m atikAya:m kumBa:m nikumBa:m trijawA:f siMhikA:f'),
 'pandava': dict(epic='M', kw=r'Pāṇḍ|Pāṇḍu|Kuntī|Mādrī|Yudhi', items='arjuna:m yuDizWira:m BIma:m nakula:m sahadeva:m BImasena:m pARqava:m pArTa:m DanaMjaya:m vfkodara:m DarmarAja:m kOnteya:m PAlguna:m Palguna:m savyasAcin:m kirIwin:m bIBatsu:m guqAkeSa:m ajAtaSatru:m Darmaputra:m mAdreya:m'),
 'kaurava': dict(epic='M', kw=r'Dhṛta-?rāṣṭra|Kuru|Kaurava|Dur-?yodhana|Gāndhārī', items='duryoDana:m duHSAsana:m vikarRa:m yuyutsu:m duHSalA:f citrasena:m durmuKa:m duHsaha:m jalasaMDa:m durmarzaRa:m viviMSati:m kOrava:m suyoDana:m DArtarAzwra:m durmada:m duzkarRa:m'),
 'kanda-parvan': dict(kw=r'book|Rāmāyaṇa|Mahā-?bhārata|R\.|MBh', items='bAlakARqa:n ayoDyAkARqa:n araRyakARqa:n AraRyakARqa:n kizkinDAkARqa:n sundarakARqa:n yudDakARqa:n laNkAkARqa:n uttarakARqa:n Adiparvan:n saBAparvan:n vanaparvan:n AraRyakaparvan:n virAwaparvan:n udyogaparvan:n BIzmaparvan:n droRaparvan:n karRaparvan:n Salyaparvan:n sOptikaparvan:n strIparvan:n SAntiparvan:n anuSAsanaparvan:n ASvameDikaparvan:n ASramavAsikaparvan:n mOsalaparvan:n mahAprasTAnikaparvan:n mahAprasTAnaparvan:n svargArohaRaparvan:n harivaMSa:m'),
 'rashi': dict(kw=r'zodiac|sign', items='meza:m vfzaBa:m vfza:m miTuna:n karkawa:m karka:m siMha:m kanyA:f tulA:f vfScika:m Danus:n makara:m kumBa:m mIna:m'),
 'nakshatra': dict(kw=r'Nakṣatra|lunar mansion|asterism|constellation', items='aSvinI:f BaraRI:f kfttikA:f rohiRI:f mfgaSiras:n mfgaSIrza:n ArdrA:f punarvasu:m puzya:m tizya:m ASlezA:f maGA:f pUrvaPalgunI:f uttaraPalgunI:f PalgunI:f hasta:m citrA:f svAti:f svAtI:f viSAKA:f anurADA:f jyezWA:f mUla:n pUrvAzAQA:f uttarAzAQA:f azAQA:f SravaRa:m SravaRA:f DanizWA:f SravizWA:f SataBizaj:f SataBizA:f pUrvaBAdrapadA:f uttaraBAdrapadA:f BAdrapadA:f revatI:f aBijit:m'),
  'veda-purana': dict(kw=r'Veda|Purāṇa|Upaniṣad|epic|poem|song|sacred|N\. of', items='fgveda:m yajurveda:m sAmaveda:m aTarvaveda:m rAmAyaRa:n mahABArata:n BagavadgItA:f purARa:n veda:m BAgavatapurARa:n vizRupurARa:n SivapurARa:n skandapurARa:n fgveda:m yajurveda:m sAmaveda:m aTarvaveda:m brahmapurARa:n padmapurARa:n vizRupurARa:n SivapurARa:n vAyupurARa:n BAgavatapurARa:n nAradapurARa:n nAradIyapurARa:n mArkaRqeyapurARa:n agnipurARa:n BavizyapurARa:n brahmavEvartapurARa:n liNgapurARa:n varAhapurARa:n vArAhapurARa:n skandapurARa:n vAmanapurARa:n kUrmapurARa:n matsyapurARa:n garuqapurARa:n brahmARqapurARa:n harivaMSa:m ISopanizad:f kenopanizad:f kaWopanizad:f praSnopanizad:f muRqakopanizad:f mARqUkyopanizad:f tEttirIyopanizad:f Etareyopanizad:f CAndogyopanizad:f bfhadAraRyaka:n upanizad:f '),
 'epic-place': dict(epic='RM', kw=r'town|city|capital|country|people|kingdom|district|forest|mountain|residence', items='ayoDyA:f laNkA:f hastinApura:n hAstinapura:n miTilA:f kurukzetra:n dvArakA:f indraprasTa:n maTurA:f kizkinDA:f dvAravatI:f kASi:f kASI:f vArARasI:f paYcAla:m magaDa:m videha:m kosala:m kOsala:m gAnDAra:m matsya:m aNga:m vaNga:m kaliNga:m cedi:m vidarBa:m sinDu:m madra:m mAhizmatI:f girivraja:m campA:f ujjayinI:f citrakUwa:m daRqaka:m daRqakAraRya:n paYcavawI:f janasTAna:n pampA:f nandigrAma:m SfNgaverapura:n KARqavaprasTa:m vAraRAvata:n virAwanagara:n ekacakrA:f dvEtavana:n kAmyaka:n prAgjyotiza:n nizaDa:m avanti:m trigarta:m sOvIra:m kAmboja:m kekaya:m SUrasena:m daSArRa:m puRqra:m suhma:m kuntala:m kerala:m cola:m pARqya:m draviqa:m yavana:m Saka:m'),
 'sage': dict(kw=r'Ṛṣi|Muni|sage|seer|ascetic|Brāhman|teacher|preceptor|author', items='vasizWa:m viSvAmitra:m vAlmIki:m vyAsa:m nArada:m agastya:m Bfgu:m atri:m gOtama:m gotama:m kaSyapa:m jamadagni:m BaradvAja:m durvAsas:m mArkaRqeya:m yAjYavalkya:m kapila:m Suka:m parASara:m pulastya:m pulaha:m kratu:m aNgiras:m marIci:m cyavana:m dadDIci:m daDIci:m fSyaSfNga:m mataNga:m SaraBaNga:m sutIkzRa:m jAbAli:m vAmadeva:m kaRva:m DOmya:m lomaSa:m bfhaspati:m Sukra:m sanaka:m sanatkumAra:m azwAvakra:m uddAlaka:m Svetaketu:m naciketas:m vESampAyana:m jEmini:m pataYjali:m pARini:m kARAda:m kaRAda:m SOnaka:m sUta:m'),
 'naga-apsaras': dict(kw=r'Nāga|serpent|Apsaras|nymph', items='vAsuki:m Seza:m takzaka:m urvaSI:f menakA:f ramBA:f tilottamA:f kAliya:m ananta:m karkowaka:m padma:m mahApadma:m SaNKa:m kulika:m ElApatra:m ErAvata:m DftarAzwra:m GftAcI:f pramlocA:f miSrakeSI:f puYjikasTalA:f alambuzA:f citraleKA:f'),
 'astra': dict(kw=r'weapon|missile|arrow|bow|discus|sword|club|thunderbolt|astra', items='brahmAstra:n sudarSana:n gARqIva:n pASupata:n vajra:m triSUla:n pinAka:m AgneyAstra:n SArNga:n kOmodakI:f nandaka:m pAYcajanya:m nAgapASa:m sammohana:n brahmadaRqa:m vAruRAstra:n vAyavyAstra:n pASupatAstra:n nArAyaRAstra:n brahmaSiras:n vEzRavAstra:n EndrAstra:n vijaya:m ajagava:n kodaRqa:n candrahAsa:m Sakti:f paraSu:m'),
 'deity': dict(kw=r'god|goddess|deity|N\. of', items='Siva:m vizRu:m gaReSa:m lakzmI:f sarasvatI:f indra:m agni:m sUrya:m brahman:m pArvatI:f durgA:f kAlI:f vAyu:m varuRa:m yama:m kubera:m candra:m soma:m skanda:m kArttikeya:m kAma:m gaNgA:f yamunA:f pfTivI:f uzas:f aditi:f rudra:m viSvakarman:m tvazwf:m pUzan:m savitf:m mitra:m aryaman:m Baga:m bfhaspati:m nArAyaRa:m Danvantari:m rati:f SacI:f svAhA:f sAvitrI:f gAyatrI:f umA:f SrI:f BUmi:f nirfti:f ISAna:m prajApati:m'),
}

def L(pid, title, chip, gloss, **kw):
    d = dict(id='lore:' + pid, kind='lore', title=title, chip=chip, gloss=gloss, lists=[], names=[], ak=[], heads=[], mw=[], sb=[], skdg=[], vcpg=[], vt=[], ry=[], daily=True)
    d.update(kw); return d
PERSON = ['rel', 'king', 'rishi', 'rakshasa', 'asura', 'monkey', 'naga', 'apsaras']
LOREP = [
 L('ramayana-character', 'Name a character of the Rāmāyaṇa', 'rAmaH', 'a character of the Rāmāyaṇa', own=['rAmaH'], lists=['ramayana'], ry=['person', 'enemy', 'ally'], names=[(p, 'R') for p in PERSON]),
 L('mahabharata-character', 'Name a character of the Mahābhārata', 'arjunaH', 'a character of the Mahābhārata', lists=['mbh'], names=[(p, 'M') for p in PERSON]),
 L('vanara-or-rakshasa', 'Name a vānara or a rākṣasa of the epics', 'vAnaraH', 'a vānara or a rākṣasa', lists=['vanara-rakshasa'], names=[('monkey', 'RM'), ('rakshasa', 'RM')], skdg=['राक्षस'], vcpg=['राक्षसभेदे']),
 L('pandava-or-kaurava', 'Name a Pāṇḍava or a Kaurava', 'pARqavaH', 'a Pāṇḍava or a Kaurava', lists=['pandava', 'kaurava'], names=[('rel:Dhṛtarāṣṭra', 'M'), ('rel:Pāṇḍu', 'M')]),
 L('sage', 'Name a sage (ṛṣi or muni)', 'fziH', 'a sage', lists=['sage'], names=[('rishi', 'RMH')], skdg=['मुनि', 'ऋषि'], vcpg=['ऋषिभेदे', 'मुनिभेदे']),
 L('river', 'Name a river', 'nadI', 'a river', ak=['rivers'], mw=['river'], sb=['river'], skdg=['नदी'], vcpg=['नदीभेदे'], vt=[('nature', r'^(the )?(river )?(Gaṅgā|Ganges|Yamunā|Sarasvatī|Narmadā|Godāvarī|Kāverī|Sindhu|Indus)')], fam='gaNgA yamunA sarasvatI narmadA godAvarI kAverI sinDuH kfzRA tApI sarayUH SoRaH gaRqakI tuNgaBadrA carmaRvatI vitastA vipASA SatadruH'.split()),
 L('mountain', 'Name a mountain', 'parvataH', 'a mountain', ak=['mountains'], mw=['mountain'], sb=['mountain'], skdg=['पर्व्वत', 'पर्वत'], vcpg=['पर्वतभेदे', 'पर्व्वतभेदे'], fam='himAlayaH vinDyaH meruH kElAsaH malayaH mandaraH himavAn sahyaH mahendraH ganDamAdanaH citrakUwaH fzyamUkaH rEvatakaH sumeruH'.split()),
 L('epic-place', 'Name a city, kingdom or people of the epics', 'nagaram', 'a place of the epics', lists=['epic-place'], ry=['place'], names=[('town', 'RMH'), ('country', 'RMH')]),
 L('deity', 'Name a god or a goddess', 'SivaH', 'a god or a goddess', lists=['deity'], deityheads=True),
 L('naga-or-apsaras', 'Name a nāga or an apsaras', 'nAgaH', 'a nāga or an apsaras', lists=['naga-apsaras'], names=[('naga', 'RMH'), ('apsaras', 'RMH')], skdg=['नाग', 'अप्सरो'], vcpg=['नागभेदे', 'अप्सरोभेदे']),
 L('nakshatra-or-rashi', 'Name a nakṣatra or a rāśi', 'nakzatram', 'a nakṣatra or a rāśi', lists=['rashi', 'nakshatra']),
 L('sacred-text', 'Name a Veda, a Purāṇa, an epic or a kāṇḍa', 'vedaH', 'a sacred text or a book of an epic', lists=['veda-purana', 'kanda-parvan'], ry=['kanda']),
 L('month-or-season', 'Name a month or a season', 'mAsaH', 'a month or a season', monthseason=True, vt=[('months', None)]),
 L('astra', 'Name a named weapon or astra of the epics', 'astram', 'a named weapon', lists=['astra'], names=[('weaponname', '')]),
 L('heaven-hell-world', 'Name a heaven, a hell or a world', 'lokaH', 'a heaven, hell or world', ak=['otherworlds'], skdg=['नरक'], vcpg=['नरकभेदे'], fam='svargaH narakaH pAtAlam vEkuRWaH kElAsaH rasAtalam nAkaH nirayaH amarAvatI'.split()),
]

def SH(pid, title, test, gloss, fam='', daily=True): return dict(id='shape:' + pid, kind='shape', title=title, chip=None, gloss=gloss, test=test, fam=fam.split(), daily=daily)
SHAPE = [
 SH('ends-tvam', 'Name a word ending in -त्वम्', 'ends_tvam', 'a word ending in -tvam', fam='gurutvam manuzyatvam devatvam mitratvam amaratvam paSutvam kavitvam dAsatvam bAlatvam praButvam laGutvam pfTaktvam paYcatvam ekatvam strItvam puMstvam'),
 SH('ends-ta', 'Name a feminine word ending in -ता', 'ends_ta', 'a feminine word ending in -tā', fam='devatA sItA kavitA mamatA samatA mitratA janatA laGutA gurutA SatrutA mUrKatA vIratA dInatA namratA ekatA duhitA gItA saMhitA vanitA'),
 SH('starts-maha', 'Name a word starting with महा-', 'starts_maha', 'a word starting with mahā-', fam='mahArAjaH mahAdevaH mahABAratam mahAtmA mahAvIraH mahAbalaH mahAkAlaH mahAsAgaraH mahAnadI mahAjanaH mahAkAvyam mahApuruzaH mahAlakzmIH mahAkaviH mahAyajYaH mahABUtam mahASayaH mahAnasam'),
 SH('ends-pati', 'Name a word ending in -पतिः', 'ends_pati', 'a word ending in -patiḥ', fam='nfpatiH BUpatiH prajApatiH senApatiH gaRapatiH paSupatiH gfhapatiH bfhaspatiH aDipatiH narapatiH vanaspatiH umApatiH surapatiH mahIpatiH vAcaspatiH kulapatiH'),
 SH('ends-kara', 'Name a word ending in -कारः or -करः', 'ends_kara', 'a word ending in -kāraḥ or -karaḥ'),
 SH('ends-ja', 'Name a word ending in -जः or -जम्', 'ends_ja', 'a word ending in -jaḥ or -jam'),
 SH('ends-da', 'Name a word ending in -दः', 'ends_da', 'a word ending in -daḥ'),
 SH('starts-su-dur', 'Name a word starting with सु- or दुर्-', 'starts_su_dur', 'a word starting with su- or dur-'),
 SH('ends-man-van', 'Name a word ending in -मान् or -वान्', 'ends_man_van', 'a word ending in -mān or -vān', fam='hanumAn BagavAn balavAn budDimAn DanavAn guRavAn SrImAn DImAn himavAn rUpavAn AyuzmAn SaktimAn kIrtimAn'),
 SH('one-akshara', 'Name a word of one akṣara', 'one_akshara', 'a one-akṣara word', fam='strI SrIH DIH BUH gOH vAk dik nOH dyOH BIH hrIH tvak srak ruk kzut Kam'),
 SH('has-jna-ksha', 'Name a word containing ज्ञ or क्ष', 'has_jna_ksha', 'a word containing jña or kṣa'),
 SH('starts-number', 'Name a word starting with द्वि-, त्रि-, चतुर्- or पञ्च-', 'starts_number', 'a word starting with a number word', fam='dvijaH dvipaH dviradaH triSUlam trinetraH trilocanaH triBuvanam triPalA trikoRam tridaSaH caturBujaH caturmuKaH paYcavawI paYcatantram paYcAnanaH triveRI tripaTagA dvIpaH'),
 SH('starts-rare', 'Name a word starting with ऋ, ऐ, औ, झ, ठ or ढ', 'starts_rare', 'a word starting with a rare sound', fam='fziH ftuH fRam fkzaH fgvedaH ErAvataH ESvaryam Ekyam OzaDam OdAryam Otsukyam JazaH JaraH WakkuraH QakkA fdDiH ftvik fzaBaH'),
 SH('ends-in-n-or-t', 'Name a word ending in a consonant (not म् or a visarga)', 'ends_consonant', 'a word ending in a consonant'),
 SH('ends-aka', 'Name a word ending in -कः', 'ends_ka', 'a word ending in -kaḥ'),
 SH('ends-ana', 'Name a neuter word ending in -नम्', 'ends_nam', 'a neuter word ending in -nam'),
]

def V(pid, title, gloss, first=(), en=None, form=None, notfirst=(), also=()): return dict(id='verb:' + pid, kind='verb', title=title, chip=None, gloss=gloss, first=list(first), notfirst=list(notfirst), en=en, form=form, also=list(also), daily=True)
# A root belongs to a class by the FIRST meaning word of its Dhatupatha entry (Devanagari prefixes below). A prefixed verb of the
# platform pack belongs when its base root does AND its own platform gloss says so.
VERB = [
 V('motion', 'Name a verb of motion (he/she form)', 'a verb of motion', ['गतौ', 'गति', 'गमन', 'सरण', 'प्लवन', 'चलन', 'धावन', 'सर्पण', 'व्रजन', 'पतन', 'तरण', 'क्रमण', 'पादविक्षेप', 'परिभ्रमण', 'स्यन्दन'], r'\b(go|goes|come|move|walk|run|fly|jump|fall|climb|enter|return|wander|approach|follow|cross|flow|depart|arrive|reach|rise|descend|roam|swim|creep|leap|go out|go away|set out|go up|come out|flee|escape)\b', notfirst=['गतिनिवृत्त', 'गतिप्रतिघात', 'गतिशोषण'], also=['याति']),      # या प्रापणे: every learner reads याति as 'goes'
 V('speaking', 'Name a verb of speaking or sound (he/she form)', 'a verb of speaking or sound', ['व्यक्तायां वाचि', 'वाचि', 'भाषण', 'कथन', 'शब्द', 'आह्वान', 'स्तुत', 'परिभाषण', 'अव्यक्ते शब्दे', 'संशब्दन', 'कूजन', 'परिदेवन'], r'\b(speak|say|tell|talk|call|ask|sing|praise|shout|answer|reply|recite|announce|describe|explain|converse|address|declare|utter|roar|narrate|chant|pray|invite|sound|cry out|greet)\b'),
 V('eating', 'Name a verb of eating, drinking or cooking (he/she form)', 'a verb of eating, drinking or cooking', ['भक्ष', 'अदन', 'पान', 'भोजन', 'आस्वादन', 'ग्रसन', 'पाक', 'अभ्यवहार', 'खादन', 'निगरण', 'निष्पाक', 'चर्वण'], r'\b(eat|drink|taste|swallow|chew|feed|devour|consume|lick|suck|cook)\b', also=['भुङ्क्ते']),      # भुज पालनाभ्यवहारयोः: the -ते form means 'eats' (Aṣṭādhyāyī 1.3.66)
 V('knowing', 'Name a verb of seeing, hearing or knowing (he/she form)', 'a verb of seeing, hearing or knowing', ['दर्शन', 'प्रेक्षण', 'ईक्षण', 'ज्ञान', 'अवबोधन', 'बोधन', 'अवगमन', 'श्रवण', 'चिन्ता', 'स्मृत', 'विचारण', 'अध्ययन', 'आलोचन', 'चाक्षुष', 'स्मरण', 'ज्ञाने'], r'\b(see|look|watch|know|understand|think|learn|hear|listen|remember|perceive|observe|recogni[sz]e|consider|notice|study|reali[sz]e|examine|search|find|forget|read)\b'),
 V('giving', 'Name a verb of giving, taking or carrying (he/she form)', 'a verb of giving, taking or carrying', ['दान', 'आदान', 'उपादान', 'ग्रहण', 'हरण', 'प्रापण', 'लाभ', 'याचन', 'याच्ञा', 'स्तेय', 'क्रय', 'विक्रय', 'द्रव्यविनिमय'], r'\b(give|take|receive|accept|bring|carry|steal|sei[sz]e|grasp|offer|obtain|get|buy|sell|send|grant|donate|fetch|lead|beg|take away)\b'),
 V('striking', 'Name a verb of cutting, striking or harming (he/she form)', 'a verb of cutting, striking or harming', ['हिंसा', 'छेदन', 'ताडन', 'भेदन', 'वध', 'विदारण', 'प्रहार', 'विशरण', 'आघात', 'द्वैधीकरण', 'लवन'], r'\b(cut|strike|kill|break|harm|hurt|destroy|split|pierce|beat|hit|injure|tear|slay|crush)\b'),
 V('feeling', 'Name a verb of feeling (he/she form)', 'a verb of feeling: joy, love, fear, anger, shame or grief', ['भय', 'हर्ष', 'क्रोध', 'शोक', 'हसन', 'रोदन', 'तृप्त', 'प्रीत', 'लज्जा', 'कोप', 'तोष', 'मोद', 'अश्रुविमोचन', 'त्रास', 'उद्वेग', 'व्रीडा', 'तुष्ट', 'खेद', 'विषाद', 'परिताप', 'दैन्य'], r'\b(fear|rejoice|laugh|weep|cry|be angry|grieve|be afraid|be pleased|be glad|be ashamed|delight|tremble|be satisfied)\b'),
 V('ends-te', 'Name a verb whose he/she form ends in -ते', 'a verb whose he/she form ends in -te', form='ends_te'),
 V('prefixed', 'Name a verb with a prefix (आ-, प्र-, उप- …)', 'a verb with a prefix', form='prefixed'),
]
LABELS = {
 'syn:eye-or-ear': 'Eye, ear words', 'syn:friend-or-enemy': 'Friend, enemy words', 'syn:forest-or-garden': 'Forest, garden words', 'syn:wise-person': 'Learned person', 'syn:ray-or-light': 'Light words', 'syn:sin-or-merit': 'Sin, merit words', 'syn:heaven-or-hell': 'Heaven, hell words',
 'syn:lightning-or-thunderbolt': 'Lightning words', 'syn:crow-or-owl': 'Crow, owl words', 'syn:dog-or-jackal': 'Dog, jackal words', 'syn:cow-or-bull': 'Cow, bull words', 'syn:boar-or-buffalo': 'Boar, buffalo words', 'syn:peacock-or-cuckoo': 'Peacock, cuckoo words', 'syn:fish-or-frog': 'Fish, frog words',
 'syn:sword-or-bow': 'Sword, bow words', 'syn:darkness-or-day': 'Darkness, day words', 'syn:death-or-killing': 'Death words', 'syn:anger-or-fear': 'Anger, fear words', 'syn:joy-or-sorrow': 'Joy, sorrow words', 'syn:servant-or-thief': 'Servant, thief words', 'syn:wife-or-husband': 'Wife, husband words',
 'syn:god': 'God words', 'syn:multitude': 'Group words', 'syn:child': 'Child words', 'syn:mind': 'Mind words', 'syn:desire': 'Desire words', 'syn:war': 'War words', 'syn:path': 'Road words', 'syn:army': 'Army words', 'syn:sacrifice': 'Sacrifice words',
 'syn:vishnu': 'Names of Viṣṇu', 'syn:shiva': 'Names of Śiva', 'syn:parvati': 'Names of Pārvatī', 'syn:lakshmi-or-sarasvati': 'Lakṣmī, Sarasvatī names', 'syn:brahma': 'Names of Brahmā', 'syn:indra': 'Names of Indra', 'syn:kartikeya-or-ganesha': 'Kārttikeya, Gaṇeśa names', 'syn:kama': 'Names of Kāma',
 'syn:yama-kubera-varuna': 'Yama, Kubera, Varuṇa', 'syn:garuda': 'Names of Garuḍa', 'syn:krishna-or-balarama': 'Kṛṣṇa, Balarāma names', 'syn:rama-or-arjuna': 'Rāma, Arjuna names', 'syn:ganga': 'Names of Gaṅgā', 'syn:buddha': 'Names of Buddha', 'syn:epic-hero': 'Hero epithets',
 'kind:tree': 'Trees', 'kind:flower-or-creeper': 'Flowers and creepers', 'kind:herb-or-grass': 'Herbs and grasses', 'kind:plant': 'Plants', 'kind:produce': 'Grains and fruits', 'kind:bird': 'Birds', 'kind:animal': 'Animals', 'kind:reptile-or-insect': 'Reptiles and insects',
 'kind:water-creature-or-plant': 'Water life', 'kind:body-part': 'Body parts', 'kind:relative': 'Relatives', 'kind:trade-or-craft': 'Trades and crafts', 'kind:ruler-or-officer': 'Rulers and officers', 'kind:priest-or-scholar': 'Priests and scholars', 'kind:ritual-thing': 'Ritual things',
 'kind:weapon': 'Weapons', 'kind:instrument': 'Musical instruments', 'kind:ornament': 'Ornaments', 'kind:clothing': 'Clothing', 'kind:building': 'Buildings and roads', 'kind:household': 'Household things', 'kind:vehicle': 'Vehicles', 'kind:food-or-drink': 'Food and drink',
 'kind:gem-or-metal': 'Gems and metals', 'kind:colour': 'Colours', 'kind:feeling': 'Feelings', 'kind:disease': 'Diseases', 'kind:time': 'Time words', 'kind:measure': 'Measures', 'kind:sky-thing': 'Sky things', 'kind:celestial-being': 'Celestial beings', 'kind:place-in-nature': 'Places in nature',
 'kind:land': 'Kinds of land', 'kind:fragrance': 'Fragrances', 'kind:army-term': 'Army terms', 'kind:art-or-skill': 'Dance, music, drama', 'kind:speech-word': 'Speech words', 'kind:wealth-kind': 'Kinds of wealth', 'kind:direction': 'Directions', 'kind:group': 'Groups', 'kind:fire-or-light': 'Fire and light', 'kind:plant-part': 'Plant parts',
 'lore:ramayana-character': 'Rāmāyaṇa', 'lore:mahabharata-character': 'Mahābhārata', 'lore:vanara-or-rakshasa': 'Vānaras and rākṣasas', 'lore:pandava-or-kaurava': 'Pāṇḍavas and Kauravas', 'lore:sage': 'Sages', 'lore:river': 'Rivers', 'lore:mountain': 'Mountains', 'lore:epic-place': 'Epic places',
 'lore:deity': 'Gods and goddesses', 'lore:naga-or-apsaras': 'Nāgas and apsarases', 'lore:nakshatra-or-rashi': 'Nakṣatras and rāśis', 'lore:sacred-text': 'Sacred texts', 'lore:month-or-season': 'Months and seasons', 'lore:astra': 'Named weapons', 'lore:heaven-hell-world': 'Heavens and hells',
 'shape:ends-tvam': '-त्वम् words', 'shape:ends-ta': '-ता words', 'shape:starts-maha': 'महा- words', 'shape:ends-pati': '-पतिः words', 'shape:ends-kara': '-कारः words', 'shape:ends-ja': '-जः words', 'shape:ends-da': '-दः words', 'shape:starts-su-dur': 'सु-, दुर्- words', 'shape:ends-man-van': '-मान्, -वान् words',
 'shape:one-akshara': 'One-akṣara words', 'shape:has-jna-ksha': 'ज्ञ, क्ष words', 'shape:starts-number': 'Number-word compounds', 'shape:starts-rare': 'Rare initial sounds', 'shape:ends-in-n-or-t': 'Consonant endings', 'shape:ends-aka': '-कः words', 'shape:ends-ana': '-नम् words',
 'verb:motion': 'Motion verbs', 'verb:speaking': 'Speaking verbs', 'verb:eating': 'Eating verbs', 'verb:knowing': 'Knowing verbs', 'verb:giving': 'Giving, taking verbs', 'verb:striking': 'Striking verbs', 'verb:feeling': 'Feeling verbs', 'verb:ends-te': '-ते verbs', 'verb:prefixed': 'Prefixed verbs',
}
def label_of(p):
    if p['id'] in LABELS: return LABELS[p['id']]
    g = ' '.join(w for w in p['gloss'].split() if w not in ('a', 'an', 'the'))
    return (g.capitalize() + ' words') if len(g.split()) == 1 else ' '.join(g.split()[:3]).capitalize()

LABELS.update({'syn:person': 'Men and people', 'syn:town': 'Towns and villages', 'syn:lalita': 'Names of Lalitā', 'kind:school-thing': 'School words'})
for _p in SYN:
    if _p['id'] == 'syn:lalita': _p['famrange'] = (192, 199)      # round 14 (UX review P1-4): above Pārvatī's 140-199 band, so पार्वती keeps भवानी, अम्बिका …

# ==================================================================== round 3 (16 Dec, data engineer 2)
# D5: a union stays only where one half alone is under the floor or the pair is natural; the others are split into two
# prompts. A half takes a SUBSET of its parent's selectors (asserted below), so no key is new except the few extra
# dictionary LOOKUP keys passed as `add` (a one-word definition the dictionary prints, e.g. कर्णः for the ear).
# Overrides written for a parent id apply to both halves (05_catalog.py). Every retired id is listed in ids.lock.json.
import copy as _copy
_LISTF = ('heads', 'ep', 'sb', 'skd', 'vcp', 'topics', 'fam', 'ak', 'mw', 'skdg', 'skdsuf', 'vcpg', 'vt', 'lists', 'names', 'ry')
def _half(parent, pid, title, chip, gloss, add=None, **pick):
    d = _copy.deepcopy(parent); d.update(id=parent['kind'] + ':' + pid, title=title, chip=chip, gloss=gloss, split_of=parent['id'])
    for k, v in pick.items():
        if k == 'fam': v = v.split()
        if k in _LISTF and k != 'vt':                 # vt is a regular expression on the platform's own English gloss, not a Sanskrit key: it may be narrowed
            have = parent.get(k) or []
            bad = [x for x in v if x not in have]
            assert not bad, (pid, k, bad)
            d[k] = list(v)
        else: d[k] = list(v) if k == 'vt' else v
    for k, v in (add or {}).items(): d[k] = list(d.get(k) or []) + list(v)
    return d
_BY = {p['id']: p for p in SYN + KIND + LOREP + SHAPE}
def _sub(listname, newname, stems, **kw):
    have = LORE[listname]['items'].split(); bad = [x for x in stems.split() if x not in have]
    assert not bad, (newname, bad)
    LORE[newname] = dict({k: v for k, v in LORE[listname].items() if k != 'items'}, items=stems, **kw)
_sub('vanara-rakshasa', 'vanara', 'hanumat:m sugrIva:m vAlin:m aNgada:m nala:m nIla:m mEnda:m dvivida:m suzeRa:m', kw=r'monkey|ape|Vānara')
_sub('vanara-rakshasa', 'rakshasa', 'rAvaRa:m kumBakarRa:m viBIzaRa:m indrajit:m SUrpaRaKA:f mArIca:m meGanAda:m Kara:m dUzaRa:m triSiras:m akza:m prahasta:m tAqakA:f subAhu:m virADa:m kabanDa:m hiqimba:m baka:m Gawotkaca:m mahodara:m atikAya:m kumBa:m nikumBa:m trijawA:f siMhikA:f', kw=r'Rākṣas|demon|Rāvaṇa')
_sub('naga-apsaras', 'naga', 'vAsuki:m Seza:m takzaka:m kAliya:m ananta:m karkowaka:m padma:m mahApadma:m SaNKa:m kulika:m ElApatra:m ErAvata:m DftarAzwra:m', kw=r'Nāga|serpent')
_sub('naga-apsaras', 'apsaras', 'urvaSI:f menakA:f ramBA:f tilottamA:f GftAcI:f pramlocA:f miSrakeSI:f puYjikasTalA:f alambuzA:f citraleKA:f', kw=r'Apsaras|nymph')
# a name confirmed for an epic list: a DCS name-lemma in that epic, or the lemma 10 times there, or (round 3) the lemma 3 times there
# AND a Monier-Williams gloss that ties the name to that epic's story (epkw) -- लवः "a son of Rāma", मेघनादः "a son of Rāvaṇa"
LORE['ramayana']['epkw'] = r'Rāma|Sītā|Rāvaṇa|Daśa-?ratha|Lakṣmaṇa|Su-?grīva|Hanumat|Rākṣas|monkey|Ayodhyā|Laṅkā'
LORE['mbh']['epkw'] = r'Pāṇḍ|Kuru|Kaurava|Dhṛta-?rāṣṭra|Kṛṣṇa|Yādava|Arjuna|Bhīma|Draupadī|Yudhi|Duryodhana'
for _n in ('vanara', 'rakshasa', 'vanara-rakshasa'): LORE[_n]['epkw'] = LORE[_n]['kw']
_P = _BY
SPLITS = {
 'syn:eye-or-ear': [_half(_P['syn:eye-or-ear'], 'eye', 'Name a word for the eye', 'netram', 'the eye', heads=['netram'], kw=r'\beye\b', fam='nayanam locanam cakzuH akzi dfk'),
                    _half(_P['syn:eye-or-ear'], 'ear', 'Name a word for the ear', 'karRaH', 'the ear', heads=['karRaH'], skd=[], vcp=[], kw=r'\bear\b', fam='Srotram SravaRam SrutiH', add={'skd': ['कर्णः'], 'vcp': ['कर्णे']})],
 'syn:ray-or-light': [_half(_P['syn:ray-or-light'], 'ray', 'Name a word for a ray of light', 'kiraRaH', 'a ray of light', heads=['kiraRaH'], skd=['किरणः'], vcp=['किरणे'], kw=r'\bray\b', fam='raSmiH karaH aMSuH mayUKaH marIciH'),
                      _half(_P['syn:ray-or-light'], 'brightness', 'Name a word for brightness', 'praBA', 'brightness', heads=['praBA'], skd=['दीप्तिः'], vcp=['दीप्तौ'], kw=r'\b(light|lustre|brightness|splendour)\b', fam='praBA dyutiH kAntiH dIptiH BAH tviw')],
 'syn:sin-or-merit': [_half(_P['syn:sin-or-merit'], 'sin', 'Name a word for sin', 'pApam', 'sin', heads=['pApam'], skd=['पापम्'], vcp=['पापे'], kw=r'\bsin\b', fam='pAtakam aGam duritam kalmazam enaH kilbizam'),
                      _half(_P['syn:sin-or-merit'], 'merit', 'Name a word for merit', 'puRyam', 'merit', heads=['DarmaH', 'puRyam'], skd=['पुण्यम्'], vcp=['पुण्ये'], kw=r'\bmerit\b', fam='puRyam sukftam DarmaH')],
 'syn:crow-or-owl': [_half(_P['syn:crow-or-owl'], 'crow', 'Name a word for a crow', 'kAkaH', 'a crow', heads=['kAkaH'], skd=['काकः'], vcp=['काके'], kw=r'\bcrow\b', fam='vAyasaH DvANkzaH kAkaH karawaH balipuzwaH'),
                     _half(_P['syn:crow-or-owl'], 'owl', 'Name a word for an owl', 'ulUkaH', 'an owl', heads=['ulUkaH'], skd=['पेचकः'], vcp=['पेचके', 'उलूके'], kw=r'\bowl\b', fam='ulUkaH pecakaH')],
 'syn:dog-or-jackal': [_half(_P['syn:dog-or-jackal'], 'dog', 'Name a word for a dog', 'SvA', 'a dog', heads=['SunakaH'], skd=['कुक्कुरः'], vcp=['कुक्कुरे'], kw=r'\bdog\b', fam='SvA kukkuraH SunakaH sArameyaH'),
                       _half(_P['syn:dog-or-jackal'], 'jackal', 'Name a word for a jackal', 'SfgAlaH', 'a jackal', heads=['jambukaH'], skd=['शृगालः'], vcp=['शृगाले'], kw=r'\bjackal\b', fam='SfgAlaH jambukaH krozwA gomAyuH')],
 'syn:boar-or-buffalo': [_half(_P['syn:boar-or-buffalo'], 'boar', 'Name a word for a boar', 'varAhaH', 'a boar', heads=['varAhaH'], skd=['शूकरः'], vcp=['शूकरे', 'वराहे'], kw=r'\b(boar|pig)\b', fam='varAhaH SUkaraH sUkaraH kolaH'),
                         _half(_P['syn:boar-or-buffalo'], 'buffalo', 'Name a word for a buffalo', 'mahizaH', 'a buffalo', heads=['mahizaH'], skd=['महिषः'], vcp=['महिषे'], kw=r'\bbuffalo\b', fam='mahizaH')],
 'syn:peacock-or-cuckoo': [_half(_P['syn:peacock-or-cuckoo'], 'peacock', 'Name a word for a peacock', 'mayUraH', 'a peacock', heads=['mayUraH'], skd=['मयूरः'], vcp=['मयूरे'], kw=r'\bpeacock\b', fam='barhI SiKI kekI nIlakaRWaH mayUraH'),
                           _half(_P['syn:peacock-or-cuckoo'], 'cuckoo', 'Name a word for a cuckoo', 'kokilaH', 'a cuckoo', heads=['kokilaH'], skd=['कोकिलः'], vcp=['कोकिले'], kw=r'\bcuckoo\b', fam='kokilaH pikaH parapuzwaH kalakaRWaH')],
 'syn:fish-or-frog': [_half(_P['syn:fish-or-frog'], 'fish', 'Name a word for a fish', 'matsyaH', 'a fish', heads=['matsyaH'], skd=['मत्स्यः'], vcp=['मत्स्ये'], kw=r'\bfish\b', fam='matsyaH mInaH JazaH'),
                      _half(_P['syn:fish-or-frog'], 'frog', 'Name a word for a frog', 'maRqUkaH', 'a frog', heads=['maRqUkaH'], skd=['भेकः'], vcp=['भेके', 'मण्डूके'], kw=r'\bfrog\b', fam='BekaH maRqUkaH darduraH')],
 'syn:sword-or-bow': [_half(_P['syn:sword-or-bow'], 'sword', 'Name a word for a sword', 'KaqgaH', 'a sword', heads=['KaqgaH'], skd=['खड्गः'], vcp=['खड्गे'], kw=r'\bsword\b', fam='asiH KaqgaH kfpARaH karavAlaH nistriMSaH'),
                      _half(_P['syn:sword-or-bow'], 'bow', 'Name a word for a bow', 'DanuH', 'a bow', heads=['DanuH'], skd=['धनुः'], vcp=['धनुषि'], kw=r'\bbow\b', fam='DanuH cApaH kArmukam SarAsanam kodaRqam')],
 'syn:darkness-or-day': [_half(_P['syn:darkness-or-day'], 'darkness', 'Name a word for darkness', 'anDakAraH', 'darkness', heads=['anDakAraH'], skd=['अन्धकारः'], vcp=['अन्धकारे'], kw=r'\bdarkness\b', fam='tamaH timiram DvAntam anDakAraH'),
                         _half(_P['syn:darkness-or-day'], 'day', 'Name a word for day', 'dinam', 'day', heads=['divasaH'], skd=['दिनम्', 'दिवसः'], vcp=['दिने', 'दिवसे'], kw=r'\bday\b', fam='dinam divasaH ahaH vAsaraH')],
 'syn:anger-or-fear': [_half(_P['syn:anger-or-fear'], 'anger', 'Name a word for anger', 'kroDaH', 'anger', heads=['kopaH'], skd=['क्रोधः'], vcp=['क्रोधे', 'कोपे'], kw=r'\banger\b', fam='kroDaH kopaH rozaH amarzaH manyuH'),
                       _half(_P['syn:anger-or-fear'], 'fear', 'Name a word for fear', 'Bayam', 'fear', heads=['Bayam'], skd=['भयम्'], vcp=['भये'], kw=r'\bfear\b', fam='BItiH Bayam trAsaH sADvasam')],
 'syn:joy-or-sorrow': [_half(_P['syn:joy-or-sorrow'], 'joy', 'Name a word for joy', 'AnandaH', 'joy', heads=['AnandaH'], skd=['आनन्दः', 'हर्षः'], vcp=['आनन्दे', 'हर्षे'], kw=r'\b(joy|happiness)\b', fam='harzaH AnandaH pramodaH modaH sukham'),
                       _half(_P['syn:joy-or-sorrow'], 'sorrow', 'Name a word for sorrow', 'duHKam', 'sorrow', heads=['duHKam'], skd=['दुःखम्'], vcp=['दुःखे'], kw=r'\b(sorrow|grief)\b', fam='duHKam SokaH vyaTA kazwam pIqA')],
 'syn:servant-or-thief': [_half(_P['syn:servant-or-thief'], 'servant', 'Name a word for a servant', 'dAsaH', 'a servant', heads=['dAsaH'], skd=['भृत्यः', 'दासः'], vcp=['भृत्ये', 'दासे'], kw=r'\bservant\b', fam='BftyaH dAsaH kiNkaraH sevakaH anucaraH'),
                          _half(_P['syn:servant-or-thief'], 'thief', 'Name a word for a thief', 'coraH', 'a thief', heads=['coraH'], skd=['चौरः'], vcp=['चौरे'], kw=r'\bthief\b', fam='cOraH coraH taskaraH stenaH dasyuH')],
 'syn:lakshmi-or-sarasvati': [_half(_P['syn:lakshmi-or-sarasvati'], 'lakshmi', 'Name a name for Lakṣmī', 'lakzmIH', 'a name of Lakṣmī', heads=['lakzmI'], ep=['lakzmI'], skd=['लक्ष्मीः'], vcp=['लक्ष्म्याम्'], famkw=r'Lakṣmī|goddess of fortune', fam='lakzmIH SrIH kamalA padmA ramA indirA'),
                              _half(_P['syn:lakshmi-or-sarasvati'], 'sarasvati', 'Name a name for Sarasvatī', 'sarasvatI', 'a name of Sarasvatī', heads=['sarasvatI'], ep=['sarasvatI'], skd=['सरस्वती'], vcp=['सरस्वत्याम्'], famkw=r'Sarasvatī|goddess of (speech|eloquence)|speech', fam='sarasvatI BAratI vARI SAradA vAk gIH')],
 'syn:kartikeya-or-ganesha': [_half(_P['syn:kartikeya-or-ganesha'], 'kartikeya', 'Name a name for Kārttikeya', 'kArtikeyaH', 'a name of Kārttikeya', heads=['kArtikeyaH'], ep=['kArtikeyaH'], skd=['कार्त्तिकेयः'], vcp=['कार्त्तिकेये'], famkw=r'Skanda|Kārttikeya|god of war', fam='kArtikeyaH skandaH kumAraH zaRmuKaH guhaH senAnIH mahAsenaH'),
                              _half(_P['syn:kartikeya-or-ganesha'], 'ganesha', 'Name a name for Gaṇeśa', 'gaReSaH', 'a name of Gaṇeśa', heads=['gaReSaH'], ep=['gaReSaH'], skd=['गणेशः'], vcp=['गणेशे'], famkw=r'Gaṇeśa|Gaṇa-?pati', fam='gaReSaH gaRapatiH vinAyakaH gajAnanaH lambodaraH ekadantaH heramBaH')],
 'syn:yama-kubera-varuna': [_half(_P['syn:yama-kubera-varuna'], 'yama', 'Name a name for Yama', 'yamaH', 'a name of Yama', heads=['yamaH'], ep=['yamaH'], skd=['यमः'], vcp=['यमे'], famkw=r'Yama|god of death', fam='yamaH DarmarAjaH kAlaH antakaH kftAntaH vEvasvataH'),
                            _half(_P['syn:yama-kubera-varuna'], 'kubera', 'Name a name for Kubera', 'kuberaH', 'a name of Kubera', heads=['kuberaH'], ep=['kuberaH'], skd=['कुवेरः', 'कुबेरः'], vcp=['कुवेरे', 'कुबेरे'], famkw=r'Kubera|god of wealth', fam='kuberaH DanadaH vESravaRaH DanapatiH'),
                            _half(_P['syn:yama-kubera-varuna'], 'varuna', 'Name a name for Varuṇa', 'varuRaH', 'a name of Varuṇa', heads=['varuRaH'], ep=['varuRaH'], skd=['वरुणः'], vcp=['वरुणे'], famkw=r'Varuṇa', fam='varuRaH pASI')],
 'syn:krishna-or-balarama': [_half(_P['syn:krishna-or-balarama'], 'krishna', 'Name a name for Kṛṣṇa', 'kfzRaH', 'a name of Kṛṣṇa', heads=[], ep=['kfzRaH'], skd=['श्रीकृष्णः'], vcp=['श्रीकृष्णे'], famkw=r'Kṛṣṇa|Viṣṇu', fam='kfzRaH gopAlaH govindaH mADavaH vAsudevaH keSavaH murAriH yAdavaH acyutaH'),
                             _half(_P['syn:krishna-or-balarama'], 'balarama', 'Name a name for Balarāma', 'balarAmaH', 'a name of Balarāma', heads=['balaBadraH'], ep=['balaBadraH'], skd=['बलदेवः', 'बलरामः'], vcp=['बलदेवे', 'बलरामे'], famkw=r'Bala-?rāma|Bala-?deva', fam='balaBadraH balarAmaH halAyuDaH saNkarzaRaH baladevaH')],
 'syn:rama-or-arjuna': [_half(_P['syn:rama-or-arjuna'], 'rama', 'Name a name for Rāma', 'rAmaH', 'a name of Rāma', ep=['rAmaH'], famkw=r'Rāma|Daśa-?ratha|Raghu', fam='rAmaH rAGavaH dASaraTiH rAmacandraH kAkutsTaH raGunandanaH sItApatiH raGupatiH raGunATaH'),
                        _half(_P['syn:rama-or-arjuna'], 'arjuna', 'Name a name for Arjuna', 'arjunaH', 'a name of Arjuna', ep=['arjunaH'], skd=[], vcp=[], famkw=r'Arjuna|Pāṇḍ|Pṛthā', fam='arjunaH pArTaH DanaYjayaH PalgunaH kirIwI savyasAcI guqAkeSaH vijayaH bIBatsuH')],
 'kind:flower-or-creeper': [_half(_P['kind:flower-or-creeper'], 'flower', 'Name a flower', 'puzpam', 'a flower', ak=['flowers'], mw=['flower'], skdg=['पुष्प'], vcpg=['पुष्पभेदे'], vt=[('nature', r'\b(flower|jasmine|rose|lotus|blossom)\b')], famkw=r'flower|jasmine|lotus|Jasminum|Michelia|Pandanus|rose', fam='mallikA jAtI mAlatI yUTikA campakaH kundam kumudam SePAlikA ketakI japA'),
                            _half(_P['kind:flower-or-creeper'], 'creeper', 'Name a creeper', 'latA', 'a creeper', ak=['creepers'], mw=[], skdg=['लता'], vcpg=['लताभेदे'], vt=[('nature', r'\b(creeper|vine)\b')], famkw=r'creeper|climbing', fam='vallI mADavI')],
 'kind:herb-or-grass': [_half(_P['kind:herb-or-grass'], 'herb', 'Name a medicinal herb', 'ozaDiH', 'a herb', ak=['herbs'], mw=[], sb=['herb'], skdg=['क्षुप', 'क्षुद्रक्षुप', 'ओषधि'], vcpg=['क्षुपभेदे', 'ओषधिभेदे'], vt=[('nature', r'\bherb\b')], famkw=r'herb|basil|pepper|ginger|turmeric', fam='tulasI haridrA pippalI SuRWI'),
                        _half(_P['kind:herb-or-grass'], 'grass', 'Name a grass or a reed', 'tfRam', 'a grass', ak=['grasses'], mw=['grass'], sb=[], skdg=['तृण'], vcpg=['तृणभेदे'], vt=[('nature', r'\b(grass|bamboo|reed)\b')], famkw=r'grass|reed|bamboo', fam='darBaH kuSaH dUrvA SaraH vaMSaH kASaH muYjaH')],
 'kind:reptile-or-insect': [_half(_P['kind:reptile-or-insect'], 'reptile', 'Name a reptile', 'sarpaH', 'a reptile', ak=['reptiles'], mw=['snake'], sb=['snake'], skdg=['सर्प'], vcpg=['सर्पभेदे'], vt=[('animals', REPT)]),
                            _half(_P['kind:reptile-or-insect'], 'insect', 'Name an insect or a worm', 'kIwaH', 'an insect', ak=['insects'], mw=['insect'], sb=['insect'], skdg=['कीट'], vcpg=['कीटभेदे'], vt=[('animals', INSECT), ('birds', INSECT)])],
 'kind:water-creature-or-plant': [_half(_P['kind:water-creature-or-plant'], 'water-creature', 'Name a water creature', 'matsyaH', 'a water creature', ak=['aquatic'], vt=[('animals', AQUA)]),
                                  _half(_P['kind:water-creature-or-plant'], 'water-plant', 'Name a water plant', 'padmam', 'a water plant', ak=['waterplants'], mw=[], sb=[], skdg=[], vcpg=[], vt=[('nature', r'\b(lotus|water-lily)\b')])],
 'lore:vanara-or-rakshasa': [_half(_P['lore:vanara-or-rakshasa'], 'vanara', 'Name a vānara of the epics', 'vAnaraH', 'a vānara', lists=[], names=[('monkey', 'RM')], skdg=[], vcpg=[], add={'lists': ['vanara']}),
                             _half(_P['lore:vanara-or-rakshasa'], 'rakshasa', 'Name a rākṣasa of the epics', 'rAkzasaH', 'a rākṣasa', lists=[], names=[('rakshasa', 'RM')], add={'lists': ['rakshasa']})],
 'lore:naga-or-apsaras': [_half(_P['lore:naga-or-apsaras'], 'naga', 'Name a nāga', 'nAgaH', 'a nāga', lists=[], names=[('naga', 'RMH')], skdg=['नाग'], vcpg=['नागभेदे'], add={'lists': ['naga']}),
                          _half(_P['lore:naga-or-apsaras'], 'apsaras', 'Name an apsaras', 'apsarAH', 'an apsaras', lists=[], names=[('apsaras', 'RMH')], skdg=['अप्सरो'], vcpg=['अप्सरोभेदे'], add={'lists': ['apsaras']})],
 'shape:starts-su-dur': [_half(_P['shape:starts-su-dur'], 'starts-su', 'Name a word starting with सु-', None, 'a word starting with su-', test='starts_su'),
                         _half(_P['shape:starts-su-dur'], 'starts-dur', 'Name a word starting with दुर्-', None, 'a word starting with dur-', test='starts_dur')],
 'shape:has-jna-ksha': [_half(_P['shape:has-jna-ksha'], 'has-jna', 'Name a word containing ज्ञ', None, 'a word containing jña', test='has_jna'),
                        _half(_P['shape:has-jna-ksha'], 'has-ksha', 'Name a word containing क्ष', None, 'a word containing kṣa', test='has_ksha')],
 'shape:starts-rare': [_half(_P['shape:starts-rare'], 'starts-ri', 'Name a word starting with ऋ', None, 'a word starting with ṛ', test='starts_ri', fam='fziH ftuH fRam fkzaH fgvedaH fdDiH ftvik fzaBaH'),
                       _half(_P['shape:starts-rare'], 'starts-ai-au', 'Name a word starting with ऐ or औ', None, 'an ai- or au- word', test='starts_ai_au', fam='ErAvataH ESvaryam Ekyam OzaDam OdAryam Otsukyam')],
}
# halves that fail the floors (fewer than 20 members, or fewer than 4 a second-year learner knows) are not split: the union stays (D5)
KEEP_UNION = {'syn:sin-or-merit': 'merit: 10 members', 'syn:crow-or-owl': 'owl: 2 under rarity 200', 'syn:dog-or-jackal': 'dog: 3 under 200', 'syn:boar-or-buffalo': 'buffalo: 1 under 200',
              'syn:fish-or-frog': 'fish and frog: 3 under 200 each', 'syn:darkness-or-day': 'darkness 18, day 15 members', 'syn:anger-or-fear': 'anger 15, fear 17 members',
              'kind:flower-or-creeper': 'creeper: 3 under 200', 'kind:herb-or-grass': 'herb: 3 under 200', 'kind:reptile-or-insect': 'reptile: 3 under 200',
              'kind:water-creature-or-plant': 'water plant: 1 under 200', 'lore:vanara-or-rakshasa': 'vānara: 14 members', 'shape:starts-su-dur': 'su- 2, dur- 3 under 200'}
# round 3 (R3/R5 rebuild): these halves fell under 20 once lexicographer-only senses and parse-error synonyms left; the union stays
KEEP_UNION.update({'syn:eye-or-ear': 'round 4: ear 7 members once the dictionary-synonym route (Karṇa puns) is off', 'syn:ray-or-light': 'ray: 18 members', 'syn:joy-or-sorrow': 'sorrow: 17 members', 'syn:servant-or-thief': 'servant: 19 members'})
HALF_OF = {h['id']: _k for _k in KEEP_UNION for h in SPLITS.get(_k, [])}      # a half that was not shipped -> its union (for curated inputs written against the halves)
for _k in KEEP_UNION: SPLITS.pop(_k)
SPLITS['syn:yama-kubera-varuna'] = [SPLITS['syn:yama-kubera-varuna'][0], _half(_P['syn:yama-kubera-varuna'], 'kubera-or-varuna', 'Name a name for Kubera or Varuṇa', 'kuberaH', 'a name of Kubera or Varuṇa', heads=['kuberaH', 'varuRaH'], ep=['kuberaH', 'varuRaH'], skd=['कुवेरः', 'कुबेरः', 'वरुणः'], vcp=['कुवेरे', 'कुबेरे', 'वरुणे'], famkw=r'Kubera|Varuṇa|god of wealth', fam='kuberaH DanadaH vESravaRaH DanapatiH varuRaH pASI')]
def _apply(lst):
    out = []
    for p in lst: out += SPLITS.get(p['id'], [p])
    return out
SYN, KIND, LOREP, SHAPE = _apply(SYN), _apply(KIND), _apply(LOREP), _apply(SHAPE)
SPLIT_OF = {h['id']: old for old, hs in SPLITS.items() for h in hs}
# D5 renames: one thing per title, no bracket unless it prevents a misreading, at most 10 words; glosses at most 6 words
RENAME = {
 'syn:ray-or-light': ('Name a word for a ray or light', None), 'syn:joy-or-sorrow': ('Name a word for joy or sorrow', None),
 'syn:sin-or-merit': ('Name a word for sin or merit', None), 'syn:darkness-or-day': ('Name a word for darkness or day', None), 'syn:anger-or-fear': ('Name a word for anger or fear', None),
 'kind:herb-or-grass': ('Name a herb or a grass', None), 'kind:water-creature-or-plant': ('Name a water creature or plant', 'a water creature or plant'),
 'syn:war': ('Name a word for battle', 'battle'), 'syn:wise-person': ('Name a word for a learned person', None), 'syn:path': ('Name a word for a road', None),
 'syn:sacrifice': ('Name a word for a sacrifice', None), 'syn:god': ('Name a word for a god', None), 'syn:desire': ('Name a word for desire', None),
 'syn:mind': ('Name a word for the mind', None), 'syn:child': ('Name a word for a child', None), 'syn:person': ('Name a word for a person', 'a person'),
 'syn:multitude': ('Name a word for a multitude', None), 'syn:parvati': ('Name a name for Pārvatī', None), 'syn:epic-hero': ('Name an epithet of an epic hero or heroine', "an epic hero's epithet"),
 'kind:plant': ('Name a plant', None), 'kind:produce': ('Name a grain, fruit or vegetable', 'a grain, fruit or vegetable'), 'kind:animal': ('Name a mammal', 'a mammal'),
 'kind:trade-or-craft': ('Name a worker in a trade or craft', 'a trade or craft'), 'kind:ruler-or-officer': ('Name a person of the royal court', 'a person of the court'),
 'kind:priest-or-scholar': ('Name a priest, sage or teacher', 'a priest, sage or teacher'), 'kind:weapon': ('Name a weapon', None), 'kind:clothing': ('Name a kind of clothing', None),
 'kind:building': ('Name a building or a built place', 'a building or built place'), 'kind:household': ('Name a household object', None), 'kind:vehicle': ('Name a vehicle', None),
 'kind:gem-or-metal': ('Name a gem or a metal', 'a gem or a metal'), 'kind:feeling': ('Name a feeling', None), 'kind:disease': ('Name a disease', None), 'kind:time': ('Name a word of time', None),
 'kind:measure': ('Name a unit of measure', 'a unit of measure'), 'kind:celestial-being': ('Name a kind of mythical being', 'a mythical being'), 'kind:land': ('Name a kind of land', None),
 'kind:fragrance': ('Name a fragrant substance', None), 'kind:army-term': ('Name a word about the army', 'an army word'), 'kind:art-or-skill': ('Name a word from the performing arts', 'a performing-arts word'),
 'kind:speech-word': ('Name a word about language', 'a word about language'), 'kind:wealth-kind': ('Name a kind of wealth', None), 'kind:direction': ('Name a direction', None),
 'kind:group': ('Name a word for a herd or flock', 'a herd or flock'), 'kind:fire-or-light': ('Name a kind of fire or light', 'a fire or a light'),
 'lore:sage': ('Name a sage', None), 'lore:epic-place': ('Name a place in the epics', None), 'lore:sacred-text': ('Name a sacred text', 'a sacred text'), 'lore:astra': ('Name a named weapon of the epics', None),
 'lore:heaven-hell-world': ('Name a world, heaven or hell', 'a world, heaven or hell'),
 'shape:ends-in-n-or-t': ('Name a word ending in a consonant (not -म्)', None), 'shape:ends-kara': (None, 'a -kāraḥ or -karaḥ word'), 'shape:ends-ja': (None, 'a -jaḥ or -jam word'),
 'shape:ends-man-van': (None, 'a -mān or -vān word'), 'shape:starts-number': (None, 'a word starting with a number'), 'shape:starts-su-dur': (None, 'a su- or dur- word'),
}
for _p in SYN + KIND + LOREP + SHAPE:
    if _p['id'] in RENAME:
        _t, _g = RENAME[_p['id']]
        if _t: _p['title'] = _t
        if _g: _p['gloss'] = _g
# D3: verbs are action classes only. verb:prefixed (= grammar upa:any) and verb:ends-te (a form) are retired; titles lose "(he/she form)";
# a chip shows a familiar form. Cooking is not eating: पाक / निष्पाक and "cook" leave the eating class.
VERB = [v for v in VERB if v['id'] not in ('verb:ends-te', 'verb:prefixed')]
_VT = {'verb:motion': ('Name a verb of motion', 'a verb of motion', 'gacCati'), 'verb:speaking': ('Name a verb of speaking or sound', 'a verb of speaking or sound', 'vadati'),
       'verb:eating': ('Name a verb of eating or drinking', 'a verb of eating or drinking', 'KAdati'), 'verb:knowing': ('Name a verb of perceiving or knowing', 'a verb of perceiving or knowing', 'paSyati'),
       'verb:giving': ('Name a verb of giving or taking', 'a verb of giving or taking', 'dadAti'), 'verb:striking': ('Name a verb of striking or cutting', 'a verb of striking or cutting', None),
       'verb:feeling': ('Name a verb of feeling', 'a verb of feeling', 'hasati')}
for _v in VERB:
    _v['title'], _v['gloss'], _v['chip'] = _VT[_v['id']]
    if _v['id'] == 'verb:eating':
        _v['first'] = [x for x in _v['first'] if x not in ('पाक', 'निष्पाक')]; _v['en'] = _v['en'].replace('|cook', '')
    if _v['id'] == 'verb:knowing': _v['en'] = _v['en'].replace('|read', '')       # पठति is a verb of speech in the Dhātupāṭha (पठ व्यक्तायां वाचि)
    if _v['id'] == 'verb:giving': _v['en'] = _v['en'].replace('|lead', '')        # नयति "to lead" is neither giving nor taking by the platform gloss
RETIRED = {old: 'split into ' + ' and '.join(h['id'] for h in hs) + ' (D5, round 3)' for old, hs in SPLITS.items()}
RETIRED.update({'verb:prefixed': 'retired by D3: a prefixed verb is a grammar prompt (upa:any), not an action class', 'verb:ends-te': 'retired by D3: "ends in -te" is a form (grammar), not an action class'})
LABELS.update({
 'syn:eye': 'Eye words', 'syn:ear': 'Ear words', 'syn:ray': 'Ray words', 'syn:brightness': 'Brightness words', 'syn:sin': 'Sin words', 'syn:merit': 'Merit words', 'syn:crow': 'Crow words', 'syn:owl': 'Owl words',
 'syn:dog': 'Dog words', 'syn:jackal': 'Jackal words', 'syn:boar': 'Boar words', 'syn:buffalo': 'Buffalo words', 'syn:peacock': 'Peacock words', 'syn:cuckoo': 'Cuckoo words', 'syn:fish': 'Fish words',
 'syn:frog': 'Frog words', 'syn:sword': 'Sword words', 'syn:bow': 'Bow words', 'syn:darkness': 'Darkness words', 'syn:day': 'Day words', 'syn:anger': 'Anger words', 'syn:fear': 'Fear words',
 'syn:joy': 'Joy words', 'syn:sorrow': 'Sorrow words', 'syn:servant': 'Servant words', 'syn:thief': 'Thief words', 'syn:lakshmi': 'Names of Lakṣmī', 'syn:sarasvati': 'Names of Sarasvatī',
 'syn:kartikeya': 'Names of Kārttikeya', 'syn:ganesha': 'Names of Gaṇeśa', 'syn:yama': 'Names of Yama', 'syn:kubera-or-varuna': 'Kubera, Varuṇa names', 'syn:krishna': 'Names of Kṛṣṇa',
 'syn:balarama': 'Names of Balarāma', 'syn:rama': 'Names of Rāma', 'syn:arjuna': 'Names of Arjuna', 'syn:war': 'Battle words', 'syn:person': 'Person words',
 'kind:flower': 'Flowers', 'kind:creeper': 'Creepers', 'kind:herb': 'Herbs', 'kind:grass': 'Grasses and reeds', 'kind:reptile': 'Reptiles', 'kind:insect': 'Insects and worms', 'kind:water-creature': 'Water creatures',
 'kind:water-plant': 'Water plants', 'kind:animal': 'Mammals', 'kind:ruler-or-officer': 'Royal court', 'kind:priest-or-scholar': 'Priests and sages', 'kind:celestial-being': 'Mythical beings', 'kind:art-or-skill': 'Performing arts',
 'kind:speech-word': 'Language words', 'kind:measure': 'Measures', 'kind:group': 'Herds and flocks',
 'lore:vanara': 'Vānaras', 'lore:rakshasa': 'Rākṣasas', 'lore:naga': 'Nāgas', 'lore:apsaras': 'Apsarases', 'lore:epic-place': 'Epic places', 'lore:heaven-hell-world': 'Worlds',
 'shape:starts-su': 'सु- words', 'shape:starts-dur': 'दुर्- words', 'shape:has-jna': 'ज्ञ words', 'shape:has-ksha': 'क्ष words', 'shape:starts-ri': 'ऋ- words', 'shape:starts-ai-au': 'ऐ-, औ- words',
 'verb:giving': 'Giving verbs', 'verb:knowing': 'Knowing verbs',
})

# ==================================================================== round 3, part 2: the Sanskrit review of the lore prompts (review-sa-lore.md)
# Items below are QUERIES like every list item: each enters only when the build confirms it (05_catalog.py confirm()).
def _add(name, items):
    have = LORE[name]['items'].split()
    LORE[name]['items'] = ' '.join(have + [x for x in items.split() if x not in have])
# closed canonical sets: membership is the reviewer-keyed list itself; the machine checks headword + nominative only (no gloss keyword, no epic count)
for _n in ('rashi', 'nakshatra', 'veda-purana', 'kanda-parvan'): LORE[_n]['closed'] = True
LORE['astra']['compound'] = True
_add('nakshatra', 'uttaraPalgunI:f pUrvAPalgunI:f uttarAPalgunI:f pUrvaBAdrapadA:f uttaraBAdrapadA:f SataBizaj:f aBijit:m prozWapadA:f SatatArakA:f svAtI:f')
_add('veda-purana', 'brahmavEvartapurARa:n BAgavata:n')
_add('kanda-parvan', 'bAlakARqa:n ayoDyAkARqa:n araRyakARqa:n laNkAkARqa:n')
LORE['season'] = dict(closed=True, items='vasanta:m grIzma:m varzA:f:pl Sarad:f hemanta:m SiSira:m prAvfz:f')     # वर्षाः: AK 1.4.19 prints the plural citation
LORE['worlds'] = dict(closed=True, items='BUloka:m Buvarloka:m svarloka:m maharloka:m janaloka:m tapoloka:m satyaloka:m atala:n vitala:n sutala:n talAtala:n mahAtala:n rasAtala:n pAtAla:n '
                      'vEkuRWa:m goloka:m brahmaloka:m yamaloka:m pitfloka:m indraloka:m svarga:m naraka:m tAmisra:m anDatAmisra:m rOrava:m mahArOrava:m kumBIpAka:m kAlasUtra:n asipatravana:n')
# famous answers the review found refused (P0-2, 4, 5, 9, 10, 11, 12)
_add('ramayana', 'anasUyA:f atri:m fzyaSfNga:m SAntA:f mARqavI:f SrutakIrti:f viSravas:m kEkasI:f sumAlin:m jambumAlin:m paraSurAma:m BArgava:m kesarin:m aYjanA:f surasA:f kubera:m daSAnana:m dASaraTi:m')
LORE['ramayana']['epkw'] += r'|Atri|Vasiṣṭha|Viśvāmitra|Vibhīṣaṇa|Kumbhakarṇa|Vālin|Sagara|Kekaya|Janaka|Bharata|Śatrughna|Añjanā|Kesarin'
_add('mbh', 'balarAma:m baladeva:m parIkzit:m kftavarman:m rADeya:m gANgeya:m devavrata:m droRAcArya:m irAvat:m uttaNka:m rukmiRI:f pradyumna:m aniruDDa:m sAvitrI:f nala:m damayantI:f SakuntalA:f duzyanta:m yayAti:m aDiraTa:m pAYcAlI:f kfpI:f satyaBAmA:f')
LORE['mbh']['epkw'] += r'|Bala-?rāma|Bala-?deva|Abhimanyu|Kṛpa|Droṇa|Karṇa|Bhīṣma|Rukmiṇī|Nala|Śakuntalā'
_add('vanara', 'gavAkza:m tAra:m SaraBa:m panasa:m kesarin:m'); _add('rakshasa', 'DUmrAkza:m makarAkza:m jambumAlin:m sumAlin:m kEkasI:f hiqimbA:f')
LORE['pandava']['kw'] += r'|Arjuna|Bhīma|Nakula|Saha-?deva'; _add('pandava', 'jizRu:m')
_add('kaurava', 'vinda:m anuvinda:m subAhu:m citrANga:m upacitra:m UrRanABa:m')
_add('sage', 'naciketas:m paraSurAma:m viSravas:m lopAmudrA:f gArgI:f mEtreyI:f uttaNka:m AruRi:m satyakAma:m rEkva:m kahoqa:m Orva:m fcIka:m dIrGatamas:m')
_add('naga', 'AdiSeza:m SezanAga:m kOravya:m ulUpI:f'); _add('apsaras', 'pramlocA:f hemA:f sahajanyA:f')
_add('astra', 'nArAyaRAstra:n pASupatAstra:n vAruRAstra:n vAyavyAstra:n EndrAstra:n vEzRavAstra:n brahmaSiras:n sudarSana:n sudarSanacakra:n vAsavI:f EzIka:n')
_add('epic-place', 'hastinApura:n hAstinapura:n kASI:f ujjayinI:f avantI:f SfNgaverapura:n kOSAmbI:f virAwanagara:n upaplavya:n daRqakAraRya:n paYcavawI:f aSokavanikA:f nEmizAraRya:n kAmyakavana:n KARqavavana:n praBAsa:n badarikASrama:m')
LORE['epic-place']['kw'] += r'|forest|grove|hermitage|pilgrimage|tīrtha|lake'; LORE['epic-place'].pop('epic', None)     # the DCS spells many cities otherwise (हास्तिनपुर): MW's own gloss decides
_add('deity', 'rAma:m kfzRa:m hanumat:m gaRapati:m vinAyaka:m maheSa:m SaNkara:m hari:m gOrI:f ambikA:f BavAnI:f cAmuRqA:f maheSvara:m ISvara:m nIlakaRWa:m zaRmuKa:m kumAra:m subrahmaRya:m rADA:f sItA:f caRqikA:f nfsiMha:m varAha:m vAmana:m balarAma:m dattAtreya:m Aditya:m aruRa:m uzas:f pfTivI:f')
for _p in LOREP:
    if _p['id'] == 'lore:vanara-or-rakshasa': _p['lists'] = ['vanara', 'rakshasa']        # each item confirmed by its own keyword (सुषेणः is a monkey, not a "demon")
    if _p['id'] == 'lore:month-or-season': _p['lists'] = list(_p.get('lists', [])) + ['season']
    if _p['id'] == 'lore:heaven-hell-world':                                                 # an explicit class: AK heads स्वर्गः/नरकः/पातालम्, the 14 lokas and talas, the named heavens and hells; no AK section, no Jain layers
        _p.update(ak=[], heads=['svargaH', 'narakaH', 'narakaBedaH', 'pAtAlam'], lists=['worlds'], title='Name a world, a heaven or a hell', chip='lokaH')
    if _p['id'] == 'lore:pandava-or-kaurava':                                                # the schoolchild's answers first; the family words last and not as heads
        _p.update(lead='yuDizWira BIma arjuna nakula sahadeva duryoDana duHSAsana vikarRa'.split(), last='pARqava kOrava DArtarAzwra'.split(), chip='yuDizWiraH')
    if _p['id'] == 'lore:mountain':
        _p['fam'] = list(_p['fam']) + 'himAlayaH himAcalaH himAdriH govarDanaH mahendraH fzyamUkaH udayAcalaH astAcalaH prasravaRaH pAriyAtraH SvetaH mandarAcalaH veNkawaH aruRAcalaH'.split(); _p['famkw'] = r'mountain|range|\bhill'
    if _p['id'] == 'lore:river': _p['fam'] = list(_p['fam']) + ['sarayUH', 'kziprA']; _p['famkw'] = r'\briver'
    if _p['id'] == 'lore:sacred-text': _p['title'] = 'Name a sacred text or a book of an epic'
    if _p['id'] == 'lore:astra': _p['title'] = 'Name a divine weapon (astra)'
# titles of the one-being synonym prompts (review P2-1): "Name a name for X" reads awkwardly
_HIS = {'vishnu': 'Viṣṇu', 'shiva': 'Śiva', 'brahma': 'Brahmā', 'indra': 'Indra', 'kartikeya': 'Kārttikeya', 'ganesha': 'Gaṇeśa', 'kama': 'Kāma', 'yama': 'Yama', 'garuda': 'Garuḍa', 'krishna': 'Kṛṣṇa', 'balarama': 'Balarāma', 'rama': 'Rāma', 'arjuna': 'Arjuna', 'buddha': 'the Buddha'}
_HER = {'parvati': 'Pārvatī', 'lakshmi': 'Lakṣmī', 'sarasvati': 'Sarasvatī', 'ganga': 'the Gaṅgā'}
for _p in SYN:
    _s = _p['id'].split(':')[1]
    if _s in _HIS: _p['title'] = f'Name {_HIS[_s]} by any of his names'
    elif _s in _HER: _p['title'] = f'Name {_HER[_s]} by any of her names'
    elif _s == 'kubera-or-varuna': _p['title'] = 'Name Kubera or Varuṇa by any name'
# chips (review P2-3)
for _p in KIND:
    if _p['id'] == 'kind:priest-or-scholar': _p['chip'] = 'purohitaH'
    if _p['id'] == 'kind:body-part': _p['chip'] = 'hastaH'
    if _p['id'] == 'kind:sky-thing': _p['chip'] = 'candraH'
# a deity prompt is the union of the deity-epithet prompts (review P0-3: avatāras count)
DEITY_SYN = ['syn:vishnu', 'syn:shiva', 'syn:parvati', 'syn:lalita', 'syn:lakshmi', 'syn:sarasvati', 'syn:brahma', 'syn:indra', 'syn:kartikeya', 'syn:ganesha', 'syn:kama', 'syn:yama', 'syn:kubera-or-varuna', 'syn:krishna', 'syn:balarama', 'syn:rama', 'syn:ganga']

# ==================================================================== round 3, R1: multi-membership by hierarchy
# A class prompt takes every primary-sense member (rarity < 800) of the synonym and lore prompts below it: every word for an
# elephant is an animal, every word for a lotus a flower and a water plant, every nakṣatra a thing in the sky, every astra a weapon.
FEEDS = {
 'kind:animal': ['syn:elephant', 'syn:horse', 'syn:lion', 'syn:monkey', 'syn:dog-or-jackal', 'syn:cow-or-bull', 'syn:boar-or-buffalo'],
 'kind:bird': ['syn:bird', 'syn:crow-or-owl', 'syn:peacock', 'syn:cuckoo', 'syn:garuda'],
 'kind:reptile-or-insect': ['syn:snake', 'syn:bee'],
 'kind:tree': ['syn:tree'],
 'kind:flower-or-creeper': ['syn:lotus'],
 'kind:water-creature-or-plant': ['syn:lotus', 'syn:fish-or-frog'],
 'kind:weapon': ['syn:arrow', 'syn:sword', 'syn:bow', 'lore:astra'],
 'kind:gem-or-metal': ['syn:gold'],
 'kind:building': ['syn:house'],
 'kind:sky-thing': ['syn:sun', 'syn:moon', 'syn:cloud', 'syn:sky', 'lore:nakshatra-or-rashi'],
 'kind:fire-or-light': ['syn:fire', 'syn:ray-or-light'],
 'kind:body-part': ['syn:eye', 'syn:ear'],
 'kind:relative': ['syn:wife-or-husband'],
 'kind:place-in-nature': ['syn:forest-or-garden', 'syn:mountain', 'syn:river', 'syn:ocean'],
 'kind:feeling': ['syn:anger-or-fear', 'syn:joy-or-sorrow', 'syn:desire'],
 'kind:celestial-being': ['syn:demon', 'syn:god'],
 'kind:ruler-or-officer': ['syn:king'],
 'kind:priest-or-scholar': ['syn:wise-person'],
 'kind:wealth-kind': ['syn:wealth'],
 'kind:time': ['syn:night'],
 'lore:river': ['syn:ganga'],
}
# lore targets take only the reviewed and platform heads (rarity < 300) of these synonym prompts: Balarāma, Arjuna and Kṛṣṇa are
# characters of the Mahābhārata by any of their familiar names, Rāma of the Rāmāyaṇa
FEEDS.update({'lore:mahabharata-character': ['syn:balarama', 'syn:arjuna', 'syn:krishna'], 'lore:ramayana-character': ['syn:rama']})
FEED_HEADS_ONLY = {'lore:mahabharata-character', 'lore:ramayana-character'}
# round 9 (recall, proposal 3): "Name a priest, sage or teacher" -- a named sage is a sage. The card takes lore:sage's reviewed names
# (rarity under 300), an exception to "proper names stay on the lore cards"
FEEDS['kind:priest-or-scholar'] = FEEDS['kind:priest-or-scholar'] + ['lore:sage']; FEED_LORE_HEADS = {'lore:sage'}
_add('ramayana', 'hanUmat:m'); _add('vanara', 'hanUmat:m')                # हनूमान्: Vālmīki's own spelling (critical edition, DCS)
LORE['mountain-names'] = dict(compound=True, items='udayAcala:m astAcala:m mandarAcala:m aruRAcala:m himAcala:m himAlaya:m himAdri:m govarDana:m mahendra:m fzyamUka:m pAriyAtra:m prasravaRa:m veNkawa:m')
for _p in LOREP:
    if _p['id'] == 'lore:mountain': _p['lists'] = list(_p.get('lists', [])) + ['mountain-names']

FEEDS['kind:plant'] = ['kind:tree', 'kind:flower-or-creeper', 'kind:herb-or-grass']        # the umbrella takes its three classes (R1)

# coordinator's decisions of 16 Dec (round 3): titles
for _p in KIND:
    if _p['id'] == 'kind:trade-or-craft': _p['title'] = 'Name a job or a trade'; _p['gloss'] = 'a job or a trade'
for _p in SYN:
    if _p['id'] == 'syn:epic-hero': _p['title'] = 'Name another name for an epic hero or heroine'

# ==================================================================== round 4 (verification review, review-sa-verify.md)
for _p in SYN:
    if _p['id'] in ('syn:ear', 'syn:tree'): _p['skd'] = []; _p['vcp'] = []          # P0-1 / item 6: the dictionary-synonym route brought Karṇa's names (karṇa) and tree species
    if _p['id'] == 'syn:sacrifice':                                                   # P0-2: the dāna verse (AK 2.7.29-30) is giving, not sacrifice
        _p['heads'] = [h for h in _p['heads'] if h != 'dAnam']; _p['skd'] = [x for x in _p['skd'] if x != 'दानम्']; _p['vcp'] = [x for x in _p['vcp'] if x != 'दाने']
        _p['title'] = 'Name a word for a sacrifice or worship'
    if _p['id'] == 'syn:epic-hero': _p['title'] = 'Name another name for an epic character'
for _p in KIND:
    _t = {'kind:ritual-thing': 'Name a thing or act of worship', 'kind:group': 'Name a word for a group or collection', 'kind:wealth-kind': 'Name a word about money or wealth',
          'kind:land': 'Name a word for land or ground'}.get(_p['id'])
    if _t: _p['title'] = _t
    _c = {'kind:instrument': 'vIRA', 'kind:weapon': 'KaqgaH', 'kind:speech-word': 'BAzA'}.get(_p['id'])
    if _c: _p['chip'] = _c
for _p in LOREP:
    if _p['id'] == 'lore:mountain': _p['chip'] = 'himAlayaH'; _p['lead'] = ['himAlaya']
LABELS.update({'kind:group': 'Groups', 'kind:wealth-kind': 'Money and wealth', 'kind:ritual-thing': 'Worship', 'kind:land': 'Land and ground', 'syn:epic-hero': 'Epic epithets', 'syn:sacrifice': 'Sacrifice, worship'})
# DATA-6: दाशः (fisherman) is a job; a known word, so that it is refused elsewhere as "filed under", not met with "Did you mean दासः?"
DE_EXTRA = {'kind:trade-or-craft': [{'sa': 'दाशः', 'evidence': 'lexicon: dāśa m. "fisherman" (Amarakośa, Apte, DCS, Śabdakalpadruma)'}]}

for _v in VERB:
    if _v['id'] == 'verb:feeling': _v['first'] = list(_v['first']) + ['राग']      # round 4: रञ्ज रागे (रज्यति "is attached, delights")

# ==================================================================== round 5 (v3 cards spec, part A: more meaning cards, 16 Dec)
# New syn / kind / lore cards. Everything Sanskrit here is again a LOOKUP KEY: a card's members are what the sources attest for
# these keys (Amarakośa groups, Monier-Williams first senses and proper-name patterns x DCS name lemmas, Śabdakalpadruma /
# Vācaspatyam definitions, platform words). Hand-keyed list items are queries that 05_catalog.py confirm() must machine-confirm.
# Dictionary keys are written in SLP1 and converted here (no Devanagari typed by hand).
# New selector fields (05_catalog.py, round 5):  domrx / domstrict  a class whose members' FIRST MW sense must name it;
#   subof / subrx  a sub-card: the members of a built class card whose first MW sense (platform word: its gloss) names it;
#   namerx  the name route keeps a DCS name-lemma only when its first bearer is of this kind;  excl  a word on one of these
#   hand-keyed lists enters the card only through the card's own list;  jewelrx  the jewel's first bearer / first MW sense test.
from kosha_lib import slp2deva as _dv
def S5(pid, title, chip, gloss, heads=(), skd=(), vcp=(), kw=None, fam='', famkw=None, ep=()):
    return S(pid, title, chip, gloss, list(heads), list(ep), [], [_dv(x) for x in skd], [_dv(x) for x in vcp], kw, (), fam, True, famkw)
def K5(pid, title, chip, gloss, heads=(), ak=(), mw=(), sb=(), skdg=(), vcpg=(), vt=(), fam='', famkw=None, domrx=None, strict=False, subof=None, subrx=None):
    d = K(pid, title, chip, gloss, list(ak), list(mw), list(sb), [_dv(x) for x in skdg], [], [_dv(x) for x in vcpg], list(vt), (), fam, True, famkw)
    d['heads'] = list(heads); d['domrx'] = domrx; d['domstrict'] = strict
    if subof: d['subof'] = subof; d['subrx'] = subrx; d['domrx'] = d['domrx'] or subrx
    return d
def A5(x):      # the FIRST MW sense begins with the class word (one adjective allowed): 'the mango tree', 'a kind of heron'
    return r'^(?:the |a |an )?(?:(?:kind|species|sort|variety) of |particular |large |small |great |little |wild |white |black |red |yellow |sweet |sour |sacred |Indian )*(?:[\w\'-]+ )?(?:' + x + r')\b'
def L5(pid, title, chip, gloss, **kw):
    d = L(pid, title, chip, gloss, **kw)
    for f in ('skdg', 'vcpg'): d[f] = [_dv(x) for x in d.get(f, [])]
    return d
R5_SYN = [
 # ---- synonym sets with enough true synonyms in the sources (Amarakośa group + MW first senses + dictionary definitions)
 S5('face', 'Name a word for the face', 'muKam', 'the face', ['vadanam'], ['muKam', 'vadanam'], ['muKe', 'vadane'], r'\b(face|mouth)\b', 'muKam vadanam Ananam vaktram Asyam', r'\bface|\bmouth'),
 S5('blood', 'Name a word for blood', 'raktam', 'blood', ['raktam'], ['raktam', 'ruDiram', 'SoRitam'], ['rakte', 'ruDire', 'SoRite'], r'\bblood\b', 'raktam ruDiram SoRitam asfk lohitam kzatajam', r'\bblood'),
 S5('speech', 'Name a word for speech', 'vacanam', 'speech', ['vacanam', 'sarasvatI'], ['vAkyam', 'vacanam', 'vAk', 'vARI'], ['vAkye', 'vacane', 'vAci', 'vARyAm'], r'\b(speech|utterance|words?)\b', 'vacanam vacaH vARI gIH BAzA uktiH vAkyam', r'\bspeech|\bword'),
 S5('dawn', 'Name a word for dawn', 'praBAtam', 'dawn', ['pratyUzaH'], ['praBAtam', 'uzAH'], ['praBAte'], r'\b(dawn|daybreak|morning)\b', 'praBAtam uzAH pratyUzaH viBAtam', r'\bdawn|daybreak|\bmorning'),
 S5('beauty', 'Name a word for beauty', 'SoBA', 'beauty', ['SoBA'], ['SoBA', 'kAntiH', 'sOndaryam'], ['SoBAyAm', 'kAntO', 'sOndarye'], r'\b(beauty|loveliness|charm)\b', 'SoBA kAntiH sOndaryam lAvaRyam CaviH', r'beauty|loveliness|charm'),
 S5('welfare', 'Name a word for welfare or blessing', 'maNgalam', 'welfare', ['SuBam'], ['maNgalam', 'kalyARam', 'SuBam', 'kzemam'], ['maNgale', 'kalyARe', 'SuBe'], r'\b(welfare|auspiciousness|blessing|well-being)\b', 'maNgalam kalyARam SuBam Badram kuSalam kzemam Sivam', r'welfare|auspicious|happiness|prosperity|well-being'),
 S5('deceit', 'Name a word for deceit', 'kapawaH', 'deceit', ['kapawaH'], ['kapawaH', 'CalaH'], ['kapawe', 'Cale'], r'\b(deceit|fraud|trick|deception)\b', 'kapawaH CalaH damBaH vyAjaH kEtavam', r'deceit|fraud|trick|decept'),
 S5('insult', 'Name a word for contempt or insult', 'apamAnaH', 'contempt or insult', ['pariBavaH'], ['apamAnaH', 'tiraskAraH'], ['apamAne', 'tiraskAre'], r'\b(insult|contempt|disrespect|disregard)\b', 'apamAnaH avajYA anAdaraH pariBavaH', r'insult|contempt|disrespect|disregard'),
 S5('blame', 'Name a word for blame', 'nindA', 'blame', ['jugupsA'], ['nindA'], ['nindAyAm'], r'\b(reproach|blame|censure)\b', 'nindA garhA apavAdaH AkzepaH kutsA', r'reproach|blame|censure'),
 S5('strength', 'Name a word for strength', 'balam', 'strength', ['sAmarTyam'], ['balam', 'SaktiH'], ['bale', 'SaktO'], r'\b(strength|power|might)\b', 'balam SaktiH parAkramaH sAmarTyam ojaH vIryam', r'strength|\bpower|\bmight'),
 S5('liberation', 'Name a word for liberation (mokṣa)', 'mokzaH', 'liberation', ['mokzaH'], ['mokzaH', 'muktiH'], ['mokze', 'muktO'], r'\b(liberation|emancipation|beatitude)\b', 'mokzaH muktiH nirvARam kEvalyam apavargaH', r'liberation|emancipation|beatitude'),
 S5('love', 'Name a word for love', 'prema', 'love', ['snehaH'], ['prema', 'snehaH'], ['premRi', 'snehe'], r'\b(love|affection)\b', 'prema snehaH prItiH anurAgaH', r'\blove|affection'),
 S5('pride', 'Name a word for pride', 'garvaH', 'pride', ['madaH'], ['garvaH', 'darpaH', 'ahaNkAraH'], ['garve', 'darpe'], r'\b(pride|arrogance|haughtiness)\b', 'garvaH darpaH madaH aBimAnaH ahaNkAraH', r'\bpride|arrogan|haught'),
 S5('shame', 'Name a word for shame', 'lajjA', 'shame', ['lajjA'], ['lajjA'], ['lajjAyAm'], r'\b(shame|modesty|bashfulness)\b', 'lajjA hrIH trapA vrIqA', r'\bshame|modesty|bashful'),
 S5('food', 'Name a word for food', 'annam', 'food', ['Bojanam', 'sidDAnnam'], ['annam', 'Bojanam', 'AhAraH'], ['anne', 'Bojane', 'AhAre'], r'\b(food|meal|boiled rice)\b', 'annam Bojanam AhAraH odanaH Baktam', r'\bfood|\bmeal|boiled rice'),
 S5('marriage', 'Name a word for marriage', 'vivAhaH', 'marriage', ['vivAhaH'], ['vivAhaH'], ['vivAhe'], r'\b(marriage|wedding)\b', 'vivAhaH pariRayaH udvAhaH pARigrahaRam', r'marriage|wedding'),
 S5('play', 'Name a word for play or sport', 'krIqA', 'play', ['krIqA'], ['krIqA', 'lIlA'], ['krIqAyAm'], r'\b(play|sport|amusement|pastime)\b', 'krIqA lIlA keliH vihAraH', r'\bplay|sport|amusement|pastime'),
 S5('praise', 'Name a word for praise', 'stutiH', 'praise', ['stutiH'], ['stutiH', 'stavaH'], ['stutO', 'stave'], r'\b(praise|eulogy)\b', 'stutiH stavaH stotram praSaMsA', r'\bpraise|eulog'),
 S5('son', 'Name a word for a son', 'putraH', 'a son', ['putraH'], ['putraH'], ['putre'], r'\bson\b', 'putraH sutaH tanayaH AtmajaH sUnuH nandanaH', r'\bson\b'),
 S5('daughter', 'Name a word for a daughter', 'putrI', 'a daughter', ['putrI'], ['putrI', 'kanyA', 'duhitA'], ['putryAm', 'kanyAyAm'], r'\bdaughter\b', 'putrI sutA tanayA duhitA AtmajA', r'\bdaughter'),
 S5('mother', 'Name a word for a mother', 'mAtA', 'a mother', ['jananI'], ['mAtA', 'jananI'], ['mAtari', 'jananyAm'], r'\bmother\b', 'mAtA jananI ambA prasUH janayitrI', r'\bmother'),
 S5('charioteer', 'Name a word for a charioteer', 'sAraTiH', 'a charioteer', ['sAraTiH'], ['sAraTiH', 'sUtaH'], ['sAraTO', 'sUte'], r'\bcharioteer\b', 'sAraTiH sUtaH yantA niyantA', r'charioteer'),
 S5('fisherman', 'Name a word for a fisherman', 'DIvaraH', 'a fisherman', [], ['DIvaraH', 'kEvartaH'], ['DIvare', 'kEvarte'], r'\bfisherman\b', 'DIvaraH kEvartaH dASaH jAlikaH', r'fisherman'),
 S5('goat-or-sheep', 'Name a word for a goat or a sheep', 'ajaH', 'a goat or a sheep', ['ajaH', 'mezaH'], ['ajaH', 'CAgaH', 'mezaH'], ['aje', 'CAge', 'meze'], r'\b(goat|sheep|ram|ewe)\b', 'ajaH CAgaH mezaH uraBraH', r'\bgoat|\bsheep|\bram\b'),
 S5('cloth', 'Name a word for cloth', 'vastram', 'cloth', ['vastram'], ['vastram', 'vasanam'], ['vastre', 'vasane'], r'\b(cloth|garment|clothes)\b', 'vastram vasanam ambaram cElam aMSukam', r'\bcloth|garment'),
 S5('ascetic', 'Name a word for an ascetic', 'tapasvI', 'an ascetic', ['tapasvI', 'saMnyAsI'], ['tapasvI', 'yatiH', 'saMnyAsI'], ['tapasvini', 'yatO', 'saMnyAsini'], r'\b(ascetic|hermit|anchorite|recluse|devotee)\b', 'tapasvI yatiH muniH tApasaH BikzuH', r'ascetic|hermit|anchorite|recluse|devotee'),
 S5('ravana', 'Name Rāvaṇa by any of his names', 'rAvaRaH', 'a name of Rāvaṇa', [], ['rAvaRaH'], ['rAvaRe'], None, 'rAvaRaH daSAnanaH laNkeSaH daSagrIvaH daSakanDaraH', r'Rāvaṇa|Laṅkā|ten heads', ['rAvaRaH']),
 # retried with more keys
 S5('hunter', 'Name a word for a hunter', 'vyADaH', 'a hunter', ['mfgavaDAjIvaH'], ['vyADaH', 'lubDakaH', 'mfgayuH', 'SAkunikaH'], ['vyADe', 'lubDake'], r'\b(hunter|fowler|bird-catcher|huntsman)\b', 'vyADaH lubDakaH mfgayuH SAkunikaH', r'\bhunter|fowler|huntsman'),
 S5('cowherd', 'Name a word for a cowherd', 'gopaH', 'a cowherd', ['gopAlaH'], ['gopaH', 'gopAlaH', 'ABIraH', 'vallavaH'], ['gope', 'gopAle', 'ABIre'], r'\b(cowherd|herdsman|milkman)\b', 'gopaH gopAlaH ABIraH vallavaH', r'cowherd|herdsman'),
 S5('swan', 'Name a word for a swan', 'haMsaH', 'a swan', ['haMsaH'], ['haMsaH', 'marAlaH'], ['haMse'], r'\b(swan|goose|gander|flamingo)\b', 'haMsaH marAlaH cakrANgaH kalahaMsaH rAjahaMsaH', r'\bswan|\bgoose|gander'),
 # ---- natural pairs where one set alone is under the floor (D5)
 S5('hand-or-foot', 'Name a word for a hand or a foot', 'hastaH', 'a hand or a foot', ['hastaH', 'caraRaH'], ['hastaH', 'karaH', 'pARiH', 'pAdaH', 'caraRaH'], ['haste', 'kare', 'pARO', 'pAde', 'caraRe'], r'\b(hand|foot)\b', 'hastaH karaH pARiH pAdaH caraRaH aNGriH', r'\bhand\b|\bfoot\b|\bfeet\b'),
 S5('head-or-hair', 'Name a word for the head or the hair', 'SiraH', 'the head or the hair', ['SiraH', 'keSaH'], ['SiraH', 'mastakam', 'mUrDA', 'keSaH'], ['Sirasi', 'mastake', 'mUrDni', 'keSe'], r'\b(head|hair)\b', 'SiraH mastakam mUrDA SIrzam keSaH kacaH kuntalaH cikuraH', r'\bhead\b|\bhair'),
 S5('milk-or-honey', 'Name a word for milk or honey', 'dugDam', 'milk or honey', ['dugDam', 'puzpamaDuH'], ['dugDam', 'kzIram', 'payaH', 'maDu', 'kzOdram', 'mAkzikam'], ['dugDe', 'kzIre', 'maDuni'], r'\b(milk|honey)\b', 'dugDam kzIram payaH maDu kzOdram mAkzikam', r'\bmilk|\bhoney'),
 S5('dust-or-mud', 'Name a word for dust or mud', 'DUliH', 'dust or mud', ['rajaH', 'kardamaH'], ['DUliH', 'reRuH', 'pAMSuH', 'rajaH', 'paNkaH', 'kardamaH'], ['DUlO', 'reRO', 'paNke', 'kardame'], r'\b(dust|mud|mire)\b', 'DUliH reRuH rajaH pAMSuH paNkaH kardamaH', r'\bdust|\bmud\b|\bmire'),
 S5('stone-or-gem', 'Name a word for a stone or a gem', 'pAzARaH', 'a stone or a gem', ['pAzARaH', 'ratnam'], ['pAzARaH', 'prastaraH', 'SilA', 'ratnam', 'maRiH'], ['pAzARe', 'prastare', 'SilAyAm', 'ratne', 'maRO'], r'\b(stone|rock|gem|jewel)\b', 'pAzARaH SilA prastaraH aSmA upalaH ratnam maRiH', r'\bstone|\brock|\bgem|jewel'),
 S5('teacher-or-pupil', 'Name a word for a teacher or a pupil', 'guruH', 'a teacher or a pupil', ['upADyAyaH', 'AcAryaH', 'SizyaH', 'CAtraH'], ['guruH', 'AcAryaH', 'upADyAyaH', 'SizyaH', 'CAtraH'], ['gurO', 'AcArye', 'Sizye'], r'\b(teacher|preceptor|pupil|student|disciple)\b', 'guruH AcAryaH upADyAyaH SizyaH CAtraH antevAsI', r'teacher|preceptor|pupil|student|disciple'),
 S5('minister-or-envoy', 'Name a word for a minister or an envoy', 'mantrI', 'a minister or an envoy', ['mantrI', 'dUtaH'], ['mantrI', 'sacivaH', 'amAtyaH', 'dUtaH'], ['mantriRi', 'sacive', 'amAtye', 'dUte'], r'\b(minister|counsellor|messenger|envoy)\b', 'mantrI sacivaH amAtyaH dUtaH', r'minister|counsellor|messenger|envoy'),
 S5('merchant-or-farmer', 'Name a word for a merchant or a farmer', 'vaRik', 'a merchant or a farmer', ['vaRik', 'kfzIvalaH'], ['vaRik', 'vARijaH', 'kfzakaH', 'kfzIvalaH'], ['vaRiji', 'kfzake'], r'\b(merchant|trader|farmer|husbandman|ploughman|cultivator)\b', 'vaRik vARijaH sArTavAhaH kfzakaH kfzIvalaH karzakaH', r'merchant|trader|farmer|husbandman|ploughman'),
 S5('leaf-or-flower', 'Name a word for a leaf or a flower', 'puzpam', 'a leaf or a flower', ['patram', 'puzpam'], ['patram', 'parRam', 'puzpam', 'kusumam'], ['patre', 'parRe', 'puzpe', 'kusume'], r'\b(leaf|flower|blossom)\b', 'puzpam kusumam sumanaH prasUnam patram parRam dalam', r'\bleaf|\bflower|blossom'),
 S5('bed-or-seat', 'Name a word for a bed or a seat', 'SayyA', 'a bed or a seat', ['paryaNkaH', 'Asanam'], ['SayyA', 'talpaH', 'paryaNkaH', 'Asanam', 'pIWam'], ['SayyAyAm', 'talpe', 'paryaNke', 'Asane', 'pIWe'], r'\b(bed|couch|seat|stool)\b', 'SayyA talpaH paryaNkaH maYcaH Asanam pIWam', r'\bbed\b|\bcouch|\bseat\b|\bstool'),
 S5('cave-or-hole', 'Name a word for a cave or a hole', 'guhA', 'a cave or a hole', ['giribilam', 'bilam'], ['guhA', 'kandaraH', 'bilam', 'Cidram'], ['guhAyAm', 'kandare', 'bile', 'Cidre'], r'\b(cave|cavern|hole|hollow|pit)\b', 'guhA gahvaram kandaraH bilam Cidram', r'\bcave|cavern|\bhole|hollow'),
 S5('hunger-or-thirst', 'Name a word for hunger or thirst', 'kzuDA', 'hunger or thirst', ['buBukzA', 'pipAsA'], ['kzuDA', 'buBukzA', 'pipAsA', 'tfzRA'], ['kzuDAyAm', 'buBukzAyAm', 'pipAsAyAm'], r'\b(hunger|thirst)\b', 'kzuDA buBukzA pipAsA tfzRA udanyA', r'\bhunger|\bthirst'),
 # ---- batch 3
 S5('white', 'Name a word for white', 'SvetaH', 'white', ['SuklavarRaH'], ['SvetaH', 'SuklaH', 'DavalaH'], ['Svete', 'Sukle', 'Davale'], r'\bwhite\b', 'SvetaH SuklaH DavalaH sitaH gOraH pARquraH', r'\bwhite'),
 S5('gift', 'Name a word for a gift', 'dAnam', 'a gift', ['dAnam'], ['dAnam', 'upahAraH'], ['dAne', 'upahAre'], r'\b(gift|present|donation)\b', 'dAnam upahAraH upAyanam prABftam dattiH', r'\bgift|\bpresent|donation'),
 S5('birth', 'Name a word for birth', 'janma', 'birth', ['jananam'], ['janma', 'jananam', 'utpattiH'], ['janmani', 'janane', 'utpattO'], r'\bbirth\b', 'janma jananam utpattiH udBavaH janiH', r'\bbirth'),
 S5('actor', 'Name a word for an actor or dancer', 'nawaH', 'an actor or a dancer', ['nawaH'], ['nawaH', 'SElUzaH', 'nartakaH'], ['nawe', 'nartake'], r'\b(actor|dancer|mime|player)\b', 'nawaH nartakaH SElUzaH BarataH', r'\bactor|dancer|mime'),
]
R5_KIND = [
 K5('fish', 'Name a fish', 'matsyaH', 'a fish', heads=['matsyaH'], mw=['fish'], sb=['fish'], skdg=['matsya'], vcpg=['matsyaBede'], fam='matsyaH mInaH JazaH rohitaH SaParI SakulaH pAWInaH madguraH timiH timiNgilaH', famkw=r'\bfish', domrx=r'\bfish'),
 K5('deer', 'Name a deer or an antelope', 'mfgaH', 'a deer or an antelope', heads=['mfgaBedaH', 'hariRaH'], skdg=['mfga'], vcpg=['mfgaBede'], fam='mfgaH hariRaH kuraNgaH sAraNgaH eRaH kfzRasAraH ruruH SambaraH pfzataH nyaNkuH', famkw=r'deer|antelope|stag|\bdoe\b|gazelle', domrx=r'deer|antelope|stag|\bdoe\b|gazelle|musk|hart|fawn'),
 K5('grain', 'Name a grain or a pulse', 'DAnyam', 'a grain or a pulse', heads=['DAnyam', 'vrIhiH', 'yavaH', 'goDumaH', 'caRakaH', 'reRukaH', 'kodravaH', 'masUraH', 'sarzapaH', 'SyAmAkAditfRaDAnyAni', 'kalamazazwikAdyAH'], mw=['grain'], skdg=['DAnya'], vcpg=['DAnyaBede'], fam='DAnyam vrIhiH yavaH goDUmaH tilaH mudgaH mAzaH caRakaH SAliH masUraH kalAyaH kulatTaH taRqulaH', famkw=r'grain|rice|corn|pulse|bean|barley|wheat|millet|\bpea|lentil|sesam|seed', domrx=r'grain|rice|corn|pulse|bean|barley|wheat|millet|\bpeas?\b|lentil|sesam|seed|vetch|gram\b|panic|kind of (corn|pulse)'),
 K5('vegetable', 'Name a vegetable', 'SAkam', 'a vegetable', skdg=['SAka'], vcpg=['SAkaBede'], fam='SAkam kUzmARqaH alAbuH vArtAkI paTolaH mUlakam kAravellaH', famkw=r'vegetable|pot-herb|gourd|cucumber|radish|potherb', domrx=r'vegetable|pot-?herb|gourd|cucumber|radish|plant|herb|creeper|root|bulb|onion|garlic|spinach'),
 K5('fruit', 'Name a fruit', 'Palam', 'a fruit', ak=['fruits'], skdg=['Pala'], vcpg=['PalaBede'], fam='Amram kadalIPalam drAkzA dAqimam panasaH badaram jambUH kapitTam bilvam Amalakam nArikelaH', famkw=r'fruit|mango|grape|plantain|banana|pomegranate|jujube', domrx=r'fruit|berry|mango|grape|plantain|banana|pomegranate|jujube|citron|lime|orange|melon|date|fig|nut|tree|plant'),
 K5('spice', 'Name a spice', 'marIcam', 'a spice', heads=['pippalI', 'SuRWI', 'Ardrakam', 'jIrakaH', 'hiNguvfkzaniryAsaH', 'haridrA', 'elA', 'lavaNgam', 'sarzapaH', 'DAnyakam'], fam='marIcam pippalI SuRWI Ardrakam jIrakaH hiNgu haridrA elA lavaNgam sarzapaH DAnyakam', famkw=r'pepper|ginger|cumin|asa-?f[oe]etida|turmeric|cardamom|clove|mustard|coriander|spice', domrx=r'pepper|ginger|cumin|asa-?f[oe]etida|turmeric|cardamom|clove|mustard|coriander|spice|condiment|seed'),
 K5('poison', 'Name a poison', 'vizam', 'a poison', heads=['vizam', 'sTAvaravizaBedAH'], skdg=['viza'], vcpg=['vizaBede'], fam='vizam garalam hAlAhalam kAlakUwaH vatsanABaH', famkw=r'poison|venom', domrx=r'poison|venom|toxic'),
 K5('vessel', 'Name a vessel or a pot', 'pAtram', 'a vessel', heads=['GawaH', 'sTAlI', 'galantikA', 'mahAkumBaH', 'kamaRqaluH', 'pAnapAtram', 'madyapAtram', 'yajYapAtram', 'pAtraBedaH', 'BarjanapAtram', 'manTanapAtram', 'pAtram', 'suvarRajalapAtram', 'pizwapAkopayogI_pAtram', 'carmanirmitatElaGftAdipAtram', 'alpatElaGftAdipAtram'], fam='pAtram GawaH kalaSaH kumBaH sTAlI cazakaH kawAhaH kamaRqaluH BARqam', famkw=r'vessel|\bpot\b|\bjar\b|pitcher|cup|bowl|dish|pan\b|ewer|ladle', domrx=r'vessel|\bpot\b|\bjar\b|pitcher|cup|bowl|dish|\bpan\b|ewer|ladle|goblet|basin|receptacle|boiler|churn'),
 K5('house-part', 'Name a part of a house', 'dvAram', 'a part of a house', heads=['BittiH', 'jAlakam', 'dehalI', 'prANgaRam', 'dvAram', 'dvArabAhyaBAgam', 'CAdanam', 'CAdanArTavakradAruH', 'gfhAcCAdanapawalaprAntaBAgaH', 'gfhaprAntasTapakzisTAnam', 'prANgaRasTopaveSasTAnam', 'kavAwabanDanakAzWam', 'sODAdyArohaRamArgaH', 'kAzwAdikftAvarohaRamArgaH', 'trIRidvArAdbahirvartamAnaH_prakozwakaH', 'guptadvAram', 'pArSvadvAram', 'gfhamaDyaBAgaH', 'yazwikAkaRwakAdiracitavezwanam'], fam='dvAram kapAwaH vAtAyanam BittiH sopAnam prakozWaH aNgaRam stamBaH gavAkzaH', famkw=r'door|window|wall|stair|step|room|court|pillar|roof|threshold|terrace|balcony'),
 # ---- sub-cards of a class card (its members whose first MW sense names the narrower class)
 K5('drum', 'Name a kind of drum', 'mfdaNgaH', 'a drum', subof='kind:instrument', subrx=r'drum|tabor|tambour|kettle', fam='mfdaNgaH dunduBiH BerI QakkA pawahaH qamaruH murajaH', famkw=r'drum|tabor'),
 # ---- round-3 halves that pass the floors on their own (the union stays: D5); the halves' own selectors
 K5('flower', 'Name a flower', 'puzpam', 'a flower', ak=['flowers'], mw=['flower'], skdg=['puzpa'], vcpg=['puzpaBede'], vt=[('nature', r'\b(flower|jasmine|rose|lotus|blossom)\b')], fam='mallikA jAtI mAlatI yUTikA campakaH kundam kumudam SePAlikA ketakI japA', famkw=r'flower|jasmine|lotus|Jasminum|Michelia|Pandanus|rose'),
 K5('insect', 'Name an insect or a worm', 'kIwaH', 'an insect or a worm', ak=['insects'], mw=['insect'], sb=['insect'], skdg=['kIwa'], vcpg=['kIwaBede'], fam='kIwaH maSakaH makzikA pipIlikA BramaraH SalaBaH lUtA kfmiH', famkw=r'insect|\bbee\b|\bfly\b|mosquito|\bant\b|spider|locust|moth|worm', domrx=r'insect|\bbee|\bfly\b|flies|mosquito|\bants?\b|spider|locust|moth|butterfly|beetle|worm|louse|lice|grasshopper|cricket|fire-?fly|wasp|hornet|gnat|leech|caterpillar|\bbug|termite|centipede|grub|maggot|cochineal|Coccinella', strict=True),
 K5('grass', 'Name a grass or a reed', 'tfRam', 'a grass', ak=['grasses'], mw=['grass'], skdg=['tfRa'], vcpg=['tfRaBede'], vt=[('nature', r'\b(grass|bamboo|reed)\b')], fam='darBaH kuSaH dUrvA SaraH vaMSaH kASaH muYjaH', famkw=r'grass|reed|bamboo', domrx=r'grass|reed|bamboo|\brush|cane|sedge|straw|Saccharum|Panicum|Poa\b|Cyperus|Andropogon|Eleusine|Imperata|Typha|Arundo|Bambusa|Calamus|Kuśa|Darbha|Dūrvā', strict=True),
 # ---- sub-cards (anchored: the FIRST MW sense must begin with the class word)
 K5('water-bird', 'Name a water bird', 'haMsaH', 'a water bird', subof='kind:bird', subrx=A5(r'goose|swan|duck|heron|crane|water-bird|aquatic bird|flamingo|stork|kingfisher|pelican|diver-bird|diver|gull|sheldrake|cormorant|lap-wing|Cakravāka|ruddy goose'), fam='haMsaH bakaH sArasaH cakravAkaH rAjahaMsaH kalahaMsaH', famkw=r'goose|swan|duck|heron|crane|Cakravāka'),
 K5('metal', 'Name a metal', 'loham', 'a metal', heads=['suvarRam', 'lohaH', 'tAmram', 'rajatam', 'pittalam', 'sIsakam', 'vaNgam', 'pAradaH'], skdg=['DAtu'], vcpg=['DAtuBede'], fam='suvarRam rajatam tAmram loham lohaH sIsakam vaNgam pittalam kAMsyam pAradaH', famkw=r'gold|silver|copper|iron|lead|tin|brass|bell-metal|mercury|quicksilver|metal', domrx=A5(r'gold|silver|copper|iron|lead|tin|brass|bronze|bell-metal|zinc|steel|mercury|quicksilver|metal|steel')),
 K5('gem', 'Name a gem or a precious stone', 'ratnam', 'a gem', subof='kind:gem-or-metal', subrx=A5(r"gem|jewel|precious stone|pearl|ruby|emerald|sapphire|diamond|coral|crystal|beryl|topaz|lapis lazuli|cat's-eye|onyx|amethyst"), skdg=['maRi', 'ratna', 'uparatna'], vcpg=['maRiBede', 'ratnaBede'], fam='ratnam maRiH mOktikam pravAlaH vajram marakatam nIlaH mARikyam hIrakaH vEdUryam padmarAgaH', famkw=r'pearl|sapphire|gem|ruby|diamond|emerald|coral|beryl|cat'),
 K5('drink', 'Name a drink', 'jalam', 'a drink', ak=['drinks'], fam='jalam dugDam kzIram takram pAnIyam peyam rasaH madyam surA', famkw=r'drink|beverage|liquor|milk|buttermilk|juice|water'),
 K5('fruit-tree', 'Name a fruit tree', 'AmraH', 'a fruit tree', subof='kind:tree', subrx=A5(r'mango|jujube|citron|lime|lemon|orange|date|date-palm|palm|palmyra|cocoa-nut|coco-nut|jack|bread-fruit|plantain|banana|pomegranate|wood-apple|myrobalan|tamarind|rose-apple|grape|fruit-tree') + r'|^the (?:tree )?(?:Feronia|Aegle|Mangifera|Artocarpus|Zizyphus|Eugenia|Phoenix|Borassus|Cocos|Punica|Citrus|Tamarindus|Emblica|Terminalia)', fam='AmraH panasaH jambUH badarI kapitTaH bilvaH tAlaH nArikelaH KarjUraH dAqimaH', famkw=r'mango|jack|rose-apple|jujube|wood-apple|palm|coco|date|pomegranate|fruit'),
 K5('bird-of-prey', 'Name a bird of prey', 'gfDraH', 'a bird of prey', subof='kind:bird', subrx=A5(r'vulture|eagle|hawk|falcon|kite|owl|osprey|bird of prey'), fam='gfDraH SyenaH ulUkaH BAsaH kuraraH', famkw=r'vulture|eagle|hawk|falcon|kite|owl|osprey'),
 K5('tool', 'Name a tool or an implement', 'CurikA', 'a tool', subof='kind:household', subrx=A5(r'axe|hatchet|hammer|chisel|saw|plough|ploughshare|sickle|spade|hoe|knife|needle|pestle|mortar|sieve|broom|razor|scissors|tongs|goad|whip|lever|winnowing-basket'), fam='CurikA kartarI sUcI musalaH halam lANgalam dAtram kuWAraH', famkw=r'knife|scissors|needle|pestle|plough|sickle|axe|hatchet'),
 K5('wild-beast', 'Name a wild beast', 'siMhaH', 'a wild beast', subof='kind:animal', subrx=A5(r'lion|tiger|leopard|panther|bear|wolf|jackal|hyena|rhinoceros|wild dog|wild boar|boar|hog'), fam='siMhaH vyAGraH BallUkaH vfkaH SfgAlaH varAhaH', famkw=r'lion|tiger|leopard|bear|wolf|jackal|boar'),
 K5('domestic-animal', 'Name a domestic animal', 'gOH', 'a domestic animal', subof='kind:animal', subrx=A5(r'cow|bull|ox|horse|mare|stallion|ass|donkey|mule|camel|goat|sheep|ram|ewe|buffalo|dog|bitch|cat|calf|heifer'), fam='gOH DenuH vfzaBaH aSvaH ajaH mezaH mahizaH uzwraH garDaBaH SunakaH mArjAraH', famkw=r'\bcow|\bbull|horse|goat|sheep|buffalo|camel|donkey|\bass\b|\bdog|\bcat\b'),
 K5('face-part', 'Name a part of the face or head', 'muKam', 'a part of the face', subof='kind:body-part', subrx=A5(r'face|cheek|chin|lip|tooth|teeth|tongue|nose|nostril|eye|eyebrow|brow|forehead|temple|ear|mouth|jaw|palate|gum|head|skull'), fam='muKam netram karRaH nAsikA ozWaH dantaH jihvA kapolaH lalAwam BrUH', famkw=r'\bface|cheek|\blip|tooth|tongue|\bnose|\beye|brow|forehead|\bear\b|mouth'),
 K5('limb-part', 'Name a part of a limb (arm, hand, leg, foot)', 'hastaH', 'a part of a limb', subof='kind:body-part', subrx=A5(r'arm|hand|finger|thumb|nail|wrist|elbow|palm|leg|foot|toe|knee|thigh|ankle|heel|shin|shoulder|fore-arm'), fam='hastaH pAdaH bAhuH aNguliH aNguzWaH naKaH skanDaH jAnu UruH', famkw=r'\bhand|\bfoot|\barm\b|finger|thumb|\bnail|shoulder|knee|thigh'),
]
LORE.update({
 'asura': dict(kw=r'Asura|Daitya|Dānava|demon', items='hiraRyakaSipu:m hiraRyAkza:m prahlAda:m bali:m virocana:m mahiza:m mahizAsura:m vftra:m namuci:m Sambara:m bARa:m maDu:m kEwaBa:m tAraka:m SumBa:m niSumBa:m caRqa:m muRqa:m anDaka:m jalanDara:m pUtanA:f naraka:m rAhu:m vAtApi:m ilvala:m maya:m kAlanemi:m DunDu:m hayagrIva:m keSin:m arizwa:m aGa:m baka:m Denuka:m tfRAvarta:m pralamba:m mura:m sunda:m upasunda:m vipracitti:m puloman:m svarBAnu:m SaNKacUqa:m'),
 'king': dict(kw=r'king|prince|monarch|sovereign|ruler', items='ikzvAku:m mAnDAtf:m hariScandra:m sagara:m dilIpa:m BagIraTa:m raGu:m aja:m daSaraTa:m triSaNku:m KawvANga:m ambarIza:m anaraRya:m kakutsTa:m nimi:m janaka:m purUravas:m nahuza:m yayAti:m puru:m yadu:m duzyanta:m Barata:m kuru:m SaMtanu:m pratIpa:m vicitravIrya:m pARqu:m DftarAzwra:m parIkzit:m janamejaya:m nala:m Sibi:m mucukunda:m kArtavIrya:m ftuparRa:m rantideva:m vikramAditya:m Boja:m candragupta:m aSoka:m'),
 'tirtha': dict(kw=r'Tīrtha|pilgrimage|sacred|holy|bathing-place|town|city|place', items='prayAga:m kASI:f vArARasI:f gayA:f puzkara:n praBAsa:n gaNgAdvAra:n kedAra:m maTurA:f kAYcI:f pfTUdaka:n kanaKala:n arbuda:m SAlagrAma:m puruzottama:m setu:m ayoDyA:f dvArakA:f dvAravatI:f kurukzetra:n badarikASrama:m vfndAvana:n avantikA:f haridvAra:n samantapaYcaka:n'),
 'janapada': dict(kw=r'country|people|tribe|kingdom|region|district|inhabitant', items='paYcAla:m magaDa:m videha:m kosala:m gAnDAra:m matsya:m aNga:m vaNga:m kaliNga:m cedi:m vidarBa:m sinDu:m madra:m avanti:m trigarta:m sOvIra:m kAmboja:m kekaya:m SUrasena:m daSArRa:m puRqra:m suhma:m kuntala:m kerala:m cola:m pARqya:m draviqa:m kASi:m kuru:m nizaDa:m vatsa:m kunti:m kArUza:m Anarta:m surAzwra:m AnDra:m utkala:m kAmarUpa:m mAlava:m aSmaka:m kaSmIra:m vfji:m'),
 'epic-city': dict(kw=r'town|city|capital|residence', items='ayoDyA:f laNkA:f hastinApura:n hAstinapura:n miTilA:f dvArakA:f dvAravatI:f indraprasTa:n maTurA:f kizkinDA:f kASI:f vArARasI:f ujjayinI:f girivraja:m campA:f mAhizmatI:f kOSAmbI:f upaplavya:n virAwanagara:n ekacakrA:f vAraRAvata:n SfNgaverapura:n prAgjyotiza:n amarAvatI:f alakA:f BogavatI:f kuSasTalI:f rAjagfha:n'),
 'vedic-deity': dict(kw=r'god|goddess|deity|Āditya|Marut|personif|genius|divine', items='indra:m agni:m soma:m varuRa:m mitra:m aryaman:m Baga:m aMSa:m dakza:m savitf:m pUzan:m sUrya:m uzas:f aditi:f rudra:m marut:m aSvin:m vAyu:m vAta:m parjanya:m tvazwf:m bfhaspati:m brahmaRaspati:m vizRu:m yama:m pfTivI:f sarasvatI:f vAc:f fBu:m mAtariSvan:m prajApati:m viSvakarman:m indrARI:f agnAyI:f iqA:f BAratI:f sinIvAlI:f rAkA:f kuhU:f anumati:f vivasvat:m Aditya:m trita:m vena:m'),
 'goddess': dict(kw=r'goddess|wife of|consort|Durgā|Lakṣmī|Pārvatī|Devī|deity|Śakti|Mātṛ', items='lakzmI:f pArvatI:f durgA:f kAlI:f sarasvatI:f gaNgA:f yamunA:f uzas:f aditi:f pfTivI:f SacI:f rati:f svAhA:f sAvitrI:f gAyatrI:f umA:f SrI:f nirfti:f ambikA:f BavAnI:f cAmuRqA:f caRqikA:f rADA:f aparRA:f gOrI:f indrARI:f saMjYA:f annapUrRA:f kAmAkzI:f mInAkzI:f lalitA:f kOSikI:f kAtyAyanI:f SAkamBarI:f BuvaneSvarI:f maheSvarI:f vEzRavI:f brAhmI:f vArAhI:f kOmArI:f tArA:f mahAgOrI:f'),
 'epic-woman': dict(epic='RM', items='sItA:f drOpadI:f kuntI:f gAnDArI:f damayantI:f sAvitrI:f SakuntalA:f tArA:f mandodarI:f UrmilA:f suBadrA:f rukmiRI:f satyaBAmA:f uttarA:f hiqimbA:f ulUpI:f citrANgadA:f mAdrI:f kEkeyI:f kOsalyA:f sumitrA:f SabarI:f anasUyA:f arunDatI:f lopAmudrA:f devayAnI:f SarmizWA:f satyavatI:f ambA:f ambikA:f ambAlikA:f SUrpaRaKA:f trijawA:f manTarA:f rumA:f aYjanA:f SAntA:f mARqavI:f SrutakIrti:f kEkasI:f surasA:f siMhikA:f devakI:f duHSalA:f'),
 'purana': dict(closed=True, items='brahmapurARa:n padmapurARa:n vizRupurARa:n SivapurARa:n vAyupurARa:n BAgavatapurARa:n BAgavata:n nAradapurARa:n nAradIyapurARa:n mArkaRqeyapurARa:n agnipurARa:n BavizyapurARa:n brahmavEvartapurARa:n liNgapurARa:n varAhapurARa:n vArAhapurARa:n skandapurARa:n vAmanapurARa:n kUrmapurARa:n matsyapurARa:n garuqapurARa:n brahmARqapurARa:n kAlikApurARa:n narasiMhapurARa:n sAmbapurARa:n kalkipurARa:n gaReSapurARa:n sOrapurARa:n'),
 'poet': dict(kw=r'poet|author|grammarian|lexicographer|dramatist|philosopher|astronomer|physician|composer|commentator|teacher|sage|Ṛṣi', items='vAlmIki:m vyAsa:m kAlidAsa:m BAsa:m BavaBUti:m bARa:m BAravi:m mAGa:m daRqin:m SrIharza:m jayadeva:m Bartfhari:m aSvaGoza:m SUdraka:m viSAKadatta:m bilhaRa:m kalhaRa:m somadeva:m vizRuSarman:m rAjaSeKara:m mammawa:m AnandavarDana:m aBinavagupta:m pARini:m pataYjali:m kAtyAyana:m cARakya:m kOwilya:m SaNkara:m SaNkarAcArya:m rAmAnuja:m AryaBawa:m varAhamihira:m BAskara:m brahmagupta:m caraka:m suSruta:m vAgBawa:m amarasiMha:m halAyuDa:m yAska:m piNgala:m jEmini:m kaRAda:m bAdarAyaRa:m vAtsyAyana:m nAgArjuna:m DarmakIrti:m kzemendra:m vararuci:m vedavyAsa:m Barata:m kapila:m gOtama:m'),
 'kavya': dict(kw=r'poem|drama|play|work|tale|stories|treatise|collection|comedy|epic|Kāvya|lexicon|grammar', items='raGuvaMSa:m kumArasamBava:m meGadUta:m SAkuntala:n mAlavikAgnimitra:n vikramorvaSI:f ftusaMhAra:m kirAtArjunIya:n SiSupAlavaDa:m BawwikAvya:n mudrArAkzasa:n uttararAmacarita:n mAlatImADava:n harzacarita:n gItagovinda:n paYcatantra:n hitopadeSa:m kaTAsaritsAgara:m nAwyaSAstra:n azwADyAyI:f BagavadgItA:f vetAlapaYcaviMSati:f Sukasaptati:f ratnAvalI:f nAgAnanda:n kAdambarI:f daSakumAracarita:n rAjataraNgiRI:f amarakoSa:m arTaSAstra:n mahABAzya:n yogasUtra:n manusmfti:f nItiSataka:n bfhatsaMhitA:f'),
 'vidya': dict(kw=r'system|school|philosoph|science|book|law|doctrine|Vedāṅga|Upaveda|knowledge|art of|treatise|study|Veda|logic|grammar|astronomy|medicine', items='sAMKya:n yoga:m nyAya:m vESezika:n mImAMsA:f vedAnta:m lokAyata:n SikzA:f kalpa:m vyAkaraRa:n nirukta:n Candas:n jyotiza:n Ayurveda:m Danurveda:m gAnDarvaveda:m nItiSAstra:n SilpaSAstra:n vAstuvidyA:f gaRita:n AnvIkzikI:f daRqanIti:f saNgIta:n nAwyaSAstra:n arTaSAstra:n DarmaSAstra:n tarka:m'),
 'graha': dict(kw=r'planet|Mars|Mercury|Jupiter|Venus|Saturn|Rāhu|Ketu|sun|moon|node|eclipse', items='sUrya:m candra:m maNgala:m buDa:m bfhaspati:m Sukra:m Sani:m SanEScara:m rAhu:m ketu:m aNgAraka:m kuja:m BOma:m guru:m jIva:m soma:m ravi:m BAskara:m Aditya:m arka:m BAnu:m divAkara:m SaSin:m indu:m candramas:m'),
 'yajna': dict(kw=r'sacrifice|ceremony|rite|oblation|Soma|offering|libation|observance', items='aSvameDa:m rAjasUya:m vAjapeya:m agnizwoma:m agnihotra:n jyotizwoma:m somayAga:m sarpasatra:n cAturmAsya:n sOtrAmaRI:f viSvajit:m pravargya:m atirAtra:m ukTya:m zoqaSin:m aptoryAma:m darSa:m pOrRamAsa:m piRqapitfyajYa:m garBADAna:n puMsavana:n jAtakarman:n nAmakaraRa:n annaprASana:n cUqAkaraRa:n upanayana:n samAvartana:n antyezwi:f SrAdDa:n keSAnta:m godAna:n putrakAmezwi:f'),
 'naraka': dict(kw=r'hell|Naraka|infernal|region', items='tAmisra:m anDatAmisra:m rOrava:m mahArOrava:m kumBIpAka:m kAlasUtra:n asipatravana:n avIci:m vEtaraRI:f sUkaramuKa:n anDakUpa:m taptakumBa:m lAlABakza:m sArameyAdana:n ayaHpAna:n kzArakardama:m pUyoda:m saMdaMSa:m SAlmalI:f mahAjvAla:m'),
 'krishna-story': dict(epic='BHV', kw=r'Kṛṣṇa|Bala-?rāma|Kaṃsa|Yādava|Vṛṣṇi|Gopī|Vraja|Nanda|Vasudeva|Devakī|Dvārakā|Yadu', items='kfzRa:m yaSodA:f nanda:m devakI:f vasudeva:m kaMsa:m pUtanA:f rukmiRI:f satyaBAmA:f pradyumna:m anirudDa:m uzA:f SiSupAla:m jarAsanDa:m kAliya:m keSin:m cARUra:m kuvalayApIqa:m sAndIpani:m rohiRI:f ugrasena:m kftavarman:m akrUra:m udDava:m sAmba:m SamBara:m Sambara:m BIzmaka:m rukmin:m SataDanvan:m satrAjit:m jAmbavatI:f'),
 'tithi': dict(closed=True, items='pratipad:f pratipadA:f dvitIyA:f tftIyA:f caturTI:f paYcamI:f zazWI:f saptamI:f azwamI:f navamI:f daSamI:f ekAdaSI:f dvAdaSI:f trayodaSI:f caturdaSI:f pUrRimA:f pOrRamAsI:f amAvAsyA:f amAvasyA:f darSa:m rAkA:f kuhU:f sinIvAlI:f anumati:f paYcadaSI:f pakzati:f'),
 'metre': dict(kw=r'metre|metrical', items='gAyatrI:f uzRih:f anuzwuB:f bfhatI:f paNkti:f trizwuB:f jagatI:f virAj:f atijagatI:f SakvarI:f indravajrA:f upendravajrA:f upajAti:f vaMSasTa:n vasantatilakA:f mAlinI:f mandAkrAntA:f SiKariRI:f SArdUlavikrIqita:n sragDarA:f pfTvI:f hariRI:f drutavilambita:n BujaNgaprayAta:n towaka:n raTodDatA:f svAgatA:f AryA:f gIti:f Sloka:m puzpitAgrA:f pramitAkzarA:f praharziRI:f rucirA:f doDaka:n mattamayUra:n vEtAlIya:n OpacCandasika:n SAlinI:f sragviRI:f viyoginI:f indravaMSA:f'),
 'raga': dict(kw=r'Rāga|Rāgiṇī|musical mode|melody|mode', items='BErava:m BEravI:f mAlava:m mAlakOSa:m SrI:f vasanta:m hindola:m meGa:m dIpaka:m toqI:f kedAra:m kalyARa:m deSa:m mallAra:m BUpAlI:f kAmoda:m deSAkzI:f gurjarI:f lalita:m velAvalI:f nawanArAyaRa:m'),
 'dikpala': dict(closed=True, items='indra:m vahni:m agni:m pitfpati:m yama:m nErfta:m nirfti:f varuRa:m marut:m vAyu:m kubera:m ISa:m ISAna:m ErAvata:m puRqarIka:m vAmana:m kumuda:m aYjana:m puzpadanta:m sArvaBOma:m supratIka:m'),      # AK 1.3.2-4: the eight lords of the quarters and the eight elephants
 'weekday': dict(kw=r'day|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|week', items='BAnuvAra:m BfguvAra:m ravidina:n ravivAra:m AdityavAra:m somavAra:m candravAra:m maNgalavAra:m BOmavAra:m buDavAra:m guruvAra:m bfhaspativAra:m SukravAra:m SanivAra:m SanEScaravAra:m ravivAsara:m somavAsara:m maNgalavAsara:m buDavAsara:m guruvAsara:m SukravAsara:m SanivAsara:m'),
 'aditya12': dict(closed=True, gloss='an Āditya', items='DAtf:m mitra:m aryaman:m Sakra:m indra:m varuRa:m aMSa:m Baga:m vivasvat:m pUzan:m savitf:m tvazwf:m vizRu:m'),      # round 6 (P1-5): MBh 1.59.15, the twelve sons of Aditi
 'vasu8': dict(kw=r'Vasu', gloss='a Vasu', items='Dara:m Druva:m soma:m anila:m anala:m pratyUza:m praBAsa:m'),
 'rudra11': dict(kw=r'Rudra', gloss='a Rudra', items='aja:m ahirbuDnya:m virUpAkza:m rEvata:m hara:m bahurUpa:m tryambaka:m sureSvara:m sAvitra:m jayanta:m pinAkin:m aparAjita:m mfgavyADa:m kapAlin:m Sarva:m'),
 'divine-animal': dict(kw=r'horse|elephant|cow|bull|bird|serpent|snake|vulture|steed|Nāga|Garuḍa|Śiva|Indra|wish|monkey', items='ErAvata:m uccEHSravas:m kAmaDenu:f nandinI:f nandin:m garuqa:m jawAyu:m sampAti:m aruRa:m Seza:m vAsuki:m takzaka:m kAliya:m supratIka:m puRqarIka:m kapilA:f SabalA:f ananta:m suraBi:f karkowaka:m'),
 'ramayana-place': dict(epic='R', kw=r'town|city|capital|country|people|kingdom|district|forest|grove|mountain|hermitage|lake|river|residence|place', items='ayoDyA:f laNkA:f kizkinDA:f miTilA:f citrakUwa:m daRqaka:m daRqakAraRya:n paYcavawI:f janasTAna:n pampA:f nandigrAma:m SfNgaverapura:n aSokavanikA:f fzyamUka:m prasravaRa:m mahendra:m kosala:m videha:m kekaya:m girivraja:m sarayU:f tamasA:f godAvarI:f mandAkinI:f trikUwa:m suvela:m malaya:m vinDya:m saMkASyA:f maDuvana:n'),
 'mahabharata-place': dict(epic='M', kw=r'town|city|capital|country|people|kingdom|district|forest|grove|mountain|hermitage|lake|river|residence|place|Tīrtha', items='hastinApura:n hAstinapura:n indraprasTa:n kurukzetra:n dvArakA:f dvAravatI:f maTurA:f upaplavya:n vAraRAvata:n ekacakrA:f KARqava:n kAmyaka:n dvEtavana:n paYcAla:m matsya:m gAnDAra:m magaDa:m girivraja:m cedi:m vidarBa:m madra:m praBAsa:n nEmiza:n kASi:m aNga:m kaliNga:m trigarta:m kurujANgala:n prAgjyotiza:n maRipura:n'),
 'pandava5': dict(closed=True, items='yuDizWira:m DarmarAja:m ajAtaSatru:m BIma:m BImasena:m vfkodara:m arjuna:m pArTa:m DanaYjaya:m PAlguna:m Palguna:m guqAkeSa:m jizRu:m savyasAcin:m kirIwin:m nakula:m sahadeva:m kOnteya:m mAdreya:m bIBatsu:m Darmaputra:m'),      # curated/closed-lists.json pandava (5 + their best-known names) + sons of Kuntī / Mādrī
 'kaurava100': dict(closed=True, items='duryoDana:m suyoDana:m duHSAsana:m duHsaha:m duHSala:m jalasanDa:m sama:m saha:m vinda:m anuvinda:m durDarza:m subAhu:m durmarzaRa:m durmuKa:m duzkarRa:m viviMSati:m vikarRa:m Sala:m sulocana:m citra:m upacitra:m citrAkza:m cArucitra:m durmada:m UrRanABa:m citrasena:m citrANga:m yuyutsu:m duHSalA:f'),      # curated/closed-lists.json kaurava (the Mahābhārata's list of Dhṛtarāṣṭra's sons) + Duḥśalā
})
R5_LISTS = ['pandava5', 'kaurava100', 'aditya12', 'vasu8', 'rudra11', 'divine-animal', 'dikpala', 'weekday', 'ramayana-place', 'mahabharata-place', 'asura', 'king', 'tirtha', 'janapada', 'epic-city', 'vedic-deity', 'goddess', 'epic-woman', 'purana', 'poet', 'kavya', 'vidya', 'graha', 'yajna', 'naraka', 'krishna-story', 'tithi', 'metre', 'raga']
for _n in R5_LISTS: LORE[_n]['r5'] = True      # round 5 lists do not change the ranks in older cards (05_catalog.py LOREK)
R5_LORE = [
 L5('asura', 'Name an asura (a demon of myth)', 'hiraRyakaSipuH', 'an asura', lists=['asura'], names=[('asura', 'RMHBV')], skdg=['asura', 'dEtya'], vcpg=['asuraBede', 'dAnavaBede', 'dEtyaBede'], namerx=r'Asura|Daitya|Dānava|demon', jewelrx=r'Asura|Daitya|Dānava|demon', excl=['vanara-rakshasa', 'vanara', 'rakshasa', 'ramayana', 'mbh', 'deity', 'sage', 'king', 'naga', 'apsaras']),
 L5('king', 'Name a king of legend', 'daSaraTaH', 'a king of legend', lists=['king'], names=[('king', 'RMHBV')], skdg=['sUryavaMSIyarAja', 'candravaMSIyarAja', 'rAja'], namerx=r'\b(king|prince|monarch|sovereign)\b', jewelrx=r'\b(king|prince|monarch|sovereign)\b', excl=['deity', 'sage', 'asura', 'vanara-rakshasa', 'vanara', 'rakshasa', 'naga', 'apsaras', 'goddess', 'vedic-deity']),
 L5('tirtha', 'Name a place of pilgrimage (tīrtha)', 'kASI', 'a place of pilgrimage', lists=['tirtha'], names=[('tirtha', 'RMHBV')], skdg=['tIrTa'], jewelrx=r'Tīrtha|Tirtha|pilgrimage|sacred|bathing|holy'),
 L5('janapada', 'Name a kingdom of ancient India (janapada)', 'kosalaH', 'an ancient kingdom or people', lists=['janapada'], names=[('country', 'RMH')], skdg=['deSa'], vcpg=['deSaBede'], jewelrx=r'country|people|kingdom|district|region|tribe'),
 L5('epic-city', 'Name a city of the epics', 'ayoDyA', 'a city of the epics', lists=['epic-city'], names=[('town', 'RMHBV')], jewelrx=r'town|city|capital|residence'),
 L5('vedic-deity', 'Name a god or goddess of the Vedas', 'indraH', 'a Vedic deity', lists=['vedic-deity']),
 L5('goddess', 'Name a goddess', 'lakzmIH', 'a goddess', lists=['goddess'], skdg=['devI'], jewelrx=r'goddess|Durgā|Lakṣmī|Pārvatī|Devī|Umā|Śrī|Gaṅgā|Sarasvatī'),
 L5('epic-woman', 'Name a woman of the epics', 'sItA', 'a woman of the epics', lists=['epic-woman']),
 L5('purana', 'Name a Purāṇa', 'vizRupurARam', 'a Purāṇa', lists=['purana']),
 L5('epic-book', 'Name a book of an epic (kāṇḍa or parvan)', 'bAlakARqam', 'a book of an epic', lists=['kanda-parvan']),
 L5('poet', 'Name a Sanskrit poet or author', 'kAlidAsaH', 'a poet or author', lists=['poet']),
 L5('kavya', 'Name a classic of Sanskrit literature', 'raGuvaMSaH', 'a classic of Sanskrit literature', lists=['kavya']),
 L5('vidya', 'Name a branch of traditional learning', 'vyAkaraRam', 'a branch of learning', lists=['vidya']),
 L5('graha', 'Name a graha (planet) by any name', 'sUryaH', 'a graha', lists=['graha'], heads=['bfhaspatiH', 'maNgalaH', 'rAhuH', 'SanIH', 'buDaH', 'SukrAcAryaH']),
 L5('yajna', 'Name a Vedic rite or sacrifice', 'aSvameDaH', 'a Vedic rite or sacrifice', lists=['yajna'], skdg=['yajYa']),
 L5('naraka', 'Name a hell of the Purāṇas', 'rOravaH', 'a hell', lists=['naraka'], skdg=['naraka'], vcpg=['narakaBede']),
 L5('krishna-story', "Name a figure of Kṛṣṇa's story", 'kfzRaH', "a figure of Kṛṣṇa's story", lists=['krishna-story']),
 L5('tithi', 'Name a lunar day (tithi)', 'pUrRimA', 'a lunar day', lists=['tithi'], heads=['pUrRimA', 'amAvAsI', 'pratipattiTiH', 'pakzAntatiTiH']),
 L5('metre', 'Name a Sanskrit metre (chandas)', 'anuzwup', 'a metre', lists=['metre'], skdg=['Cando']),
 L5('raga', 'Name a rāga or rāginī', 'BEravaH', 'a rāga', lists=['raga'], skdg=['rAgiRI', 'rAga']),
 L5('rakshasa', 'Name a rākṣasa of the epics', 'rAvaRaH', 'a rākṣasa', lists=['rakshasa'], names=[('rakshasa', 'RM')], skdg=['rAkzasa'], vcpg=['rAkzasaBede'], jewelrx=r'Rākṣas|Rakṣas|demon'),
 L5('dikpala', 'Name a guardian of a quarter (dikpāla, diggaja)', 'indraH', 'a guardian of a quarter', lists=['dikpala'], heads=['pUrvadiSAyAH_svAmI', 'AgneyadiSAyAH_svAmI', 'dakziRadiSAyAH_svAmI', 'nErftyadiSAyAH_svAmI', 'paScimadiSAyAH_svAmI', 'vAyavyadiSAyAH_svAmI', 'uttaradiSAyAH_svAmI', 'ISAnadiSAyAH_svAmI', 'pUrvadiggajaH', 'AgneyadiggajaH', 'dakziRadiggajaH', 'nErftadiggajaH', 'paScimadiggajaH', 'vAyavyadiggajaH', 'uttaradiggajaH', 'ISAnadiggajaH']),
 L5('weekday', 'Name a day of the week', 'ravivAsaraH', 'a day of the week', lists=['weekday']),
 L5('aditya-vasu-rudra', 'Name an Āditya, a Vasu or a Rudra', 'mitraH', 'an Āditya, a Vasu or a Rudra', lists=['aditya12', 'vasu8', 'rudra11']),
 L5('divine-animal', 'Name a divine animal of myth', 'ErAvataH', 'a divine animal of myth', lists=['divine-animal']),
 L5('ramayana-place', 'Name a place in the Rāmāyaṇa', 'ayoDyA', 'a place in the Rāmāyaṇa', lists=['ramayana-place']),
 L5('mahabharata-place', 'Name a place in the Mahābhārata', 'hastinApuram', 'a place in the Mahābhārata', lists=['mahabharata-place']),
 L5('pandava', 'Name a Pāṇḍava by any of his names', 'yuDizWiraH', 'a Pāṇḍava', lists=['pandava5'], lead='yuDizWira BIma arjuna nakula sahadeva'.split()),
 L5('kaurava', 'Name a child of Dhṛtarāṣṭra (a Kaurava)', 'duryoDanaH', 'a Kaurava', lists=['kaurava100'], lead='duryoDana duHSAsana vikarRa'.split()),
]
FEEDS.update({'lore:goddess': ['syn:parvati', 'syn:lakshmi', 'syn:sarasvati', 'syn:ganga'], 'kind:flower': ['syn:lotus'], 'kind:insect': ['syn:bee']})
LABELS.update({
 'syn:face': 'Face words', 'syn:blood': 'Blood words', 'syn:speech': 'Speech words', 'syn:dawn': 'Dawn words', 'syn:beauty': 'Beauty words', 'syn:welfare': 'Welfare words',
 'syn:deceit': 'Deceit words', 'syn:insult': 'Insult words', 'syn:blame': 'Blame words', 'syn:strength': 'Strength words', 'syn:liberation': 'Liberation words', 'syn:love': 'Love words',
 'syn:pride': 'Pride words', 'syn:shame': 'Shame words', 'syn:food': 'Food words', 'syn:marriage': 'Marriage words', 'syn:play': 'Play words', 'syn:praise': 'Praise words',
 'syn:son': 'Son words', 'syn:daughter': 'Daughter words', 'syn:mother': 'Mother words', 'syn:charioteer': 'Charioteer words', 'syn:fisherman': 'Fisherman words',
 'syn:goat-or-sheep': 'Goat, sheep words', 'syn:cloth': 'Cloth words', 'syn:ascetic': 'Ascetic words', 'syn:ravana': 'Names of Rāvaṇa', 'syn:hunter': 'Hunter words',
 'syn:cowherd': 'Cowherd words', 'syn:swan': 'Swan words', 'syn:poison': 'Poison words', 'syn:hand-or-foot': 'Hand, foot words', 'syn:head-or-hair': 'Head, hair words',
 'syn:milk-or-honey': 'Milk, honey words', 'syn:dust-or-mud': 'Dust, mud words', 'syn:stone-or-gem': 'Stone, gem words', 'syn:pot-or-vessel': 'Pot words',
 'syn:teacher-or-pupil': 'Teacher, pupil words', 'syn:minister-or-envoy': 'Minister, envoy words', 'syn:merchant-or-farmer': 'Merchant, farmer words', 'syn:leaf-or-flower': 'Leaf, flower words',
 'syn:bed-or-seat': 'Bed, seat words', 'syn:cave-or-hole': 'Cave, hole words', 'syn:hunger-or-thirst': 'Hunger, thirst words', 'syn:white': 'White words', 'syn:gift': 'Gift words',
 'syn:birth': 'Birth words', 'syn:actor': 'Actor words',
 'kind:fish': 'Fish', 'kind:deer': 'Deer and antelopes', 'kind:grain': 'Grains and pulses', 'kind:vegetable': 'Vegetables', 'kind:fruit': 'Fruits', 'kind:spice': 'Spices',
 'kind:poison': 'Poisons', 'kind:vessel': 'Vessels', 'kind:house-part': 'House parts', 'kind:snake': 'Snakes', 'kind:drum': 'Drums', 'kind:flower': 'Flowers',
 'kind:insect': 'Insects and worms', 'kind:grass': 'Grasses and reeds', 'kind:water-bird': 'Water birds', 'kind:metal': 'Metals', 'kind:gem': 'Gems', 'kind:drink': 'Drinks',
 'kind:fruit-tree': 'Fruit trees', 'kind:bird-of-prey': 'Birds of prey', 'kind:tool': 'Tools', 'kind:wild-beast': 'Wild beasts', 'kind:domestic-animal': 'Domestic animals',
 'kind:face-part': 'Face and head', 'kind:limb-part': 'Arms and legs',
 'lore:asura': 'Asuras', 'lore:king': 'Kings of legend', 'lore:tirtha': 'Tīrthas', 'lore:janapada': 'Ancient kingdoms', 'lore:epic-city': 'Epic cities', 'lore:vedic-deity': 'Vedic gods',
 'lore:goddess': 'Goddesses', 'lore:epic-woman': 'Epic women', 'lore:purana': 'Purāṇas', 'lore:epic-book': 'Epic books', 'lore:poet': 'Poets and authors',
 'lore:kavya': 'Sanskrit classics', 'lore:vidya': 'Branches of learning', 'lore:graha': 'Grahas', 'lore:yajna': 'Vedic rites', 'lore:naraka': 'Hells', 'lore:krishna-story': "Kṛṣṇa's story",
 'lore:tithi': 'Tithis', 'lore:metre': 'Metres', 'lore:raga': 'Rāgas', 'lore:rakshasa': 'Rākṣasas', 'lore:dikpala': 'Guardians of quarters', 'lore:weekday': 'Weekdays',
 'lore:aditya-vasu-rudra': 'Ādityas, Vasus, Rudras', 'lore:divine-animal': 'Divine animals', 'lore:ramayana-place': 'Rāmāyaṇa places', 'lore:mahabharata-place': 'Mahābhārata places',
 'lore:pandava': 'Pāṇḍavas', 'lore:kaurava': 'Kauravas',
})
SYN += R5_SYN; KIND += R5_KIND; LOREP += R5_LORE
R5_IDS = [p['id'] for p in R5_SYN + R5_KIND + R5_LORE]

# ==================================================================== round 6 (review-sa-v3 fix round, 16 Dec)
# Fixes from the independent Sanskrit review of round 5 (notes/review-sa-v3.md). Word-level drops are in overrides.json; the two
# systemic rules (dictionary rows at 950+ need their FIRST MW sense; a familiar word gets no secondary-sense membership) are in
# 05_catalog.py. Here: the card groups, the rows a lore card takes from another card, the data engineer's additions, a closed list.
LORE['kavya6'] = dict(closed=True, r5=True, items='mfcCakawikA:f aBijYAnaSakuntala:n daSakumAracarita:n nEzaDIyacarita:n budDacarita:n rAjataraNgiRI:f kAdambarI:f')      # P1-13: MW "N. of a celebrated Sanskṛt drama" / "title of a play" / "N. of a Kāvya by Aśva-ghoṣa" / "N. of Bāṇa's romance"
for _n in ('aditya12', 'vasu8', 'rudra11'): LORE[_n]['r5'] = True
for _p in LOREP:
    if _p['id'] == 'lore:kavya': _p['lists'] = ['kavya', 'kavya6']
for _p in KIND:
    if _p['id'] == 'kind:flower': _p['nojewelfrom'] = ['syn:lotus']      # F: two of three jewels meant "lotus"
# ---- TAKE: rows the pack already holds on another card, taken by a lore card (05_catalog.py): (source card, SLP1 nominative, own gloss)
_T = {
 'lore:krishna-story': [('lore:goddess', 'rADA'), ('syn:balarama', 'balarAmaH'), ('syn:balarama', 'baladevaH'), ('syn:balarama', 'saNkarzaRaH'), ('syn:balarama', 'balaBadraH'), ('lore:epic-woman', 'suBadrA'), ('lore:king', 'kAlayavanaH'), ('lore:asura', 'narakaH')],
 'lore:king': [('syn:shiva', 'pfTuH', 'Pṛthu, the first consecrated king'), ('lore:ramayana-character', 'rAmaH'), ('lore:mahabharata-character', 'pARquH'), ('lore:pandava', 'yuDizWiraH'), ('lore:mahabharata-character', 'virAwaH'), ('lore:krishna-story', 'SiSupAlaH')],
 'lore:rakshasa': [('lore:vanara-or-rakshasa', 'tAwakA'), ('lore:vanara-or-rakshasa', 'sumAlI'), ('lore:vanara-or-rakshasa', 'akampanaH'), ('lore:vanara-or-rakshasa', 'alambuzaH'), ('lore:vanara-or-rakshasa', 'kirmIraH'), ('lore:vanara-or-rakshasa', 'mahApArSvaH'), ('lore:ramayana-character', 'saramA')],
 'lore:vedic-deity': [('lore:deity', 'aSvinO'), ('syn:sky', 'dyOH'), ('lore:goddess', 'vAk', 'Vāc, the goddess of speech'), ('syn:night', 'rAtriH', 'Rātri, the goddess of night'), ('lore:deity', 'ajEkapAt')],
 'lore:aditya-vasu-rudra': [('lore:vedic-deity', 'somaH', 'a Vasu'), ('lore:deity', 'ajEkapAt', 'a Rudra')],
 'lore:epic-woman': [('syn:epic-hero', 'jAnakI'), ('syn:epic-hero', 'vEdehI'), ('syn:epic-hero', 'mETilI'), ('syn:epic-hero', 'pAYcAlI'), ('syn:epic-hero', 'yAjYasenI'), ('syn:epic-hero', 'kfzRA'), ('lore:ramayana-character', 'ahalyA'), ('lore:mahabharata-character', 'pfTA'), ('lore:mahabharata-character', 'kfpI'), ('lore:mahabharata-character', 'sudezRA'), ('lore:apsaras', 'urvaSI'), ('lore:apsaras', 'menakA')],
 'lore:pandava': [('syn:arjuna', 'vijayaH'), ('syn:arjuna', 'SvetavAhanaH'), ('syn:arjuna', 'gARqIvI')],
 'lore:ramayana-place': [('lore:epic-place', 'paYcavawI'), ('lore:epic-place', 'daRqakAraRyam'), ('lore:epic-place', 'aSokavanikA'), ('lore:epic-place', 'SfNgaverapuram')],
 'lore:mahabharata-place': [('lore:epic-city', 'hastinApuram'), ('lore:epic-place', 'kAmyakavanam'), ('lore:epic-place', 'nEmizAraRyam')],
 'lore:tirtha': [('lore:epic-place', 'nEmizAraRyam'), ('lore:epic-place', 'ayoDyA'), ('lore:epic-place', 'dvArakA'), ('lore:epic-place', 'dvAravatI'), ('lore:epic-place', 'kurukzetram'), ('lore:epic-place', 'badarikASramaH')],
 'lore:kavya': [('lore:sacred-text', 'rAmAyaRam'), ('lore:sacred-text', 'mahABAratam')],
 'lore:purana': [('lore:sacred-text', 'SrImadBAgavatam')],
 'lore:janapada': [('lore:tirtha', 'kASI')],
 'lore:goddess': [('lore:river', 'yamunA')],
 'lore:yajna': [('syn:marriage', 'vivAhaH')],
 'lore:poet': [('lore:sage', 'vedavyAsaH')],
 'lore:divine-animal': [('syn:elephant', 'gajendraH'), ('syn:garuda', 'vEnateyaH')],
}
TAKE = {t: [(x[0], _dv(x[1]), x[2] if len(x) > 2 else None) for x in lst] for t, lst in _T.items()}
# ---- the data engineer's additions (05_catalog.py must_accept): words a learner types first, each a verified lexicon row or a form MW prints
def _de(pid, keys, ev):
    for k in keys.split(): DE_EXTRA.setdefault(pid, []).append({'sa': _dv(k), 'evidence': ev + ' (review-sa-v3, round 6)'})
_de('syn:food', 'aSanam Bakzyam', 'lexicon: MW aśana n. "food", bhakṣya n. "food"')
_de('syn:ascetic', 'saMnyAsI', 'MW:saMnyAsin')
_de('syn:ascetic', 'parivrAjakaH', 'lexicon: MW parivrājaka "a wandering religious mendicant"')
_de('syn:bed-or-seat', 'Sayanam', 'lexicon: MW śayana n. "a bed, couch"')
_de('kind:face-part', 'locanam Srotram aDaraH hanuH tAlu', 'lexicon: MW locana "the eye", śrotra "the ear", adhara "the lower lip", hanu "the jaw", tālu "the palate"')
_de('kind:limb-part', 'pARiH jaNGA tarjanI maDyamA muzwiH prakozWaH', 'lexicon: MW pāṇi "the hand", jaṅghā "the shank", tarjanī "the fore-finger", madhyamā "the middle finger", muṣṭi "the fist", prakoṣṭha "the forearm"')
_de('kind:fruit-tree', 'AmalakI', 'MW:AmalakI + AK:2.4.57')
_de('kind:fruit-tree', 'udumbaraH', 'lexicon: MW udumbara "Ficus glomerata"')
_de('kind:flower', 'ketakI bakulaH karavIraH pArijAtaH SePAlikA karRikAraH SirIzaH mandAraH', 'lexicon: flowering trees and shrubs of the Amarakośa (MW ketakī, bakula, karavīra, pārijāta, śephālikā, karṇikāra, śirīṣa, mandāra)')
_de('kind:insect', 'KadyotaH pataNgaH yUkA gaRqUpadaH', 'lexicon: MW khadyota "a fire-fly", pataṅga "a grasshopper, moth", yūkā "a louse", gaṇḍūpada "an earth-worm"')
_de('kind:water-bird', 'cakravAkaH krOYcaH kAraRqavaH balAkA wiwwiBaH dAtyUhaH', 'lexicon: the water birds of Amarakośa 2.5 (MW cakravāka, krauñca, kāraṇḍava, balākā, ṭiṭṭibha, dātyūha)')
_de('kind:gem', 'muktA sPawikaH indranIlaH candrakAntaH sUryakAntaH kOstuBaH', 'lexicon: MW muktā "a pearl", sphaṭika "crystal", indranīla "a sapphire", candrakānta "the moon-stone", sūryakānta "the sun-stone", kaustubha "N. of a celebrated jewel"')
_de('kind:spice', 'jAtIPalam kuNkumam', 'lexicon: MW jātīphala "nutmeg", kuṅkuma "saffron"')
_de('kind:wild-beast', 'dvIpI tarakzuH', 'lexicon: Amarakośa 2.5.1 (with siṃha and vyāghra); MW dvīpin "a panther", tarakṣu "a hyena"')
_de('kind:vegetable', 'pawolaH koSAtakI vArtAkI sUraRaH karkawI tumbI', 'lexicon: classical vegetables (MW paṭola, kośātakī, vārtākī, sūraṇa, karkaṭī, tumbī)')
_de('kind:tool', 'Kanitram paraSuH lavitram aNkuSaH', 'lexicon: MW khanitra "a spade", paraśu "an axe", lavitra "a sickle", aṅkuśa "an elephant-driver\'s hook"')
_de('kind:bird-of-prey', 'cillaH', 'lexicon: MW cilla "the Pariah kite"')
_de('lore:krishna-story', 'udDavaH jAmbavatI', 'lexicon: MW uddhava "N. of a Yādava (Kṛṣṇa\'s friend and counsellor)", jāmbavatī "Kṛṣṇa\'s wife"')
_de('lore:vidya', 'DarmaSAstram', 'lexicon: MW dharma-śāstra (a law-book; DCS 32)')
_de('lore:metre', 'vasantatilakA', 'MW:vasantatilaka "f(ā). a kind of metre" (Piṅg.)')
_de('lore:asura', 'vfzaparvA', 'lexicon: MW vṛṣa-parvan "N. of a Dānava"; DCS name lemma in the Mahābhārata (48)')
_de('lore:asura', 'bARAsuraH', 'lexicon: MW bāṇāsura "the Asura Bāṇa"')
_de('lore:goddess', 'CinnamastA mAtaNgI', 'lexicon: MW chinnamastā, mātaṅgī, two of the ten Mahāvidyās')
# ---- groups: near-duplicate cards share one group; the daily planner keeps one group per 7 days (review-sa-v3 F). A card with no
# near-duplicate is its own group (05_catalog.py writes its id).
_G = {
 'pandavas': 'lore:pandava lore:kaurava lore:pandava-or-kaurava syn:arjuna',
 'rakshasas': 'lore:rakshasa lore:vanara-or-rakshasa syn:ravana',
 'sacred-texts': 'lore:epic-book lore:sacred-text lore:purana',
 'goddesses': 'lore:goddess syn:parvati syn:lalita syn:lakshmi syn:sarasvati syn:ganga',
 'epic-places': 'lore:epic-place lore:epic-city lore:ramayana-place lore:mahabharata-place lore:tirtha',
 'vedic-gods': 'lore:vedic-deity lore:aditya-vasu-rudra',
 'lotus': 'syn:lotus kind:flower kind:flower-or-creeper syn:leaf-or-flower',
 'insects': 'syn:bee kind:insect kind:reptile-or-insect',
 'limbs': 'syn:hand-or-foot kind:limb-part',
 'face': 'syn:face syn:head-or-hair kind:face-part syn:eye-or-ear',
 'birds': 'kind:bird kind:water-bird kind:bird-of-prey syn:swan syn:bird',
 'animals': 'kind:animal kind:wild-beast kind:domestic-animal kind:deer',
 'trees': 'kind:tree kind:fruit-tree syn:tree',
 'grasses': 'kind:herb-or-grass kind:grass kind:plant',
 'fish': 'kind:fish kind:water-creature-or-plant syn:fish-or-frog',
 'gems': 'kind:gem kind:metal kind:gem-or-metal syn:stone-or-gem syn:gold',
 'produce': 'kind:produce kind:fruit kind:vegetable kind:grain',
 'drink': 'kind:drink kind:food-or-drink syn:milk-or-honey syn:food',
 'sun-moon': 'lore:graha syn:sun syn:moon',
 'krishna': 'lore:krishna-story syn:krishna syn:balarama',
 'heaven-hell': 'lore:naraka lore:heaven-hell-world syn:heaven-or-hell',
 'epic-women': 'lore:epic-woman syn:epic-hero',
}
GROUPS = {pid: g for g, ids in _G.items() for pid in ids.split()}

# ---- round 6: plain titles (UX review v3 P2-9): no bracket unless the meaning needs it (shape:ends-in-n-or-t keeps "(not -म्)": the gate
# reads its spelling rule from the title), no "a word of / about", no new "X or Y" (the union cap counts titles). Ids do not change.
RETITLE = {
 'syn:tree': 'Name a word that means tree', 'syn:bird': 'Name a word that means bird', 'syn:epic-hero': 'Name an epic hero by another name',
 'syn:liberation': 'Name a word for liberation', 'kind:time': 'Name a period of time', 'kind:army-term': 'Name something in an army',
 'kind:speech-word': 'Name a word about speech or language', 'kind:wealth-kind': 'Name a kind of wealth', 'kind:limb-part': 'Name a part of a limb',
 'lore:astra': 'Name a divine weapon', 'lore:asura': 'Name an asura of myth', 'lore:tirtha': 'Name a place of pilgrimage',
 'lore:janapada': 'Name a kingdom of ancient India', 'lore:epic-book': 'Name a book of an epic', 'lore:graha': 'Name a graha by any of its names',
 'lore:tithi': 'Name a lunar day', 'lore:metre': 'Name a Sanskrit metre', 'lore:dikpala': 'Name a guardian of a direction',
 'lore:kaurava': 'Name a child of Dhṛtarāṣṭra',
}
for _p in SYN + KIND + LOREP + SHAPE:
    if _p['id'] in RETITLE: _p['title'] = RETITLE[_p['id']]

# ==================================================================== round 7 (review-sa-v3-verify, 16 Dec)
# BEARERS: the other names Monier-Williams gives a card's bearer in a first sense (05_catalog.py rule (a), matched without diacritics
# or case): "a form of Durgā", "the god of love", "the Ganges", "a Daitya", "Skanda", MW's "Sitā".
BEARERS = {
 'syn:parvati': r'Durg|Devi\b|Bhavani|Candi|Kali\b|Parvati|Uma\b|Gauri|Ambika|wife of Siva|Siva.s wife',
 'syn:kama': r'god of l|Kama\b|Kamadeva|Madana|Smara|Ananga|Kandarpa|Manmatha',
 'syn:ganga': r'Ganges|Ganga\b|Bhagirathi|Jahnavi|Mandakini|heavenly river|celestial river',
 'syn:demon': r'Daitya|Danava|Asura|Raksas|demon',
 'syn:kartikeya': r'Skanda|Karttikeya|Kumara|god of war|Guha\b',
 'syn:epic-hero': r'Sita\b|Karna\b|Yudhisthira|Bhima\b|Arjuna|Draupadi|Hanum|Ravana|Bhisma',
 'syn:shiva': r'Siva\b|Rudra|Hara\b|Mahadeva', 'syn:vishnu': r'Visnu|Krsna|Hari\b|Narayana|Vasudeva', 'syn:krishna': r'Krsna|Visnu|Hari\b|Vasudeva',
 'syn:brahma': r'Brahma\b|Prajapati|creator', 'syn:indra': r'Indra\b|Sakra\b', 'syn:ganesha': r'Ganesa|Ganapati|Vinayaka',
 'syn:lakshmi': r'Laksmi|Sri\b', 'syn:sarasvati': r'Sarasvati|goddess of speech', 'syn:yama': r'Yama\b|god of death', 'syn:kubera-or-varuna': r'Kubera|Varuna|god of wealth',
 'syn:garuda': r'Garuda', 'syn:balarama': r'Bala-?rama|Baladeva', 'syn:rama': r'Rama\b|Ramacandra', 'syn:arjuna': r'Arjuna|Partha', 'syn:buddha': r'Buddha|Jina\b|Sakyamuni', 'syn:ravana': r'Ravana',
 'kind:sky-thing': r'Naksatra|asterism|constellation|star\b|planet|comet|meteor|heaven|sky\b|moon\b|sun\b',
 'lore:deity': r'Ganges|Durg|Devi\b|god of love|Skanda|Daitya|Prajapati|Laksmi|Sarasvati|Bhavani|Parvati|Kubera|Narayana',
}
# PARENT6: rule (b) does not remove a word from a broader class of the very card where it is familiar (इभः on kind:animal, खदिरः on kind:plant)
_PA = {
 'kind:animal': 'syn:elephant syn:horse syn:cow-or-bull syn:lion syn:dog-or-jackal syn:boar-or-buffalo syn:monkey syn:goat-or-sheep kind:wild-beast kind:domestic-animal kind:deer',
 'kind:plant': 'kind:tree syn:tree kind:fruit-tree kind:vegetable kind:spice syn:lotus kind:flower kind:flower-or-creeper kind:herb-or-grass kind:grass kind:grain kind:fruit kind:produce kind:plant-part',
 'kind:tree': 'kind:fruit-tree syn:tree', 'kind:water-creature-or-plant': 'syn:lotus kind:fish syn:fish-or-frog',
 'kind:bird': 'syn:bird syn:crow-or-owl syn:peacock syn:cuckoo syn:swan kind:water-bird kind:bird-of-prey', 'kind:reptile-or-insect': 'syn:bee kind:insect syn:snake',
 'lore:deity': ' '.join(DEITY_SYN) + ' lore:graha lore:goddess lore:vedic-deity lore:aditya-vasu-rudra lore:dikpala lore:krishna-story',
 'lore:goddess': 'syn:parvati syn:lalita syn:lakshmi syn:sarasvati syn:ganga', 'syn:parvati': 'syn:mother',
}
PARENT6 = {}
for _b, _ns in _PA.items():
    for _n in _ns.split(): PARENT6.setdefault(_n, []).append(_b)
# closed curated entries (05_catalog.py must_accept, the closed branch): the reviewed band and the "curated list" reference, for rows the
# verifier found scored as rare although they are first answers (P1-4, P2-6, P2-7). They go first, ahead of round 6's entries.
_R7C = {'lore:purana': 'SrImadBAgavatam', 'lore:rakshasa': 'tAwakA', 'lore:metre': 'vasantatilakA', 'lore:mahabharata-place': 'nEmizAraRyam kAmyakavanam',
        'lore:tirtha': 'nEmizAraRyam', 'kind:tool': 'paraSuH', 'kind:fruit-tree': 'AmalakI'}
for _pid, _ks in _R7C.items():
    _c = [{'sa': _dv(_k), 'evidence': 'curated (review-sa-v3-verify, round 7): a first answer, not a rare one', 'closed': 'round7'} for _k in _ks.split()]
    _sas = {x['sa'] for x in _c}
    DE_EXTRA[_pid] = _c + [x for x in DE_EXTRA.get(_pid, []) if x['sa'] not in _sas]
DE_EXTRA.setdefault('syn:parvati', []).append({'sa': _dv('ambA'), 'evidence': 'lexicon: MW ambā "N. of Durgā" (review-sa-v3-verify P1-3)'})

# ==================================================================== round 8 (v4: notes/v4-spec.md, the owner's "more names and synonyms")
# Two new kinds of card, every member from the sources on disk:
#  * the names of a person of the epics or a god (P8): MW rows "N. of / epithet of / patr. of <the person>" among a word's first six
#    (05_catalog.py route mw:bearer; not L. only), the 03 epithet classes where they exist (ep), the Amarakośa group (heads), the
#    Śabdakalpadruma one-word definitions (skd) and a reviewed list of the familiar names (fam, each confirmed by MW). Floor 12 names,
#    at least 8 of them in their first MW sense.
#  * a synonym card for a concrete noun or a vivid abstract (S8): the Amarakośa groups that hold the seed words, MW's first-sense route
#    (kw), Śabdakalpadruma / Vācaspatyam one-word definitions and a familiar list. Floor 15 answers, at least 10 primary.
import unicodedata as _ud
def _nm(t): return ''.join(c for c in _ud.normalize('NFD', t) if not _ud.combining(c))
def S8(pid, title, chip, gloss, heads=(), skd=(), vcp=(), kw=None, fam='', famkw=None, group=None):
    d = S(pid, title, chip, gloss, list(heads), [], [], [_dv(x) for x in skd], [_dv(x) for x in vcp], kw, (), fam, True, famkw)
    d.update(floor=15, minprim=10, r8group=group); return d
def P8(pid, title, chip, gloss, bearer, g='m', ep=(), heads=(), skd=(), fam='', group=None):
    d = S(pid, title, chip, gloss, list(heads), list(ep), [], [_dv(x) for x in skd], [], None, (), fam, True, bearer)
    d.update(bearer=bearer, bearer_g=g, floor=12, minprim=6, r8group=group); return d
# ---- round 8 (v4): new cards generated by scripts/r8/gen.py (AK groups found from the seed words)
R8_SYN = [
 S8('wave', 'Name a word for a wave', 'taraNgaH', 'a wave', heads=['taraNgaH'], skd=['taraNgaH', 'UrmiH', 'vIciH', 'laharI', 'BaNgaH'], vcp=['taraNge', 'BaNge'], kw='\\b(wave|billow|surge)\\b', fam='taraNgaH UrmiH vIciH laharI BaNgaH', famkw='(wave|billow|surge)', group=None),
 S8('shore', 'Name a word for a shore or a bank', 'tIram', 'a shore or a bank', heads=['tIram'], skd=['tIram', 'kUlam', 'tawam', 'rodhaH', 'pulinam'], vcp=['tIre', 'kUle', 'tawe', 'rodhe', 'puline'], kw='\\b(shore|bank|coast|beach)\\b', fam='tIram kUlam tawam rodhaH pulinam', famkw='(shore|bank|coast|beach)', group=None),
 S8('snow', 'Name a word for snow or frost', 'himam', 'snow or frost', heads=['himam'], skd=['himam', 'tuzAraH', 'prAleyam', 'nIhAraH', 'avaSyAyaH'], vcp=['hime', 'tuzAre', 'prAleye', 'nIhAre', 'avaSyAye'], kw='\\b(snow|frost|hoar-frost|ice|dew)\\b', fam='himam tuzAraH prAleyam nIhAraH avaSyAyaH', famkw='(snow|frost|hoar-frost|ice|dew)', group=None),
 S8('moonlight', 'Name a word for moonlight', 'jyotsnA', 'moonlight', heads=['jyotsnA'], skd=['jyotsnA', 'candrikA', 'kOmudI'], vcp=['jyotsnAyAm', 'candrikAyAm'], kw='\\bmoon-?light\\b', fam='jyotsnA candrikA kOmudI', famkw='moon-?light', group=None),
 S8('star', 'Name a word for a star', 'tArA', 'a star', heads=['nakzatram'], skd=['tArA', 'nakzatram', 'tArakA', 'uquH', 'Bam'], vcp=['tArAyAm', 'nakzatre', 'tArakAyAm', 'Be'], kw='\\b(star|asterism)\\b', fam='tArA nakzatram tArakA uquH Bam', famkw='(star|asterism)', group='sky-words'),
 S8('smoke', 'Name a word for smoke', 'DUmaH', 'smoke', heads=[], skd=['DUmaH'], vcp=['DUme'], kw='\\bsmoke\\b', fam='DUmaH', famkw='smoke', group=None),
 S8('ash', 'Name a word for ashes', 'Basma', 'ashes', heads=['Basman'], skd=['Basma', 'BUtiH'], vcp=[], kw='\\bash(es)?\\b', fam='Basma BUtiH', famkw='ash(es)?', group=None),
 S8('flame', 'Name a word for a flame', 'jvAlA', 'a flame', heads=['agnijvAlA'], skd=['jvAlA', 'arciH', 'SiKA', 'kIlA'], vcp=['jvAlAyAm', 'SiKAyAm', 'kIlAyAm'], kw='\\bflame\\b', fam='jvAlA arciH SiKA kIlA', famkw='flame', group=None),
 S8('banner', 'Name a word for a banner or a flag', 'DvajaH', 'a banner', heads=['patAkA'], skd=['DvajaH', 'patAkA', 'ketuH', 'vEjayantI'], vcp=['Dvaje', 'patAkAyAm'], kw='\\b(banner|flag|standard)\\b', fam='DvajaH patAkA ketuH vEjayantI', famkw='(banner|flag|standard)', group=None),
 S8('chariot', 'Name a word for a chariot', 'raTaH', 'a chariot', heads=['raTaH'], skd=['raTaH', 'syandanaH'], vcp=['raTe', 'syandane'], kw='\\b(chariot|war-car)\\b', fam='raTaH syandanaH', famkw='(chariot|war-car)', group='vehicles'),
 S8('boat', 'Name a word for a boat or a ship', 'nOkA', 'a boat or a ship', heads=['nOkA'], skd=['nOkA', 'nOH', 'tarI', 'potaH', 'plavaH'], vcp=['nOkAyAm', 'pote', 'plave'], kw='\\b(boat|ship|raft|vessel for crossing)\\b', fam='nOkA nOH tarI potaH plavaH', famkw='(boat|ship|raft|vessel for crossing)', group='vehicles'),
 S8('umbrella', 'Name a word for an umbrella', 'Catram', 'an umbrella', heads=['Catram'], skd=['Catram', 'Atapatram'], vcp=['Catre', 'Atapatre'], kw='\\b(umbrella|parasol)\\b', fam='Catram Atapatram', famkw='(umbrella|parasol)', group=None),
 S8('fame', 'Name a word for fame', 'kIrtiH', 'fame', heads=['kIrtiH'], skd=['kIrtiH', 'yaSaH', 'KyAtiH'], vcp=['yaSe'], kw='\\b(fame|glory|renown|celebrity)\\b', fam='kIrtiH yaSaH KyAtiH', famkw='(fame|glory|renown|celebrity)', group=None),
 S8('lamp', 'Name a word for a lamp', 'dIpaH', 'a lamp', heads=['dIpaH'], skd=['dIpaH', 'pradIpaH'], vcp=['dIpe', 'pradIpe'], kw='\\blamp\\b', fam='dIpaH pradIpaH', famkw='lamp', group=None),
 S8('rain', 'Name a word for rain', 'vfzwiH', 'rain', heads=['varzam'], skd=['vfzwiH', 'varzaH', 'vfzwam'], vcp=['varze', 'vfzwe'], kw='\\brain\\b', fam='vfzwiH varzaH vfzwam', famkw='rain', group=None),
 S8('fate', 'Name a word for fate or fortune', 'dEvam', 'fate', heads=['prAktanaSuBASuBakarmaH'], skd=['dEvam', 'BAgyam', 'niyatiH', 'Bavitavyam'], vcp=['dEve', 'BAgye', 'Bavitavye'], kw='\\b(fate|destiny|fortune|luck)\\b', fam='dEvam BAgyam niyatiH Bavitavyam', famkw='(fate|destiny|fortune|luck)', group=None),
 S8('compassion', 'Name a word for compassion', 'dayA', 'compassion', heads=['karuRarasaH'], skd=['dayA', 'karuRA', 'kfpA', 'anukampA'], vcp=['dayAyAm', 'karuRAyAm', 'kfpAyAm', 'anukampAyAm'], kw='\\b(compassion|pity|mercy|tenderness)\\b', fam='dayA karuRA kfpA anukampA', famkw='(compassion|pity|mercy|tenderness)', group=None),
 S8('sleep', 'Name a word for sleep', 'nidrA', 'sleep', heads=['nidrA'], skd=['nidrA', 'svApaH', 'Sayanam'], vcp=['nidrAyAm', 'svApe', 'Sayane'], kw='\\bsleep\\b', fam='nidrA svApaH Sayanam svapnaH', famkw='sleep', group=None),
 S8('year', 'Name a word for a year', 'varzaH', 'a year', heads=['saMvatsaraH'], skd=['varzaH', 'saMvatsaraH', 'abdaH', 'hAyanaH'], vcp=['varze', 'saMvatsare', 'abde', 'hAyane'], kw='\\byear\\b', fam='varzaH saMvatsaraH abdaH hAyanaH', famkw='year', group=None),
 S8('festival', 'Name a word for a festival', 'utsavaH', 'a festival', heads=['utsavaH'], skd=['utsavaH', 'mahaH'], vcp=['utsave', 'mahe'], kw='\\b(festival|feast|festivity|jubilee)\\b', fam='utsavaH mahaH', famkw='(festival|feast|festivity|jubilee)', group=None),
 S8('dance', 'Name a word for dance', 'nftyam', 'dance', heads=['nftyam'], skd=['nftyam', 'nartanam', 'lAsyam', 'tARqavam'], vcp=['nftye', 'nartane', 'lAsye', 'tARqave'], kw='\\b(dance|dancing)\\b', fam='nftyam nartanam lAsyam tARqavam', famkw='(dance|dancing)', group=None),
 S8('father', 'Name a word for a father', 'pitA', 'a father', heads=['pitA'], skd=['pitA', 'janakaH', 'tAtaH'], vcp=['pitAyAm', 'janake', 'tAte'], kw='\\bfather\\b', fam='pitA janakaH tAtaH', famkw='father', group='family'),
 S8('brother', 'Name a word for a brother', 'BrAtA', 'a brother', heads=[], skd=['BrAtA', 'sahodaraH', 'sodaraH'], vcp=['BrAtAyAm', 'sahodare', 'sodare'], kw='\\bbrother\\b', fam='BrAtA sahodaraH sodaraH', famkw='brother', group='family'),
 S8('physician', 'Name a word for a physician', 'vEdyaH', 'a physician', heads=['vEdyaH'], skd=['vEdyaH', 'Bizak', 'cikitsakaH'], vcp=['vEdye', 'cikitsake'], kw='\\b(physician|doctor|healer)\\b', fam='vEdyaH Bizak cikitsakaH', famkw='(physician|doctor|healer)', group=None),
 S8('tiger', 'Name a word for a tiger', 'vyAGraH', 'a tiger', heads=['vyAGraH'], skd=['vyAGraH', 'SArdUlaH'], vcp=['vyAGre', 'SArdUle'], kw='\\btiger\\b', fam='vyAGraH SArdUlaH', famkw='tiger', group='animals'),
 S8('rat', 'Name a word for a rat or a mouse', 'mUzakaH', 'a rat or a mouse', heads=['mUzakaH'], skd=['mUzakaH', 'AKuH', 'mUzikaH'], vcp=['mUzake', 'mUzike'], kw='\\b(rat|mouse)\\b', fam='mUzakaH AKuH mUzikaH', famkw='(rat|mouse)', group='animals'),
 S8('tortoise', 'Name a word for a tortoise', 'kUrmaH', 'a tortoise', heads=['kUrmaH'], skd=['kUrmaH', 'kacCapaH', 'kamaWaH'], vcp=['kUrme', 'kacCape', 'kamaWe'], kw='\\b(tortoise|turtle)\\b', fam='kUrmaH kacCapaH kamaWaH', famkw='(tortoise|turtle)', group='fish'),
 S8('medicine', 'Name a word for medicine', 'OzaDam', 'medicine', heads=['OzaDam'], skd=['OzaDam', 'Bezajam', 'agadaH'], vcp=['OzaDe', 'Bezaje', 'agade'], kw='\\b(medicine|remedy|drug|medicament)\\b', fam='OzaDam Bezajam agadaH', famkw='(medicine|remedy|drug|medicament)', group=None),
 S8('iron', 'Name a word for iron', 'lohaH', 'iron', heads=['lohaH'], skd=['lohaH', 'ayaH', 'lOham'], vcp=['lohe', 'aye', 'lOhe'], kw='\\biron\\b', fam='lohaH ayaH lOham loham', famkw='iron', group='gems'),
 S8('silver', 'Name a word for silver', 'rajatam', 'silver', heads=['rajatam'], skd=['rajatam', 'rUpyam'], vcp=['rajate', 'rUpye'], kw='\\bsilver\\b', fam='rajatam rUpyam', famkw='silver', group='gems'),
 S8('axe', 'Name a word for an axe', 'paraSuH', 'an axe', heads=['kuWAraH'], skd=['paraSuH', 'kuWAraH'], vcp=['kuWAre'], kw='\\b(axe|hatchet)\\b', fam='paraSuH kuWAraH', famkw='(axe|hatchet)', group=None),
 S8('armour', 'Name a word for armour', 'kavacaH', 'armour', heads=['sannAhaH'], skd=['kavacaH', 'varma'], vcp=['kavace'], kw='\\b(armour|coat of mail|mail)\\b', fam='kavacaH varma', famkw='(armour|coat of mail|mail)', group=None),
 S8('world', 'Name a word for the world', 'lokaH', 'the world', heads=['lokaH'], skd=['lokaH', 'Buvanam', 'jagat', 'viSvam'], vcp=['loke', 'Buvane', 'viSve'], kw='\\b(world|universe)\\b', fam='lokaH Buvanam jagat viSvam', famkw='(world|universe)', group=None),
 S8('spy', 'Name a word for a spy', 'caraH', 'a spy', heads=['cArapuruzaH'], skd=['caraH', 'gUQapuruzaH', 'praRiDiH'], vcp=['care', 'gUQapuruze'], kw='\\b(spy|secret agent|emissary)\\b', fam='caraH gUQapuruzaH praRiDiH cAraH', famkw='(spy|secret agent|emissary)', group=None),
 S8('ghee', 'Name a word for ghee or butter', 'Gftam', 'ghee or butter', heads=['Gftam'], skd=['Gftam', 'AjyaH', 'navanItam'], vcp=['Gfte', 'Ajye', 'navanIte'], kw='\\b(ghee|clarified butter|butter)\\b', fam='Gftam Ajyam navanItam sarpiH', famkw='(ghee|clarified butter|butter)', group='drink'),
 S8('intellect', 'Name a word for the intellect', 'budDiH', 'the intellect', heads=['budDiH'], skd=['budDiH', 'matiH', 'DIH', 'prajYA'], vcp=['prajYAyAm'], kw='\\b(intellect|understanding|intelligence)\\b', fam='budDiH matiH DIH prajYA', famkw='(intellect|understanding|intelligence)', group='mind'),
 S8('knowledge', 'Name a word for knowledge', 'jYAnam', 'knowledge', heads=[], skd=['jYAnam', 'vidyA'], vcp=['jYAne', 'vidyAyAm'], kw='\\bknowledge\\b', fam='jYAnam vidyA boDaH pratItiH', famkw='knowledge', group='mind'),
 S8('truth', 'Name a word for truth', 'satyam', 'truth', heads=['satyavacanam'], skd=['satyam', 'tatTam', 'ftam'], vcp=['satye', 'tatTe', 'fte'], kw='\\btruth\\b', fam='satyam tatTam ftam', famkw='truth', group=None),
 S8('patience', 'Name a word for patience', 'kzamA', 'patience', heads=['kzamA'], skd=['kzamA', 'DftiH', 'titikzA', 'kzAntiH'], vcp=['kzamAyAm', 'titikzAyAm'], kw='\\b(patience|forbearance|endurance)\\b', fam='kzamA DftiH titikzA kzAntiH', famkw='(patience|forbearance|endurance)', group=None),
 S8('heat', 'Name a word for heat', 'tApaH', 'heat', heads=[], skd=['tApaH', 'UzmA', 'dAhaH'], vcp=['tApe', 'UzmAyAm', 'dAhe'], kw='\\b(heat|warmth)\\b', fam='tApaH UzmA dAhaH GarmaH', famkw='(heat|warmth)', group=None),
 S8('crown', 'Name a word for a crown', 'kirIwam', 'a crown', heads=['kirIwam'], skd=['kirIwam', 'mukuwam'], vcp=['kirIwe', 'mukuwe'], kw='\\b(crown|diadem|tiara)\\b', fam='kirIwam mukuwam', famkw='(crown|diadem|tiara)', group=None),
 S8('garland', 'Name a word for a garland', 'mAlA', 'a garland', heads=['mUrDniDftakusumAvaliH'], skd=['mAlA', 'sraj', 'mAlyam'], vcp=['mAlAyAm', 'mAlye'], kw='\\b(garland|wreath|chaplet)\\b', fam='mAlA sraj mAlyam', famkw='(garland|wreath|chaplet)', group=None),
 S8('lake', 'Name a word for a lake or a pond', 'sarovaraH', 'a lake or a pond', heads=[], skd=['sarovaraH', 'taqAgaH', 'hradaH', 'kAsAraH'], vcp=['sarovare', 'taqAge', 'hrade', 'kAsAre'], kw='\\b(lake|pond|pool|tank)\\b', fam='sarovaraH taqAgaH hradaH kAsAraH', famkw='(lake|pond|pool|tank)', group=None),
 S8('tooth', 'Name a word for a tooth', 'dantaH', 'a tooth', heads=['dantaH'], skd=['dantaH', 'radaH', 'daSanaH'], vcp=['dante', 'rade', 'daSane'], kw='\\btooth\\b', fam='dantaH radaH daSanaH radanaH', famkw='tooth', group='face'),
 S8('victory', 'Name a word for victory', 'jayaH', 'victory', heads=['vijayaH'], skd=['jayaH', 'vijayaH'], vcp=['jaye', 'vijaye'], kw='\\b(victory|triumph|conquest)\\b', fam='jayaH vijayaH', famkw='(victory|triumph|conquest)', group=None),
 S8('queen', 'Name a word for a queen', 'rAjYI', 'a queen', heads=[], skd=['rAjYI', 'mahizI', 'devI'], vcp=[], kw='\\bqueen\\b', fam='rAjYI mahizI devI', famkw='queen', group=None),
 S8('palace', 'Name a word for a palace', 'prAsAdaH', 'a palace', heads=[], skd=['prAsAdaH', 'saODam', 'harmyam'], vcp=['prAsAde', 'saODe', 'harmye'], kw='\\b(palace|mansion)\\b', fam='prAsAdaH saODam harmyam', famkw='(palace|mansion)', group=None),
 S8('temple', 'Name a word for a temple', 'devAlayaH', 'a temple', heads=[], skd=['devAlayaH', 'mandiram', 'devAgAram'], vcp=['devAlaye', 'mandire', 'devAgAre'], kw='\\btemple\\b', fam='devAlayaH mandiram devAgAram devakulam devAyatanam', famkw='temple', group=None),
 S8('guest', 'Name a word for a guest', 'atiTiH', 'a guest', heads=['atiTiH'], skd=['atiTiH', 'AgantukaH'], vcp=['Agantuke'], kw='\\bguest\\b', fam='atiTiH AgantukaH', famkw='guest', group=None),
 S8('old-man', 'Name a word for an old man', 'vfdDaH', 'an old man', heads=['vfdDaH'], skd=['vfdDaH', 'sTaviraH', 'jaraWaH'], vcp=['vfdDe', 'sTavire', 'jaraWe'], kw='\\bold man\\b', fam='vfdDaH sTaviraH jaraWaH', famkw='old man', group=None),
 S8('girl', 'Name a word for a girl', 'kanyA', 'a girl', heads=['kanyA', 'kumArI'], skd=['kanyA', 'kumArI', 'bAlA'], vcp=['kanyAyAm', 'bAlAyAm'], kw='\\b(girl|maiden|virgin)\\b', fam='kanyA kumArI bAlA', famkw='(girl|maiden|virgin)', group=None),
 S8('donkey', 'Name a word for a donkey', 'garDaBaH', 'a donkey', heads=['gardaBaH'], skd=['garDaBaH', 'KaraH', 'rAsaBaH'], vcp=['garDaBe', 'Kare', 'rAsaBe'], kw='\\b(ass|donkey)\\b', fam='garDaBaH KaraH rAsaBaH', famkw='(ass|donkey)', group='animals'),
 S8('camel', 'Name a word for a camel', 'uzwraH', 'a camel', heads=['uzwraH'], skd=['uzwraH', 'kramelakaH'], vcp=['uzwre', 'kramelake'], kw='\\bcamel\\b', fam='uzwraH kramelakaH', famkw='camel', group='animals'),
 S8('cat', 'Name a word for a cat', 'mArjAraH', 'a cat', heads=['mArjAraH'], skd=['mArjAraH', 'biqAlaH'], vcp=['mArjAre', 'biqAle'], kw='\\bcat\\b', fam='mArjAraH biqAlaH', famkw='cat', group='animals'),
 S8('parrot', 'Name a word for a parrot', 'SukaH', 'a parrot', heads=['SukaH'], skd=['SukaH', 'kIraH'], vcp=['Suke', 'kIre'], kw='\\bparrot\\b', fam='SukaH kIraH', famkw='parrot', group='birds'),
 S8('pigeon', 'Name a word for a pigeon or a dove', 'kapotaH', 'a pigeon', heads=['kapotaH'], skd=['kapotaH', 'pArAvataH'], vcp=['kapote', 'pArAvate'], kw='\\b(pigeon|dove)\\b', fam='kapotaH pArAvataH', famkw='(pigeon|dove)', group='birds'),
 S8('crocodile', 'Name a word for a crocodile', 'nakraH', 'a crocodile', heads=['nakraH', 'grAhaH'], skd=['nakraH', 'grAhaH', 'makaraH', 'kumBIraH'], vcp=['nakre', 'grAhe', 'makare', 'kumBIre'], kw='\\b(crocodile|alligator)\\b', fam='nakraH grAhaH makaraH kumBIraH', famkw='(crocodile|alligator)', group='fish'),
 S8('seed', 'Name a word for a seed', 'bIjam', 'a seed', heads=[], skd=['bIjam'], vcp=['bIje'], kw='\\bseed\\b', fam='bIjam', famkw='seed', group=None),
 S8('field', 'Name a word for a field', 'kzetram', 'a field', heads=['kzetram'], skd=['kzetram', 'kedAraH'], vcp=['kzetre', 'kedAre'], kw='\\b(field|cultivated land)\\b', fam='kzetram kedAraH', famkw='(field|cultivated land)', group=None),
 S8('village', 'Name a word for a village', 'grAmaH', 'a village', heads=['grAmaH'], skd=['grAmaH', 'pallI'], vcp=['grAme'], kw='\\b(village|hamlet)\\b', fam='grAmaH pallI', famkw='(village|hamlet)', group=None),
 S8('poverty', 'Name a word for poverty', 'dAridryam', 'poverty', heads=[], skd=['dAridryam', 'dEnyam'], vcp=['dAridrye', 'dEnye'], kw='\\b(poverty|indigence)\\b', fam='dAridryam dEnyam', famkw='(poverty|indigence)', group=None),
 S8('honour', 'Name a word for honour or respect', 'mAnaH', 'honour', heads=[], skd=['mAnaH', 'AdaraH', 'sammAnaH'], vcp=['mAne', 'Adare', 'sammAne'], kw='\\b(honour|respect|esteem)\\b', fam='mAnaH AdaraH sammAnaH', famkw='(honour|respect|esteem)', group=None),
 S8('effort', 'Name a word for effort', 'yatnaH', 'effort', heads=[], skd=['yatnaH', 'prayatnaH', 'udyamaH'], vcp=['yatne', 'prayatne', 'udyame'], kw='\\b(effort|exertion|endeavour)\\b', fam='yatnaH prayatnaH udyamaH', famkw='(effort|exertion|endeavour)', group=None),
 S8('peace', 'Name a word for peace or calm', 'SAntiH', 'peace', heads=['kAmakroDAdyaBAvaH'], skd=['SAntiH', 'SamaH'], vcp=['Same'], kw='\\b(peace|tranquillity|calm)\\b', fam='SAntiH SamaH', famkw='(peace|tranquillity|calm)', group=None),
 S8('wonder', 'Name a word for wonder', 'vismayaH', 'wonder', heads=[], skd=['vismayaH', 'AScaryam', 'adButam'], vcp=['vismaye', 'AScarye', 'adBute'], kw='\\b(wonder|astonishment|surprise)\\b', fam='vismayaH AScaryam adButam', famkw='(wonder|astonishment|surprise)', group=None),
 S8('doubt', 'Name a word for doubt', 'saMSayaH', 'doubt', heads=['saMSayajYAnam'], skd=['saMSayaH', 'sandehaH'], vcp=['saMSaye', 'sandehe'], kw='\\b(doubt|uncertainty)\\b', fam='saMSayaH sandehaH', famkw='(doubt|uncertainty)', group=None),
 S8('greed', 'Name a word for greed', 'loBaH', 'greed', heads=[], skd=['loBaH', 'tfzRA'], vcp=['loBe', 'tfzRAyAm'], kw='\\b(greed|avarice|covetousness)\\b', fam='loBaH tfzRA', famkw='(greed|avarice|covetousness)', group=None),
]
R8_PERSON = [
 P8('hanuman', 'Name Hanumān by any of his names', 'hanumAn', 'a name of Hanumān', bearer='Hanumat', g='m', ep=['hanumAn'], heads=[], skd=['hanUmAn', 'hanumAn'], fam='hanumAn hanUmAn AYjaneyaH mArutiH vAyuputraH pavanasutaH', group='hanuman'),
 P8('sita', 'Name Sītā by any of her names', 'sItA', 'a name of Sītā', bearer='S[iī]tā', g='f', ep=['sItA'], heads=[], skd=[], fam='sItA jAnakI vEdehI mETilI BUmijA', group='epic-women'),
 P8('karna', 'Name Karṇa by any of his names', 'karRaH', 'a name of Karṇa', bearer='Karṇa', g='m', ep=['karRavIraH'], heads=[], skd=[], fam='karRaH rADeyaH sUtaputraH aNgarAjaH vasuzeRaH', group='kurus'),
 P8('bhishma', 'Name Bhīṣma by any of his names', 'BIzmaH', 'a name of Bhīṣma', bearer='Bhīṣma', g='m', ep=['BIzmaH'], heads=[], skd=[], fam='BIzmaH gANgeyaH devavrataH SAntanavaH', group='kurus'),
 P8('bhima', 'Name Bhīma by any of his names', 'BImaH', 'a name of Bhīma', bearer='Bhīma(?:-?sena)?', g='m', ep=['BImaH'], heads=[], skd=['BImasenaH'], fam='BImaH BImasenaH vfkodaraH', group='pandavas'),
 P8('yudhishthira', 'Name Yudhiṣṭhira by any of his names', 'yuDizWiraH', 'a name of Yudhiṣṭhira', bearer='Yudhi-?ṣṭhira', g='m', ep=[], heads=[], skd=['yuDizWiraH'], fam='yuDizWiraH DarmarAjaH ajAtaSatruH DarmaputraH', group='pandavas'),
 P8('draupadi', 'Name Draupadī by any of her names', 'drOpadI', 'a name of Draupadī', bearer='Draupadī', g='f', ep=['drOpadI'], heads=[], skd=['drOpadI'], fam='drOpadI pAYcAlI kfzRA yAjYasenI', group='pandavas'),
 P8('brihaspati', 'Name Bṛhaspati by any of his names', 'bfhaspatiH', 'a name of Bṛhaspati', bearer='Bṛhas-?pati', g='m', ep=[], heads=['bfhaspatiH'], skd=[], fam='bfhaspatiH guruH surAcAryaH vAcaspatiH', group='sun-moon'),
 P8('shukra', 'Name Śukra by any of his names', 'SukraH', 'a name of Śukra', bearer='Śukra|Uśanas', g='m', ep=[], heads=['SukrAcAryaH'], skd=[], fam='SukraH SukrAcAryaH uSanA BArgavaH', group='sun-moon'),
 P8('rahu', 'Name Rāhu by any of his names', 'rAhuH', 'a name of Rāhu', bearer='Rāhu', g='m', ep=[], heads=['rAhuH'], skd=['rAhuH'], fam='rAhuH svarBAnuH sEMhikeyaH viDuntudaH', group='sun-moon'),
 P8('parashurama', 'Name Paraśurāma by any of his names', 'paraSurAmaH', 'a name of Paraśurāma', bearer='Paraśu-?rāma|Rāma Jāmadagnya|Jāmadagnya', g='m', ep=[], heads=[], skd=['paraSurAmaH'], fam='paraSurAmaH jAmadagnyaH BArgavaH', group=None),
 P8('narada', 'Name Nārada by any of his names', 'nAradaH', 'a name of Nārada', bearer='Nārada', g='m', ep=[], heads=[], skd=['nAradaH'], fam='nAradaH devarziH', group=None),
 P8('agastya', 'Name Agastya by any of his names', 'agastyaH', 'a name of Agastya', bearer='Agastya|Agasti', g='m', ep=[], heads=[], skd=['agastyaH'], fam='agastyaH kumBayoniH kumBajaH', group=None),
 P8('vyasa', 'Name Vyāsa by any of his names', 'vyAsaH', 'a name of Vyāsa', bearer='Vyāsa', g='m', ep=[], heads=[], skd=[], fam='vyAsaH vedavyAsaH bAdarAyaRaH kfzRadvEpAyanaH', group=None),
 P8('shesha', 'Name Śeṣa by any of his names', 'SezaH', 'a name of Śeṣa', bearer='Śeṣa|Ananta', g='m', ep=[], heads=['nAgAnAm_svAmiH'], skd=[], fam='SezaH anantaH', group=None),
]

R8_ALL = R8_SYN + R8_PERSON
SYN += R8_ALL
R8_IDS = [p['id'] for p in R8_ALL]
R5_IDS = list(R5_IDS) + R8_IDS      # round 8 cards get round 5's freezes: they never change an older card (chips, labels, jewels first)
for _p in R8_PERSON: BEARERS[_p['id']] = _nm(_p['bearer'])      # rule (a) reads the bearer's own name in MW's first sense
for _p in R8_ALL:
    if _p.get('r8group'): GROUPS[_p['id']] = _p['r8group']
for _p in R8_SYN: LABELS[_p['id']] = (' '.join([w for w in _p['gloss'].split() if w not in ('a', 'an', 'the', 'or')][:2]) + ' words').capitalize()
for _p in R8_PERSON: LABELS[_p['id']] = 'Names of ' + _p['gloss'].split(' of ', 1)[1].rstrip('.')
# the near-duplicate groups the new cards join
for _pid, _g in {'syn:epic-hero': 'epic-epithets', 'kind:vehicle': 'vehicles', 'kind:relative': 'family', 'kind:sky-thing': 'sky-words', 'kind:ornament': 'ornaments', 'kind:building': 'buildings'}.items(): GROUPS[_pid] = _g
for _pid in ('syn:hanuman', 'syn:karna', 'syn:bhishma', 'syn:bhima', 'syn:yudhishthira', 'syn:draupadi', 'syn:sita'): GROUPS[_pid] = 'epic-epithets'
for _pid, _g in {'syn:crown': 'ornaments', 'syn:garland': 'ornaments', 'syn:palace': 'buildings', 'syn:temple': 'buildings'}.items(): GROUPS[_pid] = _g
for _pid, _g in {'syn:mind': 'mind', 'kind:plant-part': 'plant-parts', 'syn:leaf-or-flower': 'plant-parts'}.items(): GROUPS[_pid] = _g      # bank overlap over one half: one group
# the person's own name where MW's article does not repeat it (कर्णः is "the ear" first): a closed curated entry, the reviewed band
for _pid, _k in {'syn:karna': 'karRaH', 'syn:bhima': 'BImasenaH', 'syn:draupadi': 'drOpadI', 'syn:parashurama': 'paraSurAmaH', 'syn:agastya': 'agastyaH', 'syn:vyasa': 'vyAsaH', 'syn:sita': 'sItA', 'syn:bhishma': 'BIzmaH'}.items():
    DE_EXTRA.setdefault(_pid, []).insert(0, {'sa': _dv(_k), 'evidence': 'curated (round 8): the person the card names', 'closed': 'round8'})
# round 6 retired eight round-5 synonym cards at the floor of 20; at the Amarakośa synonym floor of 15 they may ship again (same ids)
for _p in SYN:
    if _p['id'] in ('syn:face', 'syn:blood', 'syn:shame', 'syn:marriage', 'syn:charioteer', 'syn:cloth', 'syn:leaf-or-flower', 'syn:hunger-or-thirst'): _p.update(floor=15, minprim=10)

# ---- round 9 (recall integration, kosha/build/recall/REPORT.md proposal 5): lore:kavya also takes the neuter -म् titles that editions and
# classrooms print. The Śabdakalpadruma and the Vācaspatyam print कुमारसम्भवम्, मेघदूतम्, मृच्छकटिकम् and उत्तररामचरितम् in their citations;
# MW prints the masculine headwords (raghu-vaṃśa m. "N. of Kālidāsa's celebrated poem" …) and śākuntala n. "= abhijñāna-śakuntala".
# The masculine forms stay. Not added: विक्रमोर्वशीयम् (no source prints the -īya title; the card has विक्रमोर्वशी).
_R9_KAVYA = [('raGuvaMSam', 'MW raghu-vaṃśa m. "N. of Kālidāsa\'s celebrated poem"; ŚKD cites रघुवंशे'),
             ('kumArasamBavam', 'MW kumāra-sambhava m. "N. of a poem by Kālidāsa"; ŚKD/VCP print कुमारसम्भवम्'),
             ('meGadUtam', 'MW megha-dūta m. "N. of a celebrated poem"; ŚKD/VCP print मेघदूतम्'),
             ('SiSupAlavaDam', 'MW śiśu-pāla-vadha m. "N. of a poem by Māgha"; ŚKD cites शिशुपालवधे'),
             ('ftusaMhAram', 'MW ṛtu-saṃhāra m. "N. of a poem ascribed to Kālidāsa"; ŚKD cites ऋतुसंहारे'),
             ('mfcCakawikam', 'MW mṛc-chakaṭikā f. "N. of a celebrated drama"; ŚKD/VCP print मृच्छकटिकम्'),
             ('aBijYAnaSAkuntalam', 'MW śākuntala n. "= abhijñāna-śakuntala"; ŚKD cites अभिज्ञानशाकुन्तले')]
for _k, _ev in _R9_KAVYA:
    DE_EXTRA.setdefault('lore:kavya', []).append({'sa': _dv(_k), 'evidence': 'title form (round 9): ' + _ev, 'closed': 'round9-kavya-title'})
# round 9: recall-accept made these pairs overlap by more than half: one group each, so the daily spaces them
GROUPS['syn:cloth'] = GROUPS.get('kind:clothing', 'kind:clothing'); GROUPS['syn:cow-or-bull'] = GROUPS.get('kind:domestic-animal', 'kind:domestic-animal')

# ---- round 12 (v5, 17 Dec; owner: "a really deep bench of words"): adjective synonym cards. 03 now reads the
# Amarakośa's adjective rows (vi., mostly the viśeṣyanighna-varga, which was 20% covered) as masculine citation forms,
# like every adjective answer (शुक्लः, धवलः). Each card: the Amarakośa group(s) that hold its words, MW's first-sense
# route, Śabdakalpadruma / Vācaspatyam one-word definitions and a familiar list; floor 15, at least 10 primary.
def _loc12(w):
    if w.endswith('aH'): return w[:-2] + 'e'
    if w.endswith('A'): return w + 'yAm'
    return None
_R12 = [
 # (id, meaning (title: "Name a word meaning …"), gloss, familiar words (chip first), MW first-sense words, Amarakośa heads)
 ('skilled', 'skilled', 'skilled', 'kuSalaH nipuRaH pravIRaH dakzaH caturaH pawuH', r'\b(skilful|skilled|clever|expert|dexterous|proficient)\b', ['kuSalaH', 'caturaH']),
 ('excellent', 'best or excellent', 'best or excellent', 'uttamaH SrezWaH muKyaH pravaraH varaH agraH', r'\b(best|excellent|chief|foremost|most excellent|principal)\b', ['SrezWam', 'atiSoBanaH']),
 ('beautiful', 'beautiful', 'beautiful', 'sundaraH ruciraH cAruH manojYaH manoramaH kAntaH SoBanaH', r'\b(beautiful|lovely|charming|handsome|pretty)\b', ['manoramam']),
 ('near', 'near', 'near', 'samIpaH nikawaH AsannaH antikaH', r'\b(near|close|proximate|neighbouring|adjacent)\b', ['samIpaH']),
 ('whole', 'all or whole', 'all or whole', 'sarvaH samastaH sakalaH aKilaH niKilaH pUrRaH kftsnaH', r'\b(all|whole|entire|complete)\b', ['samagram']),
 ('crooked', 'crooked or bent', 'crooked or bent', 'vakraH kuwilaH jihmaH BugnaH nataH', r'\b(crooked|curved|bent|tortuous)\b', ['vakram']),
 ('terrible', 'terrible', 'terrible', 'BayaMkaraH GoraH BIzaRaH dAruRaH BEravaH BayAnakaH', r'\b(terrible|dreadful|frightful|horrible|formidable)\b', ['BayAnakarasaH']),
 ('many', 'many or much', 'many or much', 'bahuH bahulaH pracuraH praBUtaH BUriH', r'\b(much|many|abundant|numerous|plentiful|ample)\b', ['bahulam']),
 ('unsteady', 'unsteady', 'unsteady', 'calaH caYcalaH lolaH taralaH capalaH', r'\b(unsteady|tremulous|fickle|wavering|shaking|trembling)\b', ['calanam']),
 ('hard', 'hard or harsh', 'hard or harsh', 'kaWinaH kaWoraH krUraH nizWuraH dfQaH', r'\b(hard|harsh|cruel|stiff|rough|firm)\b', ['kaWinam']),
 ('cold', 'cold', 'cold', 'SItaH SItalaH SiSiraH himaH tuzAraH', r'\b(cold|cool|chilly|frigid|frosty)\b', ['SItaladravyam']),
 ('new', 'new', 'new', 'navaH nUtanaH navInaH navyaH aBinavaH', r'\b(new|fresh|recent|novel)\b', ['nUtanaH']),
 ('small', 'small or thin', 'small or thin', 'alpaH sUkzmaH kfSaH tanuH stokaH', r'\b(small|little|tiny|thin|slender)\b', ['sUkzmam']),
 ('large', 'large or wide', 'large or wide', 'mahAn bfhan viSAlaH vipulaH pfTuH', r'\b(large|great|big|vast|wide|broad|huge|extensive)\b', ['vistftam']),
 ('glad', 'glad', 'glad', 'hfzwaH muditaH prItaH tfptaH prasannaH', r'\b(glad|joyful|delighted|rejoicing|pleased|happy|cheerful)\b', ['pramuditaH', 'harzitamanaH']),
 ('ancient', 'old or ancient', 'old or ancient', 'purAtanaH purARaH prAcInaH cirantanaH', r'\b(old|ancient|former|antique|primeval)\b', ['purAtanaH']),
 ('famous', 'famous', 'famous', 'prasidDaH viSrutaH KyAtaH vijYAtaH', r'\b(famous|celebrated|renowned|well-known|known)\b', ['prasidDaH']),
 ('foolish', 'foolish', 'foolish', 'mUrKaH mUQaH ajYaH bAliSaH jaqaH', r'\b(foolish|stupid|dull|ignorant|silly)\b', ['mUrKaH']),
 ('eternal', 'eternal', 'eternal', 'nityaH SASvataH sanAtanaH DruvaH', r'\b(eternal|perpetual|everlasting|constant|permanent|lasting)\b', ['nityam']),
 ('high', 'high or tall', 'high or tall', 'uccaH unnataH tuNgaH prAMSuH', r'\b(high|lofty|tall|elevated)\b', ['unnataH']),
 ('quick', 'quick', 'quick', 'SIGraH tvaritaH kzipraH drutaH vegavAn', r'\b(quick|swift|speedy|rapid|hasty)\b', ['SIGram', 'tvaritavanmAtraH']),
 ('alike', 'alike', 'alike', 'samaH tulyaH sadfSaH samAnaH', r'\b(like|similar|resembling|equal|alike)\b', ['sadfSaH']),
 ('blooming', 'in full bloom', 'in bloom', 'PullaH praPullaH vikacaH sPuwaH utPullaH', r'\b(blown|blossoming|expanded|in bloom|flowering)\b', ['praPullitavfkzaH']),
 ('kind', 'kind or merciful', 'kind or merciful', 'dayAluH kfpAluH kAruRikaH', r'\b(compassionate|merciful|kind|tender-hearted)\b', ['dayAluH']),
 ('poor', 'poor', 'poor', 'daridraH dInaH niHsvaH durgataH', r'\b(poor|needy|indigent|destitute)\b', ['daridraH']),
 ('greedy', 'greedy', 'greedy', 'lubDaH gfDnuH tfzRak lolupaH', r'\b(greedy|covetous|avaricious)\b', ['lubDaH']),
 ('timid', 'timid', 'timid', 'BIruH BIrukaH trastaH', r'\b(timid|fearful|cowardly|shy)\b', ['BayaSAlI']),
 ('talkative', 'talkative', 'talkative', 'vAcAlaH jalpAkaH vAcAwaH', r'\b(talkative|loquacious|garrulous|chattering|babbling)\b', ['bahuBAzI']),
 ('free', 'free or independent', 'free', 'svatantraH svacCandaH svErI', r'\b(independent|free|self-willed|unrestrained)\b', ['svatantraH']),
 ('adorned', 'adorned', 'adorned', 'BUzitaH alaNkftaH maRqitaH parizkftaH', r'\b(adorned|decorated|ornamented|embellished)\b', ['BUzitaH']),
]
R12_SYN = []
for _pid, _mean, _gl, _ws, _kw, _hs in _R12:
    _w = _ws.split()
    _p = S8(_pid, 'Name a word meaning ' + _mean, _w[0], _gl, heads=_hs, skd=_w, vcp=[x for x in map(_loc12, _w) if x], kw=_kw, fam=_ws, famkw=_kw.replace('\\b', ''), group=None)
    _p['adjcard'] = True
    R12_SYN.append(_p)
    LABELS[_p['id']] = {'whole': 'Whole, all words', 'blooming': 'Blooming words', 'free': 'Free words', 'hard': 'Hard or harsh', 'small': 'Small or thin', 'excellent': 'Best or excellent'}.get(_pid, (_gl.split(' or ')[0] + ' words').capitalize())
SYN += R12_SYN
R12_IDS = [p['id'] for p in R12_SYN]
R5_IDS = list(R5_IDS) + R12_IDS      # round 5's freezes: a new card never changes an older one
# round 12: verb cards. A root belongs by the first meaning word of its Dhātupāṭha entry, or by the platform's own
# first gloss (as for the six older verb cards).
R12_VERB = [
 V('shining', 'Name a verb of shining', 'a verb of shining', ['दीप्तौ', 'दीप्ति', 'प्रकाशन', 'भासन', 'द्युति', 'शोभा', 'शोभायाम्', 'ज्वलन', 'दीपन', 'कान्ति'], r'\b(shine|shines|glitter|glow|blaze|gleam|sparkle|be bright|flash|be radiant|be resplendent)\b'),
 V('making', 'Name a verb of making or doing', 'a verb of making or doing', ['करण', 'निर्माण', 'रचन', 'सर्जन', 'विसर्ग', 'सृष्टि'], r'\b(make|makes|do|does|build|create|form|fashion|compose|produce|construct|prepare|write|paint|weave|sew)\b'),
 V('staying', 'Name a verb of staying or resting', 'a verb of staying or resting', ['निवास', 'स्थाने', 'स्थिति', 'स्वप्ने', 'उपवेशन', 'विश्राम', 'शयन', 'वासे'], r'\b(dwell|dwells|live|lives|stay|remain|stand|sit|lie|sleep|rest|abide|wait|inhabit)\b'),
 V('growing', 'Name a verb of growing', 'a verb of growing or arising', ['वृद्धि', 'वृद्धौ', 'वर्धन', 'उद्भव', 'प्रादुर्भाव', 'उत्पत्ति'], r'\b(grow|grows|increase|swell|flourish|thrive|be born|arise|spring up|prosper)\b'),
]
for _v, _chip in zip(R12_VERB, ('BAti', 'karoti', 'vasati', 'varDate')):
    _v['chip'] = _chip
    LABELS[_v['id']] = {'verb:shining': 'Shining verbs', 'verb:making': 'Making verbs', 'verb:staying': 'Staying verbs', 'verb:growing': 'Growing verbs'}[_v['id']]
VERB += R12_VERB
R12_IDS += [v['id'] for v in R12_VERB]
R5_IDS = list(R5_IDS) + [v['id'] for v in R12_VERB]
# ---- round 13 (owner, 18 Dec: "too generic: a lot of words end in this but are not accepted"). The abstract nouns in -त्व and -ता
# are retired. Pāṇini 5.1.119 (तस्य भावस्त्वतलौ) forms them from any noun or adjective, so no list can hold the right answers: of the
# 819 such nouns a learner can form from the course's nouns and adjectives, Monier-Williams and Apte print 200 and the card took 21
# (shape audit of 18 Dec). The other spelling cards keep the dictionary standard of 05_catalog.py (round 13).
R13_RETIRED = {
    'shape:ends-tvam': 'retired in round 13: -त्व makes an abstract noun of any noun or adjective (Pāṇini 5.1.119), so no list of answers is complete',
    'shape:ends-ta': 'retired in round 13: -ता makes an abstract noun of any noun or adjective (Pāṇini 5.1.119), so no list of answers is complete',
}
SHAPE = [p for p in SHAPE if p['id'] not in R13_RETIRED]
RETIRED.update(R13_RETIRED)

# Round 17 (owner, 23 Dec, "Yes" to linking the Amarakośa groups of a she-, young, old or other kind of an animal to its card): each
# group below is one Amarakośa synonym set whose words all name the card's animal itself (a young elephant, an old bull, a
# female frog, a well-bred horse). Sets about an animal's parts, cries, herds, keepers or named individuals stay off.
R17_HEADS = {
    'syn:elephant': ['karipotaH'],                                                        # 2.8.35 a young elephant
    'syn:horse': ['kulInASvaH', 'samyaggatimAn_vAjiH', 'aSvameDIyavAjiH', 'aDikavegavAjiH', 'SuklASvaH', 'BAravAhyaSvaH'],      # 2.8.44-46
    'syn:cow-or-bull': ['mahAvfzaBaH', 'vfdDavfzaBaH', 'ArabDayOvanavfzaBaH', 'spazwatAruRyavfzaBaH', 'SrezWA_gOH', 'ekavarzA_gOH',
                        'vanDyA_gOH', 'dIrGakAlena_prasUtA_gOH', 'nUtanaprasUtA_gOH', 'banDanasTitA_gOH'],                   # 2.9.61-72
    'syn:goat-or-sheep': ['ajA'],                                                         # 2.9.76 a she-goat
    'syn:fish-or-frog': ['maRqUkI'],                                                      # 1.10.24 a female frog
}
for _p in SYN:
    for _h in R17_HEADS.get(_p['id'], []):
        if _h not in _p['heads']: _p['heads'].append(_h)
