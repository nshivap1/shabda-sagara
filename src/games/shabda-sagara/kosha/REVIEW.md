# kosha — review sheet

This file is for the Sanskrit accuracy reviewer. Everything below the preface is generated from the built files by `build/06_docs.py`.
Nothing in the pack has been reviewed by a second person; `humanReviewed` is set nowhere.

## What to read first

1. **§B, the top 20 of every prompt.** These are the words a learner sees as hints and first answers. The first eight should be the eight a schoolchild would say.
2. **§D, the override table.** Every hand correction of a single word, with its reason.
3. **§E and §F, the hand-keyed lists.** The order of the reviewed-familiar words and of the lore lists is a judgement of familiarity made by the data engineer. Each item is machine-confirmed as a headword; the *order* is not.
4. **§C, the verb classes**, which were read in full.
5. **§G, what was held back**, in case a reviewer can supply the missing confirmation.

## How a row got here

A word is shipped when two independent source families know it with that gender and its nominative has two confirmations (README, "Rules").
A membership comes through a route; the measured precision of each route is in the README and in `build/routes.json`.
The estimate in the last column of §A is a weighted mean of those route precisions, not a separate read of that prompt.

## Rows the data engineer already doubts

- क्रोष्टुः (jackal): the nominative of kroṣṭu is irregular (क्रोष्टा); this form came through the regular u-stem rule with a second confirmation. Left in, deep in the tail; a reviewer should decide.
- पुण्यम् under Kubera: an artefact of how the UoH file splits one verse; removed by the override table. Other artefacts of the same kind may exist in that file.
- लवणः as "camel" and करः as a river (DCS sense tree), सुशाकः as "eye" (Śabdakalpadruma): each is in its source, none could be confirmed elsewhere.
- प्रेमभक्तिः under Kṛṣṇa (Vācaspatyam): the first word of a longer definition was taken as a synonym. One such row in a 50-row read.
- Śabdakalpadruma writes "-वृक्षः" of plants that are not trees (sesame, a creeper). About 4 % of the rows read in `kind:tree` through that route.
- Tail members of the epic character prompts are "names attested at least three times in that epic and glossed as that kind of name by both Monier-Williams and the DCS". They include gods and ancestors who are only mentioned there (कार्तिकेयः, दनुः in the Rāmāyaṇa prompt).
- `kind:celestial-being` still has named individuals where the source gives no sign that the word is a name (ताम्रकर्णी, a female elephant of a quarter). The proper-name rules removed 93 such rows (§H); it cannot be complete.
- गलति is not accepted as a verb of eating although the Dhātupāṭha gives that sense first; पीयते is accepted as a verb of drinking (पीङ् पाने). Both would matter only if `verb:eating` is shipped.

## Decisions that a reviewer may want to overturn

- **Avatāras and epic heroes are not in `lore:deity`.** Rāma, Kṛṣṇa, Hanumān, Garuḍa and Śeṣa have their own prompts; the deity prompt opens with शिवः, विष्णुः, गणेशः, लक्ष्मीः, सरस्वती, इन्द्रः, अग्निः, सूर्यः.
- **A platform word is a head only where it is the same item.** कर्णः "ear" is a head of `kind:body-part`; in the Mahābhārata prompt कर्णः is the hero, a reviewed-familiar word with no headId. वनम् is a deep answer of `syn:water`, not a head.
- **Many-meaninged words are deep in class prompts.** A word with four or more Amarakośa meanings (हरिः) sits at rarity 800+ in every `kind` prompt, whichever row put it there.
- **The genus word is an answer of its class** where the platform or the reviewed list has it (वृक्षः in `kind:tree`, भूषणम् in `kind:ornament`), but कुसुमम् is only a deep answer of the flower prompt.
- **Time adverbs are answers of `kind:time`** (अद्य, श्वः, प्रातः; gender `x`), because learners give them.
- **The spelling cards take the dictionary standard (round 13, 18 Dec).** A `shape` card accepts every verified word of its shape (adjectives too, cited in the masculine) and the *one-dictionary words*, which are single-source plus morphology and wait for a human reviewer: Monier-Williams prints the word with its gender or as an adjective (m. f. n.), it is a regular vowel stem or a -मत्/-वत् possessive with a verified base, the gender row is a word of its own in literature (not L., not ifc. only, not doubtful), the corpus does not contradict the gender, the content screen passes (English MW senses and Devanagari fragments), and either the corpus uses it in that gender or, on a formation card (महा-, सु-/दुर्-, a number, -पतिः, -करः/-कारः, -जः, -दः), its other part is a verified word. Those words are deep (rarity 800+), never jewels, and left out where they are one slip or one ending from a course word. Their count per card is `round13_one_dictionary` in `catalog_report.json`; the Sanskrit review is `/home/claude/reviews/review-r13-sanskrit.md`. A reviewer who wants two source families here too should set the pool back in `05_catalog.py` (round 13); the -त्वम् and -ता cards stay retired either way, because Pāṇini 5.1.119 makes those nouns of any noun or adjective.
- **Names from the hymns (round 14, 18 Dec).** The owner asked for the sahasranāmas of the common gods, every name counting. The names of the Viṣṇusahasranāma (Mahābhārata 13.135) and the Lalitāsahasranāma (Brahmāṇḍapurāṇa) come from two documents of sanskritdocuments.org each, the stotra and the nāmāvalī, typed apart: a name is kept only where both agree (`build/sahasra/`); the Śivasahasranāma of the Mahābhārata (13.17) comes from the DCS text, every nominative of its name list. They stand on `syn:vishnu`, `syn:shiva` and a new `syn:lalita`, each with its locus, at their lexicon rarity (650 when no dictionary has them), never familiar answers, never inherited by `lore:deity`. Left out, with the reason in `$KOSHA_WORK/tmp/sahasra_report.json`: over 14 akṣaras, one akṣara, the sensitive list and the hymns' own erotic, genital, intoxication and varṇa words, the reviewer's probes, another god's familiar name, round 13's wrong-gender spellings. These names are single-source (the hymn) and wait for a human reviewer; the Sanskrit review of the round is `/home/claude/reviews/review-r14-sanskrit.md`.
- **The Karṇa card (round 15, 19 Dec).** The owner decided that `syn:karna` ships with सूतपुत्रः, the epic's own name for Karṇa, which round 11 had dropped under the no-caste rule; it is also an answer of `syn:epic-hero`. सौतिः (also the narrator Ugraśravas) and वृषसेनः (his son) stay out. The card's other answers are the dictionary's (राधेयः, वसुषेणः, वैकर्तनः, आधिरथिः, आर्किः), कर्णः from MW L44787 ("N. of a king of Aṅga"; the course word कर्णः is the ear and no longer heads this card), and the eight son-of names the round-11 review passed (`curated/epic-names.json`). Four name cards now name their bearer in Devanagari: इन्द्र, यम, अर्जुन, बुद्ध.
- **Senses from later MW entries (round 16, 23 Dec).** The owner's अजा was refused on `syn:goat-or-sheep`: the MW route read only a word's first row, and अजा's is "N. of Prakṛti" (the she-goat is the headword L2101). The route now also reads a later headword of the same word (MW H1-H4, with its own gender), a head noun with a sex or age word (she-/he-, female, male, young: छागा, हंसी), and an entry that is only "id.", read as the entry just before it when that is the same word in another gender (छागी after छागा). Lexicographers-only and Nighaṇṭu-only senses do not count; such a word is never a jewel, and a later headword's sense is deep (650+), because the corpus count is the first headword's. Only shipping cards take them. The Sanskrit review of all 187 found (`/home/claude/reviews/review-r16-sanskrit.json`) dropped 22 in `overrides.json` (unattested nominatives, a wrong gender, another word's case form, one-text or Wilson-only senses, the teen rule); 165 stay. Low-confidence accepts the review named (dictionary-only: कीटमाता, कोशकारिका, घोरवाशिनी, पिल्लका, कनेरा, एडी) wait for the human reviewer.
- **Linked Amarakośa sets (round 17, 23 Dec).** `prompts.py` `R17_HEADS` links 19 Amarakośa sets that name a kind of an animal (a young elephant 2.8.35; well-bred, trained, sacrificial, fleet, white and pack horses 2.8.44-46; large, old and young bulls and kinds of cow 2.9.61-72; the she-goat 2.9.76; the female frog 1.10.24) to the five animal cards. The round-17 Sanskrit review (`/home/claude/reviews/review-r17-sanskrit.json`) dropped सितः, जवाधिकः, कुलीनः and वन्ध्या; 24 stay, none a jewel. कर्कः 'a white horse' stays on MBh 7.107 (MW L44623).

<!-- generated by kosha/build/06_docs.py; do not edit by hand -->

## A. Per-prompt table

Source mix counts memberships by kind of route: `pack` platform word, `list` hand-keyed and machine-confirmed, `famlist` reviewed-familiar word confirmed by a Monier-Williams gloss keyword, `ak` Amarakośa (UoH knowledge net), `akhead` Amarakośa head word, `mw` Monier-Williams gloss pattern, `mwn` MW proper name ∩ DCS name-lemma, `sb` DCS sense tree, `skd` Śabdakalpadruma, `vcp` Vācaspatyam, `shape` platform akṣara test, `dp`/`dhatupatha+dcs` Dhātupāṭha + DCS-attested form. The last column is the membership-weighted mean of the measured route precisions (README, "Precision"); it is an estimate, not a separate read of that prompt.

| id | n | heads | first 8 members | jewels | source mix | est. tail precision |
|---|---|---|---|---|---|---|
| `syn:water` | 87 | 4 | जलम् · पानीयम् · वारि · नीरम् · तोयम् · सलिलम् · अम्बु · उदकम् | अङ्कुपम् · अङ्कावङ्कम् · बृबूकम् | ak 26, mw 17, pack 4, sb 25, skd 53, vcp 42 | 97.9 % |
| `syn:sun` | 265 | 2 | सूर्यः · भानुः · रविः · भास्करः · दिवाकरः · आदित्यः · दिनकरः · सविता | तमिस्रहा · अरुणकरः · किरणपाणिः | ak 52, curated 2, mw 124, pack 2, recall 1, sb 93, skd 140, vcp 95 | 98.0 % |
| `syn:moon` | 245 | 2 | चन्द्रः · इन्दुः · शशी · सोमः · शशाङ्कः · विधुः · निशाकरः · हिमांशुः | ग्रहाग्रेसरः · शतमयूखः · तारकाराजः | ak 20, curated 4, mw 137, pack 2, recall 3, skd 131, vcp 86 | 98.1 % |
| `syn:fire` | 180 | 1 | अग्निः · अनलः · पावकः · वह्निः · हुताशनः · ज्वलनः · कृशानुः · दहनः | धूमकेतनः · हिमापहः · हिरण्यबिन्दुः | ak 34, curated 1, mw 82, pack 1, skd 113, vcp 69 | 97.9 % |
| `syn:wind` | 94 | 2 | वायुः · पवनः · अनिलः · समीरः · मारुतः · वातः · समीरणः · मरुत् | नानागतिः · श्वासानिलः · सततगतिः | ak 20, curated 1, mw 28, pack 2, skd 60, vcp 43 | 97.9 % |
| `syn:earth` | 102 | 3 | भूमिः · पृथिवी · धरा · वसुधा · वसुन्धरा · मही · धरणी · अवनिः | गह्वरी · कुम्भिनी · सागराम्बरा | ak 37, mw 56, pack 3, skd 58, vcp 25 | 97.9 % |
| `syn:sky` | 40 | 2 | आकाशः · गगनम् · नभः · व्योम · अम्बरम् · अन्तरिक्षम् · खम् · वियत् | सुरवर्त्म · घनपदवी · महाबिलम् | ak 19, curated 5, mw 4, pack 2, recall 2, skd 23, vcp 16 | 97.9 % |
| `syn:ocean` | 124 | 2 | समुद्रः · सागरः · सिन्धुः · जलधिः · उदधिः · रत्नाकरः · अर्णवः · पयोधिः | उदकार्णवः · वरुणावासः · सलिलनिधिः | ak 15, curated 3, mw 59, pack 2, recall 2, skd 72, vcp 45 | 98.1 % |
| `syn:river` | 61 | 2 | नदी · तरङ्गिणी · तटिनी · निम्नगा · आपगा · स्रवन्ती · सरित् · सरस्वती | परिष्यन्दः · समुद्रयोषित् · रुजाना | ak 16, curated 3, mw 32, pack 2, recall 1, skd 42, vcp 17 | 97.9 % |
| `syn:mountain` | 73 | 2 | पर्वतः · गिरिः · शैलः · अचलः · अद्रिः · नगः · भूधरः · शिखरी | जगतीधरः · धरित्रीधरः · पृथिवीभृत् | ak 13, curated 6, mw 36, pack 2, recall 5, skd 26, vcp 25 | 98.3 % |
| `syn:cloud` | 89 | 1 | मेघः · जलदः · घनः · वारिदः · पयोदः · जीमूतः · अम्बुदः · जलधरः | सलिलधरः · वारिगर्भः · शिरिम्बिठः | ak 15, curated 1, famlist 1, mw 28, pack 1, skd 63, vcp 45 | 98.0 % |
| `syn:night` | 56 | 2 | रात्रिः · रजनी · यामिनी · शर्वरी · विभावरी · क्षपा · त्रियामा · क्षणदा | शिरिणा · ताराभूषा · निशिता | ak 12, curated 4, mw 23, pack 2, recall 1, skd 39, vcp 16 | 97.9 % |
| `syn:lotus` | 66 | 1 | कमलम् · पङ्कजम् · अरविन्दम् · नलिनम् · राजीवम् · उत्पलम् · अम्बुजम् · सरोजम् | महोत्पलम् · सरसिरुहम् · अम्बुरुहिणी | ak 19, curated 5, famlist 1, mw 14, pack 1, recall 3, skd 40, vcp 34 | 98.0 % |
| `syn:tree` | 33 | 1 | वृक्षः · तरुः · पादपः · द्रुमः · महीरुहः · विटपी · शाखी · भूरुहः | धरणीरुहः · महीप्ररोहः · धरणिजः | ak 11, curated 3, famlist 2, mw 21, pack 1 | 98.4 % |
| `syn:gold` | 64 | 1 | सुवर्णम् · स्वर्णम् · कनकम् · हेम · काञ्चनम् · हिरण्यम् · जातरूपम् · चामीकरम् | पुरटम् · हेमकम् | ak 20, mw 19, pack 1, skd 42, vcp 21 | 97.8 % |
| `syn:king` | 137 | 2 | राजा · नृपः · भूपः · भूपतिः · नरपतिः · नरेन्द्रः · महीपतिः · पार्थिवः | अवनिपः · उर्वीपतिः · क्षमापतिः | ak 8, curated 8, mw 98, pack 2, recall 4, skd 35, vcp 16 | 98.4 % |
| `syn:elephant` | 106 | 2 | गजः · हस्ती · करी · कुञ्जरः · द्विपः · वारणः · दन्ती · द्विरदः | रदनी · करटी | ak 20, curated 3, mw 32, pack 2, recall 2, sb 54, skd 50, vcp 36 | 98.0 % |
| `syn:horse` | 58 | 1 | अश्वः · हयः · तुरगः · वाजी · घोटकः · तुरङ्गः · सैन्धवः · तुरङ्गमः | श्रीभ्राता | ak 21, curated 4, mw 15, pack 1, skd 32, vcp 17 | 97.8 % |
| `syn:snake` | 101 | 1 | सर्पः · भुजङ्गः · अहिः · नागः · पन्नगः · उरगः · व्यालः · विषधरः | फणधरः · उरङ्गः · अनिलाशनः | ak 31, mw 36, pack 1, skd 60, vcp 30 | 97.8 % |
| `syn:bird` | 80 | 3 | पक्षी · खगः · विहङ्गः · द्विजः · शकुन्तः · अण्डजः · पतङ्गः · विहङ्गमः | नभसङ्गमः · गगनचरः · गोपापुत्रः | ak 24, mw 31, pack 3, skd 44, vcp 27 | 97.9 % |
| `syn:lion` | 63 | 1 | सिंहः · केसरी · मृगेन्द्रः · मृगराजः · पञ्चाननः · कण्ठीरवः · हर्यक्षः · हरिः | मृगप्रभुः · मृगेश्वरः · हरिणेशः | ak 11, curated 2, famlist 1, mw 20, pack 1, recall 1, skd 40, vcp 23 | 98.0 % |
| `syn:monkey` | 29 | 2 | वानरः · कपिः · मर्कटः · प्लवङ्गः · शाखामृगः · कीशः · प्लवगः · प्लवङ्गमः | हरी | ak 9, curated 2, famlist 1, mw 8, pack 2, skd 18, vcp 12 | 98.0 % |
| `syn:bee` | 57 | 2 | भ्रमरः · अलिः · भृङ्गः · षट्पदः · मधुपः · द्विरेफः · मधुव्रतः · मधुलिट् | आरङ्गरः · मध्वकः | ak 14, curated 2, mw 21, pack 2, recall 1, skd 30, vcp 13 | 97.9 % |
| `syn:arrow` | 31 | 0 | बाणः · शरः · इषुः · विशिखः · सायकः · नाराचः · मार्गणः · पत्री | इषुका | ak 11, curated 1, famlist 3, mw 9, skd 17, vcp 4 | 97.8 % |
| `syn:house` | 53 | 3 | गृहम् · मन्दिरम् · भवनम् · गेहम् · सदनम् · आलयः · निकेतनम् · आगारम् | शालिका · अस्तकः · निकाय्यः | ak 15, curated 4, mw 23, pack 3, recall 1, skd 28, vcp 29 | 98.2 % |
| `syn:body` | 38 | 2 | शरीरम् · देहः · कायः · तनुः · वपुः · गात्रम् · कलेवरम् · कलेवरः | भोगस्थानम् · सन्देह्यः · गात्रकम् | ak 13, curated 2, mw 13, pack 2, skd 21, vcp 13 | 97.9 % |
| `syn:eye-or-ear` | 24 | 2 | नेत्रम् · नयनम् · लोचनम् · चक्षुः · दृक् · श्रोत्रम् · श्रवणम् · श्रुतिः | शब्दग्रहः · अम्बकम् · आविर्मुखी | ak 13, curated 1, famlist 1, mw 5, pack 4, recall 1, skd 14, vcp 8 | 98.0 % |
| `syn:woman` | 47 | 5 | स्त्री · महिला · नारी · युवतिः · वधूः · वनिता · ललना · अङ्गना | प्रतीपदर्शिनी · महेला · शतपत्त्रा | ak 11, curated 5, famlist 3, mw 22, pack 5, recall 1, skd 17 | 98.2 % |
| `syn:friend-or-enemy` | 54 | 6 | मित्रम् · सखी · शत्रुः · बन्धुः · अरिः · रिपुः · वैरी · अरातिः | प्रतिसामन्तः · सहायकृत् · परिपन्थकः | ak 19, curated 4, famlist 1, mw 20, pack 6, recall 3, skd 22, vcp 14 | 98.2 % |
| `syn:forest-or-garden` | 33 | 3 | वनम् · उद्यानम् · अरण्यम् · काननम् · विपिनम् · अटवी · कान्तारः · उपवनम् | मण्डवाटः · मण्डलवाटः | ak 6, curated 4, famlist 3, mw 10, pack 3, recall 1, skd 17, vcp 6 | 98.2 % |
| `syn:war` | 55 | 0 | युद्धम् · सङ्ग्रामः · रणः · समरः · आहवः · संयुगः · समित् · आजिः | अभ्यामर्दः · आस्कन्दनम् · योधनम् | ak 30, curated 3, mw 9, recall 1, skd 26, vcp 25 | 97.8 % |
| `syn:wise-person` | 38 | 4 | बुद्धिमान् · पण्डितः · बुधः · सूरिः · कोविदः · मनीषी · प्राज्ञः · विचक्षणः | पण्डितकः | ak 23, curated 2, mw 3, pack 4, recall 2, skd 17, vcp 13 | 97.9 % |
| `syn:path` | 33 | 4 | मार्गः · वीथिः · राजमार्गः · अध्वा · वर्त्म · पदवी · सरणिः · पद्धतिः | एकपदी · नियानम् | ak 12, curated 2, mw 13, pack 4, skd 1, vcp 15 | 98.5 % |
| `syn:ray-or-light` | 65 | 4 | प्रकाशः · भानुः · रश्मिः · करः · अंशुः · मयूखः · मरीचिः · प्रभा | आरात्रिकम् · दीपिका · पटरम् | ak 21, curated 3, mw 26, pack 4, skd 21, vcp 15 | 98.1 % |
| `syn:sound` | 62 | 1 | शब्दः · ध्वनिः · नादः · रवः · स्वनः · निस्वनः · घोषः · निनादः | नदथुः · निस्वानः · विनिर्घोषः | ak 17, curated 3, famlist 1, mw 37, pack 1, recall 1, skd 31, vcp 16 | 98.1 % |
| `syn:wealth` | 29 | 2 | धनम् · वित्तम् · अर्थः · द्रविणम् · वसु · स्वम् · सम्पत् · द्रव्यम् | स्वापतेयम् · वेदता | ak 13, curated 2, famlist 2, mw 9, pack 2, skd 11, vcp 12 | 98.1 % |
| `syn:sin-or-merit` | 39 | 2 | पापम् · धर्मः · अघम् · दुरितम् · कल्मषम् · एनः · किल्बिषम् · पुण्यम् | दुष्कर्म | ak 19, curated 1, mw 4, pack 2, skd 24, vcp 20 | 97.8 % |
| `syn:sacrifice` | 68 | 0 | यज्ञः · यागः · क्रतुः · मखः · अध्वरः · सवः · पूजा · अर्चा | अनुप्रदानम् · प्रयतिः · उपहारकः | ak 13, curated 12, mw 41, recall 6, skd 17, vcp 9 | 98.4 % |
| `syn:demon` | 68 | 0 | राक्षसः · दानवः · दैत्यः · निशाचरः · असुरः · यातुधानः · रजनीचरः · क्रव्यादः | रात्रिचरः · निकषात्मजः · अस्रपः | ak 25, curated 3, mw 7, recall 1, skd 48, vcp 26 | 97.7 % |
| `syn:god` | 63 | 5 | देवः · देवी · ईश्वरः · भगवान् · सुरः · अमरः · देवता · त्रिदशः | त्रिदिवेशः · अदितिनन्दनः · नाकपतिः | ak 26, mw 26, pack 5, skd 31, vcp 29 | 98.0 % |
| `syn:heaven-or-hell` | 48 | 0 | स्वर्गः · नाकः · त्रिदिवम् · सुरलोकः · द्यौः · नरकः · निरयः · सङ्घातः | ऊर्ध्वलोकः · विहायसः · विहायसम् | ak 17, curated 3, famlist 1, mw 12, skd 25, vcp 20 | 97.9 % |
| `syn:lightning-or-thunderbolt` | 67 | 1 | विद्युत् · चपला · चञ्चला · शम्पा · सौदामिनी · तडित् · वज्रम् · कुलिशम् | वियत्पताका · अचिररोचिः · वृषन्धिः | ak 21, mw 19, pack 1, skd 45, vcp 38 | 97.9 % |
| `syn:crow-or-owl` | 78 | 2 | काकः · उलूकः · वायसः · ध्वाङ्क्षः · पेचकः · करटः · बलिपुष्टः · कौशिकः | वायसारातिः · बलिभोजः · कृष्णशकुनिः | ak 20, curated 1, mw 34, pack 2, skd 42, vcp 20 | 97.9 % |
| `syn:dog-or-jackal` | 89 | 4 | शुनकः · शृगालः · कुक्कुरः · सारमेयः · जम्बुकः · क्रोष्टा · गोमायुः · श्वा | मृगदंशकः · सरमात्मजः | ak 16, famlist 1, mw 28, pack 4, skd 58, vcp 36 | 97.9 % |
| `syn:cow-or-bull` | 75 | 3 | धेनुः · वृषभः · गौः · वृषः · बलीवर्दः · उक्षा · अनड्वान् · ऋषभः | शक्वरः · गवाम्पतिः · शृङ्गिणी | ak 31, curated 4, mw 30, pack 3, recall 3, skd 22, vcp 14 | 98.0 % |
| `syn:boar-or-buffalo` | 65 | 3 | महिषः · वराहः · सूकरः · शूकरः · कोलः · क्रोडः · दंष्ट्री · किरिः | वराहुः | ak 16, curated 1, mw 17, pack 3, recall 1, skd 44, vcp 27 | 97.9 % |
| `syn:peacock` | 52 | 1 | मयूरः · बर्ही · शिखी · केकी · नीलकण्ठः · बर्हिणः · शिखावलः · भुजङ्गभुक् | भुजगारिः · पत्त्राढ्यः | ak 9, mw 16, pack 1, skd 33, vcp 17 | 97.8 % |
| `syn:cuckoo` | 34 | 1 | कोकिलः · पिकः · परपुष्टः · कलकण्ठः · गातुः · परभृतः · कोकिला · वनप्रियः | मधुस्वरः | ak 4, curated 1, famlist 1, mw 3, pack 1, skd 26, vcp 17 | 97.9 % |
| `syn:fish-or-frog` | 57 | 2 | मत्स्यः · मण्डूकः · मीनः · झषः · भेकः · दर्दुरः · प्लवः · प्लवङ्गमः | गाढवचाः | ak 15, curated 1, mw 29, pack 2, recall 1, skd 37, vcp 25 | 98.0 % |
| `syn:sword` | 26 | 0 | खड्गः · असिः · कृपाणः · करवालः · निस्त्रिंशः · ऋष्टिः · खड्गम् · चन्द्रहासः | तीक्ष्णमार्गः | ak 9, curated 1, mw 10, skd 17, vcp 6 | 97.7 % |
| `syn:bow` | 32 | 1 | धनुः · चापः · कार्मुकम् · शरासनम् · कोदण्डम् · इष्वासः · धन्व · चापम् | चापयष्टिः · धनुर्यष्टिः · शरासः | ak 8, mw 20, pack 1, skd 16, vcp 7 | 98.0 % |
| `syn:darkness-or-day` | 42 | 5 | दिनम् · वासरः · दिवसः · अन्धकारः · तमः · तिमिरम् · ध्वान्तम् · अहः | वास्रः | ak 12, curated 1, mw 11, pack 5, skd 22, vcp 13 | 98.0 % |
| `syn:death-or-killing` | 104 | 1 | मृत्युः · निधनम् · मरणम् · पञ्चत्वम् · नाशः · वधः · हिंसा · प्रलयः | परासनम् · परिघातः · प्रतिघातनम् | ak 41, curated 4, mw 43, pack 1, recall 2, skd 47, vcp 32 | 97.9 % |
| `syn:anger-or-fear` | 37 | 2 | क्रोधः · भयम् · कोपः · रोषः · अमर्षः · मन्युः · भीतिः · त्रासः | आमर्षः | ak 12, curated 2, famlist 1, mw 16, pack 2, recall 1, skd 22, vcp 18 | 98.1 % |
| `syn:joy-or-sorrow` | 74 | 7 | आनन्दः · सुखम् · दुःखम् · सन्तोषः · शोकः · वेदना · हर्षः · प्रमोदः | अनुशोचनम् · आमनस्यम् · मुदिता | ak 23, curated 10, mw 25, pack 7, recall 2, skd 21, vcp 18 | 98.3 % |
| `syn:desire` | 54 | 3 | इच्छा · आशा · कामः · स्पृहा · वाञ्छा · तृष्णा · लिप्सा · अभिलाषः | अभिवाञ्छितम् · निकामनम् · अविष्या | ak 12, curated 2, famlist 1, mw 37, pack 3, skd 14, vcp 6 | 98.2 % |
| `syn:mind` | 47 | 3 | हृदयम् · मनः · मतिः · चित्तम् · चेतः · मानसम् · स्वान्तम् · बुद्धिः | लिङ्गमात्रम् · ज्ञेयज्ञः · सुक्रतूया | ak 20, curated 1, famlist 1, mw 17, pack 3, skd 18, vcp 14 | 98.0 % |
| `syn:servant-or-thief` | 88 | 4 | दासः · कर्मकरः · सेवकः · चोरः · किङ्करः · अनुचरः · चौरः · तस्करः | कुम्भीरकः · उपस्थायिकः · परिचारिकः | ak 20, curated 5, famlist 1, mw 51, pack 4, recall 2, skd 27, vcp 12 | 98.2 % |
| `syn:child` | 47 | 8 | शिशुः · पुत्रः · पुत्री · बालकः · बालिका · बालः · कन्या · कुमारः | कनीनकः · योषणा · अप्रत्ता | ak 7, curated 8, mw 21, pack 8, recall 1, skd 11, vcp 7 | 98.6 % |
| `syn:person` | 39 | 4 | मनुष्यः · जनः · पुरुषः · नरः · मानवः · मानुषः · मर्त्यः · मनुजः | जगतीचरः | ak 9, curated 3, mw 18, pack 4, skd 16, vcp 14 | 98.2 % |
| `syn:town` | 27 | 4 | नगरम् · ग्रामः · राजधानी · पुरी · पुरम् · नगरी · पत्तनम् · घोषः | संवसथः · पट्टनम् | ak 9, curated 5, famlist 1, mw 5, pack 4, recall 2, skd 12, vcp 9 | 98.3 % |
| `syn:wife-or-husband` | 52 | 4 | पत्नी · पतिः · भार्या · वधूः · जाया · कलत्रम् · गृहिणी · भर्ता | सधर्मिणी · जीवितनाथः · प्राणदयितः | ak 11, curated 2, famlist 2, mw 23, pack 4, skd 28 | 97.9 % |
| `syn:army` | 20 | 0 | सेना · सैन्यम् · बलम् · वाहिनी · पृतना · चमूः · अनीकम् · ध्वजिनी | वरूथिनी · पताकिनी · बलकायः | ak 12, famlist 1, mw 8, skd 5, vcp 6 | 97.9 % |
| `syn:multitude` | 49 | 0 | समूहः · गणः · वृन्दम् · निवहः · सङ्घः · निकरः · कदम्बकम् · व्रजः | निकुरम्बम् · सन्दोहः · समुदयः | ak 22, curated 7, mw 13, recall 5, skd 26, vcp 22 | 98.1 % |
| `syn:vishnu` | 986 | 1 | विष्णुः · हरिः · नारायणः · केशवः · माधवः · गोविन्दः · अच्युतः · जनार्दनः | मुरमर्दनः · नरकान्तकः · कैटभजित् | ak 48, curated 649, hymn 649, mw 195, pack 1, recall 649, skd 197, vcp 101 | 99.6 % |
| `syn:shiva` | 1151 | 1 | शिवः · ईश्वरः · शङ्करः · शम्भुः · महेश्वरः · महादेवः · रुद्रः · हरः | पितृवनेचरः | ak 52, curated 644, hymn 640, mw 403, pack 1, recall 643, skd 196, vcp 125 | 99.5 % |
| `syn:parvati` | 206 | 0 | पार्वती · उमा · गौरी · दुर्गा · भवानी · शिवा · अपर्णा · काली | मेनकात्मजा | ak 21, curated 27, mw 98, recall 25, skd 125, vcp 29 | 98.2 % |
| `syn:lalita` | 839 | 0 | ललिता · भवानी · अम्बिका · उमा · गौरी · दुर्गा · शिवा · अपर्णा | नित्ययौवना | curated 831, famlist 8, hymn 831, recall 831 | 100.0 % |
| `syn:lakshmi` | 41 | 3 | लक्ष्मीः · रमा · कमला · पद्मा · इन्दिरा · श्रीः · नेत्री · भार्गवी | महाश्रीः · क्षीरोदतनया · हरिवल्लभा | ak 13, curated 4, mw 21, pack 3, recall 2, skd 23, vcp 11 | 98.1 % |
| `syn:sarasvati` | 29 | 2 | सरस्वती · भारती · वाणी · शारदा · गीः · वाक् · ब्राह्मी · शुक्ला | श्रुतदेवी · वागीशा | ak 6, curated 2, mw 6, pack 2, skd 19, vcp 7 | 97.9 % |
| `syn:brahma` | 101 | 2 | ब्रह्मा · पितामहः · प्रजापतिः · विधाता · स्वयम्भूः · चतुराननः · विरिञ्चिः · धाता | नाभिजन्मा · हंसवाहनः · विखनाः | ak 27, curated 3, mw 50, pack 2, recall 2, skd 74, vcp 20 | 97.8 % |
| `syn:indra` | 125 | 0 | इन्द्रः · शक्रः · वासवः · पुरन्दरः · मघवा · देवराजः · सुरेशः · शचीपतिः | जम्भभेदी · बलारातिः · बिडौजाः | ak 33, curated 2, mw 84, recall 2, skd 84, vcp 54 | 98.0 % |
| `syn:kartikeya` | 71 | 0 | कार्तिकेयः · स्कन्दः · कुमारः · षण्मुखः · गुहः · सेनानीः · महासेनः · विशाखः | पार्वतीनन्दनः · तारकजित् · क्रौञ्चदारणः | ak 17, curated 13, mw 38, recall 12, skd 37, vcp 32 | 98.4 % |
| `syn:ganesha` | 56 | 0 | गणेशः · गणपतिः · विनायकः · गजाननः · लम्बोदरः · एकदन्तः · गणाधिपः · हेरम्बः | विघ्नविनायकः | ak 8, curated 3, famlist 1, mw 22, skd 36, vcp 23 | 98.0 % |
| `syn:kama` | 82 | 0 | कामः · मदनः · मन्मथः · अनङ्गः · कन्दर्पः · स्मरः · मारः · प्रद्युम्नः | रतिरमणः | ak 22, curated 2, famlist 1, mw 18, recall 1, skd 62, vcp 34 | 97.8 % |
| `syn:yama` | 39 | 0 | यमः · धर्मराजः · कालः · अन्तकः · कृतान्तः · वैवस्वतः · कीनाशः · श्राद्धदेवः | महिषवाहनः · परेतराट् · यमुनाभ्राता | ak 14, curated 1, mw 15, recall 1, skd 28, vcp 15 | 97.8 % |
| `syn:kubera-or-varuna` | 84 | 0 | कुबेरः · धनदः · वैश्रवणः · धनपतिः · वरुणः · पाशी · यक्षः · प्रचेताः | यादसाम्पतिः · पिशाचकी · त्र्यम्बकसखः | ak 22, curated 1, mw 33, recall 1, skd 66, vcp 43 | 97.9 % |
| `syn:garuda` | 58 | 0 | गरुडः · वैनतेयः · सुपर्णः · गरुत्मान् · तार्क्ष्यः · खगेश्वरः · पन्नगाशनः · भुजङ्गभुक् | उरगाशनः · तार्क्ष्यनायकः · भुजगाशनः | ak 9, curated 4, mw 17, recall 4, skd 47, vcp 33 | 98.0 % |
| `syn:krishna` | 96 | 0 | कृष्णः · गोपालः · गोविन्दः · माधवः · वासुदेवः · केशवः · मुरारिः · यादवः | भिषजावर्तः | curated 11, famlist 4, mw 41, recall 6, skd 52, vcp 26 | 98.3 % |
| `syn:balarama` | 43 | 0 | बलरामः · बलभद्रः · हलायुधः · सङ्कर्षणः · बलदेवः · रामः · बलः · रौहिणेयः | कालिन्दीभेदनः · तालाङ्कः · रेवतीरमणः | ak 17, curated 1, mw 15, recall 1, skd 35, vcp 18 | 97.8 % |
| `syn:rama` | 26 | 1 | रामः · राघवः · दाशरथिः · रामचन्द्रः · काकुत्स्थः · रघुनन्दनः · सीतापतिः · रघुपतिः | कौशिकप्रियः | curated 5, famlist 3, mw 8, pack 1, recall 2, skd 15, vcp 8 | 98.5 % |
| `syn:arjuna` | 62 | 0 | अर्जुनः · पार्थः · धनञ्जयः · फल्गुनः · किरीटी · सव्यसाची · गुडाकेशः · विजयः | वानरकेतनः · हरिसुतः · किरीटभृत् | curated 32, famlist 4, mw 27, recall 29 | 99.6 % |
| `syn:ganga` | 56 | 0 | गङ्गा · भागीरथी · जाह्नवी · मन्दाकिनी · त्रिपथगा · सुरनदी · विष्णुपदी · सरिद्वरा | जह्नुतनया | ak 8, curated 5, famlist 1, mw 10, recall 4, skd 39, vcp 24 | 98.0 % |
| `syn:buddha` | 63 | 0 | बुद्धः · तथागतः · सुगतः · शाक्यमुनिः · सिद्धार्थः · गौतमः · जिनः · शाक्यसिंहः | मायादेवीसुतः · अर्कबन्धुः · अद्वयवादी | ak 25, curated 2, famlist 1, mw 3, recall 1, skd 49, vcp 21 | 97.6 % |
| `syn:epic-hero` | 112 | 0 | मारुतिः · वायुपुत्रः · दशाननः · लङ्केशः · दशग्रीवः · वृकोदरः · जानकी · वैदेही | वेदिजा | curated 10, famlist 3, mw 32, skd 76, vcp 33 | 98.0 % |
| `syn:face` | 19 | 1 | मुखम् · वदनम् · आननम् · वक्त्रम् · आस्यम् · अनीकः · अनीकम् · तुण्डम् | दन्तसद्म | ak 7, mw 14, pack 1, skd 9, vcp 6 | 98.0 % |
| `syn:blood` | 19 | 1 | रक्तम् · रुधिरम् · शोणितम् · असृक् · लोहितम् · क्षतजम् · अस्रम् · रसजम् | हिरोदकम् | ak 7, mw 6, pack 1, skd 10, vcp 9 | 97.9 % |
| `syn:speech` | 30 | 1 | वचनम् · वचः · वाणी · भाषा · उक्तिः · वाक्यम् · गीः · सरस्वती | भणितिः · समुच्चारः | ak 12, curated 1, mw 16, recall 1, skd 10, vcp 8 | 98.0 % |
| `syn:dawn` | 29 | 1 | प्रभातम् · उषाः · प्रत्यूषः · विभातम् · प्रातः · प्रातःकालः · कल्यम् · गोसर्गः | पूर्वसन्ध्या · श्वेतना · दिनमुखम् | ak 9, curated 4, famlist 1, mw 12, pack 1, recall 4, skd 6, vcp 1 | 98.4 % |
| `syn:beauty` | 33 | 0 | शोभा · कान्तिः · सौन्दर्यम् · लावण्यम् · छविः · श्रीः · द्युतिः · विभूषा | रामणीयकः | ak 4, curated 3, famlist 1, mw 19, recall 3, skd 5, vcp 6 | 98.6 % |
| `syn:welfare` | 41 | 0 | मङ्गलम् · कल्याणम् · शुभम् · भद्रम् · कुशलम् · क्षेमम् · शिवम् · श्रेयः | आशीर्वचनम् · सौमङ्गल्यम् · सुगातुः | ak 13, curated 7, mw 17, recall 7, skd 15, vcp 8 | 98.3 % |
| `syn:deceit` | 27 | 0 | कपटः · छलः · दम्भः · व्याजः · कैतवम् · निकृतिः · छलम् · उपधिः | कापट्यम् · वृजिना | ak 9, curated 2, mw 19, recall 2, skd 5, vcp 3 | 98.3 % |
| `syn:insult` | 29 | 0 | अपमानः · अवज्ञा · अनादरः · परिभवः · पराभवः · हेला · तिरस्कारः · धिक्कारः | अवमाननम् · अवहेलनम् | ak 9, curated 2, mw 21, recall 2, skd 4, vcp 3 | 98.3 % |
| `syn:blame` | 33 | 0 | निन्दा · गर्हा · अपवादः · आक्षेपः · कुत्सा · उपालम्भः · जुगुप्सा · अवर्णः | उपवादः · अवकुत्सितम् · समुपालम्भः | ak 10, curated 1, mw 19, recall 1, skd 11, vcp 10 | 98.1 % |
| `syn:strength` | 44 | 1 | बलम् · शक्तिः · पराक्रमः · सामर्थ्यम् · ओजः · वीर्यम् · प्राणः · वाजः | तवस्यम् · बलिमा | ak 10, curated 1, famlist 3, mw 29, pack 1, recall 1, skd 6, vcp 6 | 98.4 % |
| `syn:liberation` | 31 | 0 | मोक्षः · मुक्तिः · निर्वाणम् · कैवल्यम् · अपवर्गः · अमृतम् · श्रेयः · निःश्रेयसम् | विनिर्मोक्षः · प्रतिमोचनम् · प्रमोकः | ak 8, mw 15, skd 12, vcp 7 | 97.9 % |
| `syn:love` | 27 | 1 | प्रेम · स्नेहः · प्रीतिः · अनुरागः · प्रेमा · शृङ्गारः · हार्दम् · वात्सल्यम् | चित्तजः | ak 5, curated 1, famlist 2, mw 20, pack 2, recall 1, skd 3, vcp 5 | 98.6 % |
| `syn:pride` | 24 | 1 | गर्वः · दर्पः · मदः · अभिमानः · अहङ्कारः · स्मयः · अवलेपः · अवष्टम्भः | प्रदृप्तिः · सन्दर्पः | ak 5, famlist 2, mw 14, pack 1, skd 6, vcp 4 | 98.3 % |
| `syn:shame` | 20 | 1 | लज्जा · ह्रीः · त्रपा · व्रीडा · मन्दाक्षम् · ह्रेपणम् · नटान्तिका · अश्लाघा | लज्जावत्त्वम् | ak 5, mw 12, pack 1, skd 6, vcp 7 | 98.2 % |
| `syn:food` | 55 | 3 | अन्नम् · आहारः · पक्वान्नम् · भोजनम् · ओदनः · भक्तम् · अशनम् · लेहः | प्राशव्यम् · आभोगिः · अशित्रम् | ak 14, curated 5, mw 26, pack 3, recall 3, skd 17, vcp 27 | 98.4 % |
| `syn:marriage` | 16 | 0 | विवाहः · परिणयः · उद्वाहः · पाणिग्रहणम् · उपयामः · उपयमः · करग्रहः · पाणिपीडनम् | करार्पणम् | ak 6, mw 5, skd 10, vcp 7 | 97.8 % |
| `syn:play` | 34 | 1 | क्रीडा · लीला · केलिः · विहारः · द्रवः · द्यूतम् · पणः · विलासः | परिचारितम् · क्ष्वेलनम् | ak 6, curated 2, famlist 1, mw 26, pack 1, recall 2, skd 4, vcp 4 | 98.5 % |
| `syn:praise` | 27 | 0 | स्तुतिः · स्तवः · स्तोत्रम् · प्रशंसा · स्तोमः · श्लाघा · प्रशस्तिः · नुतिः | प्रस्तुतिः · अनुष्टुतिः · स्तवथः | ak 4, curated 1, mw 22, recall 1, skd 9, vcp 5 | 98.3 % |
| `syn:son` | 34 | 1 | पुत्रः · सुतः · तनयः · आत्मजः · सूनुः · नन्दनः · कुमारः · दायादः | आत्मसन्तानः · परिवत्सकः | ak 5, curated 2, famlist 1, mw 13, pack 1, recall 2, skd 20, vcp 10 | 98.1 % |
| `syn:daughter` | 26 | 3 | पुत्री · कन्या · सुता · तनया · आत्मजा · दुहिता · पुत्रिका · दारिका | आत्मसम्भवा · अङ्गजा | ak 4, mw 15, pack 3, skd 17, vcp 8 | 98.1 % |
| `syn:mother` | 29 | 3 | माता · जननी · अम्बा · प्रसूः · जनयित्री · जनित्री · गुर्वी · अम्बिः | अम्बाली | ak 3, mw 23, pack 2, skd 15, vcp 8 | 98.2 % |
| `syn:charioteer` | 20 | 0 | सारथिः · सूतः · यन्ता · नियन्ता · प्राजकः · सादिः · प्राजिता · सव्येष्ठः | रश्मिधारः | ak 7, mw 9, skd 13, vcp 8 | 97.8 % |
| `syn:fisherman` | 25 | 1 | धीवरः · कैवर्तः · दाशः · जालिकः · दाशेरकः · मत्स्यबन्धः · केवर्तः · शाफरिकः | तिमिघाती · अब्धिजीवी · पौञ्जिष्ठः | curated 1, famlist 1, mw 19, pack 1, recall 1, skd 3, vcp 2 | 98.7 % |
| `syn:goat-or-sheep` | 52 | 2 | अजः · मेषः · छागः · उरभ्रः · वृष्णिः · अजा · मेषी · बस्तः | ऊर्णावती · अविका | ak 13, curated 1, mw 25, pack 2, recall 1, skd 20, vcp 9 | 98.0 % |
| `syn:cloth` | 22 | 1 | वस्त्रम् · वसनम् · अम्बरम् · चैलम् · अंशुकम् · वासः · दुकूलम् · पटम् | सिचयः · आच्छादः | ak 5, curated 2, famlist 1, mw 9, pack 2, recall 2, skd 11, vcp 10 | 98.3 % |
| `syn:ascetic` | 33 | 1 | तपस्वी · यतिः · मुनिः · तापसः · भिक्षुः · योगी · साधुः · वानप्रस्थः | दण्डाश्रमी | ak 8, curated 7, famlist 2, mw 11, pack 1, recall 5, skd 5, vcp 2 | 98.7 % |
| `syn:ravana` | 21 | 0 | रावणः · दशाननः · लङ्केशः · दशग्रीवः · दशकन्धरः · राक्षसेश्वरः · रक्षोनाथः · दशकण्ठः | धनदानुजः | curated 1, famlist 1, mw 7, recall 1, skd 15, vcp 8 | 98.1 % |
| `syn:hunter` | 21 | 0 | व्याधः · लुब्धकः · मृगयुः · शाकुनिकः · लुब्धः · वागुरिकः · मृगव्याधः · मृगजीवनः | शाकुन्तिकः · मृगहा | ak 4, famlist 1, mw 11, skd 10, vcp 4 | 98.0 % |
| `syn:cowherd` | 22 | 1 | गोपः · गोपालः · आभीरः · वल्लवः · बल्लवः · गोपा · गोरक्षः · गोपालकः | पशुरक्षी · पशुपालकः · व्रजौकाः | ak 4, curated 2, mw 16, pack 1, recall 2, skd 5, vcp 5 | 98.5 % |
| `syn:swan` | 32 | 1 | हंसः · मरालः · चक्राङ्गः · कलहंसः · राजहंसः · हंसी · हंसकः · मानसौकाः | सितद्विजः | ak 4, famlist 3, mw 16, pack 1, skd 14, vcp 9 | 98.2 % |
| `syn:hand-or-foot` | 24 | 4 | हस्तः · पादः · करः · चरणः · पाणिः · अङ्घ्रिः · चरणम् · शयः | पेशस्कृत् | ak 7, mw 15, pack 4, skd 9, vcp 14 | 98.3 % |
| `syn:head-or-hair` | 37 | 2 | शिरः · केशः · मस्तकम् · मूर्धा · शीर्षम् · कचः · कुन्तलः · चिकुरः | शिरसिजः | ak 12, curated 2, mw 12, pack 2, recall 2, skd 21, vcp 18 | 98.1 % |
| `syn:milk-or-honey` | 27 | 4 | दुग्धम् · मधु · क्षीरम् · क्षौद्रम् · माक्षिकम् · पयः · मधुः · सारघम् | कुसुमासवम् | ak 8, mw 5, pack 3, skd 16, vcp 10 | 97.9 % |
| `syn:dust-or-mud` | 32 | 1 | धूलिः · रेणुः · रजः · पांशुः · पङ्कः · कर्दमः · मलः · मृत्तिका | गुण्डकः | ak 10, curated 4, mw 15, pack 1, recall 4, skd 12, vcp 11 | 98.3 % |
| `syn:stone-or-gem` | 29 | 3 | पाषाणः · रत्नम् · शिला · प्रस्तरः · अश्मा · उपलः · मणिः · अद्रिः | अब्धिसारः · पर्वतिः | ak 9, curated 2, mw 17, pack 3, recall 2, skd 13, vcp 8 | 98.2 % |
| `syn:teacher-or-pupil` | 31 | 5 | गुरुः · शिक्षकः · शिक्षिका · अध्यापिका · आचार्यः · उपाध्यायः · शिष्यः · छात्रः | अनुयोगकृत् · अध्यापयिता | ak 3, curated 7, mw 11, pack 6, recall 7, skd 7, vcp 5 | 98.9 % |
| `syn:minister-or-envoy` | 24 | 1 | मन्त्री · सचिवः · अमात्यः · दूतः · दूतकः · प्रतिष्कः · धीसचिवः · आह्वायकः | मन्त्रधारी | ak 5, mw 11, pack 2, skd 12, vcp 7 | 98.0 % |
| `syn:merchant-or-farmer` | 31 | 3 | कृषकः · वणिक् · वाणिजः · सार्थवाहः · कर्षकः · कृषीवलः · नैगमः · कीनाशः | कृषिकरः | ak 9, curated 2, mw 18, pack 3, recall 2, skd 2, vcp 1 | 98.4 % |
| `syn:leaf-or-flower` | 19 | 3 | पुष्पम् · पर्णम् · पत्रम् · कुसुमम् · सुमनः · प्रसूनम् · दलम् · माल्यम् | छदनम् | ak 11, mw 4, pack 3, skd 15, vcp 9 | 97.8 % |
| `syn:bed-or-seat` | 34 | 4 | मञ्चः · आसनम् · शय्या · पीठम् · तल्पः · पर्यङ्कः · शयनम् · सदः | प्रस्तरणः · पर्यङ्किका · वेदिकः | ak 8, curated 4, mw 18, pack 4, recall 3, skd 7, vcp 7 | 98.5 % |
| `syn:cave-or-hole` | 43 | 1 | गुहा · गह्वरम् · कन्दरः · बिलम् · छिद्रम् · वपा · विवरम् · रन्ध्रम् | गुहागृहम् · ऋश्यदम् · केवटः | ak 14, curated 1, famlist 1, mw 18, pack 1, recall 1, skd 13, vcp 12 | 98.1 % |
| `syn:hunger-or-thirst` | 21 | 3 | क्षुधा · पिपासा · बुभुक्षा · तृष्णा · उदन्या · क्षुत् · तृट् · तर्षः | तर्षणम् · क्षारिका | ak 7, mw 8, pack 2, skd 13, vcp 4 | 97.8 % |
| `syn:white` | 24 | 0 | श्वेतः · शुक्लः · धवलः · सितः · गौरः · पाण्डुरः · अर्जुनः · शुचिः | पाण्डुवर्णः | ak 13, famlist 1, mw 14 | 98.0 % |
| `syn:gift` | 47 | 0 | दानम् · उपहारः · उपायनम् · प्राभृतम् · दत्तिः · त्यागः · विसर्गः · स्पर्शनम् | कौशलिका · प्रादेशनम् · सनित्रम् | ak 13, famlist 3, mw 20, skd 20, vcp 18 | 98.1 % |
| `syn:birth` | 30 | 1 | जन्म · जननम् · उत्पत्तिः · उद्भवः · जनिः · जातिः · सूतकम् · सूतकः | आजननम् · अधिजननम् · आजानिः | ak 6, mw 17, skd 10, vcp 7 | 98.1 % |
| `syn:actor` | 29 | 3 | नटः · नर्तकः · नर्तकी · अभिनेता · शैलूषः · भरतः · कुशीलवः · लासिका | सर्वकेशी | ak 5, curated 1, mw 12, pack 3, recall 1, skd 15, vcp 6 | 98.1 % |
| `syn:boat` | 31 | 4 | नौका · पोतः · जलयानम् · प्लवः · नौः · तरणिः · तरीः · उडुपः | तरणी | ak 3, curated 1, famlist 1, mw 11, pack 4, recall 1, skd 18, vcp 11 | 98.2 % |
| `syn:compassion` | 15 | 3 | दया · करुणा · कृपा · अनुकम्पा · कारुण्यम् · घृणा · अनुक्रोशः · मार्डीकम् | कारुणिकता · घृणित्वम् | ak 7, mw 12, pack 3, skd 6, vcp 2 | 98.1 % |
| `syn:dance` | 16 | 0 | नृत्यम् · नर्तनम् · लास्यम् · ताण्डवम् · नाट्यम् · नृत्तम् · रासः · ताण्डवः | रङ्गणम् | ak 7, curated 3, mw 10, recall 3, skd 7, vcp 5 | 98.3 % |
| `syn:iron` | 22 | 0 | लोहः · अयः · लौहम् · लोहम् · तीक्ष्णम् · पिण्डम् · कालायसम् · अश्मसारः | शस्त्रकम् · अद्रिसारः · गिरिसारः | ak 9, famlist 1, mw 9, skd 9, vcp 7 | 97.9 % |
| `syn:spy` | 21 | 0 | चरः · गूढपुरुषः · प्रणिधिः · चारः · अपसर्पः · स्पशः · हेरिकः · प्रतिष्कसः | चारपालः | ak 7, mw 8, skd 10, vcp 4 | 97.7 % |
| `syn:ghee` | 27 | 2 | घृतम् · नवनीतम् · आज्यम् · सर्पिः · हविः · आघारः · आजम् · दधिजम् | तनूनपम् | ak 4, mw 3, pack 2, skd 23, vcp 16 | 97.9 % |
| `syn:intellect` | 34 | 2 | बुद्धिः · मतिः · धीः · प्रज्ञा · मेधा · संवित् · चित् · मनीषा | पुरञ्जनी | ak 13, curated 1, mw 19, pack 2, recall 1, skd 15, vcp 2 | 97.9 % |
| `syn:knowledge` | 22 | 2 | ज्ञानम् · विद्या · बोधः · प्रतीतिः · संवित्तिः · वयुनम् · विदथम् · विद्म | विज्ञातिः | mw 12, pack 2, skd 8, vcp 17 | 98.5 % |
| `syn:heat` | 29 | 0 | तापः · ऊष्मा · दाहः · घर्मः · तपः · आतपः · सन्तापः · प्रतापः | चण्डता · उष्णिमा · दूयनम् | curated 4, famlist 1, mw 22, recall 4, skd 3, vcp 3 | 98.9 % |
| `syn:lake` | 30 | 2 | सरोवरः · तडागः · ह्रदः · कासारः · सरः · वापी · पुष्करिणी · दीर्घिका | तडाकः · तोयराशिः · सलिलाशयः | curated 6, famlist 1, mw 16, pack 2, recall 6, skd 10, vcp 7 | 98.8 % |
| `syn:tooth` | 16 | 1 | दन्तः · रदः · दशनः · रदनः · जम्भः · दशनम् · दाडकः · हालुः | सङ्खादकः | ak 4, mw 10, pack 1, skd 6, vcp 5 | 98.2 % |
| `syn:temple` | 17 | 2 | मन्दिरम् · देवालयः · देवागारम् · देवकुलम् · देवायतनम् · विशिपम् · देववेश्म · देवतागारम् | मङ्गलावासः · देवावसथः | mw 13, pack 2, skd 3, vcp 2 | 98.6 % |
| `syn:girl` | 31 | 2 | बालिका · कन्या · कुमारी · बाला · पुत्रिका · दारिका · कन्यका · तरुणी | कन्यना · कनीनका | ak 2, curated 2, famlist 1, mw 18, pack 2, recall 2, skd 20, vcp 8 | 98.2 % |
| `syn:crocodile` | 22 | 2 | नक्रः · मकरः · ग्राहः · कुम्भीरः · गोमुखः · अवहारः · आलास्यः · गिलग्राहः | घण्टिकः | ak 4, mw 3, pack 2, skd 22, vcp 7 | 97.7 % |
| `syn:effort` | 21 | 1 | यत्नः · उद्योगः · प्रयत्नः · उद्यमः · श्रमः · आयासः · प्रणिधानम् · ईहा | प्रयतनम् · अतिसरः | curated 2, famlist 3, mw 11, pack 1, recall 2, skd 8, vcp 7 | 98.7 % |
| `syn:hanuman` | 44 | 0 | हनुमान् · आञ्जनेयः · मारुतिः · वायुपुत्रः · कपीन्द्रः · अनिलपुत्रः · अनिलसुतः · गन्धवहात्मजः | मारुतसुतः · वायुसूनुः | curated 16, famlist 2, mw 19, recall 16, skd 12 | 99.1 % |
| `syn:sita` | 26 | 0 | सीता · जानकी · वैदेही · मैथिली · भूमिजा · जनकात्मजा · पार्थिवी · भूसुता | इलासुता | curated 9, famlist 3, mw 15, recall 9 | 99.5 % |
| `syn:karna` | 22 | 0 | कर्णः · राधेयः · सूतपुत्रः · वसुषेणः · वैकर्तनः · आधिरथिः · सूर्यजः · सूर्यपुत्रः | राधातनयः | curated 16, famlist 1, mw 9, recall 16 | 99.7 % |
| `syn:bhishma` | 31 | 0 | भीष्मः · गाङ्गेयः · देवव्रतः · शान्तनवः · आपगेयः · कुरुवृद्धः · गङ्गासुतः · तालकेतुः | वसूत्तमः | curated 15, famlist 2, mw 18, recall 15 | 99.5 % |
| `syn:yudhishthira` | 32 | 0 | युधिष्ठिरः · धर्मराजः · अजातशत्रुः · धर्मपुत्रः · कौन्तेयः · धर्मसुतः · धर्मजः · धर्मराजा | यादवीपुत्रः · भीमपूर्वजः · पृथासूनुः | curated 16, famlist 3, mw 13, recall 16, skd 1 | 99.6 % |
| `syn:draupadi` | 18 | 0 | द्रौपदी · पाञ्चाली · कृष्णा · याज्ञसेनी · पार्षती · द्रुपदकन्या · द्रुपदपुत्री · द्रुपदात्मजा | द्रुपदात्मजा | curated 6, famlist 1, mw 10, recall 5, skd 7 | 98.8 % |
| `syn:brihaspati` | 31 | 1 | गुरुः · बृहस्पतिः · सुराचार्यः · वाचस्पतिः · जीवः · आङ्गिरसः · धिषणः · सुरगुरुः | गीष्पतिः · चित्रशिखण्डिजः | ak 9, curated 5, mw 17, pack 1, recall 5 | 98.7 % |
| `syn:rahu` | 19 | 0 | राहुः · स्वर्भानुः · सैंहिकेयः · विधुन्तुदः · महाग्रहः · सिंहिकासुतः · अभ्रपिशाचः · सिंहिकेयः | शिरःशेषः | ak 4, curated 2, mw 13, recall 2, skd 6 | 98.3 % |
| `syn:vyasa` | 12 | 0 | व्यासः · वेदव्यासः · बादरायणः · कृष्णद्वैपायनः · द्वैपायनः · पराशरसुतः · पराशरसूनुः · पराशरात्मजः | सत्यवतीसुतः | curated 7, famlist 1, mw 4, recall 6 | 99.7 % |
| `syn:skilled` | 22 | 0 | कुशलः · निपुणः · प्रवीणः · दक्षः · चतुरः · पटुः · ऋभुः · अभिज्ञः | सुक्रतुः | ak 14, mw 10, skd 1, vcp 2 | 97.8 % |
| `syn:excellent` | 25 | 1 | उत्तमः · श्रेष्ठः · मुख्यः · प्रवरः · वरः · अग्रः · श्रेयान् · सत्तमः | अतिशोभनः | ak 19, famlist 1, mw 9, skd 2, vcp 2 | 97.7 % |
| `syn:beautiful` | 17 | 0 | सुन्दरः · रुचिरः · चारुः · मनोज्ञः · मनोरमः · कान्तः · शोभनः · सुषमः | चारुमान् | ak 11, curated 2, mw 6, recall 2, vcp 3 | 98.2 % |
| `syn:unsteady` | 15 | 0 | चलः · चञ्चलः · लोलः · तरलः · चपलः · अस्थिरः · कम्पनः · उत्कम्पः | एजत्कः | ak 9, famlist 1, mw 6, vcp 1 | 97.9 % |
| `syn:hard` | 15 | 0 | कठिनः · कठोरः · क्रूरः · निष्ठुरः · दृढः · कर्कशः · जरठः · दारुणः | महासारः | ak 8, mw 10 | 97.9 % |
| `syn:small` | 19 | 0 | अल्पः · सूक्ष्मः · कृशः · तनुः · स्तोकः · अणुः · अर्भकः · क्षुद्रः | अल्पकः | ak 8, curated 1, mw 13, recall 1, skd 1, vcp 1 | 98.2 % |
| `syn:glad` | 15 | 0 | हृष्टः · मुदितः · प्रीतः · तृप्तः · प्रसन्नः · प्रमनाः · प्रमुदितः · विकुर्वाणः | मोदमानः | ak 9, famlist 1, mw 8 | 97.9 % |
| `syn:quick` | 22 | 0 | शीघ्रः · त्वरितः · द्रुतः · वेगवान् · जवः · अरम् · क्षिप्रम् · जवनः | सरण्युः | ak 14, famlist 1, mw 11, vcp 7 | 98.1 % |
| `kind:tree` | 2135 | 5 | वृक्षः · नारिकेलः · जम्बूः · पनसः · आम्रः · वटः · अश्वत्थः · पिप्पलः | दाडिमपुष्पकः · महापारेवतम् · काकपीलुकः | ak 459, curated 4, famlist 1, feed 24, mw 224, pack 5, recall 3, sb 315, skd 1769, vcp 52 | 97.2 % |
| `kind:flower-or-creeper` | 418 | 3 | लता · पुष्पम् · कमलम् · मल्लिका · जाती · मालती · यूथिका · चम्पकः | भूपदी · कुनाशकः · बिम्बिका | ak 254, curated 20, famlist 2, feed 99, mw 4, pack 3, recall 8, skd 47, vcp 22 | 97.7 % |
| `kind:herb-or-grass` | 629 | 5 | ओषधिः · आर्द्रकम् · हरिद्रा · इक्षुः · तृणम् · दर्भः · कुशः · दूर्वा | अभ्रपुष्पः · कूर्चशीर्षः · फणिज्जकः | ak 522, curated 9, famlist 1, mw 29, pack 5, recall 4, sb 99, skd 93, vcp 29 | 97.0 % |
| `kind:plant` | 3328 | 0 | अम्बुजम् · कमलम् · तृणम् · पुष्पम् · वृक्षः · लता · शरः · देवी | इन्द्रसुरसः · कुबेरकः · कुञ्जराशनः | ak 1213, feed 39, mw 948, pack 5, sb 1528, skd 1998, vcp 101 | 97.4 % |
| `kind:produce` | 242 | 38 | फलम् · शाकम् · आम्रम् · आलुकम् · कदलीफलम् · पलाण्डुः · द्राक्षा · नारिकेलः | मकुष्ठकः · तन्तुभः · धान्याकम् | ak 128, curated 7, mw 8, pack 40, recall 5, skd 69, vcp 50 | 97.7 % |
| `kind:bird` | 575 | 16 | पक्षी · काकः · शुकः · मयूरः · हंसः · कपोतः · कुक्कुटः · कोकिलः | शतपत्रकः · शशादनः · गाञ्जिकायः | ak 146, curated 1, feed 138, mw 114, pack 16, sb 137, skd 270, vcp 28 | 97.9 % |
| `kind:animal` | 668 | 33 | पशुः · मृगः · धेनुः · वृषभः · अश्वः · गजः · सिंहः · व्याघ्रः | नवसूतिका · बष्कयणी · समूरः | ak 295, curated 4, feed 206, mw 120, pack 33, recall 3, sb 299, skd 27, vcp 10 | 98.1 % |
| `kind:reptile-or-insect` | 239 | 15 | सर्पः · कीटः · मक्षिका · मशकः · पिपीलिका · भ्रमरः · चित्रपतङ्गः · कूर्मः | मातुलाहिः · मालुधानः · गोधिकात्मजः | ak 112, curated 5, feed 81, mw 71, pack 15, recall 1, sb 82, skd 40, vcp 26 | 98.1 % |
| `kind:water-creature-or-plant` | 245 | 7 | मत्स्यः · कमलम् · मण्डूकः · कूर्मः · मकरः · कच्छपः · अम्बुजम् · पङ्कजम् | नीलाम्बुजन्म · कमठी · रक्तसन्ध्यकम् | ak 110, curated 4, feed 66, mw 26, pack 7, recall 1, sb 17, skd 75, vcp 40 | 97.9 % |
| `kind:body-part` | 327 | 42 | हस्तः · नेत्रम् · कर्णः · नासिका · ओष्ठः · दन्तः · जिह्वा · अङ्गुली | गन्धवहा · प्रसृता · ककुद्मती | ak 237, curated 3, pack 42, sb 230 | 97.4 % |
| `kind:relative` | 115 | 36 | पिता · माता · पुत्रः · पुत्री · पितामहः · पितामही · जनकः · जननी | सुतात्मजा · सौभागिनेयः | ak 54, curated 18, feed 30, pack 36, recall 6 | 98.7 % |
| `kind:trade-or-craft` | 73 | 44 | वैद्यः · कृषकः · शिक्षकः · सैनिकः · आरक्षकः · शिक्षिका · गायकः · लेखकः | कंसकारः | curated 29, pack 44, recall 18 | 100.0 % |
| `kind:ruler-or-officer` | 184 | 8 | राजा · राज्ञी · न्यायाधीशः · राजकुमारः · दूतः · मन्त्री · नेता · क्षितिपः | द्वास्थितः · धीसचिवः · लिपिकारः | ak 79, curated 17, feed 87, pack 8, recall 7 | 98.6 % |
| `kind:priest-or-scholar` | 149 | 12 | शिक्षकः · शिक्षिका · अध्यापकः · अध्यापिका · गुरुः · आचार्यः · प्रधानाचार्यः · साधुः | पारिकाङ्क्षी · कर्मन्दी · पाराशरी | ak 16, aksec 2, curated 45, feed 81, pack 13, recall 35 | 99.7 % |
| `kind:ritual-thing` | 108 | 4 | दीपः · घण्टा · कलशः · होमः · यूपः · वेदिः · समित् · आज्यम् | औपवस्तम् · यज्ञसूत्रम् · वरिवस्या | ak 74, curated 26, famlist 5, pack 4, recall 10 | 97.8 % |
| `kind:weapon` | 217 | 1 | छुरिका · खड्गः · धनुः · शरः · बाणः · गदा · चक्रम् · शूलम् | असिपुत्री · असिधेनुका · सर्वला | ak 120, curated 9, famlist 4, feed 74, mw 57, pack 1, recall 4, sb 62, skd 18, vcp 2 | 98.0 % |
| `kind:instrument` | 109 | 1 | घण्टा · वीणा · मृदङ्गः · दुन्दुभिः · वेणुः · शङ्खः · भेरी · ढक्का | काराधुनी · यशःपटहः · परिवादिनी | ak 32, curated 9, famlist 4, mw 62, pack 1, recall 2, sb 28, skd 24, vcp 17 | 98.1 % |
| `kind:ornament` | 111 | 10 | अङ्गुलीयकम् · माला · हारः · मुकुटम् · आभरणम् · अलङ्कारः · कङ्कणम् · कुण्डलम् | शिरोरत्नम् · तुलाकोटिः · वैकक्षिकम् | ak 97, curated 9, famlist 1, mw 12, pack 10, recall 1, sb 23, skd 6 | 97.3 % |
| `kind:clothing` | 106 | 18 | वस्त्रम् · शाटिका · युतकम् · ऊरुकम् · पादरक्षा · करवस्त्रम् · चोलः · उत्तरीयम् | उपसङ्ख्यानम् · पटच्चरम् · प्रतिसीरा | ak 80, curated 10, mw 4, pack 18, recall 1, sb 13, skd 6 | 97.5 % |
| `kind:building` | 352 | 34 | गृहम् · विद्यालयः · सेतुः · आपणः · मन्दिरम् · भवनम् · चिकित्सालयः · वित्तकोषः | गृहावग्रहणी · जनाश्रयः · शिरोगृहम् | ak 294, curated 13, feed 36, pack 40, recall 6 | 97.4 % |
| `kind:school-thing` | 56 | 56 | पुस्तकम् · विद्यालयः · छात्रः · छात्रा · शिक्षकः · शिक्षिका · लेखनी · अङ्कनी | शब्दकोशः | pack 56 | 100.0 % |
| `kind:household` | 267 | 48 | पात्रम् · दूरवाणी · जङ्गमदूरवाणी · सङ्गणकम् · स्थालिका · दूरदर्शनम् · आकाशवाणी · चषकः | तालवृन्तकम् · अङ्गारधानिका · अधिश्रयणी | ak 226, curated 11, pack 48, recall 5 | 97.3 % |
| `kind:vehicle` | 53 | 14 | यानम् · कारयानम् · लोकयानम् · रेलयानम् · द्विचक्रिका · विमानम् · नौका · त्रिचक्रिका | पुष्यरथः · व्योमयानम् · धोरणम् | ak 38, curated 8, pack 14, recall 1 | 97.8 % |
| `kind:food-or-drink` | 249 | 78 | अन्नम् · आहारः · फलम् · शाकम् · आम्रम् · आलुकम् · भोजनम् · कदलीफलम् | अभ्यूषः · चिपिटकः · गन्धोत्तमा | ak 152, curated 7, pack 78, recall 2, skd 32 | 97.7 % |
| `kind:gem-or-metal` | 182 | 3 | रत्नम् · स्वर्णम् · रजतम् · सुवर्णम् · ताम्रम् · लोहम् · लोहः · मौक्तिकम् | सुखवर्चकः · हरितालकम् · कापोताञ्जनम् | ak 137, curated 12, famlist 3, feed 24, mw 6, pack 3, recall 3, sb 19, skd 19 | 97.4 % |
| `kind:colour` | 93 | 16 | श्वेतः · कृष्णः · रक्तः · नीलः · पीतः · हरितः · पाटलः · कपिशः | अव्यक्तरागः | ak 58, curated 11, neuter 24, pack 17 | 98.2 % |
| `kind:feeling` | 277 | 30 | सुखम् · दुःखम् · आनन्दः · क्रोधः · भयम् · स्नेहः · चिन्ता · आश्चर्यम् | असूर्क्षणम् · विप्रतीसारः · परीभावः | ak 172, curated 12, feed 112, pack 30, recall 6 | 98.2 % |
| `kind:disease` | 422 | 3 | ज्वरः · रोगः · कासः · व्याधिः · कुष्ठम् · शूलम् · क्षयः · अतिसारः | प्रच्छर्दिका · इन्द्रलुप्तकम् · परिदरः | ak 51, curated 8, mw 106, pack 3, recall 5, sb 337, skd 48, vcp 21 | 97.9 % |
| `kind:time` | 245 | 67 | समयः · दिनम् · रात्रिः · प्रभातम् · अद्य · श्वः · सायङ्कालः · ह्यः | सूर्येन्दुसङ्गमः · पितृप्रसूः · अहर्मुखम् | ak 190, curated 8, feed 29, pack 67 | 97.7 % |
| `kind:measure` | 51 | 0 | मानम् · योजनम् · हस्तः · क्रोशः · द्रोणः · पलम् · प्रस्थः · तुला | आचितः | ak 30, curated 14, famlist 4, recall 7, skd 7 | 98.0 % |
| `kind:sky-thing` | 564 | 10 | चन्द्रः · सूर्यः · तारा · आकाशः · मेघः · नक्षत्रम् · विद्युत् · इन्द्रधनुः | महीसुतः · कुमुदबान्धवः · लोकबान्धवः | ak 202, curated 7, feed 398, pack 10 | 98.9 % |
| `kind:celestial-being` | 162 | 3 | देवः · देवी · गन्धर्वः · अप्सराः · यक्षः · राक्षसः · किन्नरः · असुरः | तुरङ्गवदनः · रात्रिञ्चरः · दितिसुतः | ak 85, curated 8, famlist 1, feed 78, pack 3, recall 2 | 98.3 % |
| `kind:place-in-nature` | 331 | 12 | वनम् · पर्वतः · नदी · समुद्रः · द्वीपः · गिरिः · सागरः · तडागः | यादःपतिः · रोधोवक्रा · द्वीपवती | ak 164, curated 19, feed 180, pack 12, recall 10 | 98.5 % |
| `kind:land` | 142 | 2 | भूमिः · क्षेत्रम् · मरुः · केदारः · स्थलम् · उर्वरा · पृथिवी · पादः | सर्वंसहा · रत्नगर्भा · विश्वम्भरा | ak 136, curated 13, famlist 1, pack 5, recall 4 | 97.0 % |
| `kind:fragrance` | 122 | 2 | गन्धः · चन्दनम् · कस्तूरी · कर्पूरः · कर्पूरम् · कुङ्कुमम् · अगुरु · धूपः | हिमवालुका · चन्द्रसञ्ज्ञः · द्रुमामयः | ak 90, curated 12, famlist 3, mw 14, pack 2, recall 5, skd 17, vcp 4 | 97.4 % |
| `kind:army-term` | 182 | 2 | सैनिकः · वीरः · सेना · योधः · रथः · पदातिः · सेनापतिः · ध्वजः | पादातिकः · दक्षिणस्थः · प्राजिता | ak 166, curated 13, famlist 3, pack 2, recall 8 | 97.0 % |
| `kind:art-or-skill` | 82 | 6 | गायकः · गीतम् · नर्तकः · नर्तकी · अभिनेता · गायिका · नृत्यम् · वाद्यम् | परीहासः · लासिका · नटनम् | ak 63, curated 6, famlist 10, pack 6, recall 2 | 97.5 % |
| `kind:speech-word` | 309 | 15 | भाषा · प्रश्नः · अक्षरम् · शब्दः · वाक्यम् · कथा · नाम · श्लोकः | धर्मसंहिता · समासार्था · आभाषणम् | ak 290, curated 21, pack 18, recall 16 | 97.1 % |
| `kind:wealth-kind` | 102 | 7 | धनम् · रूप्यकम् · नाणकम् · धान्यम् · स्वर्णम् · रजतम् · रत्नम् · निधिः | परीवर्तः · परिदानम् · तरपण्यम् | ak 81, curated 6, famlist 1, feed 18, pack 7, recall 1 | 97.5 % |
| `kind:direction` | 41 | 8 | दिक् · पूर्वः · पश्चिमः · उत्तरः · दक्षिणः · वामः · अधः · ऊर्ध्वम् | चक्रवालः | ak 22, curated 11, famlist 2, pack 8, recall 1 | 98.2 % |
| `kind:group` | 201 | 0 | गणः · समूहः · यूथम् · कुलम् · वृन्दम् · सङ्घः · वर्गः · सेना | वल्लरिः · समाहृतिः · अरण्यानी | ak 200, curated 5, recall 5 | 96.7 % |
| `kind:fire-or-light` | 224 | 9 | दीपः · अग्निः · प्रकाशः · विद्युद्दीपः · करदीपः · विद्युत् · आतपः · ज्वाला | वडवानलः · अग्निकणः · उपचाय्यः | ak 86, curated 5, famlist 2, feed 147, pack 9, recall 2 | 98.8 % |
| `kind:plant-part` | 102 | 9 | फलम् · पुष्पम् · पर्णम् · पत्रम् · बीजम् · शाखा · मूलम् · कण्टकः | लघुलयम् · वज्रपुष्पम् · अमृणालम् | ak 98, curated 5, pack 9, recall 1 | 97.0 % |
| `kind:fish` | 88 | 1 | मत्स्यः · मीनः · झषः · रोहितः · शफरी · शकुलः · पाठीनः · मद्गुरः | छागलकः | ak 8, famlist 1, mw 23, pack 1, sb 16, skd 62, vcp 33 | 97.8 % |
| `kind:deer` | 35 | 2 | मृगः · हरिणः · कुरङ्गः · सारङ्गः · एणः · कृष्णसारः · रुरुः · शम्बरः | अजिनयोनिः · श्रीकारी | ak 18, curated 3, pack 2, recall 3, skd 15, vcp 8 | 97.6 % |
| `kind:grain` | 55 | 9 | धान्यम् · कलायः · तण्डुलः · तिलः · चणकः · गोधूमः · व्रीहिः · शालिः | हरिमन्थकः · कृष्णशालिः · ओडिका | ak 25, curated 4, famlist 5, mw 2, pack 9, recall 4, skd 15, vcp 19 | 98.1 % |
| `kind:vegetable` | 55 | 11 | शाकम् · आलुकम् · पलाण्डुः · लशुनम् · कूष्माण्डः · वृन्ताकः · उर्वारुकम् · मूलकम् | शुनकचिल्ली | curated 10, famlist 4, pack 11, recall 4, skd 23, vcp 20 | 98.8 % |
| `kind:fruit` | 56 | 15 | फलम् · आम्रम् · कदलीफलम् · द्राक्षा · नारिकेलः · नारङ्गम् · सेवम् · दाडिमम् | आश्वत्थम् | ak 22, curated 2, famlist 5, pack 15, recall 2, skd 18, vcp 5 | 98.0 % |
| `kind:spice` | 45 | 8 | मरीचम् · आर्द्रकम् · हरिद्रा · पिप्पली · शुण्ठी · हिङ्गु · धान्यकम् · जीरकः | निष्कुटी · चन्द्रबाला · देवकुसुमम् | ak 39, curated 5, famlist 2, pack 8, recall 3 | 97.6 % |
| `kind:poison` | 26 | 0 | विषम् · गरलम् · हालाहलम् · कालकूटः · वत्सनाभः · कालकूटम् · सक्तुकः · हलाहलः | शौल्किकेयः | ak 18, curated 1, famlist 1, recall 1, skd 9, vcp 5 | 97.3 % |
| `kind:vessel` | 59 | 8 | पात्रम् · स्थालिका · चषकः · घटः · स्थाली · द्रोणी · कलशः · कटाहः | कर्करी · कनकालुका · पिष्टपचनम् | ak 47, curated 8, famlist 2, pack 8, recall 8 | 97.7 % |
| `kind:house-part` | 58 | 8 | द्वारम् · वातायनम् · भित्तिः · सोपानम् · प्रकोष्ठः · कपाटः · अङ्गणम् · स्तम्भः | कपोतपालिका · अन्तर्द्वारम् · पक्षद्वारम् | ak 46, curated 9, famlist 3, pack 8, recall 9 | 97.9 % |
| `kind:drum` | 26 | 0 | मृदङ्गः · दुन्दुभिः · भेरी · ढक्का · पटहः · डमरुः · मुरजः · पणवः | मल्लतूर्यम् | feed 26 | 100.0 % |
| `kind:flower` | 103 | 2 | पुष्पम् · कमलम् · मल्लिका · जाती · मालती · यूथिका · चम्पकः · कुन्दम् | हेमपुष्पिका | ak 18, curated 19, famlist 4, feed 53, mw 4, pack 2, recall 11, skd 8, vcp 2 | 99.2 % |
| `kind:insect` | 89 | 9 | कीटः · मक्षिका · मशकः · पिपीलिका · भ्रमरः · चित्रपतङ्गः · कृमिः · मधुपः | ज्योतिरिङ्गणः · घुर्घुरः · शूककीटः | ak 22, curated 9, famlist 1, feed 37, mw 18, pack 9, recall 5, sb 22, skd 17, vcp 15 | 98.6 % |
| `kind:grass` | 75 | 0 | तृणम् · दर्भः · कुशः · दूर्वा · शरः · वंशः · काशः · मुञ्जः | शकुलाक्षकः · इक्षुदर्भा · मन्थानकः | ak 45, curated 3, famlist 1, mw 12, pack 1, recall 3, skd 25, vcp 3 | 97.3 % |
| `kind:water-bird` | 40 | 3 | हंसः · बकः · राजहंसः · कलहंसः · सारसः · क्रौञ्चः · कङ्कः · बलाका | रणालङ्करणः · कोनालकः · जलकाकः | curated 7, famlist 1, feed 32, pack 3, recall 1 | 100.0 % |
| `kind:metal` | 56 | 2 | लोहम् · स्वर्णम् · रजतम् · सुवर्णम् · ताम्रम् · लोहः · सीसकम् · वङ्गम् | योगेष्टम् · कार्तस्वरम् · यशदम् | ak 55, curated 1, famlist 1, pack 2, recall 1, skd 6, vcp 8 | 97.0 % |
| `kind:gem` | 30 | 1 | रत्नम् · मणिः · मौक्तिकम् · प्रवालः · वज्रम् · मरकतम् · नीलः · माणिक्यम् | पुष्परागः · राजावर्तः · राजपट्टः | curated 9, famlist 5, feed 6, pack 1, recall 3, skd 9, vcp 4 | 99.2 % |
| `kind:drink` | 43 | 10 | जलम् · दुग्धम् · चायम् · काफी · रसः · फलरसः · पानीयम् · क्षीरम् | रसाला | ak 33, curated 3, famlist 5, pack 10, recall 3 | 97.9 % |
| `kind:fruit-tree` | 99 | 3 | नारिकेलः · कदली · जम्बूः · आमलकी · आम्रः · पनसः · बदरी · कपित्थः | कूर्चशेखरः · तिन्तिडिका · उच्चतरुः | curated 15, famlist 4, feed 77, pack 3, recall 13 | 100.0 % |
| `kind:bird-of-prey` | 29 | 0 | गृध्रः · श्येनः · उलूकः · भासः · कुररः · खगेश्वरः · कौशिकः · पेचकः | नीलपिच्छः | curated 1, famlist 2, feed 26 | 100.0 % |
| `kind:tool` | 44 | 0 | छुरिका · परशुः · कर्तरी · सूची · मुसलः · हलम् · लाङ्गलम् · दात्रम् | अयोग्रम् | curated 20, famlist 1, feed 23, recall 16 | 100.0 % |
| `kind:wild-beast` | 66 | 0 | सिंहः · व्याघ्रः · भल्लूकः · वृकः · शृगालः · वराहः · ऋक्षः · मृगः | मृगाशनः | curated 4, feed 62, recall 2 | 100.0 % |
| `kind:domestic-animal` | 125 | 1 | कुक्कुटः · गौः · धेनुः · वृषभः · अश्वः · अजः · मेषः · महिषः | गोपोतलिका · महीलुका | curated 7, feed 117, pack 1, recall 7 | 100.0 % |
| `kind:face-part` | 46 | 3 | मुखम् · केशः · नेत्रम् · कर्णः · नासिका · ओष्ठः · दन्तः · जिह्वा | रदनः | curated 10, feed 34, pack 2, recall 5 | 100.0 % |
| `kind:limb-part` | 42 | 0 | हस्तः · पादः · बाहुः · अङ्गुलिः · अङ्गुष्ठः · नखः · स्कन्धः · जानु | कफोणिः | curated 9, feed 33, recall 3 | 100.0 % |
| `lore:ramayana-character` | 381 | 1 | रामः · सीता · लक्ष्मणः · हनुमान् · रावणः · भरतः · दशरथः · सुग्रीवः | युवनाश्वः · अनरण्यः · त्रिशङ्कुः | curated 10, feed 9, inherit 26, list 79, mwn 297, pack 1, recall 1 | 100.0 % |
| `lore:mahabharata-character` | 674 | 0 | अर्जुनः · कृष्णः · युधिष्ठिरः · भीमः · दुर्योधनः · कर्णः · द्रौपदी · भीष्मः | श्रुतायुः · अश्मकः · एलापत्रः | curated 14, feed 23, inherit 75, list 84, mwn 553, recall 2 | 100.0 % |
| `lore:vanara-or-rakshasa` | 85 | 0 | हनुमान् · सुग्रीवः · वाली · अङ्गदः · नलः · नीलः · मैन्दः · द्विविदः | अकम्पनः | curated 9, inherit 12, list 42, mwn 25, recall 1, skd 10, vcp 1 | 99.7 % |
| `lore:pandava-or-kaurava` | 78 | 0 | युधिष्ठिरः · भीमः · अर्जुनः · नकुलः · सहदेवः · दुर्योधनः · दुःशासनः · विकर्णः | चित्रवर्मा | curated 11, list 42, mwn 29 | 100.0 % |
| `lore:sage` | 155 | 0 | वसिष्ठः · विश्वामित्रः · वाल्मीकिः · व्यासः · नारदः · अगस्त्यः · भृगुः · अत्रिः | शुनःशेपः · मुद्गलः · शांशपायनः | curated 15, list 51, mwn 44, recall 5, skd 58, vcp 26 | 99.0 % |
| `lore:river` | 261 | 0 | गङ्गा · यमुना · सरस्वती · नर्मदा · गोदावरी · कावेरी · सिन्धुः · कृष्णा | शमनस्वसा · सूर्यतनया · सोमोद्भवा | ak 38, curated 4, famlist 1, feed 23, mw 156, recall 1, sb 120, skd 41, vcp 12 | 98.1 % |
| `lore:mountain` | 214 | 0 | हिमालयः · उदयाचलः · अस्ताचलः · मन्दराचलः · अरुणाचलः · हिमाचलः · हिमाद्रिः · गोवर्धनः | चन्द्रभागः · गन्धमादनम् · लतावेष्टः | ak 21, compound 11, curated 4, list 13, mw 152, recall 4, sb 88, skd 23, vcp 13 | 98.3 % |
| `lore:epic-place` | 119 | 0 | अयोध्या · लङ्का · हस्तिनापुरम् · हास्तिनपुरम् · मिथिला · कुरुक्षेत्रम् · द्वारका · इन्द्रप्रस्थम् | शोणितपुरम् · कुण्डिनम् · दरदः | curated 15, list 73, mwn 52, recall 4 | 100.0 % |
| `lore:deity` | 1796 | 14 | सूर्यः · चन्द्रः · अग्निः · वायुः · रामः · ईश्वरः · भगवान् · रमा | सभावनः · महिषमर्दिनी · धर्मवाहनः | akhead 12, curated 7, inherit 1842, list 74, pack 14, recall 3 | 100.0 % |
| `lore:naga` | 126 | 0 | वासुकिः · शेषः · तक्षकः · कालियः · कर्कोटकः · पद्मः · महापद्मः · शङ्खः | कुण्डधारः · पुष्पदंष्ट्रः | curated 4, list 14, mwn 154, skd 3, vcp 4 | 99.9 % |
| `lore:apsaras` | 89 | 0 | उर्वशी · मेनका · रम्भा · तिलोत्तमा · घृताची · मिश्रकेशी · पुञ्जिकस्थला · अलम्बुषा | विश्वाची | curated 3, list 11, mwn 90, recall 1, skd 4, vcp 3 | 99.9 % |
| `lore:nakshatra-or-rashi` | 62 | 0 | मेषः · वृषभः · वृषः · मिथुनम् · कर्कटः · कर्कः · सिंहः · कन्या | शततारा | curated 14, list 48, recall 1 | 100.0 % |
| `lore:sacred-text` | 70 | 0 | वेदः · ऋग्वेदः · यजुर्वेदः · सामवेदः · अथर्ववेदः · रामायणम् · महाभारतम् · भगवद्गीता | ईशोपनिषत् | curated 8, list 62 | 100.0 % |
| `lore:month-or-season` | 61 | 19 | वसन्तः · ग्रीष्मः · वर्षा · शरत् · हेमन्तः · शिशिरः · चैत्रः · वैशाखः | ऊष्मागमः · उष्णोपगमः · पुष्पसमयः | ak 51, curated 6, list 7, pack 19 | 97.8 % |
| `lore:astra` | 67 | 0 | ब्रह्मास्त्रम् · सुदर्शनम् · गाण्डीवम् · पाशुपतम् · वज्रः · त्रिशूलम् · पिनाकः · आग्नेयास्त्रम् | क्षुमा | compound 17, curated 16, list 22, mwn 15, recall 2 | 100.0 % |
| `lore:heaven-hell-world` | 63 | 0 | भूलोकः · भुवर्लोकः · स्वर्लोकः · महर्लोकः · जनलोकः · तपोलोकः · सत्यलोकः · अतलम् | अधोभुवनम् · तप्तकुम्भः · बलिसद्म | ak 22, curated 8, list 29, recall 4, skd 14, vcp 7 | 98.5 % |
| `lore:asura` | 85 | 0 | हिरण्यकशिपुः · हिरण्याक्षः · प्रह्लादः · बलिः · विरोचनः · महिषः · महिषासुरः · वृत्रः | खसृमः · चन्द्रहा · इन्द्रतापनः | curated 3, list 43, mwn 44, recall 1, skd 14, vcp 16 | 99.5 % |
| `lore:king` | 158 | 0 | दशरथः · इक्ष्वाकुः · मान्धाता · हरिश्चन्द्रः · सगरः · दिलीपः · भगीरथः · रघुः | लोमपादः · क्षेमजित् · जयत्सेनः | curated 1, list 38, mwn 99, recall 1, skd 33, take 6 | 99.4 % |
| `lore:tirtha` | 47 | 0 | काशी · प्रयागः · वाराणसी · गया · पुष्करम् · प्रभासम् · गङ्गाद्वारम् · केदारः | उज्जानकः | curated 4, list 20, mwn 15, recall 3, skd 7, take 5 | 99.6 % |
| `lore:janapada` | 104 | 0 | कोसलः · पञ्चालः · मगधः · विदेहः · गान्धारः · मत्स्यः · अङ्गः · वङ्गः | कुलूतः · कुरुजाङ्गलम् · तामलिप्तम् | curated 1, list 42, mwn 33, recall 1, skd 45, take 1, vcp 25 | 98.9 % |
| `lore:epic-city` | 41 | 0 | अयोध्या · लङ्का · हस्तिनापुरम् · हास्तिनपुरम् · मिथिला · द्वारका · द्वारवती · इन्द्रप्रस्थम् | संयमनी · नागपुरम् | curated 3, list 28, mwn 19, recall 3 | 100.0 % |
| `lore:vedic-deity` | 46 | 0 | इन्द्रः · अग्निः · सोमः · वरुणः · मित्रः · अर्यमा · भगः · अंशः | अश्विनौ | curated 2, list 40, recall 1, take 4 | 100.0 % |
| `lore:goddess` | 229 | 0 | लक्ष्मीः · दुर्गा · काली · सरस्वती · गङ्गा · उषाः · अदितिः · शची | ब्रह्मचारिणी · माहेशी · एकपर्णिका | curated 6, feed 179, list 39, recall 4, skd 15, take 1 | 99.8 % |
| `lore:epic-woman` | 57 | 0 | सीता · द्रौपदी · कुन्ती · गान्धारी · दमयन्ती · सावित्री · शकुन्तला · तारा | कृपी | curated 2, list 44, recall 1, take 11 | 100.0 % |
| `lore:purana` | 29 | 0 | विष्णुपुराणम् · ब्रह्मपुराणम् · पद्मपुराणम् · शिवपुराणम् · वायुपुराणम् · भागवतपुराणम् · भागवतम् · नारदपुराणम् | सौरपुराणम् | curated 1, list 28 | 100.0 % |
| `lore:epic-book` | 30 | 0 | बालकाण्डम् · अयोध्याकाण्डम् · अरण्यकाण्डम् · आरण्यकाण्डम् · किष्किन्धाकाण्डम् · सुन्दरकाण्डम् · युद्धकाण्डम् · लङ्काकाण्डम् | मौसलपर्व | list 30 | 100.0 % |
| `lore:poet` | 59 | 0 | कालिदासः · वाल्मीकिः · व्यासः · भासः · भवभूतिः · बाणः · भारविः · माघः | अमरुः | curated 5, list 53, recall 5, take 1 | 100.0 % |
| `lore:kavya` | 41 | 0 | रघुवंशः · कुमारसम्भवः · मेघदूतः · शाकुन्तलम् · मालविकाग्निमित्रम् · विक्रमोर्वशी · ऋतुसंहारः · किरातार्जुनीयम् | मृच्छकटिकम् | curated 7, list 32, take 2 | 100.0 % |
| `lore:vidya` | 33 | 0 | व्याकरणम् · साङ्ख्यम् · योगः · न्यायः · वैशेषिकम् · मीमांसा · वेदान्तः · लोकायतम् | अलङ्कारशास्त्रम् | curated 7, list 26, recall 6 | 100.0 % |
| `lore:graha` | 56 | 0 | सूर्यः · चन्द्रः · मङ्गलः · बुधः · शुक्रः · शनिः · शनैश्चरः · राहुः | सुराचार्यः | ak 29, curated 12, list 24, recall 12 | 98.7 % |
| `lore:yajna` | 44 | 0 | अश्वमेधः · राजसूयः · वाजपेयः · अग्निष्टोमः · अग्निहोत्रम् · ज्योतिष्टोमः · सोमयागः · सर्पसत्रम् | व्रात्यस्तोमः | curated 9, list 30, recall 9, skd 8, take 1 | 99.6 % |
| `lore:naraka` | 31 | 0 | रौरवः · तामिस्रः · अन्धतामिस्रः · महारौरवः · कुम्भीपाकः · कालसूत्रम् · असिपत्रवनम् · अवीचिः | महावीचिः | curated 2, list 20, recall 2, skd 13, vcp 7 | 99.0 % |
| `lore:krishna-story` | 41 | 0 | कृष्णः · यशोदा · नन्दः · देवकी · वसुदेवः · कंसः · पूतना · रुक्मिणी | अघासुरः | curated 5, list 28, recall 3, take 8 | 100.0 % |
| `lore:tithi` | 27 | 0 | पूर्णिमा · प्रतिपत् · प्रतिपदा · द्वितीया · तृतीया · चतुर्थी · पञ्चमी · षष्ठी | पक्षान्तः | ak 8, list 26 | 99.2 % |
| `lore:metre` | 49 | 0 | अनुष्टुप् · गायत्री · उष्णिक् · बृहती · पङ्क्तिः · त्रिष्टुप् · जगती · अतिजगती | उक्था | curated 2, list 40, recall 1, skd 10 | 99.4 % |
| `lore:raga` | 34 | 0 | भैरवः · भैरवी · मालवः · मालकौशः · श्रीः · हिन्दोलः · मेघः · दीपकः | देवगिरी | curated 3, list 15, recall 3, skd 21 | 98.5 % |
| `lore:rakshasa` | 56 | 0 | रावणः · कुम्भकर्णः · विभीषणः · इन्द्रजित् · शूर्पणखा · मारीचः · मेघनादः · खरः | अलायुधः | curated 5, list 29, mwn 18, recall 1, skd 10, take 3, vcp 1 | 99.5 % |
| `lore:dikpala` | 21 | 0 | इन्द्रः · वह्निः · अग्निः · पितृपतिः · यमः · नैरृतः · निरृतिः · वरुणः | अञ्जनः | ak 16, list 21 | 98.5 % |
| `lore:weekday` | 21 | 7 | रविवासरः · सोमवासरः · मङ्गलवासरः · बुधवासरः · गुरुवासरः · शुक्रवासरः · शनिवासरः · भानुवारः | शुक्रवारः | list 17, pack 7 | 100.0 % |
| `lore:aditya-vasu-rudra` | 35 | 0 | मित्रः · धाता · अर्यमा · शक्रः · इन्द्रः · वरुणः · अंशः · भगः | प्रत्यूषः | curated 1, list 32, recall 1, take 2 | 100.0 % |
| `lore:divine-animal` | 24 | 0 | ऐरावतः · उच्चैःश्रवाः · कामधेनुः · नन्दिनी · नन्दी · गरुडः · जटायुः · सम्पातिः | शेषनागः | curated 2, list 20, recall 2, take 2 | 100.0 % |
| `lore:ramayana-place` | 30 | 0 | अयोध्या · लङ्का · किष्किन्धा · मिथिला · चित्रकूटः · जनस्थानम् · पम्पा · नन्दिग्रामः | प्रवर्षणः | curated 2, list 24, recall 2, take 4 | 100.0 % |
| `lore:mahabharata-place` | 34 | 0 | हस्तिनापुरम् · हास्तिनपुरम् · इन्द्रप्रस्थम् · कुरुक्षेत्रम् · द्वारका · द्वारवती · मथुरा · उपप्लव्यम् | काम्पिल्यम् | curated 6, list 27, recall 4, take 1 | 100.0 % |
| `lore:pandava` | 72 | 0 | युधिष्ठिरः · भीमः · अर्जुनः · नकुलः · सहदेवः · धर्मराजः · अजातशत्रुः · भीमसेनः | इन्द्रसुतः | curated 48, list 21, recall 48, take 3 | 100.0 % |
| `lore:kaurava` | 29 | 0 | दुर्योधनः · दुःशासनः · विकर्णः · सुयोधनः · दुःसहः · दुःशलः · जलसन्धः · समः | चारुचित्रः | list 29 | 100.0 % |
| `verb:motion` | 224 | 53 | गच्छति · चलति · धावति · पतति · आगच्छति · प्रविशति · उत्तिष्ठति · नृत्यति | अधिक्रामति · जिहीते · प्रपतति | pack 53, dhatupatha+dcs 171 | 100.0 % |
| `verb:speaking` | 143 | 41 | वदति · पठति · गायति · पृच्छति · कथयति · कथयते · भाषते · याचति | अभिगायति · नदति · विरौति | pack 41, dhatupatha+dcs 102 | 100.0 % |
| `verb:eating` | 31 | 8 | खादति · पिबति · भक्षयति · भक्षयते · चरति · अत्ति · भुङ्क्ते · अश्नाति | उद्गिरति · स्वदते · उपभुङ्क्ते | pack 8, dhatupatha+dcs 23 | 100.0 % |
| `verb:knowing` | 94 | 31 | पश्यति · स्मरति · शृणोति · जानाति · चिन्तयति · चिन्तयते · अवगच्छति · विस्मरति | परिपश्यति · प्रतिशृणोति · विजानीते | pack 31, dhatupatha+dcs 63 | 100.0 % |
| `verb:giving` | 147 | 39 | ददाति · नयति · नयते · दत्ते · क्रीणाति · क्रीणीते · आनयति · स्वीकरोति | अतिनयति · अतिहरति · अपिनयति | pack 39, dhatupatha+dcs 108 | 100.0 % |
| `verb:feeling` | 97 | 33 | इच्छति · मोदते · रमते · नन्दति · तुष्यति · कुप्यति · क्रुध्यति · लज्जते | प्रहृष्यति · परितुष्यति · प्रमाद्यति | pack 33, dhatupatha+dcs 64 | 100.0 % |
| `verb:shining` | 41 | 5 | भाति · शोभते · ज्वलति · प्रकाशते · काशते · दीप्यते · प्रतिभाति · विभाति | प्रज्वलति · सम्प्रकाशते · द्योतते | pack 5, dhatupatha+dcs 36 | 100.0 % |
| `verb:staying` | 24 | 10 | वसति · तिष्ठति · उपविशति · निवसति · विश्राम्यति · सीदति · आस्ते · शेते | आवसति · आतिष्ठति · अधिवसति | pack 10, dhatupatha+dcs 14 | 100.0 % |
| `shape:starts-maha` | 841 | 2 | महान् · महाविद्यालयः · महाराजः · महादेवः · महाभारतम् · महात्मा · महावीरः · महाबलः | महानीली · महाहविः · महासर्जः | pack 2, shape 839 | 100.0 % |
| `shape:ends-pati` | 414 | 0 | नृपतिः · भूपतिः · प्रजापतिः · सेनापतिः · गणपतिः · पशुपतिः · गृहपतिः · बृहस्पतिः | नगपतिः · उडुपतिः · जास्पतिः | pack 0, shape 414 | 100.0 % |
| `shape:ends-kara` | 778 | 12 | नमस्कारः · चित्रकारः · कर्मकरः · सूकरः · मकरः · कुम्भकारः · स्वर्णकारः · अलङ्कारः | अत्याकारः · सितकरः · समवकारः | pack 12, shape 766 | 100.0 % |
| `shape:ends-ja` | 1036 | 7 | गजः · अजः · अग्रजः · अनुजः · बीजम् · सज्जः · तेजः · द्विजः | नीलाब्जम् · पेरोजम् · अस्रजम् | pack 7, shape 1029 | 100.0 % |
| `shape:ends-da` | 1116 | 10 | आनन्दः · आसन्दः · पादः · मन्दः · धन्यवादः · शब्दः · प्रासादः · स्वादः | अश्मभेदः · प्रतिभेदः · व्याघ्रपादः | pack 10, shape 1106 | 100.0 % |
| `shape:starts-su-dur` | 2010 | 12 | सुखम् · दुःखम् · सुन्दरः · सुखी · दुःखितः · सुप्रभातम् · सुधाखण्डः · दुर्बलः | सुधर्मः · दुर्नामारिः · सुनीलकः | pack 12, shape 1998 | 100.0 % |
| `shape:ends-man-van` | 1000 | 7 | बलवान् · बुद्धिमान् · भवान् · भगवान् · हनुमान् · धनवान् · गुणवान् · हिमवान् | शुक्तिमान् · काक्षीवान् · ऋक्षवान् | pack 7, shape 993 | 100.0 % |
| `shape:one-akshara` | 146 | 38 | दिक् · स्त्री · किम् · श्वः · ह्यः · च · न · आम् | प्सा | pack 38, shape 108 | 100.0 % |
| `shape:has-jna` | 431 | 6 | राज्ञी · ज्ञातम् · ज्ञानम् · वैज्ञानिकः · विज्ञानम् · ज्ञानी · यज्ञः · सञ्ज्ञा | प्रत्यभिज्ञानम् · नृयज्ञः · मनुष्ययज्ञः | pack 6, shape 425 | 100.0 % |
| `shape:has-ksha` | 2546 | 44 | पक्षी · दक्षिणः · द्राक्षा · शिक्षकः · आरक्षकः · शिक्षिका · पादरक्षा · वृक्षः | विशालाक्षी · उदीक्षते · आकाङ्क्षति | pack 44, shape 2502 | 100.0 % |
| `shape:starts-number` | 1032 | 4 | द्विचक्रिका · त्रिचक्रिका · चतुष्पथः · द्विजः · द्विपः · द्विरदः · त्रिशूलम् · त्रिनेत्रः | त्रिपर्णिका · त्रिपदः · द्विपर्णी | pack 4, shape 1028 | 100.0 % |
| `shape:starts-ri` | 164 | 3 | ऋतुः · ऋषिः · ऋणम् · ऋग्वेदः · ऋद्धिः · ऋत्विक् · ऋषभः · ऋक्षः | ऋषभी · ऋषीकः · ऋषिकुल्या | pack 3, shape 161 | 100.0 % |
| `shape:starts-ai-au` | 306 | 2 | औषधम् · औषधालयः · ऐरावतः · ऐश्वर्यम् · ऐक्यम् · औदार्यम् · औत्सुक्यम् · और्वः | ऐक्षवम् · ऐनसम् · औचिती | pack 2, shape 304 | 100.0 % |
| `shape:ends-in-n-or-t` | 1452 | 46 | दिक् · महान् · बलवान् · बुद्धिमान् · भवान् · तत् · एतत् · किञ्चित् | उपमित् · शशभृत् · चक्रभृत् | pack 46, shape 1406 | 100.0 % |
| `shape:ends-aka` | 4495 | 63 | काकः · कृषकः · चषकः · शुकः · शिक्षकः · सैनिकः · आरक्षकः · बालकः | फलहकः · शकुन्तकः · वज्रकण्टकः | pack 63, shape 4432 | 100.0 % |
| `shape:ends-ana` | 2649 | 38 | यानम् · स्थानम् · भोजनम् · अन्नम् · कारयानम् · दिनम् · दूरदर्शनम् · लोकयानम् | अवकर्तनम् · अपोहनम् · अस्पर्शनम् | pack 38, shape 2611 | 100.0 % |

## B. Top 20 of every prompt (what a learner sees first; * = platform word)

- **`syn:water`** Name a word for water — जलम्* · पानीयम्* · वारि* · नीरम् · तोयम् · सलिलम् · अम्बु · उदकम् · अम्भः · पयः* · भुवनम् · अमृतम् · पुष्करम् · अर्णः · कबन्धम् · उदम् · कीलालम् · वाः · जीवनीयम् · शम्बरम्
- **`syn:sun`** Name a word for the sun — सूर्यः* · भानुः* · रविः · भास्करः · दिवाकरः · आदित्यः · दिनकरः · सविता · अर्कः · प्रभाकरः · मार्तण्डः · मित्रः · पूषा · भगः · अर्यमा · विवस्वान् · भास्वान् · तपनः · सूरः · ब्रध्नः
- **`syn:moon`** Name a word for the moon — चन्द्रः* · इन्दुः · शशी · सोमः · शशाङ्कः · विधुः · निशाकरः · हिमांशुः · सुधांशुः · शशधरः · चन्द्रमाः* · मासम् · चन्द्रकः · मृगाङ्कः · ग्लौः · श्वेतवाहनः · शशबिन्दुः · द्विजराजः · जैवातृकः · अब्जः
- **`syn:fire`** Name a word for fire — अग्निः* · अनलः · पावकः · वह्निः · हुताशनः · ज्वलनः · कृशानुः · दहनः · वैश्वानरः · धनञ्जयः · जातवेदाः · शुक्रः · शुचिः · विभावसुः · धूमकेतुः · हुतभुक् · कृष्णवर्त्मा · सप्तार्चिः · वीतिहोत्रः · हुताशः
- **`syn:wind`** Name a word for wind — वायुः* · पवनः · अनिलः · समीरः · मारुतः · वातः · समीरणः · मरुत्* · पवमानः · मातरिश्वा · श्वसनः · आशुगः · नभस्वान् · गन्धवहः · सदागतिः · प्रभञ्जनः · पृषदश्वः · जगत्प्राणः · प्रकम्पनः · स्पर्शनः
- **`syn:earth`** Name a word for the earth — भूमिः* · पृथिवी* · धरा · वसुधा · वसुन्धरा · मही · धरणी · अवनिः · मेदिनी · पृथ्वी · धरित्री · क्षितिः · भूः* · पुरीषम् · जगती · धात्री · उर्वी · क्ष्मा · अनन्ता · इला
- **`syn:sky`** Name a word for the sky — आकाशः* · गगनम्* · नभः · व्योम · अम्बरम् · अन्तरिक्षम् · खम् · वियत् · अभ्रम् · पुष्करम् · नाकः · आकाशम् · दिवम् · विहायाः · विहायः · नभाः · विष्णुपदम् · तारापथः · नभस्तलम् · अनन्तम्
- **`syn:ocean`** Name a word for the ocean — समुद्रः* · सागरः* · सिन्धुः · जलधिः · उदधिः · रत्नाकरः · अर्णवः · पयोधिः · वारिधिः · जलनिधिः · अम्भोधिः · अब्धिः · सरस्वान् · उदन्वान् · अम्बुधिः · महोदधिः · परुः · सरित्पतिः · अकूपारः · पारावारः
- **`syn:river`** Name a word for a river — नदी* · तरङ्गिणी · तटिनी · निम्नगा · आपगा · स्रवन्ती · सरित्* · सरस्वती · वाहिनी · प्रवाहः · ह्रादिनी · धुनी · महानदी · ह्रदिनी · निर्झरिणी · स्रोतस्विनी · समुद्रगा · शैवलिनी · ऋषिकुल्या · कूलङ्कषा
- **`syn:mountain`** Name a word for a mountain — पर्वतः* · गिरिः* · शैलः · अचलः · अद्रिः · नगः · भूधरः · शिखरी · महीध्रः · गोत्रः · ग्रावा · भूभृत् · शिलोच्चयः · धरः · महीभृत् · शैलेन्द्रः · क्ष्माभृत् · महीधरः · क्षितिधरः · धरणीधरः
- **`syn:cloud`** Name a word for a cloud — मेघः* · जलदः · घनः · वारिदः · पयोदः · जीमूतः · अम्बुदः · जलधरः · वारिवाहः · बलाहकः · अभ्रम् · पर्जन्यः · पयोधरः · अभ्रः · स्तनयित्नुः · अम्भोदः · खचरः · धाराधरः · तडित्वान् · मुदिरः
- **`syn:night`** Name a word for night — रात्रिः* · रजनी · यामिनी · शर्वरी · विभावरी · क्षपा · त्रियामा · क्षणदा · निशा* · तमिस्रा · निशीथः · तमी · शर्या · ज्योत्स्नी · निशीथिनी · तमस्विनी · रम्या · यामवती · वासतेयी · ऊर्म्या
- **`syn:lotus`** Name a word for a lotus — कमलम्* · पङ्कजम् · अरविन्दम् · नलिनम् · राजीवम् · उत्पलम् · अम्बुजम् · सरोजम् · शतपत्रम् · पुण्डरीकम् · कुवलयम् · पद्मः · पुष्करम् · पद्मम् · कुमुदम् · नलिनी · इन्दीवरम् · नीलोत्पलम् · अम्भोजम् · पुटकम्
- **`syn:tree`** Name a word that means tree — वृक्षः* · तरुः · पादपः · द्रुमः · महीरुहः · विटपी · शाखी · भूरुहः · अगः · वनस्पतिः · शालः · कुजः · द्रुः · कुटः · अगमः · अङ्घ्रिपः · अनोकहः · पलाशी · क्षितिरुहः · वनी
- **`syn:gold`** Name a word for gold — सुवर्णम् · स्वर्णम्* · कनकम् · हेम · काञ्चनम् · हिरण्यम् · जातरूपम् · चामीकरम् · रुक्मम् · हाटकम् · जाम्बूनदम् · तपनीयम् · शातकुम्भम् · कार्तस्वरम् · हेमम् · कलधौतम् · कनकः · अष्टापदः · अष्टापदम् · गाङ्गेयम्
- **`syn:king`** Name a word for a king — राजा* · नृपः · भूपः · भूपतिः · नरपतिः · नरेन्द्रः · महीपतिः · पार्थिवः · भूपालः · नृपतिः · क्षितिपः · सम्राट्* · अधिपः · चक्रवर्ती · महीक्षित् · सार्वभौमः · भूभुक् · नरदेवः · महीपालः · भूमिपः
- **`syn:elephant`** Name a word for an elephant — गजः* · हस्ती* · करी · कुञ्जरः · द्विपः · वारणः · दन्ती · द्विरदः · मतङ्गजः · इभः · नागः · वशा · मातङ्गः · करेणुः · कलभः · हस्तिनी · करिणी · कुम्भी · धेनुका · विषाणी
- **`syn:horse`** Name a word for a horse — अश्वः* · हयः · तुरगः · वाजी · घोटकः · तुरङ्गः · सैन्धवः · तुरङ्गमः · वाहः · सप्तिः · अर्वा · अश्वा · किशोरः · आजानेयः · कर्कः · जवनः · वीतिः · शालिहोत्रः · विनीतः · वाजिनी
- **`syn:snake`** Name a word for a snake — सर्पः* · भुजङ्गः · अहिः · नागः · पन्नगः · उरगः · व्यालः · विषधरः · फणी · भुजगः · भुजङ्गमः · नागम् · गोकर्णः · आशीविषः · चक्री · भोगी · सरीसृपः · कञ्चुकी · पृदाकुः · द्विजिह्वः
- **`syn:bird`** Name a word that means bird — पक्षी* · खगः* · विहङ्गः · द्विजः · शकुन्तः · अण्डजः · पतङ्गः · विहङ्गमः · शकुनिः · पतत्री · विहगः* · वयः · वायसः · विः · पत्री · शकुनः · पतगः · गरुत्मान् · विहायाः · विष्किरः
- **`syn:lion`** Name a word for a lion — सिंहः* · केसरी · मृगेन्द्रः · मृगराजः · पञ्चाननः · कण्ठीरवः · हर्यक्षः · हरिः · पुण्डरीकः · पञ्चास्यः · पञ्चनखः · मृगपतिः · चित्रकायः · नखी · मृगाधिपः · मृगद्विट् · पारिन्द्रः · पारीन्द्रः · भारिः · मृगरिपुः
- **`syn:monkey`** Name a word for a monkey — वानरः* · कपिः* · मर्कटः · प्लवङ्गः · शाखामृगः · कीशः · प्लवगः · प्लवङ्गमः · वलीमुखः · वनौकाः · प्लवः · मर्कटम् · कपीन्द्रः · काननौकाः · हरी · झम्पी · लाङ्गूली · तरुमृगः · वृक्षचरः · कृष्णवक्त्रः
- **`syn:bee`** Name a word for a bee — भ्रमरः* · अलिः · भृङ्गः · षट्पदः · मधुपः · द्विरेफः · मधुव्रतः · मधुलिट् · मधुकरः* · मधूकः · भृङ्गराजः · सरघा · अली · चञ्चरीकः · भ्रमरी · षट्चरणः · पुष्पलिट् · रोलम्बः · षट्पदी · मधुमक्षिका
- **`syn:arrow`** Name a word for an arrow — बाणः · शरः · इषुः · विशिखः · सायकः · नाराचः · मार्गणः · पत्री · शिलीमुखः · काण्डः · पृषत्कः · आशुगः · शल्यकः · अजिह्मगः · रोपः · कलम्बः · सृकः · इषुका · बुन्दः · प्रदलः
- **`syn:house`** Name a word for a house — गृहम्* · मन्दिरम्* · भवनम्* · गेहम् · सदनम् · आलयः · निकेतनम् · आगारम् · निलयः · सद्म · वेश्म · शरणम् · वासः · दमः · वसतिः · आवासः · अगारम् · निवासः · गयः · संवासः
- **`syn:body`** Name a word for the body — शरीरम्* · देहः* · कायः · तनुः · वपुः · गात्रम् · कलेवरम् · कलेवरः · अङ्गम् · मूर्तिः · तनूः · विग्रहः · पिण्डः · देहम् · वर्ष्म · भूतात्मा · संहननम् · वेरम् · कुडिः · झर्झरीकः
- **`syn:eye-or-ear`** Name a word for the eye or the ear — नेत्रम् · नयनम्* · लोचनम् · चक्षुः · दृक् · श्रोत्रम् · श्रवणम् · श्रुतिः · अक्षि* · कर्णः · दृष्टिः · ईक्षणम् · श्रवः · श्रवणः · विलोचनम् · अम्बकम् · श्रोत्रेन्द्रियम् · दृशा · शब्दग्रहः · दैवदीपः
- **`syn:woman`** Name a word for a woman — स्त्री* · महिला* · नारी* · युवतिः* · वधूः* · वनिता · ललना · अङ्गना · योषित् · अबला · कामिनी · रमणी · वामा · प्रमदा · योषा · भामिनी · सुन्दरी · जनिः · तरुणी · मानिनी
- **`syn:friend-or-enemy`** Name a word for a friend or an enemy — मित्रम्* · सखी* · शत्रुः* · बन्धुः* · अरिः · रिपुः · वैरी · अरातिः · वयस्यः · सखा* · सुहृत्* · मित्रः · सपत्नः · दस्युः · अमित्रः · शात्रवः · विपक्षः · वयस्या · सखः · प्रत्यर्थी
- **`syn:forest-or-garden`** Name a word for a forest or a garden — वनम्* · उद्यानम्* · अरण्यम्* · काननम् · विपिनम् · अटवी · कान्तारः · उपवनम् · आरामः · गहनम् · दावः · कान्तारम् · निष्कुटः · वाटिका · तल्कम् · आरण्यकम् · पुष्पवाटिका · अरण्यकम् · गुहिनम् · समजम्
- **`syn:war`** Name a word for battle — युद्धम् · सङ्ग्रामः · रणः · समरः · आहवः · संयुगः · समित् · आजिः · सङ्ख्यम् · कलिः · विग्रहः · अनीकः · युत् · मृधम् · कलहः · समितिः · आयोधनम् · सम्मर्दः · सम्प्रहारः · संयत्
- **`syn:wise-person`** Name a word for a learned person — बुद्धिमान्* · पण्डितः · बुधः · सूरिः · कोविदः · मनीषी · प्राज्ञः · विचक्षणः · कविः · ज्ञानी* · धीमान्* · विद्वान्* · ज्ञः · विपश्चित् · मेधावी · विदः · सन् · दूरदर्शी · सङ्ख्यावान् · कृष्टिः
- **`syn:path`** Name a word for a road — मार्गः* · वीथिः* · राजमार्गः* · अध्वा · वर्त्म · पदवी · सरणिः · पद्धतिः · पन्थाः* · अयनम् · पथः · पथ्या · रथ्या · वाटः · सृतिः · वर्तनी · पद्या · नियानम् · प्रपथः · एकपदी
- **`syn:ray-or-light`** Name a word for a ray or light — प्रकाशः* · भानुः* · रश्मिः · करः · अंशुः · मयूखः · मरीचिः · प्रभा · द्युतिः · कान्तिः · दीप्तिः · भाः · त्विट् · ज्योतिः* · तेजः* · ओजः · रुचिः · आलोकः · प्रदीपः · किरणः
- **`syn:sound`** Name a word for a sound — शब्दः* · ध्वनिः · नादः · रवः · स्वनः · निस्वनः · घोषः · निनादः · स्वरः · आरावः · निर्घोषः · श्रवः · निनदः · क्रोशः · ध्वानः · कोलाहलः · रावः · स्वानः · ह्रादः · निर्ह्रादः
- **`syn:wealth`** Name a word for wealth — धनम्* · वित्तम् · अर्थः · द्रविणम् · वसु · स्वम् · सम्पत्* · द्रव्यम् · हिरण्यम् · ऐश्वर्यम् · राः · विभवः · द्युम्नम् · सम्पत्तिः · रिक्थम् · शेवधिः · वामम् · भोग्यम् · स्वापतेयम् · ऋक्थम्
- **`syn:sin-or-merit`** Name a word for sin or merit — पापम् · धर्मः* · अघम् · दुरितम् · कल्मषम् · एनः · किल्बिषम् · पुण्यम् · सुकृतम् · श्रेयः* · पाप्मा · वृषः · अंहः · पङ्कः · दुष्कृतम् · धर्मम् · वृजिनम् · वृजनम् · कलुषम् · पङ्कम्
- **`syn:sacrifice`** Name a word for a sacrifice or worship — यज्ञः · यागः · क्रतुः · मखः · अध्वरः · सवः · पूजा · अर्चा · हविः · होमः · आहुतिः · इष्टिः · वितानम् · अर्चनम् · आराधनम् · उपहारः · नैवेद्यम् · यजनम् · रत्नः · मघः
- **`syn:demon`** Name a word for a demon — राक्षसः · दानवः · दैत्यः · निशाचरः · असुरः · यातुधानः · रजनीचरः · क्रव्यादः · रक्षः · पिशाचः · दैतेयः · नैरृतः · आसुरी · क्रव्यात् · भूतः · पुण्यजनः · सुरद्विट् · दनुजः · सुरारिः · पूर्वदेवः
- **`syn:god`** Name a word for a god — देवः* · देवी* · ईश्वरः* · भगवान्* · सुरः · अमरः · देवता · त्रिदशः · विबुधः · निर्जरः · गीर्वाणः · दिवौकाः · सुमनाः* · आदित्यः · दैवतम् · ऋभुः · अस्वप्नः · सुपर्वा · वृन्दारकः · दैत्यारिः
- **`syn:heaven-or-hell`** Name a word for heaven or for hell — स्वर्गः · नाकः · त्रिदिवम् · सुरलोकः · द्यौः · नरकः · निरयः · सङ्घातः · रोदः · दिवम् · तपनः · दुर्गतिः · दिवसम् · रौरवः · त्रिविष्टपम् · नारकः · पातालः · कालसूत्रम् · त्रिदशालयः · स्वः
- **`syn:lightning-or-thunderbolt`** Name a word for lightning or the thunderbolt — विद्युत्* · चपला · चञ्चला · शम्पा · सौदामिनी · तडित् · वज्रम् · कुलिशम् · अशनिः · पविः · वज्रः · स्वरुः · कुलिशः · भिदुरम् · ह्रादिनी · शम्बः · ह्लादिनी · ऐरावती · दम्भोलिः · सौदामनी
- **`syn:crow-or-owl`** Name a word for a crow or an owl — काकः* · उलूकः* · वायसः · ध्वाङ्क्षः · पेचकः · करटः · बलिपुष्टः · कौशिकः · अरिष्टः · वायसी · घूकः · परभृत् · सकृत्प्रजः · दिवान्धः · काकी · एकाक्षः · निशाटनः · आत्मघोषः · चिरञ्जीवी · कारवः
- **`syn:dog-or-jackal`** Name a word for a dog or a jackal — शुनकः* · शृगालः* · कुक्कुरः* · सारमेयः · जम्बुकः · क्रोष्टा · गोमायुः · श्वा* · शिवा · शुनी · सृगालः · श्वानः · कुर्कुरः · फेरुः · भषकः · कौलेयकः · वञ्चकः · जम्बूकः · फेरवः · फेरण्डः
- **`syn:cow-or-bull`** Name a word for a cow or a bull — धेनुः* · वृषभः* · गौः* · वृषः · बलीवर्दः · उक्षा · अनड्वान् · ऋषभः · वशा · रोहिणी · पुङ्गवः · अघ्न्या · कपिला · दम्यः · अर्जुनी · उस्रा · भद्रः · वत्सतरः · सुरभिः · बहुला
- **`syn:boar-or-buffalo`** Name a word for a boar, pig or buffalo — महिषः* · वराहः* · सूकरः* · शूकरः · कोलः · क्रोडः · दंष्ट्री · किरिः · सैरिभः · कासरः · किटिः · पोत्री · लुलायः · भूदारः · स्तब्धरोमा · घोणी · घृष्टिः · लुलापः · महिषी · वराहुः
- **`syn:peacock`** Name a word for a peacock — मयूरः* · बर्ही · शिखी · केकी · नीलकण्ठः · बर्हिणः · शिखावलः · भुजङ्गभुक् · पत्त्राढ्यम् · मयूरम् · कञ्जारः · प्रचलाकी · सर्पारिः · श्यामकण्ठः · मेघानन्दी · शिखाधरः · शुक्लापाङ्गः · कान्तपक्षी · वर्षामदः · सितापाङ्गः
- **`syn:cuckoo`** Name a word for a cuckoo — कोकिलः* · पिकः · परपुष्टः · कलकण्ठः · गातुः · परभृतः · कोकिला · वनप्रियः · अन्यपुष्टः · पिकी · परपुष्टा · अन्यभृतः · काकपुष्टः · पञ्चमास्यः · मदालापी · मधुस्वरः · हारिकण्ठः · परभृतिका · रवथः · वसन्तदूतः
- **`syn:fish-or-frog`** Name a word for a fish or a frog — मत्स्यः* · मण्डूकः* · मीनः · झषः · भेकः · दर्दुरः · प्लवः · प्लवङ्गमः · अण्डजः · दर्दुरम् · शफरः · विसारः · मण्डूकी · शकली · शल्की · पृथुरोमा · वैसारिणः · शालूरः · जलचारी · वारिचरः
- **`syn:sword`** Name a word for a sword — खड्गः · असिः · कृपाणः · करवालः · निस्त्रिंशः · ऋष्टिः · खड्गम् · चन्द्रहासः · कौक्षेयकः · मण्डलाग्रः · रिष्टिः · कडितुलः · धाराविषः · पारेरकः · निकर्तुः · तीक्ष्णमार्गः · शस्त्रः · तरवारिः · शिरिः · विशसनः
- **`syn:bow`** Name a word for a bow — धनुः* · चापः · कार्मुकम् · शरासनम् · कोदण्डम् · इष्वासः · धन्व · चापम् · धन्वा · धनूः · बाणासनम् · धनुर्लता · इष्वसनम् · शरावापः · तृणता · त्रिणता · द्रुणम् · शरास्यम् · शरासः · दूलासः
- **`syn:darkness-or-day`** Name a word for darkness or day — दिनम्* · वासरः* · दिवसः* · अन्धकारः* · तमः · तिमिरम् · ध्वान्तम् · अहः* · वासरम् · अन्धः · दिवसम् · घस्रः · अन्धकारम् · तमिस्रम् · अन्धतमसम् · तमम् · दोषा · तमाः · दिनान्तकः · नभोरजः
- **`syn:death-or-killing`** Name a word for death or killing — मृत्युः* · निधनम् · मरणम् · पञ्चत्वम् · नाशः · वधः · हिंसा · प्रलयः · अत्ययः · मारः · घातः · कदनम् · निधनः · पञ्चता · आलम्भः · मृतिः · हन्तुः · दिष्टान्तः · निर्वापणम् · विशसनम्
- **`syn:anger-or-fear`** Name a word for anger or fear — क्रोधः* · भयम्* · कोपः · रोषः · अमर्षः · मन्युः · भीतिः · त्रासः · साध्वसम् · शङ्का · संरम्भः · शङ्कुः · भीः · आशङ्का · आतङ्कः · क्रुत् · प्रतिघः · शरुः · भामः · आमर्षः
- **`syn:joy-or-sorrow`** Name a word for joy or sorrow — आनन्दः* · सुखम्* · दुःखम्* · सन्तोषः* · शोकः* · वेदना* · हर्षः* · प्रमोदः · मोदः · व्यथा · कष्टम् · पीडा · मदः · प्रीतिः · आर्तिः · सन्तापः · शुक् · शर्म · मङ्गलम् · दिष्टिः
- **`syn:desire`** Name a word for desire — इच्छा* · आशा* · कामः · स्पृहा · वाञ्छा · तृष्णा · लिप्सा · अभिलाषः · मनोरथः · आकाङ्क्षा · लोभः* · काङ्क्षा · तृट् · तर्षः · ईहा · अभिध्या · ईप्सा · वनिः · केतः · गर्धः
- **`syn:mind`** Name a word for the mind — हृदयम्* · मनः* · मतिः* · चित्तम् · चेतः · मानसम् · स्वान्तम् · बुद्धिः · धीः · प्रज्ञा · मेधा · मनीषा · हृत् · संवित् · चित् · चेतना · उपलब्धिः · प्रतिभा · प्रेक्षा · धिषणा
- **`syn:servant-or-thief`** Name a word for a servant or a thief — दासः · कर्मकरः* · सेवकः* · चोरः* · किङ्करः · अनुचरः · चौरः · तस्करः · स्तेनः · दस्युः · भृत्यः* · विषम् · दासी · हारीतः · प्रेष्यः · चेटी · भृतकः · चोरकः · अनुजीवी · मलिम्लुचः
- **`syn:child`** Name a word for a child — शिशुः* · पुत्रः* · पुत्री* · बालकः* · बालिका* · बालः* · कन्या* · कुमारः* · अर्भकः · डिम्भः · शावकः · पोतः · सुतः · वत्सः · जन्तुः · तनयः · अपत्यम् · कुमारी · सन्तानः · तोकम्
- **`syn:person`** Name a word for a person — मनुष्यः* · जनः* · पुरुषः* · नरः* · मानवः · मानुषः · मर्त्यः · मनुजः · ना · व्यक्तिः · पूरुषः · मर्तः · पञ्चजनः · पूरुः · वीरम् · एधतुः · मनुषः · मानुष्यकम् · पुमान् · कर्मार्हः
- **`syn:town`** Name a word for a town or a village — नगरम्* · ग्रामः* · राजधानी* · पुरी · पुरम् · नगरी · पत्तनम्* · घोषः · निगमः · पूः · पल्ली · उपवसथः · स्थानीयम् · पुटभेदनम् · खेटकम् · खर्वटः · ग्रामकः · पट्टनम् · संवसथः · खेटः
- **`syn:wife-or-husband`** Name a word for a wife or a husband — पत्नी* · पतिः* · भार्या* · वधूः* · जाया · कलत्रम् · गृहिणी · भर्ता · कान्तः · स्वामी · धवः · दयिता · द्वितीया · पुरन्ध्रिः · प्राणेशः · प्राणनाथः · उपयन्ता · प्राणेश्वरः · परिणेता · वारयिता
- **`syn:army`** Name a word for an army — सेना · सैन्यम् · बलम् · वाहिनी · पृतना · चमूः · अनीकम् · ध्वजिनी · चक्रः · बलः · अनीकः · सैन्यः · अनीकिनी · वरूथिनी · बलकायः · पताकिनी · पृतन्या · गुल्फिनी · वाहना · सैनिकः
- **`syn:multitude`** Name a word for a multitude — समूहः · गणः · वृन्दम् · निवहः · सङ्घः · निकरः · कदम्बकम् · व्रजः · चयः · ओघः · कुलम् · वारः · स्तोमः · राशिः · सङ्घातः · व्यूहः · सञ्चयः · यूथम् · उत्करः · व्रातः
- **`syn:vishnu`** Name विष्णु by any of his names — विष्णुः · हरिः* · नारायणः · केशवः · माधवः · गोविन्दः · अच्युतः · जनार्दनः · वासुदेवः · दामोदरः · मुकुन्दः · पद्मनाभः · हृषीकेशः · उपेन्द्रः · चक्रपाणिः · देवः · अर्थः · धर्मः · यज्ञः · कालः
- **`syn:shiva`** Name शिव by any of his names — शिवः · ईश्वरः* · शङ्करः · शम्भुः · महेश्वरः · महादेवः · रुद्रः · हरः · पशुपतिः · नीलकण्ठः · त्र्यम्बकः · ईशानः · भवः · शूली · गिरिशः · देवः · आदिः · अर्थः · लोकः · यज्ञः
- **`syn:parvati`** Name पार्वती by any of her names — पार्वती · उमा · गौरी · दुर्गा · भवानी · शिवा · अपर्णा · काली · चण्डी · अम्बिका · गिरिजा · शुद्धिः · ब्राह्मी · विजया · अनन्ता · जया · आर्या · केशिनी · चण्डिका · रुद्राणी
- **`syn:lalita`** Name ललिता by any of her names — ललिता · भवानी · अम्बिका · उमा · गौरी · दुर्गा · शिवा · अपर्णा · माया · मही · शान्तिः · विद्या · श्रुतिः · स्मृतिः · सन्ध्या · गायत्री · कान्तिः · प्रतिष्ठा · पुष्टिः · पार्वती
- **`syn:lakshmi`** Name लक्ष्मी by any of her names — लक्ष्मीः* · रमा* · कमला · पद्मा · इन्दिरा · श्रीः* · नेत्री · भार्गवी · हरिप्रिया · लोकमाता · महालक्ष्मीः · पद्मालया · चला · भृगुसुता · विष्णुप्रिया · हरिवल्लभा · वृषाकपायी · क्षीरोदतनया · पद्मवासा · विष्णुवल्लभा
- **`syn:sarasvati`** Name सरस्वती by any of her names — सरस्वती · भारती · वाणी · शारदा · गीः* · वाक्* · ब्राह्मी · शुक्ला · महाश्वेता · वेदमाता · वाग्देवता · वागीश्वरी · वागीशा · श्रुतदेवी · वीणापाणिः · गिरा · गीर्देवी · सारदा · ब्रह्मकन्यका · भाषा
- **`syn:brahma`** Name ब्रह्मा by any of his names — ब्रह्मा* · पितामहः · प्रजापतिः · विधाता · स्वयम्भूः · चतुराननः · विरिञ्चिः · धाता · हिरण्यगर्भः · कमलासनः · वेधाः* · विधिः · परमेष्ठी · स्रष्टा · निधनः · देवदेवः · अण्डजः · विरिञ्चः · देवेशः · भूतात्मा
- **`syn:indra`** Name इन्द्र by any of his names — इन्द्रः · शक्रः · वासवः · पुरन्दरः · मघवा · देवराजः · सुरेशः · शचीपतिः · वज्री · आखण्डलः · सहस्राक्षः · पाकशासनः · वृषा · मरुत्वान् · जिष्णुः · वास्तोष्पतिः · शतक्रतुः · वृत्रहा · पुरुहूतः · सुरपतिः
- **`syn:kartikeya`** Name कार्त्तिकेय by any of his names — कार्तिकेयः · स्कन्दः · कुमारः · षण्मुखः · गुहः · सेनानीः · महासेनः · विशाखः · सेनापतिः · पावकिः · अग्निभूः · षडाननः · ब्रह्मण्यः · शरजन्मा · शक्तिधरः · बाहुलेयः · षाण्मातुरः · तारकारिः · शिखिवाहनः · द्वादशाक्षः
- **`syn:ganesha`** Name गणेश by any of his names — गणेशः · गणपतिः · विनायकः · गजाननः · लम्बोदरः · एकदन्तः · गणाधिपः · हेरम्बः · गजास्यः · विघ्नराजः · त्रिधातुः · द्वैमातुरः · गणनाथः · वज्रतुण्डः · शूर्पकर्णः · गजवक्त्रः · विघ्नेश्वरः · ढुण्ढिः · हेरुकः · महागणपतिः
- **`syn:kama`** Name काम by any of his names — कामः · मदनः · मन्मथः · अनङ्गः · कन्दर्पः · स्मरः · मारः · प्रद्युम्नः · कामदेवः · पुष्पधन्वा · आत्मभूः · मनसिजः · कार्ष्णिः · हृच्छयः · मकरध्वजः · दर्पकः · कुसुमायुधः · रतिपतिः · अनन्यजः · पञ्चशरः
- **`syn:yama`** Name यम by any of his names — यमः · धर्मराजः · कालः · अन्तकः · कृतान्तः · वैवस्वतः · कीनाशः · श्राद्धदेवः · शमनः · दण्डधरः · पितृपतिः · समवर्ती · जीवितेशः · अर्कसूनुः · यमराट् · पाशहस्तः · यमुनाभ्राता · पार्परः · शामनः · परेतराट्
- **`syn:kubera-or-varuna`** Name कुबेर or वरुण by any name — कुबेरः · धनदः · वैश्रवणः · धनपतिः · वरुणः · पाशी · यक्षः · प्रचेताः · पौलस्त्यः · राजराजः · नरवाहनः · जनेश्वरः · ऐलविलः · वित्तेशः · धनाधिपः · धनेशः · धनेश्वरः · धनाध्यक्षः · अप्पतिः · श्रीदः
- **`syn:garuda`** Name गरुड by any of his names — गरुडः · वैनतेयः · सुपर्णः · गरुत्मान् · तार्क्ष्यः · खगेश्वरः · पन्नगाशनः · भुजङ्गभुक् · हरिवाहनः · सौपर्णेयः · वज्रतुण्डः · कश्यपसुतः · विनतात्मजः · विनतासुतः · विष्णुरथः · दक्षाय्यः · सूचिवान् · नागान्तकः · पक्षिस्वामी · सर्पारातिः
- **`syn:krishna`** Name कृष्ण by any of his names — कृष्णः · गोपालः · गोविन्दः · माधवः · वासुदेवः · केशवः · मुरारिः · यादवः · अच्युतः · हृषीकेशः · मुकुन्दः · भूधरः · दामोदरः · वनमाली · योगेश्वरः · गदाग्रजः · गदाभृत् · देवकीनन्दनः · देवकीपुत्रः · मुररिपुः
- **`syn:balarama`** Name बलराम by any of his names — बलरामः · बलभद्रः · हलायुधः · सङ्कर्षणः · बलदेवः · रामः · बलः · रौहिणेयः · कामपालः · लाङ्गली · हली · मुसली · प्रलम्बघ्नः · सीरी · हलधरः · नीलाम्बरः · तालध्वजः · सीरपाणिः · अच्युताग्रजः · रेवतीरमणः
- **`syn:rama`** Name राम by any of his names — रामः* · राघवः · दाशरथिः · रामचन्द्रः · काकुत्स्थः · रघुनन्दनः · सीतापतिः · रघुपतिः · रघुनाथः · दाशरथः · रामभद्रः · भरताग्रजः · कौसल्येयः · जानकीवल्लभः · दशरथात्मजः · रघुवरः · रघुवीरः · दूषणारिः · रघूद्वहः · रावणारिः
- **`syn:arjuna`** Name अर्जुन by any of his names — अर्जुनः · पार्थः · धनञ्जयः · फल्गुनः · किरीटी · सव्यसाची · गुडाकेशः · विजयः · बीभत्सुः · कौन्तेयः · जिष्णुः · गाण्डीवधन्वा · कपिध्वजः · कृष्णसारथिः · गाण्डीवी · वासविः · कुरुश्रेष्ठः · शक्रनन्दनः · आखण्डलसुतः · इन्द्रात्मजः
- **`syn:ganga`** Name गङ्गा by any of her names — गङ्गा · भागीरथी · जाह्नवी · मन्दाकिनी · त्रिपथगा · सुरनदी · विष्णुपदी · सरिद्वरा · त्रिस्रोताः · स्वर्णदी · सुरापगा · सुरनिम्नगा · भीष्मसूः · जह्नुकन्या · भगीरथसुता · शैलेन्द्रदुहिता · शैलराजसुता · किरातिः · खापगा · सुरला
- **`syn:buddha`** Name बुद्ध by any of his names — बुद्धः · तथागतः · सुगतः · शाक्यमुनिः · सिद्धार्थः · गौतमः · जिनः · शाक्यसिंहः · भगवान् · धर्मराजः · शाक्यः · विनायकः · शास्ता · सर्वज्ञः · सर्वार्थसिद्धः · मुनीन्द्रः · दशबलः · शौद्धोदनिः · श्रीघनः · धर्मधातुः
- **`syn:epic-hero`** Name an epic hero by another name — मारुतिः · वायुपुत्रः · दशाननः · लङ्केशः · दशग्रीवः · वृकोदरः · जानकी · वैदेही · मैथिली · पाञ्चाली · याज्ञसेनी · गाङ्गेयः · देवव्रतः · राधेयः · धर्मराजः · पार्थः · राघवः · धनञ्जयः · कौन्तेयः · कृष्णा
- **`syn:face`** Name a word for the face — मुखम्* · वदनम् · आननम् · वक्त्रम् · आस्यम् · अनीकः · अनीकम् · तुण्डम् · लपनम् · मुखः · गलद्वारम् · दन्तसद्म · वदनेन्दुः · मुखमण्डलम् · स्नेहरसनम् · उत्तराधरविवरम् · तुण्डिः · च्युपः · चुब्रम्
- **`syn:blood`** Name a word for blood — रक्तम्* · रुधिरम् · शोणितम् · असृक् · लोहितम् · क्षतजम् · अस्रम् · रसजम् · रस्यम् · स्वजम् · रसतेजः · तेजोजम् · क्षतजन्म · हिरोदकम् · चर्मसमुद्भवम् · आस्रम् · अङ्गजम् · किङ्किरा · वासिष्टम्
- **`syn:speech`** Name a word for speech — वचनम् · वचः · वाणी · भाषा · उक्तिः · वाक्यम् · गीः* · सरस्वती · व्याहृतिः · ब्राह्मी · भारती · भाषितम् · व्याहारः · परिभाषा · वाचा · आभाषः · भणितिः · शंसा · लपितम् · वाक्
- **`syn:dawn`** Name a word for dawn — प्रभातम्* · उषाः · प्रत्यूषः · विभातम् · प्रातः · प्रातःकालः · कल्यम् · गोसर्गः · व्युष्टम् · दिनादिः · अहर्मुखम् · उषः · औषसी · प्रत्युषः · अरुणोदयः · अरुषी · दिनमुखम् · श्वेतना · दिवसमुखम् · ब्राह्ममुहूर्तः
- **`syn:beauty`** Name a word for beauty — शोभा · कान्तिः · सौन्दर्यम् · लावण्यम् · छविः · श्रीः · द्युतिः · विभूषा · शुभा · सुषमा · भातिः · चारुता · रामणीयकम् · वामत्वम् · मानोज्ञकम् · दृक्प्रिया · रामण्यकम् · रामणीयकः · वामता · कान्तत्वम्
- **`syn:welfare`** Name a word for welfare or blessing — मङ्गलम् · कल्याणम् · शुभम् · भद्रम् · कुशलम् · क्षेमम् · शिवम् · श्रेयः · शर्म · सौभाग्यम् · सम्पत्तिः · क्षेमः · स्वस्ति · सुभूतिः · सौख्यम् · कौशलम् · भव्यम् · आशीः · श्वःश्रेयसम् · भविकम्
- **`syn:deceit`** Name a word for deceit — कपटः · छलः · दम्भः · व्याजः · कैतवम् · निकृतिः · छलम् · उपधिः · शाठ्यम् · वृजिनम् · छद्म · कपटम् · विप्रलम्भः · कुसृतिः · जैह्म्यम् · कापट्यम् · धौर्त्यम् · वञ्चना · वृजिना · कैतवी
- **`syn:insult`** Name a word for contempt or insult — अपमानः · अवज्ञा · अनादरः · परिभवः · पराभवः · हेला · तिरस्कारः · धिक्कारः · रीढा · अपमानम् · तिरस्क्रिया · नैरपेक्ष्यम् · अत्याकारः · विमाननम् · अवहेलनम् · अवमाननम् · परीभावः · परिभावः · अवमानना · अनपेक्षा
- **`syn:blame`** Name a word for blame — निन्दा · गर्हा · अपवादः · आक्षेपः · कुत्सा · उपालम्भः · जुगुप्सा · अवर्णः · भर्त्सनम् · परिवादः · निर्वादः · परीवादः · उपक्रोशः · गर्हणम् · विगानम् · निन्दनम् · धिक्कारः · उपवादः · हृणीया · विनिन्दा
- **`syn:strength`** Name a word for strength — बलम्* · शक्तिः · पराक्रमः · सामर्थ्यम् · ओजः · वीर्यम् · प्राणः · वाजः · सहः · वर्चः · बलः · द्रविणम् · तरः · शौर्यम् · स्थाम · शवः · वैभवम् · ऊर्जा · तविषी · शुष्मम्
- **`syn:liberation`** Name a word for liberation — मोक्षः · मुक्तिः · निर्वाणम् · कैवल्यम् · अपवर्गः · अमृतम् · श्रेयः · निःश्रेयसम् · मोचनम् · निर्मोक्षः · मोचकः · अपुनर्भवः · निर्मुक्तिः · मुकुः · अवसर्जनम् · शीतीभावः · अवसा · प्रतिमोक्षः · प्रमुक्तिः · प्रमोकः
- **`syn:love`** Name a word for love — प्रेम* · स्नेहः · प्रीतिः · अनुरागः · प्रेमा · शृङ्गारः · हार्दम् · वात्सल्यम् · शृङ्गारम् · प्रियता · अनुरक्तिः · जुष्टिः · अनुरतिः · कामगुणः · चित्तजः · वेना · अभिस्नेहः · स्वान्तजः · अभिकामः · चित्तरागः
- **`syn:pride`** Name a word for pride — गर्वः* · दर्पः · मदः · अभिमानः · अहङ्कारः · स्मयः · अवलेपः · अवष्टम्भः · ममता · औद्धत्यम् · मादः · शौण्डीर्यम् · अतिमतिः · प्रदृप्तिः · प्रदर्पः · सन्दर्पः · गर्विः · मानत्वम् · उच्चैर्मानः · उद्धतत्वम्
- **`syn:shame`** Name a word for shame — लज्जा* · ह्रीः · त्रपा · व्रीडा · मन्दाक्षम् · ह्रेपणम् · नटान्तिका · अश्लाघा · ह्रीतिः · शालीनता · लज्जावत्त्वम् · विनीतता · विनीतत्वम् · व्यपत्रपा · सलज्जत्वम् · व्रीडः · लज्या · व्रीडनम् · ह्रिणीया · ह्लीका
- **`syn:food`** Name a word for food — अन्नम्* · आहारः* · पक्वान्नम्* · भोजनम् · ओदनः · भक्तम् · अशनम् · लेहः · भुक्तिः · अन्नाद्यम् · घासः · भक्ष्यम् · भोज्यम् · जग्धिः · जेमनम् · भिस्सा · कूरम् · घसिः · अन्धः · आशः
- **`syn:marriage`** Name a word for marriage — विवाहः · परिणयः · उद्वाहः · पाणिग्रहणम् · उपयामः · उपयमः · करग्रहः · पाणिपीडनम् · प्रोद्वाहः · पाणौकरणम् · बान्धुक्यम् · करार्पणम् · दाराधिगमनम् · दारोपसङ्ग्रहः · पाणिग्रहः · वाधुक्यम्
- **`syn:play`** Name a word for play or sport — क्रीडा* · लीला · केलिः · विहारः · द्रवः · द्यूतम् · पणः · विलासः · नर्म · परिहासः · परीहासः · खेला · द्यूतः · नर्मः · रडिः · क्ष्वेलिका · खेलिः · देवना · क्ष्वेलितम् · प्रक्रीडः
- **`syn:praise`** Name a word for praise — स्तुतिः · स्तवः · स्तोत्रम् · प्रशंसा · स्तोमः · श्लाघा · प्रशस्तिः · नुतिः · ईडा · शस्तिः · कल्या · संस्तुतिः · गीर्णिः · शंसा · अनुष्टुतिः · प्रस्तुतिः · परिष्टुतिः · स्तावः · अभिष्टवः · स्तवथः
- **`syn:son`** Name a word for a son — पुत्रः* · सुतः · तनयः · आत्मजः · सूनुः · नन्दनः · कुमारः · दायादः · उद्वहः · अङ्गजः · तनूजः · तनुजः · देहजः · आत्मसम्भवः · तातिः · नन्दन्तः · बालतनयः · हर्षयित्नुः · ऋक्थादः · कुक्षिजः
- **`syn:daughter`** Name a word for a daughter — पुत्री* · कन्या* · सुता · तनया · आत्मजा · दुहिता* · पुत्रिका · दारिका · नन्दिनी · तनूजा · नन्दना · झला · अङ्गजा · जामा · आत्मसम्भवा · स्वजा · जाता · धीता · सूना · कनी
- **`syn:mother`** Name a word for a mother — माता* · जननी* · अम्बा* · प्रसूः · जनयित्री · जनित्री · गुर्वी · अम्बिः · सवित्री · जनिका · मातृका · अक्का · अल्ला · अम्बाली · प्रजनिका · शुश्रूः · अम्बाडा · जनित्वा · प्रसवस्थली · जाता
- **`syn:charioteer`** Name a word for a charioteer — सारथिः · सूतः · यन्ता · नियन्ता · प्राजकः · सादिः · प्राजिता · सव्येष्ठः · दक्षिणस्थः · चातुरिकः · सव्येष्ठा · रथकुटुम्बी · प्रवेता · सचक्री · अश्वसूतः · रश्मिधारः · रथप्रणेता · रथसारथिः · युञ्जानः · प्रचेता
- **`syn:fisherman`** Name a word for a fisherman — धीवरः* · कैवर्तः · दाशः · जालिकः · दाशेरकः · मत्स्यबन्धः · केवर्तः · शाफरिकः · मात्स्यिकः · मैनालः · कैवर्तकः · दाशकः · पौञ्जिष्ठः · आनायी · मत्स्यहा · मात्सिकः · मीनारिः · शाकुनी · अब्धिजीवी · तिमिघाती
- **`syn:goat-or-sheep`** Name a word for a goat or a sheep — अजः* · मेषः* · छागः · उरभ्रः · वृष्णिः · अजा · मेषी · बस्तः · एडकः · उरणः · ऊर्णायुः · हुडः · भेडः · छागा · छगलः · पेत्वः · अविकः · छगलकः · शृङ्गिणः · स्तभः
- **`syn:cloth`** Name a word for cloth — वस्त्रम्* · वसनम् · अम्बरम् · चैलम् · अंशुकम् · वासः · दुकूलम् · पटम् · आच्छादनम् · चेलम् · आच्छादः · सिचयः · वसिः · वस्त्रकम् · द्रधः · चेलः · पटः · शाटकः · शाटः · तान्तवम्
- **`syn:ascetic`** Name a word for an ascetic — तपस्वी · यतिः · मुनिः · तापसः · भिक्षुः · योगी* · साधुः · वानप्रस्थः · परिव्राट् · मस्करी · वैखानसः · तपस्विनी · परिव्राजकः · तापसी · पाराशरी · यती · लिङ्गिनी · कर्मन्दी · प्रव्राजिका · वाचंयमः
- **`syn:ravana`** Name रावण by any of his names — रावणः · दशाननः · लङ्केशः · दशग्रीवः · दशकन्धरः · राक्षसेश्वरः · रक्षोनाथः · दशकण्ठः · दशमुखः · लङ्काधिपतिः · लङ्केश्वरः · वैश्रवणानुजः · कृतिकरः · पङ्क्तिग्रीवः · राक्षसेन्द्रः · धनदानुजः · गन्धमादनः · दशास्यः · क्रूराकृतिः · लङ्कापतिः
- **`syn:hunter`** Name a word for a hunter — व्याधः · लुब्धकः · मृगयुः · शाकुनिकः · लुब्धः · वागुरिकः · मृगव्याधः · मृगजीवनः · सारङ्गिकः · मार्गिकः · मृगहा · व्याधकः · शाकुन्तिकः · पापर्द्धिकः · वनग्राही · मृगवधाजीवः · वनगोचरः · सूनी · सौकरिकः · कौटिलिकः
- **`syn:cowherd`** Name a word for a cowherd — गोपः · गोपालः* · आभीरः · वल्लवः · बल्लवः · गोपा · गोरक्षः · गोपालकः · गोसङ्ख्यः · गोपकः · गोनायः · गोधुक् · व्रजौकाः · पशुपालकः · अनुगवीनः · पशुरक्षिः · पशुरक्षी · गोचारकः · गोबल्लवः · गोमणिन्दः
- **`syn:swan`** Name a word for a swan — हंसः* · मरालः · चक्राङ्गः · कलहंसः · राजहंसः · हंसी · हंसकः · मानसौकाः · ढामरा · हंसकम् · श्वेतगरुत् · श्वेतच्छदः · वक्राङ्गः · हंसिका · शितिच्छदः · सितपक्षः · वार्चः · पुरुदंशकः · अब्जादः · चक्राङ्गम्
- **`syn:hand-or-foot`** Name a word for a hand or a foot — हस्तः* · पादः* · करः* · चरणः* · पाणिः · अङ्घ्रिः · चरणम् · शयः · पञ्चशाखः · कुलिः · हस्तकः · क्रमणः · हस्ता · अयथम् · पेशस्कृत् · अंह्रिः · कङ्गुलः · अधमाङ्गम् · भुजादलः · पादुः
- **`syn:head-or-hair`** Name a word for the head or the hair — शिरः* · केशः* · मस्तकम् · मूर्धा · शीर्षम् · कचः · कुन्तलः · चिकुरः · केसरम् · मस्तकः · केसरः · अलकः · मूर्धजः · मौलिः · मुण्डम् · उत्तमाङ्गम् · शिरोरुहः · वालः · शीर्ष · शिरसिजः
- **`syn:milk-or-honey`** Name a word for milk or honey — दुग्धम्* · मधु* · क्षीरम्* · क्षौद्रम् · माक्षिकम् · पयः* · मधुः · सारघम् · मकरन्दः · भ्रामरम् · पुष्परसः · क्षीरः · अवदोहः · सोमजम् · पुष्पासवम् · कुसुमासवम् · दोहापनयः · मरीसम् · जीवनार्हम् · पुष्परसाह्वयम्
- **`syn:dust-or-mud`** Name a word for dust or mud — धूलिः* · रेणुः · रजः · पांशुः · पङ्कः · कर्दमः · मलः · मृत्तिका · मलम् · पांसुः · पङ्कम् · शादः · कर्दमम् · जम्बालः · निषद्वरः · कर्दः · मृत्स्नम् · तूस्तम् · द्रापः · गुण्डकः
- **`syn:stone-or-gem`** Name a word for a stone or a gem — पाषाणः* · रत्नम्* · शिला* · प्रस्तरः · अश्मा · उपलः · मणिः · अद्रिः · ग्रावा · दृषत् · वैडूर्यम् · मणिकः · मणिकम् · पर्वती · अशा · अश्नः · काठः · पर्वतिः · परारुकः · उपलकः
- **`syn:teacher-or-pupil`** Name a word for a teacher or a pupil — गुरुः* · शिक्षकः* · शिक्षिका* · अध्यापिका* · आचार्यः* · उपाध्यायः · शिष्यः · छात्रः · अन्तेवासी · छात्रा · ब्रह्मचारी · शैक्षः · अध्यापकः · देशिकः · खण्डिकः · अध्येता · छात्त्रम् · शिष्यकः · विद्यार्थी · बुधानः
- **`syn:minister-or-envoy`** Name a word for a minister or an envoy — मन्त्री* · सचिवः · अमात्यः · दूतः · दूतकः · प्रतिष्कः · धीसचिवः · आह्वायकः · मन्त्रधरः · सन्देशहरः · ग्रन्थिहरः · भ्रान्तिहरः · रहाटः · सामवायिकः · आह्वायिका · मन्त्रधारी · वचोहरः · प्रकृतिपुरुषः · वार्ताहारिणी · सन्देशहरा
- **`syn:merchant-or-farmer`** Name a word for a merchant or a farmer — कृषकः* · वणिक्* · वाणिजः · सार्थवाहः · कर्षकः · कृषीवलः* · नैगमः · कीनाशः · हली · प्रापणिकः · विपणी · वणिजः · वाणिजकः · किराटः · पण्याजीवः · क्षेत्राजीवः · नैमयः · वाणिजिकः · ठक्कः · पणिता
- **`syn:leaf-or-flower`** Name a word for a leaf or a flower — पुष्पम्* · पर्णम्* · पत्रम्* · कुसुमम् · सुमनः · प्रसूनम् · दलम् · माल्यम् · पलाशम् · छदः · सुमनाः · छदनम् · सुमम् · फल्यम् · मणीवकम् · पत्त्रयौवनम् · ताम्बूलम् · सूनम् · प्रसूतम्
- **`syn:bed-or-seat`** Name a word for a bed or a seat — मञ्चः* · आसनम्* · शय्या* · पीठम्* · तल्पः · पर्यङ्कः · शयनम् · सदः · विष्टरः · आसन्दी · शयनीयम् · खट्वा · परिकरः · आस्या · आसः · पीठिका · स्रस्तरः · पल्यङ्कः · पीठः · आसना
- **`syn:cave-or-hole`** Name a word for a cave or a hole — गुहा* · गह्वरम् · कन्दरः · बिलम् · छिद्रम् · वपा · विवरम् · रन्ध्रम् · अवटः · श्वभ्रम् · कुहरम् · सुषिरम् · दरी · उपरवः · कर्तः · देवखातम् · गर्ता · वलः · रोकम् · निर्व्यथनम्
- **`syn:hunger-or-thirst`** Name a word for hunger or thirst — क्षुधा* · पिपासा* · बुभुक्षा · तृष्णा · उदन्या · क्षुत्* · तृट् · तर्षः · तृषा · अशनाया · क्षारिका · तर्षणम् · तर्षा · भोगपिशाचिका · अनुदपानम् · जठरज्वलनम् · जिघत्सा · अनुतर्षः · रोचकः · अपलाषिका
- **`syn:white`** Name a word for white — श्वेतः · शुक्लः · धवलः · सितः · गौरः · पाण्डुरः · अर्जुनः · शुचिः · श्वेतम् · पाण्डरः · विशदः · गौरम् · शुभ्रः · अवदातः · श्येतः · अवलक्षः · बलक्षः · शुक्लकः · अनीलः · श्वितम्
- **`syn:gift`** Name a word for a gift — दानम् · उपहारः · उपायनम् · प्राभृतम् · दत्तिः · त्यागः · विसर्गः · स्पर्शनम् · मघः · विसर्जनम् · निर्वपणम् · प्रतिपादनम् · उत्सर्जनम् · अन्वाहार्यम् · अंहतिः · दत्रम् · वितरणम् · अपवर्जनम् · अन्वाहार्यः · विश्राणनम्
- **`syn:birth`** Name a word for birth — जन्म* · जननम् · उत्पत्तिः · उद्भवः · जनिः · जातिः · सूतकम् · सूतकः · सम्भूतिः · जनुः · उत्पादनम् · जन्युः · आजातिः · जानम् · आजानम् · सूतिः · आजननम् · जन्मम् · जना · आजानिः
- **`syn:actor`** Name a word for an actor or dancer — नटः · नर्तकः* · नर्तकी* · अभिनेता* · शैलूषः · भरतः · कुशीलवः · लासिका · लम्बः · शैलाली · नर्तनः · तालावचरः · कृशाश्वी · नृतुः · सर्वकेशी · कथाप्राणः · धर्मीपुत्रः · केकलः · राङ्गः · भरतपुत्रकः
- **`syn:boat`** Name a word for a boat or a ship — नौका* · पोतः* · जलयानम्* · प्लवः · नौः* · तरणिः · तरीः · उडुपः · वहित्रम् · यानपात्रम् · तरिः · तरिकः · तरिणी · मङ्गिनी · तरणी · पादालिन्दी · बेडा · भेलकः · उडूपः · भेलकम्
- **`syn:compassion`** Name a word for compassion — दया* · करुणा* · कृपा* · अनुकम्पा · कारुण्यम् · घृणा · अनुक्रोशः · मार्डीकम् · घृणित्वम् · हन्तोक्तिः · कारुणिकता · कृपालुता · दयालुता · करुणवेदित्वम् · कारुण्यवेदित्वम्
- **`syn:dance`** Name a word for dance — नृत्यम् · नर्तनम् · लास्यम् · ताण्डवम् · नाट्यम् · नृत्तम् · रासः · ताण्डवः · नटनम् · नृतिः · नाटः · हल्लीसकम् · नर्तः · रङ्गणम् · हल्लीशम् · लास्यकम्
- **`syn:iron`** Name a word for iron — लोहः · अयः · लौहम् · लोहम् · तीक्ष्णम् · पिण्डम् · कालायसम् · अश्मसारः · अश्मसारम् · शस्त्रकम् · लोहजम् · लोहलः · काललोहम् · गिरिसारः · अद्रिसारः · कृमिलोहकम् · निशितम् · आयसम् · मलीमसम् · शिलात्मजम्
- **`syn:spy`** Name a word for a spy — चरः · गूढपुरुषः · प्रणिधिः · चारः · अपसर्पः · स्पशः · हेरिकः · प्रतिष्कसः · यथार्हवर्णः · यथार्थवर्णः · गूढचारः · चारपालः · उपचरकः · चारपुरुषः · वार्तानुकर्षकः · चरकः · मन्त्रज्ञः · संस्थः · उदास्थितः · गुप्तगतिः
- **`syn:ghee`** Name a word for ghee or butter — घृतम्* · नवनीतम्* · आज्यम् · सर्पिः · हविः · आघारः · आजम् · दधिजम् · नवोद्धृतम् · नवनीतकम् · खजपम् · नवनी · मन्थजम् · तनूनपम् · सरजम् · घृतहेतुः · नवनीतजम् · हैयङ्गवीनम् · अभिघारः · होम्यम्
- **`syn:intellect`** Name a word for the intellect — बुद्धिः* · मतिः* · धीः · प्रज्ञा · मेधा · संवित् · चित् · मनीषा · चेतना · उपलब्धिः · प्रेक्षा · धिषणा · ज्ञप्तिः · शेमुषी · अवगमः · चितिः · ज्ञत्वम् · पुरञ्जनी · महाबुद्धिः · सुक्रतूया
- **`syn:knowledge`** Name a word for knowledge — ज्ञानम्* · विद्या* · बोधः · प्रतीतिः · संवित्तिः · वयुनम् · विदथम् · विद्म · वेद्या · विज्ञातिः · विदा · विदर्शना · ज्ञातृत्वम् · प्रज्ञता · वेत्तृत्वम् · वेदः · विज्ञानम् · हृदयलेखः · संवित् · वेदनम्
- **`syn:heat`** Name a word for heat — तापः · ऊष्मा · दाहः · घर्मः · तपः · आतपः · सन्तापः · प्रतापः · निदाघः · उपतापः · औष्ण्यम् · ओषः · दवथुः · प्लोषः · तपनी · उष्मा · उष्णता · घृणः · उद्दाहः · दूयनम्
- **`syn:lake`** Name a word for a lake or a pond — सरोवरः · तडागः* · ह्रदः · कासारः · सरः* · वापी · पुष्करिणी · दीर्घिका · पल्वलम् · सरसी · जलाशयः · तटाकः · वेशन्तः · तटाकम् · सरम् · सरसम् · सलिलाशयः · कासारम् · तडाकः · सरोवरम्
- **`syn:tooth`** Name a word for a tooth — दन्तः* · रदः · दशनः · रदनः · जम्भः · दशनम् · दाडकः · हालुः · दन्दशः · छद्वरः · रदनम् · सङ्खादकः · असकृद्भवः · मल्लकः · खादनः · वक्त्रखुरः
- **`syn:temple`** Name a word for a temple — मन्दिरम्* · देवालयः* · देवागारम् · देवकुलम् · देवायतनम् · विशिपम् · देववेश्म · देवतागारम् · ईश्वरसद्म · देवावसथः · मङ्गलावासः · पूजागृहम् · मङ्गलायः · सुरास्पदम् · विबुधावासः · भट्टारकायतनम् · देवगृहम्
- **`syn:girl`** Name a word for a girl — बालिका* · कन्या* · कुमारी · बाला · पुत्रिका · दारिका · कन्यका · तरुणी · युवती · वासूः · कनी · योषणा · कन्यला · अग्रूः · कन्यना · अक्षता · कना · झला · कनीनका · अप्रत्ता
- **`syn:crocodile`** Name a word for a crocodile — नक्रः* · मकरः* · ग्राहः · कुम्भीरः · गोमुखः · अवहारः · आलास्यः · गिलग्राहः · जलजिह्वः · समुद्रारुः · दीर्घवच्छिका · घण्टिकः · महामुखः · कुम्भीलः · वार्भटः · मायादः · शङ्खमुखः · जलरूपः · तालुजिह्वः · द्विधागतिः
- **`syn:effort`** Name a word for effort — यत्नः · उद्योगः* · प्रयत्नः · उद्यमः · श्रमः · आयासः · प्रणिधानम् · ईहा · परिश्रमः · प्रयासः · घटना · उद्यासः · अतिसरः · प्रयतनम् · आयासितम् · उत्थायित्वम् · प्रयासितम् · अध्यवसितिः · उत्साहः · व्यवसायः
- **`syn:hanuman`** Name हनुमान् by any of his names — हनुमान् · आञ्जनेयः · मारुतिः · वायुपुत्रः · कपीन्द्रः · अनिलपुत्रः · अनिलसुतः · गन्धवहात्मजः · पवनजः · पवनतनयः · पवनसुतः · प्रभञ्जनसुतः · वायुजातः · वायुतनयः · वायुनन्दनः · समीरजः · हनूमान् · वायुसुतः · वायुसूनुः · वातात्मजः
- **`syn:sita`** Name सीता by any of her names — सीता · जानकी · वैदेही · मैथिली · भूमिजा · जनकात्मजा · पार्थिवी · भूसुता · वैदेहसुता · जनकसुता · कुजा · जनकतनया · भूपुत्री · क्षितिजा · भूमिसम्भवा · पुण्यश्लोका · क्षितिभूः · महीजा · धरणीसुता · इलासुता
- **`syn:karna`** Name कर्ण by any of his names — कर्णः · राधेयः · सूतपुत्रः · वसुषेणः · वैकर्तनः · आधिरथिः · सूर्यजः · सूर्यपुत्रः · अङ्गपतिः · अङ्गराजः · अङ्गेश्वरः · अर्कपुत्रः · आदित्यतनयः · आदित्यनन्दनः · तपनसम्भवः · तपनात्मजः · सूर्यनन्दनः · राधासुतः · अङ्गाधिपः · राधातनयः
- **`syn:bhishma`** Name भीष्म by any of his names — भीष्मः · गाङ्गेयः · देवव्रतः · शान्तनवः · आपगेयः · कुरुवृद्धः · गङ्गासुतः · तालकेतुः · आपगासुतः · गङ्गासूनुः · जाह्नवीपुत्रः · जाह्नवीसुतः · भागीरथीपुत्रः · भागीरथीसुतः · शन्तनुनन्दनः · शन्तनुसुतः · सरिद्वरासुतः · सिद्धसिन्धुसुतः · गङ्गाजः · गङ्गापुत्रः
- **`syn:yudhishthira`** Name युधिष्ठिर by any of his names — युधिष्ठिरः · धर्मराजः · अजातशत्रुः · धर्मपुत्रः · कौन्तेयः · धर्मसुतः · धर्मजः · धर्मराजा · कुरुराजः · धर्मनन्दनः · धर्मात्मजः · कुन्तीतनयः · कुन्तीनन्दनः · कुन्तीपुत्रः · कुन्तीसुतः · धर्मतनयः · धर्मसूनुः · पाण्डुतनयः · पाण्डुनन्दनः · पाण्डुपुत्रः
- **`syn:draupadi`** Name द्रौपदी by any of her names — द्रौपदी · पाञ्चाली · कृष्णा · याज्ञसेनी · पार्षती · द्रुपदकन्या · द्रुपदपुत्री · द्रुपदात्मजा · पाञ्चालकन्या · पाञ्चालपुत्री · नित्ययौवना · पञ्चवल्लभा · पाञ्चालपुत्रिका · सैरन्ध्री · वेदिजा · सत्यसन्धा · पाण्डुशर्मिला · पुण्यश्लोका
- **`syn:brihaspati`** Name बृहस्पति by any of his names — गुरुः* · बृहस्पतिः · सुराचार्यः · वाचस्पतिः · जीवः · आङ्गिरसः · धिषणः · सुरगुरुः · देवेज्यः · देवगुरुः · अङ्गिरःसुतः · अमरगुरुः · त्रिदशगुरुः · चित्रशिखण्डिजः · गीष्पतिः · सुरेज्यः · देवपूज्यः · वागधिपः · इन्द्रमन्त्री · अनिमिषाचार्यः
- **`syn:rahu`** Name राहु by any of his names — राहुः · स्वर्भानुः · सैंहिकेयः · विधुन्तुदः · महाग्रहः · सिंहिकासुतः · अभ्रपिशाचः · सिंहिकेयः · सिंहिकापुत्रः · धूमग्रहः · शिरःशेषः · सिंहिकातनयः · शशाङ्कशत्रुः · चन्द्रार्कमर्दनः · अगुः · सैंहिकः · हिरङ्गुः · मुखशेषः · ग्रहकल्लोलः
- **`syn:vyasa`** Name व्यास by any of his names — व्यासः · वेदव्यासः · बादरायणः · कृष्णद्वैपायनः · द्वैपायनः · पराशरसुतः · पराशरसूनुः · पराशरात्मजः · सत्यवतीपुत्रः · सत्यवतीसूनुः · सत्यवतीसुतः · मत्स्योदरीयः
- **`syn:skilled`** Name a word meaning skilled — कुशलः · निपुणः · प्रवीणः · दक्षः · चतुरः · पटुः · ऋभुः · अभिज्ञः · निष्णातः · गृत्सः · विज्ञः · शिक्षितः · कृतमुखः · छेकः · मतिमान् · चतुरकः · सुक्रतुः · कृती · धीवा · पेशलः
- **`syn:excellent`** Name a word meaning best or excellent — उत्तमः · श्रेष्ठः · मुख्यः · प्रवरः · वरः · अग्रः · श्रेयान्* · सत्तमः · अग्र्यः · अनुत्तमः · परार्ध्यः · ज्येष्ठः · प्रवेकः · अनुत्तरः · वर्यः · पुष्कलः · प्राग्रहरः · अग्रियः · प्रवर्हः · वरेण्यः
- **`syn:beautiful`** Name a word meaning beautiful — सुन्दरः · रुचिरः · चारुः · मनोज्ञः · मनोरमः · कान्तः · शोभनः · सुषमः · रुच्यः · रम्यः · कल्याणः · चारुमान् · सुरूपः · मञ्जुलः · मञ्जुः · वल्गुः · अभिरामः
- **`syn:unsteady`** Name a word meaning unsteady — चलः · चञ्चलः · लोलः · तरलः · चपलः · अस्थिरः · कम्पनः · उत्कम्पः · चलाचलः · प्रकम्पः · परिप्लवः · चलनः · पारिप्लवः · मङ्कुः · एजत्कः
- **`syn:hard`** Name a word meaning hard or harsh — कठिनः · कठोरः · क्रूरः · निष्ठुरः · दृढः · कर्कशः · जरठः · दारुणः · कर्करः · रूक्षः · मूर्तः · खक्खटः · महासारः · खरः · स्थिरः
- **`syn:small`** Name a word meaning small or thin — अल्पः · सूक्ष्मः · कृशः · तनुः · स्तोकः · अणुः · अर्भकः · क्षुद्रः · क्षुल्लकः · श्लक्ष्णः · क्षुद्रकः · अर्भः · दहरः · अल्पकः · अप्तुः · दभ्रः · दह्रः · तनुकः · तलिनः
- **`syn:glad`** Name a word meaning glad — हृष्टः · मुदितः · प्रीतः · तृप्तः · प्रसन्नः · प्रमनाः · प्रमुदितः · विकुर्वाणः · नन्दन्तः · प्रह्लन्नः · हृष्टमानसः · हर्षमाणः · सहर्षः · प्रमोदितः · मोदमानः
- **`syn:quick`** Name a word meaning quick — शीघ्रः · त्वरितः · द्रुतः · वेगवान् · जवः · अरम् · क्षिप्रम् · जवनः · चपलम् · लघु · तरस्वी · वेगी · तुरः · आशु · तूर्णम् · सत्वरम् · सरण्युः · तूर्णिः · जविनः · प्रजवी
- **`kind:tree`** Name a tree — वृक्षः* · नारिकेलः* · जम्बूः* · पनसः* · आम्रः · वटः · अश्वत्थः · पिप्पलः · निम्बः · अशोकः · चन्दनः · तालः · बिल्वः · कदम्बः · शालः · खदिरः · पलाशः · न्यग्रोधः · देवदारुः · उदुम्बरः
- **`kind:flower-or-creeper`** Name a flower or a creeper — लता* · पुष्पम्* · कमलम्* · मल्लिका · जाती · मालती · यूथिका · चम्पकः · कुन्दम् · वल्ली · माधवी · कुमुदम् · जपा · अम्बुजम् · अरविन्दम् · उत्पलम् · कुवलयम् · नलिनम् · पङ्कजम् · पुण्डरीकम्
- **`kind:herb-or-grass`** Name a herb or a grass — ओषधिः · आर्द्रकम्* · हरिद्रा* · इक्षुः* · तृणम्* · दर्भः · कुशः · दूर्वा · तुलसी · शरः · वंशः · काशः · मुञ्जः · पिप्पली · धान्यकम्* · देवी · कुष्ठम् · लता · कन्दः · उत्पलम्
- **`kind:plant`** Name a plant — अम्बुजम् · कमलम् · तृणम् · पुष्पम् · वृक्षः · लता · शरः · देवी · ओषधिः · कुष्ठम् · वंशः · गुल्मः · दर्भः · चन्दनः · चन्दनम् · द्रुमः · पद्मः · तालः · पिप्पली · कुशः
- **`kind:produce`** Name a grain, fruit or vegetable — फलम्* · शाकम्* · आम्रम्* · आलुकम्* · कदलीफलम्* · पलाण्डुः* · द्राक्षा* · नारिकेलः* · नारङ्गम्* · सेवम्* · दाडिमम्* · लशुनम्* · कूष्माण्डः* · वृन्ताकः* · उर्वारुकम्* · कलायः* · आर्द्रकम्* · निम्बूकः* · धान्यम्* · तण्डुलः*
- **`kind:bird`** Name a bird — पक्षी* · काकः* · शुकः* · मयूरः* · हंसः* · कपोतः* · कुक्कुटः* · कोकिलः* · चटकः* · उलूकः* · श्येनः* · खगः* · गृध्रः* · बकः* · कलकण्ठः · खगेश्वरः · परपुष्टः · वैनतेयः · सुपर्णः · विहगः*
- **`kind:animal`** Name a mammal — पशुः* · मृगः* · धेनुः* · वृषभः* · अश्वः* · गजः* · सिंहः* · व्याघ्रः* · भल्लूकः* · वानरः* · शुनकः* · मार्जारः* · मूषकः* · शशकः* · शृगालः* · उष्ट्रः* · गर्दभः* · अजः* · मेषः* · महिषः*
- **`kind:reptile-or-insect`** Name a reptile or an insect — सर्पः* · कीटः* · मक्षिका* · मशकः* · पिपीलिका* · भ्रमरः* · चित्रपतङ्गः* · कूर्मः* · मकरः* · वृश्चिकः* · कच्छपः* · लूता* · मधुकरः* · शलभः* · नक्रः* · नागः · अहिः · उरगः · पन्नगः · ग्राहः
- **`kind:water-creature-or-plant`** Name a water creature or plant — मत्स्यः* · कमलम्* · मण्डूकः* · कूर्मः* · मकरः* · कच्छपः* · अम्बुजम् · पङ्कजम् · सरोजम् · नक्रः* · शङ्खः · पद्मः · उत्पलम् · पुष्करम् · पद्मम् · कुमुदः · मीनः · शुक्तिः · कुमुदम् · नलिनी
- **`kind:body-part`** Name a part of the body — हस्तः* · नेत्रम्* · कर्णः* · नासिका* · ओष्ठः* · दन्तः* · जिह्वा* · अङ्गुली* · हृदयम्* · पादः* · शिरः* · केशः* · मुखम्* · कण्ठः* · उदरम्* · बाहुः* · अङ्गुष्ठः* · नखः* · रक्तम्* · अस्थि*
- **`kind:relative`** Name a relative — पिता* · माता* · पुत्रः* · पुत्री* · पितामहः* · पितामही* · जनकः* · जननी* · अम्बा* · भ्राता* · भगिनी* · अग्रजः* · अनुजः* · अग्रजा* · अनुजा* · मातामहः* · मातामही* · पतिः* · पत्नी* · बन्धुः*
- **`kind:trade-or-craft`** Name a job or a trade — वैद्यः* · कृषकः* · शिक्षकः* · सैनिकः* · आरक्षकः* · शिक्षिका* · गायकः* · लेखकः* · अध्यापकः* · चालकः* · अध्यापिका* · सौचिकः* · आपणिकः* · नर्तकः* · नर्तकी* · चित्रकारः* · पाचकः* · नापितः* · कर्मकरः* · धीवरः*
- **`kind:ruler-or-officer`** Name a person of the royal court — राजा* · राज्ञी* · न्यायाधीशः* · राजकुमारः* · दूतः* · मन्त्री* · नेता* · क्षितिपः · नरपतिः · नरेन्द्रः · नृपतिः · भूपतिः · भूपालः · महीपतिः · सम्राट्* · नृपः · सूतः · पार्थिवः · अधिपः · प्रधानम्
- **`kind:priest-or-scholar`** Name a priest, sage or teacher — शिक्षकः* · शिक्षिका* · अध्यापकः* · अध्यापिका* · गुरुः* · आचार्यः* · प्रधानाचार्यः* · साधुः* · मुनिः* · ऋषिः* · अगस्त्यः · अङ्गिराः · अत्रिः · अष्टावक्रः · आरुणिः · उद्दालकः · और्वः · कणादः · कण्वः · कपिलः
- **`kind:ritual-thing`** Name a thing or act of worship — दीपः* · घण्टा* · कलशः* · होमः · यूपः · वेदिः · समित् · आज्यम् · स्रुवः · दक्षिणा · आहुतिः · चरुः · पुरोडाशः · हविः* · यज्ञः · सोमः · पात्रम् · प्रसादः · शङ्खः · बलिः
- **`kind:weapon`** Name a weapon — छुरिका* · खड्गः · धनुः · शरः · बाणः · गदा · चक्रम् · शूलम् · असिः · परशुः · शक्तिः · तोमरः · वज्रम् · त्रिशूलम् · मुसलम् · आग्नेयास्त्रम् · नागपाशः · पाशुपतम् · ब्रह्मदण्डः · ब्रह्मशिरः
- **`kind:instrument`** Name a musical instrument — घण्टा* · वीणा · मृदङ्गः · दुन्दुभिः · वेणुः · शङ्खः · भेरी · ढक्का · पटहः · वंशः · मुरली · पणवः · डमरुः · ओघः · शृङ्गम् · तालः · तत्त्वम् · घनम् · वादित्रम् · वाद्यम्
- **`kind:ornament`** Name an ornament — अङ्गुलीयकम्* · माला* · हारः* · मुकुटम्* · आभरणम्* · अलङ्कारः* · कङ्कणम्* · कुण्डलम्* · भूषणम् · नूपुरम्* · स्रक्* · पक्षः · माल्यम् · चित्रकम् · शिखा · मेखला · निष्कः · वलयः · वलयम् · रशना
- **`kind:clothing`** Name a kind of clothing — वस्त्रम्* · शाटिका* · युतकम्* · ऊरुकम्* · पादरक्षा* · करवस्त्रम्* · चोलः* · उत्तरीयम्* · प्रावारकः* · पादुका* · पादत्राणम्* · कञ्चुकः* · उष्णीषः* · कम्बलः* · शिरस्त्रम्* · वसनम्* · उपानत्* · कौशेयम्* · वासः · तलम्
- **`kind:building`** Name a building or a built place — गृहम्* · विद्यालयः* · सेतुः* · आपणः* · मन्दिरम्* · भवनम्* · चिकित्सालयः* · वित्तकोषः* · पत्रालयः* · उपाहारगृहम्* · रेलस्थानकम्* · पाठशाला* · कार्यालयः* · ग्रन्थालयः* · विपणिः* · प्रासादः* · सङ्ग्रहालयः* · विश्वविद्यालयः* · चित्रमन्दिरम्* · जन्तुशाला*
- **`kind:school-thing`** Name a person, thing or subject at school — पुस्तकम्* · विद्यालयः* · छात्रः* · छात्रा* · शिक्षकः* · शिक्षिका* · लेखनी* · अङ्कनी* · कागदम्* · प्रश्नः* · परीक्षा* · अक्षरम्* · भाषा* · गीतम्* · चित्रम्* · क्रीडा* · अवकाशः* · सङ्ख्या* · पाठशाला* · कक्षा*
- **`kind:household`** Name a household object — पात्रम्* · दूरवाणी* · जङ्गमदूरवाणी* · सङ्गणकम्* · स्थालिका* · दूरदर्शनम्* · आकाशवाणी* · चषकः* · चमसः* · छुरिका* · घटः* · मञ्चः* · आसन्दः* · दीपः* · दर्पणः* · छत्रम्* · कर्तरी* · मार्जनी* · कुञ्चिका* · पेटिका*
- **`kind:vehicle`** Name a vehicle — यानम्* · कारयानम्* · लोकयानम्* · रेलयानम्* · द्विचक्रिका* · विमानम्* · नौका* · त्रिचक्रिका* · पोतः* · वाहनम्* · जलयानम्* · रथः* · शकटम्* · नौः* · अनः · विमानः · दोला · स्यन्दनः · पुष्पकम् · प्लवः
- **`kind:food-or-drink`** Name a food or a drink — अन्नम्* · आहारः* · फलम्* · शाकम्* · आम्रम्* · आलुकम्* · भोजनम्* · कदलीफलम्* · पलाण्डुः* · द्राक्षा* · रोटिका* · सूपः* · नारिकेलः* · दुग्धम्* · नारङ्गम्* · सेवम्* · जलम्* · चायम्* · काफी* · रसः*
- **`kind:gem-or-metal`** Name a gem or a metal — रत्नम्* · स्वर्णम्* · रजतम्* · सुवर्णम् · ताम्रम् · लोहम् · लोहः · मौक्तिकम् · प्रवालः · वज्रम् · मरकतम् · नीलः · माणिक्यम् · हीरकः · रसः · प्राणः · सूतः · हेम · धातुः · मणिः
- **`kind:colour`** Name a colour — श्वेतः* · कृष्णः* · रक्तः* · नीलः* · पीतः* · हरितः* · पाटलः* · कपिशः* · धूसरः* · शुक्लः* · श्यामः* · अरुणम् · कृष्णम् · नीलम् · पाटलम् · पिङ्गलम् · पीतम् · रक्तम् · लोहितम् · वर्णम्
- **`kind:feeling`** Name a feeling — सुखम्* · दुःखम्* · आनन्दः* · क्रोधः* · भयम्* · स्नेहः* · चिन्ता* · आश्चर्यम्* · शान्तिः* · आशा* · इच्छा* · भावः* · सन्तोषः* · शोकः* · प्रेम* · लज्जा* · भक्तिः* · वेदना* · हर्षः* · दया*
- **`kind:disease`** Name a disease — ज्वरः* · रोगः* · कासः* · व्याधिः · कुष्ठम् · शूलम् · क्षयः · अतिसारः · श्वासः · पामा · व्रणः · शूलः · शोफः · कण्डूः · शोषः · अर्शः · श्वयथुः · व्रणम् · आनाहः · पाण्डुः
- **`kind:time`** Name a period of time — समयः* · दिनम्* · रात्रिः* · प्रभातम्* · अद्य* · श्वः* · सायङ्कालः* · ह्यः* · वसन्तः* · इदानीम्* · ग्रीष्मः* · मासः* · सदा* · वादनम्* · प्रातः* · सायम्* · रविवासरः* · सोमवासरः* · मङ्गलवासरः* · बुधवासरः*
- **`kind:measure`** Name a unit of measure — मानम् · योजनम् · हस्तः · क्रोशः · द्रोणः · पलम् · प्रस्थः · तुला · भारः · मात्रा · दण्डः · प्रमाणम् · सुवर्णम् · अक्षः · गुञ्जा · कर्षः · माषः · वाहः · प्रादेशः · वितस्तिः
- **`kind:sky-thing`** Name a thing seen in the sky — चन्द्रः* · सूर्यः* · तारा* · आकाशः* · मेघः* · नक्षत्रम्* · विद्युत्* · इन्द्रधनुः* · गगनम्* · ग्रहः · तारका · अनुराधा · अभिजित् · अम्बुदः · अषाढा · आर्द्रा · आश्लेषा · उत्तरफल्गुनी · उत्तराषाढा · कन्या
- **`kind:celestial-being`** Name a kind of mythical being — देवः* · देवी* · गन्धर्वः · अप्सराः · यक्षः · राक्षसः · किन्नरः · असुरः · दानवः · दैत्यः · सिद्धः · पिशाचः · विद्याधरः · भूतम् · गुह्यकः · अमरः · ईश्वरः · गीर्वाणः · त्रिदशः · दिवौकाः
- **`kind:place-in-nature`** Name a place in nature — वनम्* · पर्वतः* · नदी* · समुद्रः* · द्वीपः* · गिरिः* · सागरः* · तडागः* · अरण्यम्* · गुहा* · अम्भोधिः · आरामः · उद्यानम् · उपवनम् · जलधिः · पयोधिः · भूधरः · वारिधिः · सरः* · सरित्*
- **`kind:land`** Name a word for land or ground — भूमिः* · क्षेत्रम्* · मरुः · केदारः · स्थलम् · उर्वरा · पृथिवी · पादः · देशः · भूः · विषयः · रजः · शिला · मही · गौः · भुवनम् · क्षितिः · शर्करा · राष्ट्रम् · जगती
- **`kind:fragrance`** Name a fragrant substance — गन्धः · चन्दनम् · कस्तूरी · कर्पूरः · कर्पूरम् · कुङ्कुमम् · अगुरु · धूपः · केसरः · एला* · लवङ्गम्* · चूर्णम् · शङ्खः · चन्दनः · नखम् · केसरम् · लाक्षा · खुरः · शुक्तिः · आमोदः
- **`kind:army-term`** Name something in an army — सैनिकः* · वीरः* · सेना · योधः · रथः · पदातिः · सेनापतिः · ध्वजः · व्यूहः · सारथिः · रथी · भटः · सेनानीः · बलम् · सूतः · गणः · दानम् · चक्रम् · शूरः · मदः
- **`kind:art-or-skill`** Name a word from the performing arts — गायकः* · गीतम्* · नर्तकः* · नर्तकी* · अभिनेता* · गायिका* · नृत्यम् · वाद्यम् · नाट्यम् · नटः · तालः · लयः · रागः · स्वरः · अभिनयः · रङ्गः · गानम् · सूत्रधारः · नाटकम् · रसः
- **`kind:speech-word`** Name a word about speech or language — भाषा* · प्रश्नः* · अक्षरम्* · शब्दः* · वाक्यम्* · कथा* · नाम* · श्लोकः* · लेखः* · अर्थः* · सर्वनाम* · अव्ययम्* · क्रियापदम्* · गीः* · वाक्* · पदम् · वेदः · वचनम् · विधिः · सत्यम्
- **`kind:wealth-kind`** Name a kind of wealth — धनम्* · रूप्यकम्* · नाणकम्* · धान्यम्* · स्वर्णम्* · रजतम्* · रत्नम्* · निधिः · कोशः · वेतनम् · मूल्यम् · ऋणम् · शुल्कम् · द्रव्यम् · वित्तम् · भृतिः · स्वम् · अर्थः · फलम् · श्रीः
- **`kind:direction`** Name a direction — दिक्* · पूर्वः* · पश्चिमः* · उत्तरः* · दक्षिणः* · वामः* · अधः* · ऊर्ध्वम्* · वायवी · ध्रुवा · अधरा · पूर्वा · दक्षिणा · उत्तरा · प्राची · प्रतीची · उदीची · आशा · अवाची · काष्ठा
- **`kind:group`** Name a word for a group or collection — गणः · समूहः · यूथम् · कुलम् · वृन्दम् · सङ्घः · वर्गः · सेना · राशिः · निकरः · वनम् · चक्रः · वंशः · वारः · स्तोमः · बन्धुः · ओघः · प्रधानम् · अरण्यम् · बान्धवः
- **`kind:fire-or-light`** Name a kind of fire or light — दीपः* · अग्निः* · प्रकाशः* · विद्युद्दीपः* · करदीपः* · विद्युत्* · आतपः* · ज्वाला · अर्चिः · स्फुलिङ्गः · अङ्गारः · उल्का · अनलः · कृशानुः · ज्वलनः · दहनः · पावकः · वह्निः · वैश्वानरः · हुताशनः
- **`kind:plant-part`** Name a part of a plant — फलम्* · पुष्पम्* · पर्णम्* · पत्रम्* · बीजम्* · शाखा* · मूलम्* · कण्टकः* · अङ्कुरः* · पर्व · लता · त्वक् · कुसुमम् · काण्डः · पल्लवः · सस्यम् · मज्जा · उशीरः · वल्कलम् · परुः
- **`kind:fish`** Name a fish — मत्स्यः* · मीनः · झषः · रोहितः · शफरी · शकुलः · पाठीनः · मद्गुरः · तिमिः · तिमिङ्गिलः · शफरः · चिलिचिमः · इल्वलः · पृथुरोमा · वर्मिः · नलमीनः · वैसारिणः · वाचः · चित्रफलः · शतबलिः
- **`kind:deer`** Name a deer or an antelope — मृगः* · हरिणः* · कुरङ्गः · सारङ्गः · एणः · कृष्णसारः · रुरुः · शम्बरः · पृषतः · न्यङ्कुः · कन्दली · रङ्कुः · ऋश्यः · रल्लकः · वातायुः · चमूरुः · कस्तूरीमृगः · चित्रमृगः · अजिनयोनिः · श्रीकारी
- **`kind:grain`** Name a grain or a pulse — धान्यम्* · कलायः* · तण्डुलः* · तिलः* · चणकः* · गोधूमः* · व्रीहिः · शालिः · मसूरः · कुलत्थः · मुद्गः* · माषः* · यवः* · सस्यम् · प्रियङ्गुः · श्यामाकः · कोद्रवः · नीवारः · आढकी · हरेणुः
- **`kind:vegetable`** Name a vegetable — शाकम्* · आलुकम्* · पलाण्डुः* · लशुनम्* · कूष्माण्डः* · वृन्ताकः* · उर्वारुकम्* · मूलकम्* · कारवेल्लः* · अलाबुः* · शिग्रुः* · कन्दः · पटोलः · कलायः · कर्कटी · तुम्बी · कोशातकी · गृञ्जनम् · भिण्डकः · वार्ताकी
- **`kind:fruit`** Name a fruit — फलम्* · आम्रम्* · कदलीफलम्* · द्राक्षा* · नारिकेलः* · नारङ्गम्* · सेवम्* · दाडिमम्* · निम्बूकः* · जम्बूः* · बदरम्* · पनसः* · आमलकम्* · खर्जूरम्* · कपित्थम् · बिल्वम् · कालिन्दम्* · सस्यम् · हरीतकी · कुवलम्
- **`kind:spice`** Name a spice — मरीचम्* · आर्द्रकम्* · हरिद्रा* · पिप्पली · शुण्ठी · हिङ्गु · धान्यकम्* · जीरकः* · सर्षपः* · एला* · लवङ्गम्* · कुङ्कुमम् · पृथ्वीका · यवानी · शौण्डी · काञ्चनी · वरवर्णिनी · मेथिका · अजमोदा · जातीफलम्
- **`kind:poison`** Name a poison — विषम् · गरलम् · हालाहलम् · कालकूटः · वत्सनाभः · कालकूटम् · सक्तुकः · हलाहलः · शृङ्गिकम् · हलाहलम् · अहिफेनम् · हालहलम् · शौल्किकेयः · शौक्लिकेयः · तीक्ष्णम् · क्ष्वेडः · काकोलः · प्रदीपनः · दारदः · ब्रह्मपुत्रः
- **`kind:vessel`** Name a vessel or a pot — पात्रम्* · स्थालिका* · चषकः* · घटः* · स्थाली* · द्रोणी* · कलशः* · कटाहः* · कुम्भः · कमण्डलुः · भाण्डम् · चरुः · स्रुवः · कंसः · सम्पुटः · शरावः · कुण्डम् · उखा · उपभृत् · कुम्भी
- **`kind:house-part`** Name a part of a house — द्वारम्* · वातायनम्* · भित्तिः* · सोपानम्* · प्रकोष्ठः* · कपाटः* · अङ्गणम्* · स्तम्भः* · गवाक्षः · शौचालयः · स्नानगृहम् · शाला · प्राकारः · पटलम् · तोरणम् · अजिरम् · सालः · वेदिका · चत्वरम् · कुड्यम्
- **`kind:drum`** Name a kind of drum — मृदङ्गः · दुन्दुभिः · भेरी · ढक्का · पटहः · डमरुः · मुरजः · पणवः · आनकः · डिण्डिमः · झर्झरः · मर्दलः · आडम्बरः · पटहम् · मड्डुः · झल्लरी · यशःपटहः · हुडुक्कः · ढोलः · गन्धतूर्यम्
- **`kind:flower`** Name a flower — पुष्पम्* · कमलम्* · मल्लिका · जाती · मालती · यूथिका · चम्पकः · कुन्दम् · कुमुदम् · जपा · अम्बुजम् · अरविन्दम् · उत्पलम् · कुवलयम् · नलिनम् · पङ्कजम् · पुण्डरीकम् · राजीवम् · शतपत्रम् · सरोजम्
- **`kind:insect`** Name an insect or a worm — कीटः* · मक्षिका* · मशकः* · पिपीलिका* · भ्रमरः* · चित्रपतङ्गः* · कृमिः · मधुपः · मधुलिट् · मधुव्रतः · षट्पदः · लूता* · मधुकरः* · शलभः* · भृङ्गः · पतङ्गः · अलिः · खद्योतः · मधूकः · भृङ्गराजः
- **`kind:grass`** Name a grass or a reed — तृणम् · दर्भः · कुशः · दूर्वा · शरः · वंशः · काशः · मुञ्जः · पवित्रम् · वेणुः · कुशम् · कीचकः · वेतसः · यवसम् · उशीरम् · मुस्ता · घासः · वञ्जुलः · नडः · शष्पम्
- **`kind:water-bird`** Name a water bird — हंसः* · बकः* · राजहंसः · कलहंसः · सारसः* · क्रौञ्चः · कङ्कः · बलाका · चक्रवाकः · मद्गुः · कारण्डवः · कादम्बः · दात्यूहः · टिट्टिभः · कह्वः · जलकुक्कुटः · करटुः · कर्कटुः · बिसकण्ठिका · श्वेतगरुत्
- **`kind:metal`** Name a metal — लोहम् · स्वर्णम्* · रजतम्* · सुवर्णम् · ताम्रम् · लोहः · सीसकम् · वङ्गम् · पित्तलम् · कांस्यम् · पारदः · हिरण्यम् · काञ्चनम् · कनकम् · अयः · त्रपु · सीसम् · रसेन्द्रः · चामीकरम् · शातकुम्भम्
- **`kind:gem`** Name a gem or a precious stone — रत्नम्* · मणिः · मौक्तिकम् · प्रवालः · वज्रम् · मरकतम् · नीलः · माणिक्यम् · हीरकः · वैदूर्यम् · पद्मरागः · मुक्ता · वैक्रान्तम् · स्फटिकः · कौस्तुभः · प्रवालम् · गोमेदः · वैडूर्यम् · इन्द्रनीलः · राजावर्तः
- **`kind:drink`** Name a drink — जलम्* · दुग्धम्* · चायम्* · काफी* · रसः* · फलरसः* · पानीयम्* · क्षीरम्* · तक्रम्* · पेयम्* · मद्यम् · सुरा · सोमः · मधु · पयः · अमृतम् · सुधा · क्वाथः · आसवः · मदिरा
- **`kind:fruit-tree`** Name a fruit tree — नारिकेलः* · कदली* · जम्बूः* · आमलकी · आम्रः · पनसः · बदरी · कपित्थः · बिल्वः · तालः · खर्जूरः · दाडिमः · दाडिमम् · उदुम्बरः · चूतः · चिञ्चा · कदलः · मातुलुङ्गः · हरीतकी · क्रमुकः
- **`kind:bird-of-prey`** Name a bird of prey — गृध्रः · श्येनः · उलूकः · भासः · कुररः · खगेश्वरः · कौशिकः · पेचकः · घूकः · निशाटनः · चिल्लः · दाक्षाय्यः · आतायी · नखाशी · शक्राख्यः · खगान्तकः · पिच्छबाणः · शशादनः · कौशिकम् · कपोतारिः
- **`kind:tool`** Name a tool or an implement — छुरिका · परशुः · कर्तरी · सूची · मुसलः · हलम् · लाङ्गलम् · दात्रम् · कुठारः · मार्जनी · यन्त्रम् · क्षुरः · तुला · मुद्गरः · टङ्कः · अङ्कुशः · प्रतोदः · सीरः · मुसलम् · परश्वधः
- **`kind:wild-beast`** Name a wild beast — सिंहः · व्याघ्रः · भल्लूकः · वृकः · शृगालः · वराहः · ऋक्षः · मृगः · शार्दूलः · द्वीपी · जम्बुकः · शूकरः · तरक्षुः · कोलः · कोकः · केसरी · गण्डकः · मृगेन्द्रः · ईहामृगः · किटिः
- **`kind:domestic-animal`** Name a domestic animal — कुक्कुटः* · गौः · धेनुः · वृषभः · अश्वः · अजः · मेषः · महिषः · उष्ट्रः · शुनकः · मार्जारः · कुक्कुरः · गर्दभः · बिडालः · वत्सः · श्वा · ऋषभः · हयः · खरः · अनड्वान्
- **`kind:face-part`** Name a part of the face or head — मुखम्* · केशः* · नेत्रम् · कर्णः · नासिका · ओष्ठः · दन्तः · जिह्वा · कपोलः · ललाटम् · भ्रूः · अक्षि · चिबुकम् · नयनम् · शिरः · चक्षुः* · मूर्धा · वक्त्रम् · लोचनम् · श्रोत्रम्
- **`kind:limb-part`** Name a part of a limb — हस्तः · पादः · बाहुः · अङ्गुलिः · अङ्गुष्ठः · नखः · स्कन्धः · जानु · ऊरुः · अङ्गुली · करः · कूर्परः · गुल्फः · चरणः · मणिबन्धः · पाणिः · भुजः · मुष्टिः · चरणम् · अंसः
- **`lore:ramayana-character`** Name a character of the रामायण — रामः* · सीता · लक्ष्मणः · हनुमान् · रावणः · भरतः · दशरथः · सुग्रीवः · विभीषणः · कुम्भकर्णः · शत्रुघ्नः · वाली · कौसल्या · कैकेयी · अङ्गदः · सुमित्रा · इन्द्रजित् · जाम्बवान् · मन्दोदरी · मारीचः
- **`lore:mahabharata-character`** Name a character of the महाभारत — अर्जुनः · कृष्णः · युधिष्ठिरः · भीमः · दुर्योधनः · कर्णः · द्रौपदी · भीष्मः · द्रोणः · नकुलः · सहदेवः · कुन्ती · भीमसेनः · गान्धारी · पाण्डुः · धृतराष्ट्रः · विदुरः · शकुनिः · अभिमन्युः · कृपः
- **`lore:vanara-or-rakshasa`** Name a वानर or a राक्षस of the epics — हनुमान् · सुग्रीवः · वाली · अङ्गदः · नलः · नीलः · मैन्दः · द्विविदः · सुषेणः · गवाक्षः · तारः · शरभः · पनसः · रावणः · कुम्भकर्णः · विभीषणः · इन्द्रजित् · शूर्पणखा · मारीचः · मेघनादः
- **`lore:pandava-or-kaurava`** Name a पाण्डव or a कौरव — युधिष्ठिरः · भीमः · अर्जुनः · नकुलः · सहदेवः · दुर्योधनः · दुःशासनः · विकर्णः · भीमसेनः · पार्थः · धनञ्जयः · वृकोदरः · धर्मराजः · कौन्तेयः · फाल्गुनः · फल्गुनः · सव्यसाची · किरीटी · बीभत्सुः · गुडाकेशः
- **`lore:sage`** Name a sage — वसिष्ठः · विश्वामित्रः · वाल्मीकिः · व्यासः · नारदः · अगस्त्यः · भृगुः · अत्रिः · गौतमः · गोतमः · कश्यपः · जमदग्निः · भरद्वाजः · दुर्वासाः · मार्कण्डेयः · याज्ञवल्क्यः · कपिलः · शुकः · पराशरः · पुलस्त्यः
- **`lore:river`** Name a river — गङ्गा · यमुना · सरस्वती · नर्मदा · गोदावरी · कावेरी · सिन्धुः · कृष्णा · तापी · शोणः · गण्डकी · तुङ्गभद्रा · चर्मण्वती · वितस्ता · विपाशा · शतद्रुः · रेवा · कालिन्दी · भागीरथी · मन्दाकिनी
- **`lore:mountain`** Name a mountain — हिमालयः · उदयाचलः · अस्ताचलः · मन्दराचलः · अरुणाचलः · हिमाचलः · हिमाद्रिः · गोवर्धनः · महेन्द्रः · ऋष्यमूकः · पारियात्रः · प्रस्रवणः · वेङ्कटः · वेङ्कटाचलः · वेङ्कटगिरिः · विन्ध्यः · मेरुः · कैलासः · मलयः · मन्दरः
- **`lore:epic-place`** Name a place in the epics — अयोध्या · लङ्का · हस्तिनापुरम् · हास्तिनपुरम् · मिथिला · कुरुक्षेत्रम् · द्वारका · इन्द्रप्रस्थम् · मथुरा · किष्किन्धा · द्वारवती · काशिः · काशी · वाराणसी · पञ्चालः · मगधः · विदेहः · कोसलः · कौसलः · गान्धारः
- **`lore:deity`** Name a god or a goddess — सूर्यः* · चन्द्रः* · अग्निः* · वायुः* · रामः* · ईश्वरः* · भगवान्* · रमा* · हरिः* · शिवः · विष्णुः · गणेशः · सरस्वती · इन्द्रः · पार्वती · दुर्गा · काली · वरुणः · यमः · कुबेरः
- **`lore:naga`** Name a नाग — वासुकिः · शेषः · तक्षकः · कालियः · कर्कोटकः · पद्मः · महापद्मः · शङ्खः · कुलिकः · ऐरावतः · धृतराष्ट्रः · शेषनागः · कौरव्यः · उलूपी · अनन्तः · अर्बुदः · एलापत्रः · कुहरः · कद्रूः · पुष्पदंष्ट्रः
- **`lore:apsaras`** Name an अप्सराः — उर्वशी · मेनका · रम्भा · तिलोत्तमा · घृताची · मिश्रकेशी · पुञ्जिकस्थला · अलम्बुषा · चित्रलेखा · हेमा · सहजन्या · केशिनी · पञ्चचूडा · अनुम्लोचा · ऋतुस्थला · प्रम्लोचा · प्रम्लोचन्ती · विश्वाची · देवी · सुकेशी
- **`lore:nakshatra-or-rashi`** Name a नक्षत्र or a राशि — मेषः · वृषभः · वृषः · मिथुनम् · कर्कटः · कर्कः · सिंहः · कन्या · तुला · वृश्चिकः · धनुः · मकरः · कुम्भः · मीनः · अश्विनी · भरणी · कृत्तिका · रोहिणी · मृगशिरः · मृगशीर्षम्
- **`lore:sacred-text`** Name a sacred text or a book of an epic — वेदः · ऋग्वेदः · यजुर्वेदः · सामवेदः · अथर्ववेदः · रामायणम् · महाभारतम् · भगवद्गीता · पुराणम् · भागवतपुराणम् · विष्णुपुराणम् · शिवपुराणम् · स्कन्दपुराणम् · ब्रह्मपुराणम् · पद्मपुराणम् · वायुपुराणम् · नारदपुराणम् · नारदीयपुराणम् · मार्कण्डेयपुराणम् · अग्निपुराणम्
- **`lore:month-or-season`** Name a month or a season — वसन्तः* · ग्रीष्मः* · वर्षा* · शरत्* · हेमन्तः* · शिशिरः* · चैत्रः* · वैशाखः* · ज्यैष्ठः* · आषाढः* · श्रावणः* · भाद्रपदः* · आश्विनः* · कार्त्तिकः* · मार्गशीर्षः* · पौषः* · माघः* · फाल्गुनः* · वर्षाः · प्रोष्ठपदः
- **`lore:astra`** Name a divine weapon — ब्रह्मास्त्रम् · सुदर्शनम् · गाण्डीवम् · पाशुपतम् · वज्रः · त्रिशूलम् · पिनाकः · आग्नेयास्त्रम् · शार्ङ्गम् · कौमोदकी · नन्दकः · नागपाशः · सम्मोहनम् · ब्रह्मदण्डः · ब्रह्मशिरः · विजयः · अजगवम् · कोदण्डम् · चन्द्रहासः · शक्तिः
- **`lore:heaven-hell-world`** Name a world, a heaven or a hell — भूलोकः · भुवर्लोकः · स्वर्लोकः · महर्लोकः · जनलोकः · तपोलोकः · सत्यलोकः · अतलम् · वितलम् · सुतलम् · तलातलम् · महातलम् · रसातलम् · पातालम् · वैकुण्ठः · गोलोकः · ब्रह्मलोकः · यमलोकः · पितृलोकः · इन्द्रलोकः
- **`lore:asura`** Name an asura of myth — हिरण्यकशिपुः · हिरण्याक्षः · प्रह्लादः · बलिः · विरोचनः · महिषः · महिषासुरः · वृत्रः · नमुचिः · शम्बरः · बाणः · मधुः · कैटभः · तारकः · शुम्भः · निशुम्भः · चण्डः · मुण्डः · अन्धकः · जलन्धरः
- **`lore:king`** Name a king of legend — दशरथः · इक्ष्वाकुः · मान्धाता · हरिश्चन्द्रः · सगरः · दिलीपः · भगीरथः · रघुः · त्रिशङ्कुः · खट्वाङ्गः · अम्बरीषः · अनरण्यः · निमिः · जनकः · पुरूरवाः · नहुषः · ययातिः · पुरुः · यदुः · दुष्यन्तः
- **`lore:tirtha`** Name a place of pilgrimage — काशी · प्रयागः · वाराणसी · गया · पुष्करम् · प्रभासम् · गङ्गाद्वारम् · केदारः · मथुरा · काञ्ची · पृथूदकम् · कनखलम् · अर्बुदः · शालग्रामः · पुरुषोत्तमः · सेतुः · वृन्दावनम् · अवन्तिका · हरिद्वारम् · समन्तपञ्चकम्
- **`lore:janapada`** Name a kingdom of ancient India — कोसलः · पञ्चालः · मगधः · विदेहः · गान्धारः · मत्स्यः · अङ्गः · वङ्गः · कलिङ्गः · चेदिः · विदर्भः · सिन्धुः · मद्रः · अवन्तिः · त्रिगर्तः · सौवीरः · काम्बोजः · केकयः · शूरसेनः · दशार्णः
- **`lore:epic-city`** Name a city of the epics — अयोध्या · लङ्का · हस्तिनापुरम् · हास्तिनपुरम् · मिथिला · द्वारका · द्वारवती · इन्द्रप्रस्थम् · मथुरा · किष्किन्धा · काशी · वाराणसी · उज्जयिनी · गिरिव्रजः · चम्पा · माहिष्मती · कौशाम्बी · उपप्लव्यम् · विराटनगरम् · एकचक्रा
- **`lore:vedic-deity`** Name a god or goddess of the Vedas — इन्द्रः · अग्निः · सोमः · वरुणः · मित्रः · अर्यमा · भगः · अंशः · दक्षः · सविता · पूषा · सूर्यः · उषाः · अदितिः · रुद्रः · मरुत् · वायुः · वातः · पर्जन्यः · त्वष्टा
- **`lore:goddess`** Name a goddess — लक्ष्मीः · दुर्गा · काली · सरस्वती · गङ्गा · उषाः · अदितिः · शची · रतिः · स्वाहा · सावित्री · गायत्री · उमा · श्रीः · निरृतिः · अम्बिका · भवानी · चामुण्डा · चण्डिका · राधा
- **`lore:epic-woman`** Name a woman of the epics — सीता · द्रौपदी · कुन्ती · गान्धारी · दमयन्ती · सावित्री · शकुन्तला · तारा · मन्दोदरी · ऊर्मिला · सुभद्रा · रुक्मिणी · सत्यभामा · उत्तरा · हिडिम्बा · उलूपी · चित्राङ्गदा · माद्री · कैकेयी · कौसल्या
- **`lore:purana`** Name a पुराण — विष्णुपुराणम् · ब्रह्मपुराणम् · पद्मपुराणम् · शिवपुराणम् · वायुपुराणम् · भागवतपुराणम् · भागवतम् · नारदपुराणम् · नारदीयपुराणम् · मार्कण्डेयपुराणम् · अग्निपुराणम् · भविष्यपुराणम् · ब्रह्मवैवर्तपुराणम् · लिङ्गपुराणम् · वराहपुराणम् · वाराहपुराणम् · स्कन्दपुराणम् · वामनपुराणम् · कूर्मपुराणम् · मत्स्यपुराणम्
- **`lore:epic-book`** Name a book of an epic — बालकाण्डम् · अयोध्याकाण्डम् · अरण्यकाण्डम् · आरण्यकाण्डम् · किष्किन्धाकाण्डम् · सुन्दरकाण्डम् · युद्धकाण्डम् · लङ्काकाण्डम् · उत्तरकाण्डम् · आदिपर्व · सभापर्व · वनपर्व · आरण्यकपर्व · विराटपर्व · उद्योगपर्व · भीष्मपर्व · द्रोणपर्व · कर्णपर्व · शल्यपर्व · सौप्तिकपर्व
- **`lore:poet`** Name a Sanskrit poet or author — कालिदासः · वाल्मीकिः · व्यासः · भासः · भवभूतिः · बाणः · भारविः · माघः · दण्डी · श्रीहर्षः · जयदेवः · भर्तृहरिः · अश्वघोषः · शूद्रकः · विशाखदत्तः · बिल्हणः · कल्हणः · सोमदेवः · विष्णुशर्मा · राजशेखरः
- **`lore:kavya`** Name a classic of Sanskrit literature — रघुवंशः · कुमारसम्भवः · मेघदूतः · शाकुन्तलम् · मालविकाग्निमित्रम् · विक्रमोर्वशी · ऋतुसंहारः · किरातार्जुनीयम् · शिशुपालवधः · भट्टिकाव्यम् · मुद्राराक्षसम् · उत्तररामचरितम् · मालतीमाधवम् · हर्षचरितम् · गीतगोविन्दम् · पञ्चतन्त्रम् · हितोपदेशः · कथासरित्सागरः · नाट्यशास्त्रम् · अष्टाध्यायी
- **`lore:vidya`** Name a branch of traditional learning — व्याकरणम् · साङ्ख्यम् · योगः · न्यायः · वैशेषिकम् · मीमांसा · वेदान्तः · लोकायतम् · शिक्षा · कल्पः · निरुक्तम् · छन्दः · ज्योतिषम् · आयुर्वेदः · धनुर्वेदः · गान्धर्ववेदः · नीतिशास्त्रम् · शिल्पशास्त्रम् · वास्तुविद्या · गणितम्
- **`lore:graha`** Name a ग्रह by any of its names — सूर्यः · चन्द्रः · मङ्गलः · बुधः · शुक्रः · शनिः · शनैश्चरः · राहुः · केतुः · अङ्गारकः · कुजः · भौमः · गुरुः · जीवः · सोमः · रविः · भास्करः · आदित्यः · अर्कः · भानुः
- **`lore:yajna`** Name a Vedic rite or sacrifice — अश्वमेधः · राजसूयः · वाजपेयः · अग्निष्टोमः · अग्निहोत्रम् · ज्योतिष्टोमः · सोमयागः · सर्पसत्रम् · चातुर्मास्यम् · सौत्रामणी · विश्वजित् · प्रवर्ग्यः · अतिरात्रः · उक्थ्यः · षोडशी · अप्तोर्यामः · दर्शः · पौर्णमासः · पिण्डपितृयज्ञः · पुंसवनम्
- **`lore:naraka`** Name a hell of the पुराण texts — रौरवः · तामिस्रः · अन्धतामिस्रः · महारौरवः · कुम्भीपाकः · कालसूत्रम् · असिपत्रवनम् · अवीचिः · वैतरणी · सूकरमुखम् · अन्धकूपः · तप्तकुम्भः · लालाभक्षः · सारमेयादनम् · अयःपानम् · क्षारकर्दमः · पूयोदः · सन्दंशः · शाल्मली · महाज्वालः
- **`lore:krishna-story`** Name a figure in the story of कृष्ण — कृष्णः · यशोदा · नन्दः · देवकी · वसुदेवः · कंसः · पूतना · रुक्मिणी · सत्यभामा · प्रद्युम्नः · अनिरुद्धः · शिशुपालः · जरासन्धः · कालियः · केशी · चाणूरः · कुवलयापीडः · सान्दीपनिः · रोहिणी · उग्रसेनः
- **`lore:tithi`** Name a lunar day — पूर्णिमा · प्रतिपत् · प्रतिपदा · द्वितीया · तृतीया · चतुर्थी · पञ्चमी · षष्ठी · सप्तमी · अष्टमी · नवमी · दशमी · एकादशी · द्वादशी · त्रयोदशी · चतुर्दशी · पौर्णमासी · अमावास्या · अमावस्या · दर्शः
- **`lore:metre`** Name a Sanskrit metre — अनुष्टुप् · गायत्री · उष्णिक् · बृहती · पङ्क्तिः · त्रिष्टुप् · जगती · अतिजगती · शक्वरी · इन्द्रवज्रा · उपेन्द्रवज्रा · उपजातिः · वंशस्थम् · मालिनी · मन्दाक्रान्ता · शिखरिणी · शार्दूलविक्रीडितम् · स्रग्धरा · पृथ्वी · हरिणी
- **`lore:raga`** Name a राग or रागिणी — भैरवः · भैरवी · मालवः · मालकौशः · श्रीः · हिन्दोलः · मेघः · दीपकः · केदारः · कल्याणः · मल्लारः · कामोदः · गुर्जरी · ललितः · नटनारायणः · देशी · कानडा · भूपाली · शङ्कराभरणम् · आभेरी
- **`lore:rakshasa`** Name a राक्षस of the epics — रावणः · कुम्भकर्णः · विभीषणः · इन्द्रजित् · शूर्पणखा · मारीचः · मेघनादः · खरः · दूषणः · त्रिशिराः · अक्षः · प्रहस्तः · सुबाहुः · विराधः · कबन्धः · हिडिम्बः · बकः · घटोत्कचः · महोदरः · अतिकायः
- **`lore:dikpala`** Name a guardian of a direction — इन्द्रः · वह्निः · अग्निः · पितृपतिः · यमः · नैरृतः · निरृतिः · वरुणः · मरुत् · वायुः · कुबेरः · ईशः · ईशानः · ऐरावतः · पुण्डरीकः · वामनः · कुमुदः · अञ्जनः · पुष्पदन्तः · सार्वभौमः
- **`lore:weekday`** Name a day of the week — रविवासरः* · सोमवासरः* · मङ्गलवासरः* · बुधवासरः* · गुरुवासरः* · शुक्रवासरः* · शनिवासरः* · भानुवारः · भृगुवारः · रविदिनम् · रविवारः · आदित्यवारः · सोमवारः · मङ्गलवारः · भौमवारः · बुधवारः · गुरुवारः · बृहस्पतिवारः · शुक्रवारः · शनिवारः
- **`lore:aditya-vasu-rudra`** Name an आदित्य, a वसु or a रुद्र — मित्रः · धाता · अर्यमा · शक्रः · इन्द्रः · वरुणः · अंशः · भगः · विवस्वान् · पूषा · सविता · त्वष्टा · विष्णुः · धरः · ध्रुवः · अनिलः · अनलः · प्रभासः · अजः · अहिर्बुध्न्यः
- **`lore:divine-animal`** Name a divine animal of myth — ऐरावतः · उच्चैःश्रवाः · कामधेनुः · नन्दिनी · नन्दी · गरुडः · जटायुः · सम्पातिः · अरुणः · शेषः · वासुकिः · तक्षकः · कालियः · सुप्रतीकः · पुण्डरीकः · कपिला · शबला · अनन्तः · सुरभिः · कर्कोटकः
- **`lore:ramayana-place`** Name a place in the रामायण — अयोध्या · लङ्का · किष्किन्धा · मिथिला · चित्रकूटः · जनस्थानम् · पम्पा · नन्दिग्रामः · ऋष्यमूकः · प्रस्रवणः · महेन्द्रः · कोसलः · विदेहः · केकयः · गिरिव्रजः · सरयूः · तमसा · गोदावरी · मन्दाकिनी · त्रिकूटः
- **`lore:mahabharata-place`** Name a place in the महाभारत — हस्तिनापुरम् · हास्तिनपुरम् · इन्द्रप्रस्थम् · कुरुक्षेत्रम् · द्वारका · द्वारवती · मथुरा · उपप्लव्यम् · वारणावतम् · एकचक्रा · खाण्डवम् · द्वैतवनम् · पञ्चालः · मत्स्यः · गान्धारः · मगधः · गिरिव्रजः · चेदिः · विदर्भः · मद्रः
- **`lore:pandava`** Name a पाण्डव by any of his names — युधिष्ठिरः · भीमः · अर्जुनः · नकुलः · सहदेवः · धर्मराजः · अजातशत्रुः · भीमसेनः · वृकोदरः · पार्थः · धनञ्जयः · फाल्गुनः · फल्गुनः · गुडाकेशः · जिष्णुः · सव्यसाची · किरीटी · कौन्तेयः · माद्रेयः · बीभत्सुः
- **`lore:kaurava`** Name a child of धृतराष्ट्र — दुर्योधनः · दुःशासनः · विकर्णः · सुयोधनः · दुःसहः · दुःशलः · जलसन्धः · समः · सहः · विन्दः · अनुविन्दः · दुर्धर्षः · सुबाहुः · दुर्मर्षणः · दुर्मुखः · दुष्कर्णः · विविंशतिः · शलः · सुलोचनः · चित्रः
- **`verb:motion`** Name a verb of motion — गच्छति* · चलति* · धावति* · पतति* · आगच्छति* · प्रविशति* · उत्तिष्ठति* · नृत्यति* · कम्पते* · तरति* · अटति* · कूर्दते* · भ्रमति* · चरति* · याति* · विशति* · निर्गच्छति* · अनुगच्छति* · उपगच्छति* · प्रत्यागच्छति*
- **`verb:speaking`** Name a verb of speaking or sound — वदति* · पठति* · गायति* · पृच्छति* · कथयति* · कथयते* · भाषते* · याचति* · याचते* · क्रन्दति* · गर्जति* · ह्वयति* · ह्वयते* · जपति* · कूजति* · प्रतिवदति* · आह्वयति* · प्रशंसति* · अनुवदति* · आदिशति*
- **`verb:eating`** Name a verb of eating or drinking — खादति* · पिबति* · भक्षयति* · भक्षयते* · चरति* · अत्ति* · भुङ्क्ते* · अश्नाति* · प्राश्नाति · ग्रसते · पीयते · गिरति · धयति · उपभुङ्क्ते · स्वदते · उद्गिरति · निर्लेढि · परिभुङ्क्ते · सम्भक्षयति · आस्वादयति
- **`verb:knowing`** Name a verb of perceiving or knowing — पश्यति* · स्मरति* · शृणोति* · जानाति* · चिन्तयति* · चिन्तयते* · अवगच्छति* · विस्मरति* · ईक्षते* · शिक्षते* · ध्यायति* · मन्यते* · अवलोकयति* · परीक्षते* · निरीक्षते* · अनुभवति* · जिघ्रति* · बोधति* · वेत्ति* · बुध्यते*
- **`verb:giving`** Name a verb of giving or taking — ददाति* · नयति* · नयते* · दत्ते* · क्रीणाति* · क्रीणीते* · आनयति* · स्वीकरोति* · विक्रीणीते* · हरति* · हरते* · लभते* · गृह्णाति* · गृह्णीते* · चोरयति* · चोरयते* · आहरति* · अपहरति* · प्राप्नोति* · प्रयच्छति*
- **`verb:feeling`** Name a verb of feeling — इच्छति* · मोदते* · रमते* · नन्दति* · तुष्यति* · कुप्यति* · क्रुध्यति* · लज्जते* · प्रसीदति* · क्षमते* · रोचते* · शङ्कते* · सन्तुष्यति* · सहते* · शोचति* · रोदिति* · बिभेति* · तृप्यति* · हृष्यति* · स्निह्यति*
- **`verb:shining`** Name a verb of shining — भाति · शोभते* · ज्वलति* · प्रकाशते* · काशते* · दीप्यते* · प्रतिभाति · विभाति · आभाति · विराजते · भासते · राजते · विराजति · राजति · भ्राजते · अवभासते · विद्योतते · चकास्ति · अवभाति · इन्द्धे
- **`verb:staying`** Name a verb of staying or resting — वसति* · तिष्ठति* · उपविशति* · निवसति* · विश्राम्यति* · सीदति* · आस्ते* · शेते* · स्वपिति* · निषीदति* · प्रतितिष्ठति · प्रतिवसति · उपतिष्ठति · अवतिष्ठति · अधिवसति · आतिष्ठति · आवसति · अधिशेते · अनुशेते · क्षियति
- **`shape:starts-maha`** Name a word starting with महा- — महान्* · महाविद्यालयः* · महाराजः · महादेवः · महाभारतम् · महात्मा · महावीरः · महाबलः · महाकालः · महासागरः · महानदी · महाजनः · महाकाव्यम् · महापुरुषः · महालक्ष्मीः · महाकविः · महायज्ञः · महाभूतम् · महाशयः · महानसम्
- **`shape:ends-pati`** Name a word ending in -पतिः — नृपतिः · भूपतिः · प्रजापतिः · सेनापतिः · गणपतिः · पशुपतिः · गृहपतिः · बृहस्पतिः · अधिपतिः · नरपतिः · वनस्पतिः · उमापतिः · सुरपतिः · महीपतिः · वाचस्पतिः · कुलपतिः · गोपतिः · वास्तोष्पतिः · शचीपतिः · स्थपतिः
- **`shape:ends-kara`** Name a word ending in -कारः or -करः — नमस्कारः* · चित्रकारः* · कर्मकरः* · सूकरः* · मकरः* · कुम्भकारः* · स्वर्णकारः* · अलङ्कारः* · लोहकारः* · मालाकारः* · अन्धकारः* · मधुकरः* · आकारः · विकारः · शङ्करः · संस्कारः · भास्करः · प्रकारः · अहङ्कारः · आकरः
- **`shape:ends-ja`** Name a word ending in -जः or -जम् — गजः* · अजः* · अग्रजः* · अनुजः* · बीजम्* · सज्जः* · तेजः* · द्विजः · रजः · ओजः · आत्मजः · ध्वजः · भुजः · वाजः · भेषजम् · धर्मराजः · मनुजः · व्रजः · भरद्वाजः · करञ्जः
- **`shape:ends-da`** Name a word ending in -दः — आनन्दः* · आसन्दः* · पादः* · मन्दः* · धन्यवादः* · शब्दः* · प्रासादः* · स्वादः* · भाद्रपदः* · स्वेदः* · वेदः · छन्दः · भेदः · प्रसादः · मदः · नारदः · नादः · मेदः · कन्दः · पारदः
- **`shape:starts-su-dur`** Name a word starting with सु- or दुर्- — सुखम्* · दुःखम्* · सुन्दरः* · सुखी* · दुःखितः* · सुप्रभातम्* · सुधाखण्डः* · दुर्बलः* · दुष्टः* · दुर्गम्* · सुमनाः* · सुहृत्* · सुतः · सुरः · सुवर्णम् · सुरा · सुता · सुपर्णः · सुधा · सुग्रीवः
- **`shape:ends-man-van`** Name a word ending in -मान् or -वान् — बलवान्* · बुद्धिमान्* · भवान्* · भगवान्* · हनुमान् · धनवान् · गुणवान् · हिमवान् · रूपवान् · आयुष्मान् · शक्तिमान् · कीर्तिमान् · धीमान्* · विद्वान्* · श्रीमान्* · अनड्वान् · विवस्वान् · मरुत्वान् · गोमान् · भास्वान्
- **`shape:one-akshara`** Name a word of one syllable — दिक्* · स्त्री* · किम्* · श्वः* · ह्यः* · च* · न* · आम्* · त्वम्* · सः* · वा* · सा* · तत्* · ते* · ताः* · कः* · का* · गौः* · यः* · या*
- **`shape:has-jna`** Name a word containing ज्ञ — राज्ञी* · ज्ञातम्* · ज्ञानम्* · वैज्ञानिकः* · विज्ञानम्* · ज्ञानी* · यज्ञः · सञ्ज्ञा · प्रज्ञा · आज्ञा · ज्ञातिः · प्रतिज्ञा · अज्ञानम् · क्षेत्रज्ञः · अज्ञः · अवज्ञा · अभिज्ञः · याज्ञवल्क्यः · अनुज्ञा · अभिज्ञानम्
- **`shape:has-ksha`** Name a word containing क्ष — पक्षी* · दक्षिणः* · द्राक्षा* · शिक्षकः* · आरक्षकः* · शिक्षिका* · पादरक्षा* · वृक्षः* · परीक्षा* · अक्षरम्* · बुभुक्षितः* · कक्षा* · क्षम्यताम्* · दक्षिणतः* · क्षुधा* · भक्षयति* · भक्षयते* · नक्षत्रम्* · सूक्ष्मः* · मक्षिका*
- **`shape:starts-number`** Name a word starting with द्वि-, त्रि-, चतुर्- or पञ्च- — द्विचक्रिका* · त्रिचक्रिका* · चतुष्पथः* · द्विजः · द्विपः · द्विरदः · त्रिशूलम् · त्रिनेत्रः · त्रिलोचनः · त्रिभुवनम् · त्रिफला · त्रिकोणम् · त्रिदशः · चतुर्भुजः · चतुर्मुखः · पञ्चवटी · पञ्चतन्त्रम् · पञ्चाननः · त्रिवेणी · त्रिपथगा
- **`shape:starts-ri`** Name a word starting with ऋ — ऋतुः* · ऋषिः* · ऋणम् · ऋग्वेदः · ऋद्धिः · ऋत्विक् · ऋषभः · ऋक्षः* · ऋतम् · ऋक् · ऋभुः · ऋक्षम् · ऋष्टिः · ऋजीषम् · ऋचीकः · ऋष्यः · ऋच्छति · ऋश्यः · ऋषिकः · ऋषभकः
- **`shape:starts-ai-au`** Name a word starting with ऐ or औ — औषधम्* · औषधालयः* · ऐरावतः · ऐश्वर्यम् · ऐक्यम् · औदार्यम् · औत्सुक्यम् · और्वः · औपम्यम् · ऐन्द्री · ऐलः · ऐतिह्यम् · औरसः · औषधिः · औष्ण्यम् · ऐरावणः · औषधी · औचित्यम् · ऐरावती · औद्भिदम्
- **`shape:ends-in-n-or-t`** Name a word ending in a consonant (not -म्) — दिक्* · महान्* · बलवान्* · बुद्धिमान्* · भवान्* · तत्* · एतत्* · किञ्चित्* · सम्यक्* · शरत्* · विद्युत्* · कियान्* · कस्मात्* · पश्चात्* · कदाचित्* · वणिक्* · यत्* · श्रीमन्* · चेत्* · जगत्*
- **`shape:ends-aka`** Name a word ending in -कः — काकः* · कृषकः* · चषकः* · शुकः* · शिक्षकः* · सैनिकः* · आरक्षकः* · बालकः* · गायकः* · भल्लूकः* · लेखकः* · कन्दुकः* · शुनकः* · मूषकः* · शशकः* · मण्डूकः* · धनिकः* · अधिकः* · जनकः* · अध्यापकः*
- **`shape:ends-ana`** Name a neuter word ending in -नम् — यानम्* · स्थानम्* · भोजनम्* · अन्नम्* · कारयानम्* · दिनम्* · दूरदर्शनम्* · लोकयानम्* · वातायनम्* · रेलयानम्* · सोपानम्* · विमानम्* · भवनम्* · धनम्* · वनम्* · वादनम्* · जन्मदिनम्* · मिष्टान्नम्* · उद्यानम्* · ओदनम्*

## C. Every member of the verb class prompts (read in full on 16 Dec)

- **`verb:motion`** — गच्छति* · चलति* · धावति* · पतति* · आगच्छति* · प्रविशति* · उत्तिष्ठति* · नृत्यति* · कम्पते* · तरति* · अटति* · कूर्दते* · भ्रमति* · चरति* · याति* · विशति* · निर्गच्छति* · अनुगच्छति* · उपगच्छति* · प्रत्यागच्छति* · समागच्छति* · विहरति* · आरोहति* · अवरोहति* · उत्पतति* · निपतति* · आयाति* · अनुधावति* · अवतरति* · उत्तरति* · त्वरते* · रोहति* · वहति* · वहते* · क्रामति* · एति* · पद्यते* · उद्गच्छति* · आविशति* · विचरति* · सञ्चरति* · अतिक्रामति* · निर्याति* · प्रयाति* · प्रधावति* · सन्तरति* · प्रवहति* · प्रचलति* · विचलति* · आक्रामति* · आपतति* · निवर्तते* · प्रवसति* · ऋच्छति · उपपद्यते · सम्पद्यते · उपधावति · प्रपद्यते · आपद्यते · द्रवति · व्रजति · स्रवति · वाति · च्यवते · क्रमते · ईयते · अपक्रामति · सर्पति · इयर्ति · उपसर्पति · प्रच्यवते · संसरति · निगच्छति · प्रक्रामति · अभ्यारोहति · निष्क्रामति · उत्क्रामति · प्लवते · अभिपद्यते · पातयति · प्रसर्पति · संविशति · प्ररोहति · विनिवर्तते · अधिरोहति · अभिगच्छति · निष्पद्यते · अवक्रामति · विपद्यते · अनुसञ्चरति · अनुप्रविशति · आवहति · विसर्पति · धावते · प्रवाति · सरति · विक्रमते · अपसर्पति · अभिवहति · आक्रमते · प्रसरति · अतिवहति · अभिधावति · निःसरति · परिक्रामति · प्रतिनिवर्तते · अभिप्रयाति · अभिप्रवहति · अवपद्यते · परिसर्पति · नक्षति · परिधावति · रिणाति · विधावति · संरोहति · अनुवाति · निपद्यते · ह्वलति · परापतति · स्खलति · अधिक्रामति · जिहीते · प्रपतति · प्राजति · व्यापद्यते · अतिसर्पति · उपावरोहति · परिप्लवते · परिभ्रमति · प्रकम्पते · प्रक्रमते · प्रव्रजति · अजति · अञ्चति · अनुप्रतिपद्यते · अपिगच्छति · अभिद्रवति · अभिप्रतिपद्यते · अवधावति · अवसर्पति · आद्रवति · आव्रजति · उद्वहते · निस्तरति · परिगच्छति · प्रद्रवति · प्रस्रवति · विजिहीते · समारोहति · समाविशति · अतिपद्यते · अनुक्रामति · अनुव्रजति · अनुसर्पति · अपिपद्यते · अभिपतति · अभ्यागच्छति · आवहते · इङ्गति · ईर्ते · उत्सर्पति · उद्द्रवति · उपक्रमते · उपद्रवति · निपातयति · निर्वाति · प्रतिष्ठते · विनिर्याति · विवाति · सम्प्रतिपद्यते · अतिपातयति · अपगच्छति · अपपद्यते · अपिपातयति · अभिनिवर्तते · अभिसरति · अभिसर्पति · अयते · आस्रवति · उत्प्लवते · क्राम्यति · पातयते · विप्लवते · विरोहति · विह्वलति · संनिवर्तते · समुत्पद्यते · सम्प्रयाति · सम्प्लवते · अतिक्राम्यति · अतितरति · अतिरोहति · अतिस्रवति · अनुक्रमते · अनुसरति · अपवाति · अपिवहति · अभिक्रामति · अभिनिर्याति · अभिरोहति · आवाति · उच्चलति · उत्कम्पते · उपनिपतति · उपप्रयाति · निरिणाति · परिनृत्यति · परिवहति · परिव्रजति · परिस्रवति · प्रतिगच्छति · प्रतिनिर्याति · प्रपातयति · प्रस्खलति · विकम्पते · विक्रामति · विगच्छति · विप्रतिपद्यते · विस्रवति · समुत्तरति · समुत्पतति · सम्प्रचलति · लङ्घयति · डयते
- **`verb:speaking`** — वदति* · पठति* · गायति* · पृच्छति* · कथयति* · कथयते* · भाषते* · याचति* · याचते* · क्रन्दति* · गर्जति* · ह्वयति* · ह्वयते* · जपति* · कूजति* · प्रतिवदति* · आह्वयति* · प्रशंसति* · अनुवदति* · आदिशति* · उपदिशति* · निन्दति* · पाठयति* · वन्दते* · शंसति* · ब्रवीति* · ब्रूते* · स्तुते* · स्तौति* · वर्णयति* · वर्णयते* · व्याहरति* · अभिदधाति* · घोषयति* · घोषयते* · निर्दिशति* · रोदिति* · शास्ति* · सन्दिशति* · सान्त्वयति* · सान्त्वयते* · वाचयति · वक्ति · उद्गायति · आचष्टे · व्याचष्टे · अभिवदति · उपह्वयते · प्रस्तौति · अनुशंसति · प्रतिगृणाति · चष्टे · आह्वयते · ईट्टे · परिपृच्छति · अनुवाचयति · अभिव्याहरति · उपवदति · कीर्तयति · अतिशंसति · अभिभाषते · उपब्रूते · संशंसति · जल्पति · विचष्टे · गृणाति · विलपति · विवक्ति · शपति · उपस्तौति · प्रत्याह्वयते · रौति · अतिवदति · अभिचष्टे · आयाचते · उच्चरति · विरौति · संवर्णयति · अभिगायति · नदति · अनुब्रूते · अभिगृणाति · धमति · परिगायति · स्वरति · अतिस्वरति · अनुपृच्छति · अनुभाषते · अनुस्तौति · अपवदति · आजपति · क्रोशति · प्रभाषते · प्रलपति · वाश्यते · शिङ्क्ते · अतिवाचयति · आभाषते · प्रब्रूते · प्रवदति · विनिन्दति · अनुगायति · अभिक्रन्दति · अभिनिगदति · उद्वदति · कासते · कीर्तयते · परिकीर्तयति · परिपठति · प्रतिगर्जति · प्रतिजपति · प्ररोदिति · रटति · विपृच्छति · समाह्वयति · सम्भाषते · अधिवदति · अभ्याह्वयते · आक्रोशति · आगायति · आलपति · उपजपति · उपवर्णयति · ध्वनति · ध्वनयति · नर्दति · निर्वदति · प्रतिवक्ति · प्रत्याचष्टे · प्रब्रवीति · रम्बते · विगायति · संनदति · संलपति · संवदति · समाह्वयते · हेषते · निगदति · भणति · लपति · आह · गदति · स्तवीति
- **`verb:eating`** — खादति* · पिबति* · भक्षयति* · भक्षयते* · चरति* · अत्ति* · भुङ्क्ते* · अश्नाति* · प्राश्नाति · ग्रसते · पीयते · गिरति · धयति · उपभुङ्क्ते · स्वदते · उद्गिरति · निर्लेढि · परिभुङ्क्ते · सम्भक्षयति · आस्वादयति · उपाश्नाति · गिलति · लेढि · अवलेढि · रसयति · निगिरति · निष्पिबति · भक्षति · चूषति · चर्वति · जेमति
- **`verb:knowing`** — पश्यति* · स्मरति* · शृणोति* · जानाति* · चिन्तयति* · चिन्तयते* · अवगच्छति* · विस्मरति* · ईक्षते* · शिक्षते* · ध्यायति* · मन्यते* · अवलोकयति* · परीक्षते* · निरीक्षते* · अनुभवति* · जिघ्रति* · बोधति* · वेत्ति* · बुध्यते* · लोकयति* · लोकयते* · विलोकयति* · विचिन्तयति* · समीक्षते* · अवेक्षते* · विजानाति* · अवबुध्यते* · अधिगच्छति* · आलोकयति* · निश्चिनोति* · संलक्षयति · अधीते · अनुपश्यति · प्रजानाति · अभिजानाति · प्रेक्षते · जानीते · अभिमन्यते · लक्षयति · वीक्षते · प्रपश्यति · मनुते · प्रतिबुध्यते · अध्येति · उपलभते · विपश्यति · प्रतिजानीते · उदीक्षते · चेतति · अभिजिघ्रति · अभिवीक्षते · अनुवीक्षते · अवजिघ्रति · अवधारयति · विबुध्यते · सम्पश्यति · उपजिघ्रति · परिपश्यति · प्रतिशृणोति · विजानीते · अभिप्रेक्षते · आध्यायति · प्रतिजानाति · विचारयति · अतिमन्यते · अनुबुध्यते · उपपरीक्षते · उपलक्षयति · प्रतिसमीक्षते · प्रत्यभिजानाति · संलक्षयते · अनुविन्दते · अनुस्मरति · अपस्मरति · उत्प्रेक्षते · उपाधिगच्छति · प्रतिपश्यति · लक्षयते · अनुजानीते · अनुविन्दति · अभिपश्यति · आजानाति · उद्वीक्षते · उपशृणोति · उपस्मरति · निर्जानाति · परापश्यति · संविन्दते · संशृणोति · सम्बुध्यते · सम्मन्यते · निभालयति · आकर्णयति
- **`verb:giving`** — ददाति* · नयति* · नयते* · दत्ते* · क्रीणाति* · क्रीणीते* · आनयति* · स्वीकरोति* · विक्रीणीते* · हरति* · हरते* · लभते* · गृह्णाति* · गृह्णीते* · चोरयति* · चोरयते* · आहरति* · अपहरति* · प्राप्नोति* · प्रयच्छति* · प्रेषयति* · जुहोति* · आप्नोति* · विन्दति* · विन्दते* · उपहरति* · आदत्ते* · प्रददाति* · अधिगच्छति* · अपनयति* · अर्जयति* · अर्जयते* · चिनुते* · चिनोति* · परिवेषयति* · बिभर्ति* · बिभृते* · यच्छति* · वितरति* · प्रतिगृह्णाति · अवाप्नोति · आलभते · सम्भरति · परिगृह्णाति · अभिजुहोति · निनयति · अवनयति · नियच्छति · सम्प्रयच्छति · उद्यच्छति · अर्पयति · परिददाति · उद्गृह्णाति · अनुगृह्णाति · मुष्णाति · संहरते · उपादत्ते · निष्क्रीणाति · अभिगृह्णाति · उपयच्छति · निगृह्णाति · प्रतिहरति · उपजुहोति · विगृह्णाति · आवहति · भरति · उपनयति · सनोति · आददते · उत्प्रयच्छति · उपाप्नोति · प्रगृह्णाति · विचिनोति · अनुप्रयच्छति · अपादत्ते · अभिवहति · अतिवहति · संनयति · समानयति · आचिनोति · प्रत्यानयति · विनयति · समादत्ते · उपगृह्णाति · निर्हरति · परिगृह्णीते · व्यानयति · समानयते · अवगृह्णाति · आयाचते · उपनयते · निष्क्रीणीते · अतिहरति · अपिनयति · प्रतिलभते · अतिनयति · अवहरति · आजुहोति · आददाति · दाशति · परिक्रीणाति · सम्प्राप्नोति · अभिनयति · उद्वहते · प्रदत्ते · विक्रीणाति · अतिप्रयच्छति · अभ्यायच्छति · आवहते · आहरते · उपचिनोति · प्रतिददाति · प्रत्याहरति · वनोति · अनुविन्दते · आयच्छति · उपाधिगच्छति · निर्गृह्णाति · परिक्रीणीते · परिचिनोति · परिहरते · प्रतिजुहोति · प्रतिनयति · राति · संयच्छति · समाहरति · अनुददाति · अनुविन्दति · अपगृह्णाति · अपनयते · अपयच्छति · अपिवहति · अवहरते · आनयते · उपप्रतिगृह्णाति · उपाहरति · निर्मुष्णाति · परिदत्ते · परिवहति · प्रचिनोति · प्रतिगृह्णीते · प्रतिहरते · प्रत्यादत्ते · व्याददाति · व्याहरते · संविन्दते · समर्पयति
- **`verb:feeling`** — इच्छति* · मोदते* · रमते* · नन्दति* · तुष्यति* · कुप्यति* · क्रुध्यति* · लज्जते* · प्रसीदति* · क्षमते* · रोचते* · शङ्कते* · सन्तुष्यति* · सहते* · शोचति* · रोदिति* · बिभेति* · तृप्यति* · हृष्यति* · स्निह्यति* · खिद्यते* · अवसीदति* · काङ्क्षति* · द्विष्टे* · द्वेष्टि* · मुह्यति* · लुभ्यति* · वाञ्छति* · विषीदति* · शाम्यति* · सीदति* · स्पृहयति* · स्पृहयते* · कामयते · उत्सहते · प्रशाम्यति · व्यथते · उद्विजते · उपशाम्यति · प्रकुप्यति · प्रीयते · रज्यते · विरज्यते · अनुमोदते · दूयते · आकाङ्क्षति · प्रमोदते · जुषते · रज्यति · अनुशोचति · ग्लायति · दयते · विमुह्यति · अभिवाञ्छति · विदयते · विलपति · प्रतिनन्दति · अनुरज्यते · परितुष्यति · प्रमाद्यति · माद्यति · प्रहृष्यति · प्रकम्पते · अभिकाङ्क्षति · असूयति · उत्त्रस्यति · त्रस्यति · प्रसहते · मदति · अनुकम्पते · अभिक्रन्दति · अभिरमते · अभिशोचति · अवदयते · उपहसति · त्रसति · परिशङ्कते · प्रकाङ्क्षति · प्रद्वेष्टि · प्रमुह्यति · प्ररोदिति · प्रव्यथते · प्रहसति · सम्प्रसीदति · अतिशङ्कते · अनुप्रसीदति · उत्कम्पते · निरमते · परिहृष्यति · प्रदूयते · विकम्पते · विमाद्यति · विरज्यति · संरज्यते · समुत्सहते · सम्मुह्यति · ईर्ष्यति
- **`verb:shining`** — भाति · शोभते* · ज्वलति* · प्रकाशते* · काशते* · दीप्यते* · प्रतिभाति · विभाति · आभाति · विराजते · भासते · राजते · विराजति · राजति · भ्राजते · अवभासते · विद्योतते · चकास्ति · अवभाति · इन्द्धे · द्योतते · विभ्राजते · सम्प्रकाशते · प्रज्वलति · अतिभाति · उज्ज्वलति · अनुभाति · प्रदीप्यते · प्रभाति · प्रभासते · परिशुम्भति · शुम्भति · समाभाति · अभिभाति · अभिशोभते · आभासते · इन्धे · उद्दीप्यते · परिदीप्यते · प्रतिभासते · संराजति
- **`verb:staying`** — वसति* · तिष्ठति* · उपविशति* · निवसति* · विश्राम्यति* · सीदति* · आस्ते* · शेते* · स्वपिति* · निषीदति* · प्रतितिष्ठति · प्रतिवसति · उपतिष्ठति · अवतिष्ठति · अधिवसति · आतिष्ठति · आवसति · अधिशेते · अनुशेते · क्षियति · प्रस्वपिति · संवसति · परिशेते · सम्प्रतीक्षते

## D. Override table (`build/overrides.json`)

| prompt | word | action | reason |
|---|---|---|---|
| `kind:tree` | लता | drop | लता is the ordinary word for a creeper; the Amarakośa lists it once as a name of the priyaṅgu tree, which would let 'creeper' pass as a tree |
| `kind:plant` | लता | rarity 150 | everyday word, counts under the umbrella prompt |
| `kind:reptile-or-insect` | गजः | drop | the UoH row files गज under the head नागाः (nāga = elephant); the class 'reptile' belongs to नाग, not to गज |
| `kind:reptile-or-insect` | कोकिलः | drop | Monier-Williams knows कोकिल as a snake and an insect only from lexicons; every learner means the cuckoo |
| `kind:animal` | कोकिलः | drop | DCS sense 'a kind of mouse'; a bird to every learner |
| `lore:vanara-or-rakshasa` | कुन्ती | drop | Monier-Williams lists a Rākṣasī of this name; every reader means the mother of the Pāṇḍavas |
| `syn:snake` | हरिः | rarity 930 | a nānārtha sense of हरि; the word is Viṣṇu to every learner |
| `lore:deity` | देवः | drop | the word for a god is not the name of a god; it is accepted under syn:god |
| `verb:motion` | खेलति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | कृणोति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | कलयति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | कलयते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | इष्यति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | एषते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | ईषते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | वेनति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | सज्जते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | जरति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | वञ्चति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | चयते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | पयते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | हिनोति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | अचते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | घट्टयति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | घट्टते | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:motion` | वेति | drop | read of all members: the Dhātupāṭha files the root under 'going', but the form is read in another sense (plays, counts, wishes, clings, cheats, stirs ...) or is too doubtful to accept as a motion verb |
| `verb:speaking` | मार्जयते | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | मार्जयति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | मर्चयति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | जिगाति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | ह्रसति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | शुम्भति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:speaking` | स्त्यायति | drop | read of all members: filed under 'sound' in the Dhātupāṭha, but the form is read as wipes, goes, grows short, shines, thickens |
| `verb:giving` | याति | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:giving` | दयते | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:giving` | गर्हते | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:giving` | ग्लहते | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:giving` | ग्रसति | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:giving` | परिणयति | drop | read of all members: याति is read as 'goes' (moved to verb:motion); the others are read as pities, blames, gambles, swallows, marries |
| `verb:feeling` | स्पृणोति | drop | read of all members: not read as a feeling (protects / satisfies someone) |
| `verb:feeling` | तर्पयते | drop | read of all members: not read as a feeling (protects / satisfies someone) |
| `verb:eating` | गलति | drop | read of all members: गलति is read as 'drips' |
| `kind:trade-or-craft` | कार्यम् | drop | the platform files कार्यम् (work) under professions; it is not a worker |
| `kind:ornament` | मालाकारः | drop | a garland-maker is a person, not an ornament |
| `verb:feeling` | म्लायति | drop | read of all members: read as withers |
| `*` | कौलटिनेयः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | पारस्त्रैणेयः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | बान्धकिनेयः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | महाशूद्री | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | कौलटेयः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | कौलटेरः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | बान्धकेयः | nojewel | correct but not a word to hold up as the prize answer in a learners' game |
| `*` | हालाहलः | nojewel | first of all the name of a poison; the lizard sense is a lexicon sense |
| `syn:yama-kubera-varuna` | पुण्यम् | drop | artefact: the UoH file splits the verse so that पुण्यम् (merit) falls into the group of Kubera |
| `kind:body-part` | पयोधरः | drop | a woman's breast in this prompt (R5); kept under cloud — verification review 16 Dec (review-sa-verify.md) |
| `kind:bird` | अजिनपत्रा | drop | not a bird: a bat; the sea; Viṣṇu; mist — verification review 16 Dec (review-sa-verify.md) |
| `kind:bird` | रत्ननिधिः | drop | not a bird: a bat; the sea; Viṣṇu; mist — verification review 16 Dec (review-sa-verify.md) |
| `kind:bird` | पुण्डरीकाक्षः | drop | not a bird: a bat; the sea; Viṣṇu; mist — verification review 16 Dec (review-sa-verify.md) |
| `kind:bird` | कुही | drop | not a bird: a bat; the sea; Viṣṇu; mist — verification review 16 Dec (review-sa-verify.md) |
| `kind:produce` | धर्मपत्तनम् | drop | the city Śrāvastī (MW), not produce — verification review 16 Dec (review-sa-verify.md) |
| `kind:tree` | बालतनयः | drop | MW "a young son", not a tree — verification review 16 Dec (review-sa-verify.md) |
| `kind:plant-part` | मातुलपुत्रकः | drop | MW "a maternal uncle's son" — verification review 16 Dec (review-sa-verify.md) |
| `syn:ganesha` | गजदन्तः | drop | MW "an elephant's tusk, ivory", not a name of Gaṇeśa — verification review 16 Dec (review-sa-verify.md) |
| `kind:clothing` | ध्वजः | drop | a flag; a colour/letter — not clothing — verification review 16 Dec (review-sa-verify.md) |
| `kind:clothing` | वर्णः | drop | a flag; a colour/letter — not clothing — verification review 16 Dec (review-sa-verify.md) |
| `kind:ornament` | हस्तः | drop | keśa-hasta (a mass of hair); the hand is no ornament — verification review 16 Dec (review-sa-verify.md) |
| `kind:land` | चूर्णम् | drop | powder — verification review 16 Dec (review-sa-verify.md) |
| `kind:weapon` | कवचम् | drop | armour, not a weapon — verification review 16 Dec (review-sa-verify.md) |
| `lore:apsaras` | अहल्या | drop | Gautama's wife; MW's apsaras of this name is a lexicographers' namesake — verification review 16 Dec (review-sa-verify.md) |
| `verb:giving` | आददाति | drop | ā-dā is Ātmanepada (1.3.20; आदत्ते is the form); bhṛ "bears"; vanu "asks" — verification review 16 Dec (review-sa-verify.md) |
| `verb:giving` | बिभर्ति | drop | ā-dā is Ātmanepada (1.3.20; आदत्ते is the form); bhṛ "bears"; vanu "asks" — verification review 16 Dec (review-sa-verify.md) |
| `verb:giving` | बिभृते | drop | ā-dā is Ātmanepada (1.3.20; आदत्ते is the form); bhṛ "bears"; vanu "asks" — verification review 16 Dec (review-sa-verify.md) |
| `verb:giving` | वनुते | drop | ā-dā is Ātmanepada (1.3.20; आदत्ते is the form); bhṛ "bears"; vanu "asks" — verification review 16 Dec (review-sa-verify.md) |
| `verb:feeling` | सीदति | drop | "sits", not a feeling — verification review 16 Dec (review-sa-verify.md) |
| `verb:speaking` | पाठयति | drop | teaches / salutes / rules — not speaking or sound as a class — verification review 16 Dec (review-sa-verify.md) |
| `verb:speaking` | वन्दते | drop | teaches / salutes / rules — not speaking or sound as a class — verification review 16 Dec (review-sa-verify.md) |
| `verb:speaking` | शास्ति | drop | teaches / salutes / rules — not speaking or sound as a class — verification review 16 Dec (review-sa-verify.md) |
| `kind:direction` | ईशानी | drop | MW only "silk-cotton tree, L."; the north-east is ऐशानी — verification review 16 Dec (review-sa-verify.md) |
| `kind:instrument` | मञ्जीरम् | drop | an anklet — verification review 16 Dec (review-sa-verify.md) |
| `kind:colour` | नारङ्गः | drop | the orange tree — verification review 16 Dec (review-sa-verify.md) |
| `kind:fragrance` | गोरोचना | drop | a pigment — verification review 16 Dec (review-sa-verify.md) |
| `lore:astra` | हलः | drop | a plough, not a divine weapon — verification review 16 Dec (review-sa-verify.md) |
| `kind:time` | प्रोष्ठपदः | drop | a nakṣatra; the month is प्रौष्ठपदः or भाद्रपदः — verification review 16 Dec (review-sa-verify.md) |
| `lore:month-or-season` | प्रोष्ठपदः | drop | a nakṣatra; the month is प्रौष्ठपदः or भाद्रपदः — verification review 16 Dec (review-sa-verify.md) |
| `kind:priest-or-scholar` | ब्रह्मचारी | drop | a student — verification review 16 Dec (review-sa-verify.md) |
| `syn:sacrifice` | विसर्गः | drop | giving (AK 2.7.29-30) — verification review 16 Dec (review-sa-verify.md) |
| `syn:sacrifice` | अपवर्जनम् | drop | giving (AK 2.7.29-30) — verification review 16 Dec (review-sa-verify.md) |
| `syn:eye` | सुशाकः | drop | Śabdakalpadruma only; on the doubt list — verification review 16 Dec (review-sa-verify.md) |
| `syn:sun` | खद्योतः | drop | a firefly — verification review 16 Dec (review-sa-verify.md) |
| `syn:earth` | ज्या | drop | a bowstring; an abyss; a water-jar — verification review 16 Dec (review-sa-verify.md) |
| `syn:earth` | ऋबीसम् | drop | a bowstring; an abyss; a water-jar — verification review 16 Dec (review-sa-verify.md) |
| `syn:earth` | निनाह्यः | drop | a bowstring; an abyss; a water-jar — verification review 16 Dec (review-sa-verify.md) |
| `syn:horse` | गन्धर्वः | drop | a celestial musician first — verification review 16 Dec (review-sa-verify.md) |
| `syn:bird` | वाजी | drop | a horse first — verification review 16 Dec (review-sa-verify.md) |
| `syn:arrow` | खगः | drop | a bird first — verification review 16 Dec (review-sa-verify.md) |
| `kind:reptile-or-insect` | शेषः | drop | a proper name (the serpent Śeṣa) — verification review 16 Dec (review-sa-verify.md) |
| `lore:naga` | कद्रूः | drop | the mother of the nāgas, not a nāga — verification review 16 Dec (review-sa-verify.md) |
| `lore:river` | कुल्या | drop | a canal; a braid; fame; a flood — verification review 16 Dec (review-sa-verify.md) |
| `lore:river` | वेणी | drop | a canal; a braid; fame; a flood — verification review 16 Dec (review-sa-verify.md) |
| `lore:river` | ख्यातिः | drop | a canal; a braid; fame; a flood — verification review 16 Dec (review-sa-verify.md) |
| `lore:river` | पूरः | drop | a canal; a braid; fame; a flood — verification review 16 Dec (review-sa-verify.md) |
| `lore:deity` | स्वरः | drop | sound; sound; liquor; afterbirth; laughter — verification review 16 Dec (review-sa-verify.md) |
| `lore:deity` | घोषः | drop | sound; sound; liquor; afterbirth; laughter — verification review 16 Dec (review-sa-verify.md) |
| `lore:deity` | मदिरा | drop | sound; sound; liquor; afterbirth; laughter — verification review 16 Dec (review-sa-verify.md) |
| `lore:deity` | अवरा | drop | sound; sound; liquor; afterbirth; laughter — verification review 16 Dec (review-sa-verify.md) |
| `lore:deity` | प्रहासः | drop | sound; sound; liquor; afterbirth; laughter — verification review 16 Dec (review-sa-verify.md) |
| `kind:animal` | वधूः | drop | a bride; a name; "long" (DCS route) — verification review 16 Dec (review-sa-verify.md) |
| `kind:animal` | रघुः | drop | a bride; a name; "long" (DCS route) — verification review 16 Dec (review-sa-verify.md) |
| `kind:animal` | दीर्घः | drop | a bride; a name; "long" (DCS route) — verification review 16 Dec (review-sa-verify.md) |
| `kind:plant` | वायसः | drop | a crow; Venus; a club — verification review 16 Dec (review-sa-verify.md) |
| `kind:plant` | शुक्रः | drop | a crow; Venus; a club — verification review 16 Dec (review-sa-verify.md) |
| `kind:plant` | खट्वाङ्गः | drop | a crow; Venus; a club — verification review 16 Dec (review-sa-verify.md) |
| `kind:food-or-drink` | औषधम् | drop | medicine; ointments — verification review 16 Dec (review-sa-verify.md) |
| `kind:food-or-drink` | अभ्यञ्जनम् | drop | medicine; ointments — verification review 16 Dec (review-sa-verify.md) |
| `kind:food-or-drink` | म्रक्षणम् | drop | medicine; ointments — verification review 16 Dec (review-sa-verify.md) |
| `syn:water` | प्रोक्षणी | drop | a holy-water vessel; रयि is no nominative (रयिः) and not water; the sea; a night word — verification review 16 Dec (review-sa-verify.md) |
| `syn:water` | रयि | drop | a holy-water vessel; रयि is no nominative (रयिः) and not water; the sea; a night word — verification review 16 Dec (review-sa-verify.md) |
| `syn:water` | यादोनिवासः | drop | a holy-water vessel; रयि is no nominative (रयिः) and not water; the sea; a night word — verification review 16 Dec (review-sa-verify.md) |
| `syn:water` | क्षणदम् | drop | a holy-water vessel; रयि is no nominative (रयिः) and not water; the sea; a night word — verification review 16 Dec (review-sa-verify.md) |
| `syn:fire` | मारुतः | drop | wind; a Manu — verification review 16 Dec (review-sa-verify.md) |
| `syn:fire` | चाक्षुषः | drop | wind; a Manu — verification review 16 Dec (review-sa-verify.md) |
| `syn:elephant` | पुण्डरीकम् | drop | a lotus; an elephant rider — verification review 16 Dec (review-sa-verify.md) |
| `syn:elephant` | वरारोहः | drop | a lotus; an elephant rider — verification review 16 Dec (review-sa-verify.md) |
| `verb:eating` | चरति | rarity 850 | "grazes" is a secondary sense; its primary sense is motion — verification review 16 Dec (review-sa-verify.md) |
| `*` | सूरसूतः | nojewel | Aruṇa, a proper name — verification review 16 Dec (review-sa-verify.md) |
| `*` | प्रम्लोचन्ती | nojewel | a variant; प्रम्लोचा is the usual name — verification review 16 Dec (review-sa-verify.md) |
| `kind:bird` | जतुका | drop | a bat, not a bird — verification review probe |
| `lore:ramayana-character` | शकुनिः | drop | Śakuni belongs to the Mahābhārata; a namesake in the Rāmāyaṇa list — verification probe |
| `lore:janapada` | देशान्तरम् | drop | "another country", not the name of a kingdom (Vācaspatyam देशभेदे row) (round 5) |
| `lore:naraka` | घनवातः | drop | a layer of the Jaina cosmos that envelops the hells, not a hell of the Purāṇas (round 5) |
| `lore:naraka` | घनोदधिः | drop | a layer of the Jaina cosmos (a sea of dense water), not a hell of the Purāṇas (round 5) |
| `lore:naraka` | तनुवातः | drop | a Jaina hell-layer of rarefied air, not a hell of the Purāṇas (round 5) |
| `lore:naraka` | तमप्रभः | drop | a Jaina hell (= तमःप्रभा), not one of the Purāṇas (round 5) |
| `lore:naraka` | महातमःप्रभा | drop | a Jaina hell, not one of the Purāṇas (round 5) |
| `lore:naraka` | नभःस्थितः | drop | a hell known to lexicographers only (MW "L."); its first sense is "standing in the sky" (round 5) |
| `lore:king` | चाणूरः | drop | Kaṃsa's wrestler, not a king (round 5) |
| `syn:charioteer` | रोमहर्षणः | drop | the bard Romaharṣaṇa, a sūta by birth: a name, not a word for a charioteer (round 5) |
| `syn:charioteer` | लोमहर्षणः | drop | the bard Lomaharṣaṇa, a sūta by birth: a name, not a word for a charioteer (round 5) |
| `lore:king` | कुवलयापीडः | drop | in the corpus (Harivaṃśa, Viṣṇupurāṇa) the Daitya-elephant of Kaṃsa; the prince is a late Kashmir name (round 5) |
| `lore:asura` | वीरसेनः | drop | in the Mahābhārata Nala's father, a king; the Dānava is a late Kathāsaritsāgara name (round 5) |
| `kind:grain` | गालोड्यम् | drop | the seed of the lotus, not a grain or a pulse (round 5) |
| `kind:drink` | सरलद्रवः | drop | pine resin (turpentine), not a drink (round 5) |
| `syn:strength` | सामवैर्यम् | nojewel | MW marks the sense as doubtful ("the strength (?) of the Sāman") (round 5) |
| `syn:bed-or-seat` | आसना | nojewel | its first sense is "stay, abiding"; a seat only in the Amarakośa row (round 5) |
| `kind:fruit` | नैयग्रोधम् | nojewel | first of all an adjective ("of the banyan") (round 5) |
| `kind:poison` | शौक्लिकेयः | nojewel | MW: "prob. w.r. for śaulkikeya" (round 5) |
| `syn:son` | पुत्रदारम् | drop | a dvandva, "son and wife"; MW's first sense begins with the word son (round 5) |
| `lore:aditya-vasu-rudra` | आपः | drop | the Vasu Āpa (आप m.) is spelt like आपः "the waters" (plural only, an answer of syn:water): one spelling, two answers that read alike (round 5) |
| `syn:actor` | नर्तनम् | drop | MW: "dancing, acting", the art and not the actor (the masculine नर्तनः is the dancer) (round 5) |
| `syn:hand-or-foot` | चरित्रः | nojewel | MW gives the masculine of caritra "foot" as rare ("rarely m."); readers know चरित्रम् as behaviour (round 5) |
| `syn:head-or-hair` | वराङ्गः | drop | MW: "the head" and "the female pudenda" (वराङ्गम् is in sensitive-extra.json); now in curated/sensitive.json and out of every card, syn:elephant too (16 Dec) |
| `kind:domestic-animal` | दीर्घरतः | drop | MW: "long in copulation", a dog: an erotic kenning (sensitive rule 1); now in curated/sensitive.json and out of every card, syn:dog-or-jackal and kind:animal too (16 Dec) |
| `syn:actor` | जायानुजीवी | drop | MW: also "the husband of a harlot" (sensitive rule 5); a secondary-sense answer only (round 5) |
| `syn:strength` | वर्चस्कः | drop | Amarakośa 2.6.68 lists वर्चस्कम् among the words for excrement (sensitive rule 7) (round 5) |
| `syn:strength` | वर्चस्कम् | drop | Amarakośa 2.6.68 lists वर्चस्कम् among the words for excrement (sensitive rule 7) (round 5) |
| `lore:yajna` | गर्भाधानम् | drop | the conception rite (sensitive rule 1, a cautious reading for a teenage game; the curator may restore it) (round 5) |
| `lore:rakshasa` | भीमरथः | drop | P0-2: the rākṣasa Bhīmaratha is Garuḍa-Purāṇa only; in the Mahābhārata he is a son of Dhṛtarāṣṭra (round 6, review-sa-v3) |
| `lore:janapada` | समन्तपञ्चकम् | drop | P0-3: the Kurukṣetra tīrtha of Paraśurāma's five pools, not a kingdom (now on lore:tirtha) (round 6, review-sa-v3) |
| `syn:welfare` | क्षितिजः | drop | P0-4: MW "earth-son", the planet Mars (maṅgala) (round 6, review-sa-v3) |
| `syn:welfare` | नवार्चिः | drop | P0-4: a name of the planet Mars (round 6, review-sa-v3) |
| `syn:milk-or-honey` | मधुधातुः | drop | P0-5: pyrites ("honey-mineral"), not honey (round 6, review-sa-v3) |
| `syn:milk-or-honey` | क्षौद्रधातुः | drop | P0-5: pyrites, not honey (round 6, review-sa-v3) |
| `syn:milk-or-honey` | ताप्यकम् | drop | P0-5: pyrites, not honey (round 6, review-sa-v3) |
| `syn:milk-or-honey` | धातुमाक्षिकम् | drop | P0-5: pyrites, not honey (round 6, review-sa-v3) |
| `syn:milk-or-honey` | पीतमाक्षिकम् | drop | P0-5: pyrites, not honey (round 6, review-sa-v3) |
| `kind:drink` | पायसः | drop | P0-6: turpentine, the resin of the sarala pine (AK 2.6.128-129), not a drink (round 6, review-sa-v3) |
| `kind:drink` | श्रीवेष्टः | drop | P0-6: turpentine, not a drink (round 6, review-sa-v3) |
| `kind:drink` | श्रीवासः | drop | P0-6: turpentine, not a drink (round 6, review-sa-v3) |
| `kind:drink` | वृकधूपः | drop | P0-6: turpentine, not a drink (round 6, review-sa-v3) |
| `kind:food-or-drink` | पायसः | drop | P0-6: turpentine (a regression of review-sa-kind), not food or drink (round 6, review-sa-v3) |
| `kind:food-or-drink` | श्रीवेष्टः | drop | P0-6: turpentine, not food or drink (round 6, review-sa-v3) |
| `kind:food-or-drink` | श्रीवासः | drop | P0-6: turpentine, not food or drink (round 6, review-sa-v3) |
| `kind:food-or-drink` | वृकधूपः | drop | P0-6: turpentine, not food or drink (round 6, review-sa-v3) |
| `syn:love` | उद्ध्वंसनम् | drop | P0-7: MW "affection (of the throat)", a disease (round 6, review-sa-v3) |
| `syn:fisherman` | भिक्षुसङ्घाटी | drop | P0-8: a mendicant's ragged robe (round 6, review-sa-v3) |
| `syn:merchant-or-farmer` | सेवनी | drop | P0-9: a needle, a seam, a suture (round 6, review-sa-v3) |
| `syn:teacher-or-pupil` | सिद्धियोगः | drop | P0-10: use of magic; an auspicious conjunction (round 6, review-sa-v3) |
| `syn:stone-or-gem` | श्लेष्माश्मरी | drop | P0-11: a urinary calculus (a disease) (round 6, review-sa-v3) |
| `syn:gift` | सधस्थम् | drop | P0-12: MW "place of meeting, abode"; no gift sense (round 6, review-sa-v3) |
| `syn:strength` | शाकम् | drop | P0-13: the neuter is "vegetable" (kind:vegetable); "power" is the Vedic masculine only (round 6, review-sa-v3) |
| `syn:strength` | शाकः | drop | P0-13: Vedic only; its main senses are teak and the Śakas (round 6, review-sa-v3) |
| `lore:asura` | हिरण्यपुरम् | drop | P0-14: a city of the asuras, not an asura (round 6, review-sa-v3) |
| `lore:metre` | शर्करी | drop | P0-15: a misspelling of शक्वरी (MW: "wrongly written śarkarī"); शर्करी is sugar, gravel (round 6, review-sa-v3) |
| `kind:deer` | शशः | drop | P0-16: a hare, not a deer (round 6, review-sa-v3) |
| `kind:deer` | गवयः | drop | P0-16: the gayal, not a deer (round 6, review-sa-v3) |
| `kind:deer` | चमरः | drop | P0-16: the yak, not a deer (round 6, review-sa-v3) |
| `kind:deer` | शरभः | drop | P0-16: the mythical eight-legged beast, not a deer (round 6, review-sa-v3) |
| `kind:deer` | रामः | drop | P0-16: AK 2.5.11 lists beast kinds ("wild animal" sense of mṛga), not deer (round 6, review-sa-v3) |
| `kind:deer` | गन्धर्वः | drop | P0-16: AK 2.5.11 beast kinds, not a deer (round 6, review-sa-v3) |
| `kind:deer` | कमलः | drop | P0-16: AK 2.5.11 beast kinds, not a deer (round 6, review-sa-v3) |
| `kind:deer` | विशालः | drop | P0-16: AK 2.5.11 beast kinds, not a deer (round 6, review-sa-v3) |
| `kind:vessel` | कृत्तिः | drop | P0-17: a misparse of AK 2.9.33 ("kutū is an oil flask of leather"); कृत्ति is "hide" (round 6, review-sa-v3) |
| `lore:king` | दत्तः | drop | P1-3: MW has only a short form of names in -datta, no king (round 6, review-sa-v3) |
| `lore:king` | कोलाहलः | drop | P1-3: in the Mahābhārata (1.57) Kolāhala is a mountain (round 6, review-sa-v3) |
| `lore:king` | माणिभद्रः | drop | P1-3: a Yakṣa prince, not a king of legend (round 6, review-sa-v3) |
| `lore:king` | अकम्पनः | drop | P1-3: in the Rāmāyaṇa a rākṣasa (now on lore:rakshasa) (round 6, review-sa-v3) |
| `lore:king` | विपुलः | drop | P1-3: main sense "large" (round 6, review-sa-v3) |
| `lore:epic-city` | गङ्गाद्वारम् | drop | P1-11: a tīrtha, not a city (an easy answer of lore:tirtha) (round 6, review-sa-v3) |
| `lore:janapada` | रोमकपत्तनम् | drop | P1-19: Rome, not a janapada (round 6, review-sa-v3) |
| `lore:janapada` | श्रीरङ्गपत्तनम् | drop | P1-19: a later town, not a janapada (round 6, review-sa-v3) |
| `lore:janapada` | चीनः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | यवनः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | शकः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | हूणः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | तुषारः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | तुखारः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | तर्जिकः | drop | P1-19: a foreign people, not a kingdom of ancient India (round 6, review-sa-v3) |
| `lore:janapada` | कौशाम्बी | drop | P1-19: a city, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | तक्षशिला | drop | P1-19: a city, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | नागपुरम् | drop | P1-19: a city, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | त्रिपुरी | drop | P1-19: a city, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | अहिच्छत्रः | drop | P1-19: a city, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | आर्यावर्तः | drop | P1-19: a region, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | ब्रह्मावर्तः | drop | P1-19: a region, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | मध्यदेशः | drop | P1-19: a region, not a kingdom (round 6, review-sa-v3) |
| `lore:janapada` | अश्वत्थः | drop | P1-19: the fig tree; the people sense is VarBṛS, not the Mahābhārata the reference claimed (round 6, review-sa-v3) |
| `lore:janapada` | द्रोणी | drop | P1-19: a bucket (kind:vessel); the country sense is lexicographers' only (round 6, review-sa-v3) |
| `lore:janapada` | वडबामुखः | drop | P1-19: in the Rāmāyaṇa the submarine fire (round 6, review-sa-v3) |
| `lore:janapada` | ऊमम् | drop | P1-19: a grammarians' example town (round 6, review-sa-v3) |
| `lore:janapada` | अम्बष्ठः | drop | P2-10: a country first, but also a Manu caste name (round 6, review-sa-v3) |
| `lore:asura` | चतुर्वक्त्रः | drop | P1-20: MW's first sense is Brahmā (round 6, review-sa-v3) |
| `lore:asura` | पञ्चनदः | drop | P1-20: the Punjab; in the Mahābhārata a prince of it (round 6, review-sa-v3) |
| `lore:asura` | सत्यजित् | drop | P1-20: in the Mahābhārata Drupada's brother (round 6, review-sa-v3) |
| `lore:asura` | महापार्श्वः | drop | P1-20: a rākṣasa of the Rāmāyaṇa (now on lore:rakshasa) (round 6, review-sa-v3) |
| `lore:asura` | विद्युन्माली | drop | P1-20: a rākṣasa of the Rāmāyaṇa (also on lore:rakshasa) (round 6, review-sa-v3) |
| `lore:goddess` | एका | drop | P1-21: main sense "one" (round 6, review-sa-v3) |
| `lore:goddess` | शुद्धिः | drop | P1-21: main sense "purity" (round 6, review-sa-v3) |
| `lore:goddess` | चर्चा | drop | P1-21: main sense "discussion" (the goddess sense is L.) (round 6, review-sa-v3) |
| `lore:goddess` | गीः | drop | P1-21: "speech, voice" (round 6, review-sa-v3) |
| `syn:face` | वन्दनम् | drop | P1-23: main sense worship ("= vadana, L." is the 6th sense) (round 6, review-sa-v3) |
| `syn:hand-or-foot` | चरित्रम् | drop | P1-24: main sense conduct; "foot" only in the Ṛgveda (round 6, review-sa-v3) |
| `syn:hand-or-foot` | चरित्रः | drop | P1-24: main sense conduct; "foot" only in the Ṛgveda (round 6, review-sa-v3) |
| `syn:son` | द्वितीयः | drop | P1-25: "second"; "son" is lexicographers' only (round 6, review-sa-v3) |
| `syn:praise` | नवः | drop | P1-26: "new"; "praise" is lexicographers' only (round 6, review-sa-v3) |
| `syn:welfare` | रिष्टम् | drop | P1-27: MW "injured, failed" (the opposite sense) (round 6, review-sa-v3) |
| `syn:welfare` | सुधा | drop | P1-27: nectar (round 6, review-sa-v3) |
| `syn:strength` | अभिसारः | drop | P1-28: an attack; also a lovers' rendezvous (round 6, review-sa-v3) |
| `syn:strength` | सामवैर्यम् | drop | P1-28: MW "strength (?) of the Sāman" (round 6, review-sa-v3) |
| `syn:marriage` | वटाश्वत्थविवाहः | drop | P1-29: the ritual marriage of two trees (round 6, review-sa-v3) |
| `syn:marriage` | परिवेदनम् | drop | P1-29: a younger brother marrying before the elder (an offence) (round 6, review-sa-v3) |
| `syn:birth` | रोपणम् | drop | P1-30: planting (round 6, review-sa-v3) |
| `syn:birth` | रूढिः | drop | P1-30: convention (round 6, review-sa-v3) |
| `syn:birth` | आत्मजन्मा | drop | P1-30: masculine, "a son" (round 6, review-sa-v3) |
| `syn:white` | कर्कः | drop | P1-31: main sense crab (round 6, review-sa-v3) |
| `syn:white` | श्वेतेक्षुः | drop | P1-31: the name of a plant (round 6, review-sa-v3) |
| `syn:white` | श्वेतखदिरः | drop | P1-31: the name of a plant (round 6, review-sa-v3) |
| `syn:gift` | रत्नः | drop | P1-32: a jewel (round 6, review-sa-v3) |
| `syn:gift` | रत्नम् | drop | P1-32: a jewel (an easy answer of syn:stone-or-gem) (round 6, review-sa-v3) |
| `syn:milk-or-honey` | पुंसवनम् | drop | P1-33: the saṃskāra (round 6, review-sa-v3) |
| `syn:milk-or-honey` | पित्र्यम् | drop | P1-33: main sense paternal (round 6, review-sa-v3) |
| `syn:food` | भक्तः | drop | P1-34: the masculine is a devotee; food is the neuter (round 6, review-sa-v3) |
| `syn:leaf-or-flower` | पुष्पसौरभा | drop | P1-35: a plant species (round 6, review-sa-v3) |
| `syn:leaf-or-flower` | कुसुमः | drop | P1-35: the masculine of the easy कुसुमम् (a gender slip would score as a jewel) (round 6, review-sa-v3) |
| `syn:head-or-hair` | पशुशीर्षम् | drop | P1-36: "an animal's head", not a word for the head (round 6, review-sa-v3) |
| `kind:fish` | सङ्कोचः | drop | P1-37: "contraction"; fish is lexicographers' only (round 6, review-sa-v3) |
| `kind:fish` | चेटः | drop | P1-37: "servant"; fish is lexicographers' only (round 6, review-sa-v3) |
| `kind:grain` | दीपकः | drop | P1-38: main sense lamp (AK 3.3 nānārtha) (round 6, review-sa-v3) |
| `kind:fruit` | उद्वेगम् | drop | P1-39: anxiety (nānārtha) (round 6, review-sa-v3) |
| `kind:fruit` | मातुलपुत्रकः | drop | P1-39: a cousin (nānārtha) (round 6, review-sa-v3) |
| `kind:fruit` | व्युष्टिः | drop | P1-39: "result" (nānārtha) (round 6, review-sa-v3) |
| `kind:vegetable` | शुष्कपत्त्रम् | drop | P1-40: a dry leaf (round 6, review-sa-v3) |
| `kind:poison` | नमस्कारः | drop | P1-41: a salutation (round 6, review-sa-v3) |
| `kind:poison` | कुष्ठम् | drop | P1-41: costus; also leprosy (round 6, review-sa-v3) |
| `kind:poison` | हालहलम् | nojewel | P1-41: a spelling variant of the easy हालाहलम् (round 6, review-sa-v3) |
| `kind:drink` | किण्वम् | drop | P1-42: the ferment for brewing (AK 2.10.42), not a drink (round 6, review-sa-v3) |
| `kind:drink` | नग्नहूः | drop | P1-42: the ferment for brewing (AK 2.10.42), not a drink (round 6, review-sa-v3) |
| `kind:drink` | हालः | drop | P1-42: हाला f. is liquor; हालः m. is not (round 6, review-sa-v3) |
| `kind:grass` | मिसी | drop | P1-43: spikenard (= जटामांसी), a herb (round 6, review-sa-v3) |
| `kind:domestic-animal` | गोकर्णः | drop | P1-44: an antelope (also on kind:deer) (round 6, review-sa-v3) |
| `kind:domestic-animal` | गोपुच्छः | drop | P1-44: MW "a sort of monkey" (round 6, review-sa-v3) |
| `syn:bed-or-seat` | स्थितिः | drop | P1-45: "state"; AK 3.2.21 "sitting" (round 6, review-sa-v3) |
| `syn:hunter` | अन्ध्रः | drop | P1-48: a Manu mixed-caste term in exactly the hunter sense; the people stays on lore:janapada (round 6, review-sa-v3) |
| `syn:charioteer` | क्षत्ता | drop | P1-49: main senses carver, door-keeper, Vidura; also a Manu caste name (round 6, review-sa-v3) |
| `syn:goat-or-sheep` | उरणकः | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:stone-or-gem` | उपलकः | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:teacher-or-pupil` | शिष्यकः | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:hunter` | व्याधकः | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:merchant-or-farmer` | वाणिजिकः | nojewel | P2-2: a mechanical derivative of an easy member (round 6, review-sa-v3) |
| `syn:gift` | प्राभृतकम् | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:cloth` | वस्त्रकम् | nojewel | P2-2: a mechanical -क derivative of an easy member (round 6, review-sa-v3) |
| `syn:beauty` | सुरूपता | nojewel | P2-2: a mechanical -ता derivative (round 6, review-sa-v3) |
| `syn:shame` | सलज्जत्वम् | nojewel | P2-2: a mechanical -त्व derivative (round 6, review-sa-v3) |
| `syn:cowherd` | पशुरक्षिः | nojewel | P2-2: the same word as the jewel पशुरक्षी (round 6, review-sa-v3) |
| `syn:white` | सितप्रभम् | nojewel | P2-2: an adjective (round 6, review-sa-v3) |
| `lore:weekday` | शनैश्चरवारः | nojewel | P2-2: a variant of an easy member (round 6, review-sa-v3) |
| `lore:vidya` | नाट्यशास्त्रम् | nojewel | P2-3: also a member of lore:kavya (round 6, review-sa-v3) |
| `lore:raga` | पठसमञ्जरी | nojewel | P2-5: attested but looks corrupt (round 6, review-sa-v3) |
| `lore:raga` | भाषा | drop | P2-5: main sense "speech, language" (round 6, review-sa-v3) |
| `lore:raga` | स्फोटकः | drop | P2-5: main sense a boil (round 6, review-sa-v3) |
| `lore:metre` | फुल्लदाम | nojewel | P2-6: Chandomañjarī-obscure; a fairer jewel exists (round 6, review-sa-v3) |
| `kind:face-part` | लपनम् | nojewel | P2-7: "the face", not a part of it (round 6, review-sa-v3) |
| `kind:drink` | सुरामण्डः | nojewel | P2-11: liquor as the jewel of "a drink" (round 6, review-sa-v3) |
| `kind:drink` | मध्वासवः | nojewel | P2-11: liquor as the jewel of "a drink" (round 6, review-sa-v3) |
| `kind:spice` | चपला | drop | P2-13: lexicographers' homonym (also "whore, L.") (round 6, review-sa-v3) |
| `kind:spice` | बहुला | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `kind:spice` | पीता | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `kind:insect` | क्षुद्रा | drop | P2-13: lexicographers' homonym (also "harlot, L.") (round 6, review-sa-v3) |
| `kind:grass` | गोलोमी | drop | P2-13: lexicographers' homonym (also "harlot") (round 6, review-sa-v3) |
| `syn:dawn` | वसातिः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:beauty` | वनः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:beauty` | कमा | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:speech` | वारिः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:speech` | मन्त्रः | drop | P2-13: a sacred formula, not speech (round 6, review-sa-v3) |
| `kind:poison` | घोरम् | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `kind:poison` | गदम् | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `kind:poison` | विस्फुलिङ्गः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:gift` | इज्या | drop | P2-13: a sacrifice (round 6, review-sa-v3) |
| `syn:gift` | लञ्चा | drop | P2-13: a bribe (round 6, review-sa-v3) |
| `syn:hand-or-foot` | बलिः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:hand-or-foot` | चलनः | drop | P2-13: lexicographers' homonym (round 6, review-sa-v3) |
| `syn:face` | वदनेन्दुः | nojewel | P2-25: a metaphor ("moon-face") (round 6, review-sa-v3) |
| `kind:metal` | विटमाक्षिकः | drop | P2-26: a pyrites name, not a metal (round 6, review-sa-v3) |
| `kind:metal` | तारविमला | drop | P2-26: a pyrites name, not a metal (round 6, review-sa-v3) |
| `lore:yajna` | गोमेधः | drop | P2-9: textually real but contentious for an Indian teen audience (round 6, review-sa-v3) |
| `kind:poison` | हलाहलम् | nojewel | P1-41: a spelling variant of the easy हालाहलम् (round 6, review-sa-v3) |
| `syn:head-or-hair` | शिरोधाम | drop | MW "the head (of a bed)", not the head (round 6, review-sa-v3) |
| `lore:raga` | गुडकरी | nojewel | MW: a spelling of gurjarī (round 6, review-sa-v3) |
| `*` | आसना | nojewel | P1-52: its first sense is "stay, abiding" (a seat only in the Amarakośa row); no jewel on any card or filter card (round 6, review-sa-v3) |
| `lore:river` | वेत्रावती | nojewel | P1-52: a spelling variant of the member वेत्रवती (round 6, review-sa-v3) |
| `lore:graha` | तमः | drop | P2-1: the row carries the stem तम (it is तमस्); Rāhu keeps his own names (round 6, review-sa-v3) |
| `lore:tithi` | सूर्येन्दुसङ्गमः | drop | an Amarakośa kenning of the new-moon day and the jewel of kind:time; the tithi card keeps the day's own names (round 6, review-sa-v3) |
| `lore:mahabharata-character` | हिरण्यपुरम् | drop | P0-new-1: MW "N. of an Asura town", a place (round 7, review-sa-v3-verify) |
| `lore:mahabharata-character` | पञ्चनदः | drop | P0-new-1: the Pañjāb, a place (round 7, review-sa-v3-verify) |
| `lore:mahabharata-character` | सिन्धुः | drop | P0-new-1: a river, a place (round 7, review-sa-v3-verify) |
| `lore:mahabharata-character` | उत्पलावती | drop | P0-new-1: MW "N. of a river" (round 7, review-sa-v3-verify) |
| `lore:mahabharata-character` | शैवलः | drop | P0-new-1 sweep: DCS "name of a mountain"; MW first "duck-weed" (round 7, review-sa-v3-verify) |
| `lore:ramayana-character` | सिन्धुः | drop | P0-new-1: a river, a place (round 7, review-sa-v3-verify) |
| `lore:ramayana-character` | शैवलः | drop | P0-new-1 sweep: DCS "name of a mountain"; MW first "duck-weed" (round 7, review-sa-v3-verify) |
| `syn:bee` | मधूकम् | drop | P1-5: the neuter is the Bassia blossom (MW); the bee is the masculine मधूकः (round 7, review-sa-v3-verify) |
| `kind:insect` | मधूकम् | drop | P1-5: the neuter is the Bassia blossom (MW) (round 7, review-sa-v3-verify) |
| `kind:reptile-or-insect` | मधूकम् | drop | P1-5: the neuter is the Bassia blossom (MW) (round 7, review-sa-v3-verify) |
| `lore:purana` | श्रीमद्भागवतम् | nojewel | P1-4: the honorific form of the easy भागवतम् (round 7, review-sa-v3-verify) |
| `lore:weekday` | बृहस्पतिवारः | nojewel | P2-1: a variant of the easy गुरुवासरः (round 7, review-sa-v3-verify) |
| `syn:beauty` | वामता | nojewel | P2-2: "loveliness" is Wilson only; the attested sense is contrariety (round 7, review-sa-v3-verify) |
| `syn:dust-or-mud` | चिखल्लः | nojewel | P2-3: a Prakrit word (MW) (round 7, review-sa-v3-verify) |
| `kind:grain` | कङ्गुनी | nojewel | P2-4: MW's first sense is a shrub (round 7, review-sa-v3-verify) |
| `syn:insult` | अनपेक्षा | nojewel | P2-5: "disregard, carelessness", weak for insult (round 7, review-sa-v3-verify) |
| `kind:metal` | उदुम्बरम् | drop | P2-9: copper only as an Amarakośa nānārtha (round 7, review-sa-v3-verify) |
| `kind:metal` | भूरिः | drop | P2-9: gold only as an Amarakośa nānārtha (round 7, review-sa-v3-verify) |
| `kind:metal` | शस्त्रम् | drop | P2-9: iron only as an Amarakośa nānārtha (round 7, review-sa-v3-verify) |
| `kind:spice` | वैदेही | drop | P2-9: a spice only as an Amarakośa nānārtha; first of all Sītā (round 7, review-sa-v3-verify) |
| `kind:household` | आसना | drop | P2-10: AK 3.2.21 "sitting, abiding", as स्थितिः (round 7, review-sa-v3-verify) |
| `kind:disease` | क्षुद्रः | drop | P2-11: first sense "small" (round 7, review-sa-v3-verify) |
| `kind:building` | सीमा | drop | P2-15: a boundary, not a built place (round 7, review-sa-v3-verify) |
| `kind:building` | स्थलम् | drop | P2-15: dry land, not a built place (round 7, review-sa-v3-verify) |
| `lore:epic-place` | अम्बष्ठः | drop | P2-19: also a Manu caste name (as on lore:janapada) (round 7, review-sa-v3-verify) |
| `syn:hanuman` | हिडिम्बापतिः | drop | Hiḍimbā's husband is Bhīma, not Hanumān (round 8, v4) |
| `syn:sita` | परमेश्वरी | drop | first of all Durgā (round 8, v4) |
| `syn:rahu` | तमः | drop | the row carries the stem तम (it is तमस्), as on lore:graha (round 8, v4) |
| `syn:rahu` | तमाः | drop | a variant row of तमस् (round 8, v4) |
| `syn:intellect` | यद्वा | drop | a particle ("or"), not the intellect (round 8, v4) |
| `syn:intellect` | धैर्यम् | drop | courage (round 8, v4) |
| `syn:intellect` | कवित्वम् | drop | poetry, poetic gift (round 8, v4) |
| `syn:lake` | जलधिः | drop | the ocean (round 8, v4) |
| `syn:lake` | अब्धिः | drop | the ocean (round 8, v4) |
| `syn:lake` | शर्यणावान् | drop | a proper name (a lake near Kurukṣetra) (round 8, v4) |
| `syn:girl` | तरणिः | drop | a boat; the sun (round 8, v4) |
| `syn:girl` | सहा | drop | a plant name first (round 8, v4) |
| `kind:priest-or-scholar` | कव्यम् | drop | an oblation to the manes (n.), not a person (recall report, round 9) |
| `syn:wise-person` | कव्यम् | drop | an oblation to the manes (n.), not a person (recall report, round 9) |
| `syn:yudhishthira` | अनन्तविजयः | drop | Yudhiṣṭhira's conch (MW, ŚKD, VCP), not the man (review-sa-v4 P0-1) (round 10) |
| `syn:crocodile` | नक्रम् | drop | n. is the nose / the upper timber of a door; the crocodile is m. only (review-sa-v4 P0-2) (round 10) |
| `syn:crocodile` | गोमुखम् | drop | n. is a rosary bag / a musical instrument; only m. is the crocodile (review-sa-v4 P0-3) (round 10) |
| `syn:heat` | तपाः | drop | tapas m. is a month / the cold season; heat is the n. तपः (review-sa-v4 P0-4) (round 10) |
| `syn:dance` | नृतुः | drop | a dancer, an actor: an agent noun (review-sa-v4 P0-5) (round 10) |
| `syn:dance` | लास्यः | drop | lāsya m. is a dancer; the dance is लास्यम् n. (review-sa-v4 P0-5) (round 10) |
| `syn:dance` | ताण्डविका | drop | MW "a dancing, mistress": a person, one source (review-sa-v4 P1-5) (round 10) |
| `syn:compassion` | सौकुमार्यम् | drop | tenderness = physical delicacy, not pity (review-sa-v4 P0-6) (round 10) |
| `syn:rahu` | फणी | drop | a serpent first; Rāhu second (review-sa-v4 P1-1) (round 10) |
| `syn:rahu` | दैतेयः | drop | a son of Diti, an Asura first; Rāhu second (review-sa-v4 P1-1) (round 10) |
| `syn:rahu` | सुरद्विट् | drop | a demon, Asura first; Rāhu second (review-sa-v4 P1-1) (round 10) |
| `syn:effort` | शमी | drop | to a learner the Śamī tree (hom. 2); śámī "effort" is Vedic hom. 1 (review-sa-v4 P1-2) (round 10) |
| `syn:face` | वक्त्रः | drop | vaktra m. is only a king's name; the face is n. (review-sa-v4 P1-3) (round 10) |
| `syn:leaf-or-flower` | पुष्पः | drop | puṣpa m. is a topaz; the flower is n. (review-sa-v4 P1-3) (round 10) |
| `syn:cow-or-bull` | षण्डः | drop | MW first sense "a group of trees"; often written for ṣaṇḍha (eunuch) (review-sa-v4 P1-4) (round 10) |
| `kind:metal` | खर्जूरम् | drop | the date palm and its fruit first; "silver" fourth (review-sa-v4 P1-4) (round 10) |
| `syn:vishnu` | सव्यः | drop | MW "left, left hand"; only Apte gives the epithet (review-sa-v4 P1-4) (round 10) |
| `lore:deity` | सव्यः | drop | MW "left, left hand"; an epithet, not a deity name (review-sa-v4 P1-4) (round 10) |
| `syn:cloud` | अब्दः | drop | MW first m. row "a year"; "a cloud" second (review-sa-v4 P2) (round 10) |
| `syn:girl` | अक्षता | nojewel | defined by sexual status; easily read as the ritual rice अक्षताः (review-sa-v4 P1-8) (round 10) |
| `syn:shame` | विनीतत्वम् | nojewel | modesty, decorum: the sense of vinaya, not lajjā (review-sa-v4 P1-8) (round 10) |
| `syn:shame` | विनीतता | nojewel | modesty, decorum (vinaya), like विनीतत्वम् (review-sa-v4 P1-8, round 10) |
| `syn:shame` | अश्लाघा | nojewel | "modesty" (absence of boasting), not lajjā (review-sa-v4 P1-8, round 10) |
| `syn:karna` | वृषसेनः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): वृषसेनः is Karṇa's son, not Karṇa (MBh 7.120, 7.123 name them side by side); MW's 'of Karṇa' means '[a son] of Karṇa' |
| `syn:epic-hero` | वृषसेनः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): वृषसेनः is Karṇa's son; the MW line it came from means '[a son] of Karṇa' |
| `syn:karna` | सौतिः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): no caste words: सौतिः is so called from the sūta Adhiratha; it is also the usual name of Ugraśravas, the narrator |
| `syn:vyasa` | द्रौणिः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): द्रौणिः is Aśvatthāman; MW's Vyāsa sense is the Vyāsa of a future Dvāpara, not Kṛṣṇa Dvaipāyana |
| `syn:vyasa` | त्रय्यारुणिः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): the Vyāsa of the 15th Dvāpara, a different sage |
| `syn:vyasa` | त्रिवृषः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): the Vyāsa of the 11th Dvāpara, a different sage |
| `syn:vyasa` | महामुनिः | drop | round 11 Sanskrit review (notes/review-sa-epic-names.md): 'great sage': MW's main sense is the Buddha or a Jina; only one older lexicon gives Vyāsa (it stays on kind:priest-or-scholar) |
| `verb:shining` | तर्पयति | drop | round 12: तर्पयति is "satisfies" to every reader; the Dhātupāṭha gloss दीप्तौ is a by-reading |
| `verb:shining` | तर्पयते | drop | round 12: as तर्पयति |
| `verb:shining` | एजते | drop | round 12: एजते is "stirs, trembles" |
| `verb:staying` | चिकित्सति | drop | round 12: चिकित्सति is "heals, treats" (desiderative of कित् निवासे) |
| `verb:staying` | विचिकित्सति | drop | round 12: विचिकित्सति is "doubts" |
| `syn:skilled` | उष्णः | drop | round 12 (adjective and verb cards): uṣṇa "clever" is an Amarakośa by-reading; every reader knows it as "hot" |
| `syn:skilled` | कौशल्यम् | drop | round 12 (adjective and verb cards): a noun, "skill" |
| `syn:excellent` | प्रधानम् | drop | round 12 (adjective and verb cards): a noun, "the chief thing" |
| `syn:excellent` | वसिष्ठः | drop | round 12 (adjective and verb cards): reads as the sage Vasiṣṭha |
| `syn:excellent` | प्रथमः | drop | round 12 (adjective and verb cards): "first", not "excellent" |
| `syn:small` | मात्रा | drop | round 12 (adjective and verb cards): a noun, "a measure, a particle" |
| `syn:small` | कणः | drop | round 12 (adjective and verb cards): a noun, "a grain" |
| `syn:small` | लवः | drop | round 12 (adjective and verb cards): a noun, "a bit" |
| `syn:small` | लेशः | drop | round 12 (adjective and verb cards): a noun, "a trace" |
| `syn:small` | त्रुटिः | drop | round 12 (adjective and verb cards): a noun, "an atom" |
| `syn:large` | विस्तरः | drop | round 12 (adjective and verb cards): a noun, "extent" |
| `syn:large` | महः | drop | round 12 (adjective and verb cards): a noun, "a festival; greatness" |
| `syn:large` | उक्षः | drop | round 12 (adjective and verb cards): reads as "an ox" |
| `syn:large` | महान्तः | drop | round 12 (adjective and verb cards): reads as the plural of महान् |
| `syn:hard` | जठरः | drop | round 12 (adjective and verb cards): reads as "the belly" |
| `syn:glad` | नन्दनः | drop | round 12 (adjective and verb cards): reads as "a son" |
| `syn:glad` | नन्दी | drop | round 12 (adjective and verb cards): reads as Nandī, Śiva's bull |
| `syn:glad` | मत्तः | drop | round 12 (adjective and verb cards): "intoxicated" first |
| `syn:quick` | गृध्नुः | drop | round 12 (adjective and verb cards): "greedy" first |
| `syn:quick` | तृषु | drop | round 12 (adjective and verb cards): "greedy, thirsty" first |
| `syn:quick` | वाजी | drop | round 12 (adjective and verb cards): reads as "a horse" |
| `syn:unsteady` | क्षोभकः | drop | round 12 (adjective and verb cards): "agitating", not unsteady |
| `syn:unsteady` | क्षोभणः | drop | round 12 (adjective and verb cards): "agitating", not unsteady |
| `verb:making` | उपसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | अपिसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | सृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | संसृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | उत्सृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | अवसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | विसृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | अतिसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | प्रसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | उपसृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | अधिसृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | अनुसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | प्रतिसृज्यते | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | संसृजति | drop | round 12 (adjective and verb cards): सृज् here is "to release, let go", not "to make" |
| `verb:making` | परिलिखति | drop | round 12 (adjective and verb cards): लिख् is writing, not making |
| `verb:making` | आलिखति | drop | round 12 (adjective and verb cards): लिख् is writing, not making |
| `verb:making` | उपलिखति | drop | round 12 (adjective and verb cards): लिख् is writing, not making |
| `verb:making` | विचेष्टते | drop | round 12 (adjective and verb cards): "moves about, struggles" |
| `verb:staying` | उपजीवति | drop | round 12 (adjective and verb cards): "lives on, by" |
| `verb:staying` | अतिजीवति | drop | round 12 (adjective and verb cards): "outlives" |
| `verb:staying` | समुत्तिष्ठति | drop | round 12 (adjective and verb cards): "rises up" |
| `syn:shiva` | नग्नः | drop | round 12: "naked" — an epithet the Amarakośa adjective rows now bring in; not for this audience |
| `lore:deity` | नग्नः | drop | round 12: "naked" — an epithet the Amarakośa adjective rows now bring in; not for this audience |
| `syn:beautiful` | यशस्वी | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "famous" |
| `syn:beautiful` | पुद्गलः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "matter, person" (Jaina, Buddhist) |
| `syn:beautiful` | जातरूपः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as जातरूपम् "gold" |
| `syn:beautiful` | साधुः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "a holy man", "good" |
| `syn:beautiful` | रमः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "pleasing" only at the end of compounds |
| `syn:excellent` | वसुः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "excellent" is Vedic only; read as a Vasu or "wealth" |
| `syn:excellent` | गोप्रकाण्डम् | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "an excellent cow", a praśasta compound |
| `syn:excellent` | उत्सदः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "excellent" from one Buddhist Hybrid Sanskrit text |
| `syn:unsteady` | मन्थी | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "agitating" |
| `syn:hard` | मूर्तिमान् | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "embodied" |
| `syn:hard` | स्थास्नुः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "stationary", not hard |
| `syn:quick` | जीरः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "cumin" |
| `syn:quick` | जज्जः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an etymologist's coinage |
| `syn:quick` | शीघ्रम् | drop | round 12 Sanskrit review (notes/review-sa-round12.md): the neuter adverb beside शीघ्रः |
| `syn:quick` | त्वरितम् | drop | round 12 Sanskrit review (notes/review-sa-round12.md): the neuter adverb beside त्वरितः |
| `syn:quick` | द्रुतम् | drop | round 12 Sanskrit review (notes/review-sa-round12.md): the neuter adverb beside द्रुतः |
| `shape:ends-ja` | जज्जः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an etymologist's coinage |
| `verb:making` | व्याकरोति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "explains, separates" |
| `verb:making` | उपाकरोति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "brings near; begins" |
| `verb:making` | उपाकुरुते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "brings near; begins" |
| `verb:making` | अधिकुरुते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "appoints; is entitled" |
| `verb:making` | विकुरुते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "alters" |
| `verb:making` | उपकुरुते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "helps" |
| `verb:making` | निष्करोति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "drives away; atones" |
| `verb:making` | आकरोति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "brings near" |
| `verb:staying` | अतिशेते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "surpasses" |
| `verb:staying` | निस्तिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "grows forth; finishes" |
| `verb:staying` | उपास्ते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "worships" |
| `verb:staying` | अभितिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "treads upon" |
| `verb:staying` | अतितिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "governs" |
| `verb:staying` | प्रतिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "sets out" |
| `verb:staying` | परितिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "stands round, obstructs" |
| `verb:staying` | अभ्यातिष्ठति | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "mounts; resorts to" |
| `verb:staying` | उपशेते | drop | round 12 Sanskrit review (notes/review-sa-round12.md): a sense not for this audience |
| `lore:naga` | मनोरमः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an everyday adjective with its own Amarakośa row (as सुन्दरः, पूर्णः) |
| `lore:naga` | समृद्धः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an everyday adjective with its own Amarakośa row |
| `lore:mahabharata-character` | मनोरमः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an everyday adjective with its own Amarakośa row |
| `lore:mahabharata-character` | समृद्धः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): an everyday adjective with its own Amarakośa row |
| `lore:mountain` | मनोरमः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "N. of a mountain" in lexicographers only |
| `kind:plant` | शयितः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "lying, asleep"; the plant sense is Wilson only |
| `kind:plant` | नुत्तः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "pushed"; the plant sense is Wilson only |
| `kind:bird` | वरिष्ठः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): read as "best"; the bird sense is Śabdakalpadruma only |
| `kind:animal` | प्रमीतः | drop | round 12 Sanskrit review (notes/review-sa-round12.md): "dead; an immolated animal" |
| `syn:knowledge` | विदथः | drop | MW vidatha m. "a sage", not knowledge (the neuter विदथम् stays; review r14 P2-9) |
| `syn:knowledge` | हृल्लेखः | drop | MW's first sense "anxiety", not knowledge (review r14 P2-9) |
| `syn:temple` | यागमण्डपः | drop | a sacrificial hall, not a temple (review r14 P2-9) |
| `syn:temple` | यागमण्डपम् | drop | a sacrificial hall, not a temple (review r14 P2-9) |
| `syn:karna` | रवितनयः | nojewel | Sanskrit review r15 P2-1: correct for Karṇa (DCS MBh 8.21, its only use), but MW gives रवितनयः as Saturn and Yama; the prize answer should name Karṇa alone |
| `syn:anger-or-fear` | भियाः | drop | Sanskrit review r16: MW L150970 Biyas m. 'fear' is attested 'only acc. and instr.' (RV), so the nominative भियाः is an unattested construct (the usual stem is BiyA f., L150972). |
| `syn:bee` | कीटयोनिः | drop | Sanskrit review r16: MW L50728 kIwayoni 'a female bee' is cited only from Gal., while in texts कीटयोनि means 'birth as an insect' (DCS: kīṭayoniṃ vrajet, kīṭayoninā), and the योनि element is unsuitable for a teen card. |
| `syn:cloth` | पोत्री | drop | Sanskrit review r16: MW L129321 potrI f. 'a garment (?)' is marked doubtful by MW itself and has a single Divyāv. citation, and the other headword, L129302, is a name of Durgā. |
| `syn:darkness-or-day` | रामम् | drop | Sanskrit review r16: MW L177289 rAma n. 'id.' (= rAmI f. 'darkness, night', L177288, RV) is a Vedic oddity under an adjective whose ordinary senses are 'pleasing' and the name Rāma, and रामम् reads as the accusative of राम. |
| `syn:dawn` | व्युषितम् | drop | Sanskrit review r16: MW L210277 1. vy-uzita n. 'daybreak' is attested 'only in loc.' (vyuṣite), so the nominative व्युषितम् is an unattested construct; the ordinary word is the participle (L210293). |
| `syn:elephant` | कारजः | drop | Sanskrit review r16: MW L48527 kAraja m. 'a young elephant' is a W.-only form that MW marks as standing 'for kAruja' (L48677, itself L.), and the word's ordinary sense is 'relating to the finger-nail' (L48526). |
| `syn:eye-or-ear` | अक्षम् | drop | Sanskrit review r16: MW L660 4. akza n. 'the eye' is 'only ifc.' (standing for akzi), so standalone अक्षम् is not a word for the eye; the other neuter senses are axle, salt and 'organ of sense' (L424, L462, L517). |
| `syn:heaven-or-hell` | व्योमा | drop | Sanskrit review r16: The heaven/sky sense is vyoman NEUTER (MW L210350, nominative व्योम); masculine vyoman (L210360) is only a particular Ekāha rite and names, so व्योमा is the wrong nominative and should be व्योम. |
| `syn:insult` | विमानः | drop | Sanskrit review r16: MW L198637 2. vi-mAna m. 'disrespect, dishonour' has no citation, while विमान ordinarily means an aerial car or palace (L198731). |
| `syn:intellect` | स्त्रीबुद्धिः | drop | Sanskrit review r16: MW L255038 strIbudDi f. 'the female understanding' (MW. only) means 'a woman's way of thinking', not a word for the intellect; the 'mod' reading changes the meaning, and the phrase is often pejorative. |
| `syn:king` | रायः | drop | Sanskrit review r16: MW L177700 2. rAya m. is an uncited vernacular title used only at the start or end of proper names, and रायः is ordinarily a case form of रै 'wealth'. |
| `syn:king` | स्थपतिः | drop | Sanskrit review r16: The 'king' sense of sthapati (MW L255324) is a Vedic 'chief/governor' that MW defines through caste rules (Vaiśya, Āyogava, Niṣāda-sthapati), and the word's ordinary meaning is 'architect' (L255325). |
| `syn:leaf-or-flower` | पत्त्रिका | drop | Sanskrit review r16: No MW rows were supplied; MW L114980 pattrikA f. is 'a leaf for writing upon, a letter, document' (Śak., Kād.), not a plant leaf. |
| `syn:minister-or-envoy` | दूती | drop | Sanskrit review r16: MW L94867 dUtI f. is defined 'female messenger, esp. procuress, go-between', a sexual-trade gloss unsuitable for a teen audience (judgement call). |
| `syn:mother` | अम्बया | drop | Sanskrit review r16: MW L14454 ambayA 'mother (a N. of rivers)' is an epithet of rivers from one KauṣUp. passage, and अम्बया is identical to the instrumental of अम्बा. |
| `syn:path` | गन्तुः | drop | Sanskrit review r16: MW L63593 1. gantu m. 'a way, course' is a Vedic 'course (of life)' known from oblique forms (gantoḥ, RV i 89 9), not an ordinary word for a road. |
| `syn:person` | मातरिपुरुषः | drop | Sanskrit review r16: MW L162350 mAtaripuruza m. 'a man (only when opposed) to his mother, a cowardly bully' is an insult, not a word for a person. |
| `syn:stone-or-gem` | पाशी | drop | Sanskrit review r16: MW L123392 2. pASI 'a stone' rests on Kauś. 83/85 with variant readings (pasI, cf. pAzI), while पाशी is ordinarily 'rope, fetter' (L123326) or the nominative of पाशिन्. |
| `syn:temple` | परिष्कन्दः | drop | Sanskrit review r16: MW L118901 2. pari-zkanda 'a temple' rests on one Gautama passage with a variant reading (˚zkanDa), while the word ordinarily means a servant or footman (L118900; AV, VS, MBh.). |
| `syn:wife-or-husband` | दारी | drop | Sanskrit review r16: MW L91690 2. dArin m. 'a husband' is W.-only, while dArin ordinarily means 'tearing, splitting' (L91658, MBh.). |
| `syn:woman` | नवकालिका | drop | Sanskrit review r16: MW L104488 navakAlikA defines a young woman as 'recently married or one in whom menstruation has recently commenced', so the teen rule applies. |
| `syn:woman` | मध्या | drop | Sanskrit review r16: MW L156352 maDyA f. is 'a young woman, a girl arrived at puberty' (Sāh., a heroine type defined by sexual maturity), so the teen rule applies; ordinary मध्या is the f. of madhya 'middle'. |
| `syn:horse` | कुलीनः | drop | Sanskrit review r17: MW L53075 kulīna m. 'a horse of good breed' is lexicon-only (L.). The word ordinarily means 'well-born, of a noble family' (L53073, Mn., Yājñ.), and its other masculine noun sense is a caste term, a Kulīn Brāhman of Bengal (L53076), so it fails the ordinary-meaning and caste rules. In Amarakośa 2.8.44 kulīna is the gloss that explains ājāneya. |
| `syn:horse` | जवाधिकः | drop | Sanskrit review r17: MW L78323 and L78324 give javādhika only as an adjective (mfn.), 'swifter' and 'extremely swift (a courser)', with no masculine noun sense 'a horse'. In Amarakośa 2.8.45 (javanas tu javādhikaḥ) it is the gloss that explains javana, and DCS has it only as an adjective (sukumārā javādhikāḥ). |
| `syn:horse` | सितः | drop | Sanskrit review r17: MW gives 3. sita only as the adjective 'white' (L244059) and as masculine 'white (the colour), the light half of the month, Venus, sugar, Bauhinia' (L244061 to L244066), with no 'white horse' sense, and Apte has none either. In Amarakośa 2.8.46 (sitaḥ karkaḥ) sita is the gloss 'white' that explains karka. |
| `syn:cow-or-bull` | वन्ध्या | drop | Sanskrit review r17: Judgement call: MW L186258 vandhyā f. 'a barren or childless woman' (Mn., Yājñ.) is the primary sense, while 'a barren cow' (L186259) is lexicon-only. All of DCS's roughly 113 uses are about barren women (mostly fertility remedies) or a plant, and none is about a cow. The adjective vandhya (L186251) is said of women, female animals and plants alike, so the word does not name a cow, and the card already has वशा for a barren cow. |

## E. Reviewed-familiar lists (rarity 140–199, headId null)

Hand-keyed order of familiarity for words that are not platform words. Each word is in the bank through a source route, or through the second-chance rule (a keyword in its Monier-Williams article; listed in section F).

- `syn:water` — नीरम् · तोयम् · वारि · सलिलम् · अम्बु · उदकम् · पयः · अम्भः
- `syn:sun` — रविः · भास्करः · दिवाकरः · आदित्यः · भानुः · दिनकरः · सविता · अर्कः · प्रभाकरः · मार्तण्डः
- `syn:moon` — इन्दुः · शशी · सोमः · शशाङ्कः · विधुः · निशाकरः · चन्द्रमाः · हिमांशुः · सुधांशुः · शशधरः
- `syn:fire` — अनलः · पावकः · वह्निः · हुताशनः · ज्वलनः · कृशानुः · दहनः · वैश्वानरः
- `syn:wind` — पवनः · अनिलः · समीरः · मारुतः · वातः · मरुत् · समीरणः
- `syn:earth` — पृथिवी · धरा · वसुधा · वसुन्धरा · मही · धरणी · अवनिः · मेदिनी · पृथ्वी · धरित्री · क्षितिः · भूः
- `syn:sky` — गगनम् · नभः · व्योम · अम्बरम् · अन्तरिक्षम् · खम् · वियत्
- `syn:ocean` — सागरः · सिन्धुः · जलधिः · उदधिः · रत्नाकरः · अर्णवः · पयोधिः · वारिधिः · जलनिधिः · अम्भोधिः
- `syn:river` — सरित् · तरङ्गिणी · तटिनी · निम्नगा · आपगा · स्रवन्ती
- `syn:mountain` — गिरिः · शैलः · अचलः · अद्रिः · नगः · भूधरः · शिखरी · महीध्रः
- `syn:cloud` — जलदः · घनः · वारिदः · पयोदः · जीमूतः · अम्बुदः · जलधरः · वारिवाहः · बलाहकः
- `syn:night` — निशा · रजनी · यामिनी · शर्वरी · विभावरी · क्षपा · त्रियामा · क्षणदा
- `syn:lotus` — कमलम् · पङ्कजम् · अरविन्दम् · नलिनम् · राजीवम् · उत्पलम् · अम्बुजम् · सरोजम् · शतपत्रम् · पुण्डरीकम् · कुवलयम्
- `syn:tree` — तरुः · पादपः · द्रुमः · महीरुहः · विटपी · शाखी · भूरुहः · अगः
- `syn:gold` — कनकम् · हेम · काञ्चनम् · हिरण्यम् · स्वर्णम् · जातरूपम् · चामीकरम्
- `syn:king` — नृपः · भूपः · भूपतिः · नरपतिः · नरेन्द्रः · महीपतिः · पार्थिवः · भूपालः · नृपतिः · क्षितिपः
- `syn:elephant` — करी · कुञ्जरः · द्विपः · वारणः · दन्ती · द्विरदः · हस्ती · मतङ्गजः · इभः
- `syn:horse` — हयः · तुरगः · वाजी · घोटकः · तुरङ्गः · सैन्धवः · तुरङ्गमः
- `syn:snake` — भुजङ्गः · अहिः · नागः · पन्नगः · उरगः · व्यालः · विषधरः · फणी · भुजगः · भुजङ्गमः
- `syn:bird` — खगः · विहगः · विहङ्गः · द्विजः · शकुन्तः · अण्डजः · पतङ्गः · विहङ्गमः · शकुनिः · पतत्री
- `syn:lion` — केसरी · मृगेन्द्रः · मृगराजः · पञ्चाननः · कण्ठीरवः · हर्यक्षः
- `syn:monkey` — कपिः · मर्कटः · प्लवङ्गः · शाखामृगः · कीशः · प्लवगः · प्लवङ्गमः · वलीमुखः
- `syn:bee` — मधुकरः · अलिः · भृङ्गः · षट्पदः · मधुपः · द्विरेफः · मधुव्रतः · मधुलिट्
- `syn:arrow` — शरः · इषुः · विशिखः · सायकः · नाराचः · मार्गणः · पत्री · शिलीमुखः
- `syn:house` — गेहम् · सदनम् · भवनम् · आलयः · निकेतनम् · मन्दिरम् · आगारम् · निलयः · सद्म · वेश्म
- `syn:body` — शरीरम् · कायः · तनुः · वपुः · गात्रम् · कलेवरम् · देहः · कलेवरः
- `syn:eye-or-ear` — नयनम् · लोचनम् · चक्षुः · अक्षि · दृक् · श्रोत्रम् · श्रवणम् · श्रुतिः
- `syn:woman` — नारी · वनिता · ललना · अङ्गना · योषित् · अबला · महिला · कामिनी · रमणी · वामा
- `syn:friend-or-enemy` — अरिः · रिपुः · वैरी · अरातिः · मित्रम् · सुहृत् · सखा · वयस्यः · द्विषन्  — **left out, not confirmable:** द्विषन् (not a verified word)
- `syn:forest-or-garden` — अरण्यम् · काननम् · विपिनम् · अटवी · कान्तारः · उपवनम् · आरामः · उद्यानम् · गहनम्
- `syn:war` — सङ्ग्रामः · रणः · समरः · आहवः · संयुगः · समित् · आजिः · सङ्ख्यम्
- `syn:wise-person` — पण्डितः · बुधः · सूरिः · कोविदः · मनीषी · प्राज्ञः · विद्वान् · धीमान् · विचक्षणः · कविः
- `syn:path` — पन्थाः · अध्वा · वर्त्म · पदवी · सरणिः · पद्धतिः · वीथी  — **left out, not confirmable:** वीथी (no keyword in MW)
- `syn:ray-or-light` — रश्मिः · करः · अंशुः · मयूखः · मरीचिः · प्रभा · द्युतिः · कान्तिः · दीप्तिः · भाः · त्विट्
- `syn:sound` — ध्वनिः · नादः · रवः · स्वनः · निस्वनः · घोषः · निनादः · स्वरः · आरावः
- `syn:wealth` — धनम् · वित्तम् · अर्थः · द्रविणम् · वसु · सम्पत् · रिक्त्हम् · स्वम्  — **left out, not confirmable:** रिक्त्हम् (not a verified word)
- `syn:sin-or-merit` — पातकम् · अघम् · दुरितम् · कल्मषम् · एनः · किल्बिषम् · पुण्यम् · सुकृतम् · धर्मः  — **left out, not confirmable:** पातकम् (not a verified word)
- `syn:sacrifice` — यागः · क्रतुः · मखः · अध्वरः · सवः · पूजा · अर्चा · दानम्
- `syn:demon` — दानवः · दैत्यः · राक्षसः · निशाचरः · असुरः · यातुधानः · रजनीचरः · क्रव्यादः
- `syn:god` — सुरः · अमरः · देवता · त्रिदशः · विबुधः · निर्जरः · गीर्वाणः · दिवौकाः
- `syn:heaven-or-hell` — नाकः · त्रिदिवम् · सुरलोकः · द्यौः · नरकः · निरयः · त्रिविश्टपम्  — **left out, not confirmable:** त्रिविश्टपम् (not a verified word)
- `syn:lightning-or-thunderbolt` — विद्युत् · चपला · चञ्चला · शम्पा · सौदामिनी · तडित् · वज्रम् · कुलिशम् · अशनिः · पविः
- `syn:crow-or-owl` — वायसः · ध्वाङ्क्षः · काकः · उलूकः · पेचकः · करटः · बलिपुष्टः
- `syn:dog-or-jackal` — श्वा · कुक्कुरः · शुनकः · सारमेयः · शृगालः · जम्बुकः · क्रोष्टा · गोमायुः
- `syn:cow-or-bull` — धेनुः · गौः · वृषः · बलीवर्दः · वृषभः · सुराभिः · उक्षा · अनड्वान्  — **left out, not confirmable:** सुराभिः (not a verified word)
- `syn:boar-or-buffalo` — वराहः · शूकरः · सूकरः · महिषः · कोलः
- `syn:peacock` — बर्ही · शिखी · केकी · नीलकण्ठः · मयूरः
- `syn:cuckoo` — कोकिलः · पिकः · परपुष्टः · कलकण्ठः
- `syn:fish-or-frog` — मत्स्यः · मीनः · झषः · भेकः · मण्डूकः · दर्दुरः
- `syn:sword` — असिः · खड्गः · कृपाणः · करवालः · निस्त्रिंशः
- `syn:bow` — धनुः · चापः · कार्मुकम् · शरासनम् · कोदण्डम्
- `syn:darkness-or-day` — तमः · तिमिरम् · ध्वान्तम् · दिनम् · दिवसः · अहः · वासरः · अन्धकारः  — **left out, not confirmable:** अहः (not a verified word)
- `syn:death-or-killing` — मृत्युः · निधनम् · मरणम् · पञ्चत्वम् · नाशः · वधः · हिंसा  — **left out, not confirmable:** हिंसा (no keyword in MW)
- `syn:anger-or-fear` — क्रोधः · कोपः · रोषः · अमर्षः · मन्युः · भीतिः · भयम् · त्रासः · साध्वसम्
- `syn:joy-or-sorrow` — हर्षः · आनन्दः · प्रमोदः · मोदः · सुक्हम् · दुःखम् · शोकः · व्यथा · कष्टम् · पीडा  — **left out, not confirmable:** सुक्हम् (not a verified word)
- `syn:desire` — इच्छा · कामः · स्पृहा · वाञ्छा · तृष्णा · लिप्सा · अभिलाषः · मनोरथः · आकाङ्क्षा
- `syn:mind` — मनः · चित्तम् · चेतः · मानसम् · स्वान्तम् · बुद्धिः · मतिः · धीः · प्रज्ञा · मेधा · मनीषा
- `syn:servant-or-thief` — भृत्यः · दासः · किङ्करः · सेवकः · अनुचरः · चौरः · चोरः · तस्करः · स्तेनः · दस्युः
- `syn:child` — शिशुः · बालः · अर्भकः · डिम्भः · शावकः · पोतः · बालकः · कुमारः
- `syn:person` — मनुष्यः · नरः · पुरुषः · मानवः · जनः · मानुषः · मर्त्यः · मनुजः · पुमान्  — **left out, not confirmable:** पुमान् (not a verified word)
- `syn:town` — पुरी · पुरम् · नगरी · पत्तनम्
- `syn:wife-or-husband` — भार्या · पत्नी · जाया · दाराः · कलत्रम् · गृहिणी · पतिः · भर्ता · कान्तः · स्वामी  — **left out, not confirmable:** दाराः (not a verified word)
- `syn:army` — सेना · सैन्यम् · बलम् · वाहिनी · पृतना · चमूः · अनीकम् · ध्वजिनी
- `syn:multitude` — समूहः · गणः · वृन्दम् · निवहः · सङ्घः · निकरः · कदम्बकम् · व्रजः · चयः · ओघः
- `syn:vishnu` — विष्णुः · नारायणः · हरिः · केशवः · माधवः · गोविन्दः · अच्युतः · जनार्दनः · वासुदेवः · दामोदरः · मुकुन्दः · पद्मनाभः · हृषीकेशः · उपेन्द्रः · चक्रपाणिः
- `syn:shiva` — शिवः · शङ्करः · शम्भुः · महेश्वरः · महादेवः · रुद्रः · ईश्वरः · हरः · पशुपतिः · नीलकण्ठः · त्र्यम्बकः · ईशानः · भवः · शूली · गिरिशः
- `syn:parvati` — पार्वती · उमा · गौरी · दुर्गा · भवानी · शिवा · अपर्णा · काली · चण्डी · अम्बिका · गिरिजा
- `syn:lalita` — ललिता · भवानी · अम्बिका · उमा · गौरी · दुर्गा · शिवा · अपर्णा
- `syn:lakshmi` — लक्ष्मीः · श्रीः · कमला · पद्मा · रमा · इन्दिरा
- `syn:sarasvati` — सरस्वती · भारती · वाणी · शारदा · वाक् · गीः  — **left out, not confirmable:** वाक् (not a verified word)
- `syn:brahma` — ब्रह्मा · पितामहः · प्रजापतिः · विधाता · स्वयम्भूः · चतुराननः · विरिञ्चिः · धाता · हिरण्यगर्भः · विष्टरश्रवाः · कमलासनः  — **left out, not confirmable:** विष्टरश्रवाः (no keyword in MW)
- `syn:indra` — इन्द्रः · शक्रः · वासवः · पुरन्दरः · मघवा · देवराजः · सुरेशः · शचीपतिः · वज्री · आखण्डलः · सहस्राक्षः · पाकशासनः
- `syn:kartikeya` — कार्तिकेयः · स्कन्दः · कुमारः · षण्मुखः · गुहः · सेनानीः · महासेनः
- `syn:ganesha` — गणेशः · गणपतिः · विनायकः · गजाननः · लम्बोदरः · एकदन्तः · हेरम्भः  — **left out, not confirmable:** हेरम्भः (not a verified word)
- `syn:kama` — कामः · मदनः · मन्मथः · अनङ्गः · कन्दर्पः · स्मरः · मारः · प्रद्युम्नः · कामदेवः · पुष्पधन्वा
- `syn:yama` — यमः · धर्मराजः · कालः · अन्तकः · कृतान्तः · वैवस्वतः
- `syn:kubera-or-varuna` — कुबेरः · धनदः · वैश्रवणः · धनपतिः · वरुणः · पाशी
- `syn:garuda` — गरुडः · वैनतेयः · सुपर्णः · गरुत्मान् · तार्क्ष्यः · खगेश्वरः
- `syn:krishna` — कृष्णः · गोपालः · गोविन्दः · माधवः · वासुदेवः · केशवः · मुरारिः · यादवः · अच्युतः
- `syn:balarama` — बलभद्रः · बलरामः · हलायुधः · सङ्कर्षणः · बलदेवः
- `syn:rama` — रामः · राघवः · दाशरथिः · रामचन्द्रः · काकुत्स्थः · रघुनन्दनः · सीतापतिः · रघुपतिः · रघुनाथः
- `syn:arjuna` — अर्जुनः · पार्थः · धनञ्जयः · फल्गुनः · किरीटी · सव्यसाची · गुडाकेशः · विजयः · बीभत्सुः
- `syn:ganga` — गङ्गा · भागीरथी · जाह्नवी · मन्दाकिनी · त्रिपथगा · सुरनदी · विष्णुपदी
- `syn:buddha` — बुद्धः · तथागतः · सुगतः · शाक्यमुनिः · सिद्धार्थः · गौतमः · जिनः · शाक्यसिंहः
- `syn:epic-hero` — मारुतिः · पवनसुतः · आङ्जनेयः · वायुपुत्रः · दशाननः · लङ्केशः · दशग्रीवः · वृकोदरः · जानकी · वैदेही · मैथिली · पाञ्चाली · याज्ञसेनी · गाङ्गेयः · देवव्रतः · राधेयः · धर्मराजः  — **left out, not confirmable:** पवनसुतः (not a verified word) · आङ्जनेयः (not a verified word)
- `syn:face` — मुखम् · वदनम् · आननम् · वक्त्रम् · आस्यम्
- `syn:blood` — रक्तम् · रुधिरम् · शोणितम् · असृक् · लोहितम् · क्षतजम्
- `syn:speech` — वचनम् · वचः · वाणी · गीः · भाषा · उक्तिः · वाक्यम्
- `syn:dawn` — प्रभातम् · उषाः · प्रत्यूषः · विभातम्
- `syn:beauty` — शोभा · कान्तिः · सौन्दर्यम् · लावण्यम् · छविः
- `syn:welfare` — मङ्गलम् · कल्याणम् · शुभम् · भद्रम् · कुशलम् · क्षेमम् · शिवम्
- `syn:deceit` — कपटः · छलः · दम्भः · व्याजः · कैतवम्
- `syn:insult` — अपमानः · अवज्ञा · अनादरः · परिभवः
- `syn:blame` — निन्दा · गर्हा · अपवादः · आक्षेपः · कुत्सा
- `syn:strength` — बलम् · शक्तिः · पराक्रमः · सामर्थ्यम् · ओजः · वीर्यम्
- `syn:liberation` — मोक्षः · मुक्तिः · निर्वाणम् · कैवल्यम् · अपवर्गः
- `syn:love` — प्रेम · स्नेहः · प्रीतिः · अनुरागः
- `syn:pride` — गर्वः · दर्पः · मदः · अभिमानः · अहङ्कारः
- `syn:shame` — लज्जा · ह्रीः · त्रपा · व्रीडा
- `syn:food` — अन्नम् · भोजनम् · आहारः · ओदनः · भक्तम्
- `syn:marriage` — विवाहः · परिणयः · उद्वाहः · पाणिग्रहणम्
- `syn:play` — क्रीडा · लीला · केलिः · विहारः
- `syn:praise` — स्तुतिः · स्तवः · स्तोत्रम् · प्रशंसा
- `syn:son` — पुत्रः · सुतः · तनयः · आत्मजः · सूनुः · नन्दनः
- `syn:daughter` — पुत्री · सुता · तनया · दुहिता · आत्मजा
- `syn:mother` — माता · जननी · अम्बा · प्रसूः · जनयित्री
- `syn:charioteer` — सारथिः · सूतः · यन्ता · नियन्ता
- `syn:fisherman` — धीवरः · कैवर्तः · दाशः · जालिकः
- `syn:goat-or-sheep` — अजः · छागः · मेषः · उरभ्रः
- `syn:cloth` — वस्त्रम् · वसनम् · अम्बरम् · चैलम् · अंशुकम्
- `syn:ascetic` — तपस्वी · यतिः · मुनिः · तापसः · भिक्षुः
- `syn:ravana` — रावणः · दशाननः · लङ्केशः · दशग्रीवः · दशकन्धरः
- `syn:hunter` — व्याधः · लुब्धकः · मृगयुः · शाकुनिकः
- `syn:cowherd` — गोपः · गोपालः · आभीरः · वल्लवः
- `syn:swan` — हंसः · मरालः · चक्राङ्गः · कलहंसः · राजहंसः
- `syn:hand-or-foot` — हस्तः · करः · पाणिः · पादः · चरणः · अङ्घ्रिः
- `syn:head-or-hair` — शिरः · मस्तकम् · मूर्धा · शीर्षम् · केशः · कचः · कुन्तलः · चिकुरः
- `syn:milk-or-honey` — दुग्धम् · क्षीरम् · पयः · मधु · क्षौद्रम् · माक्षिकम्
- `syn:dust-or-mud` — धूलिः · रेणुः · रजः · पांशुः · पङ्कः · कर्दमः
- `syn:stone-or-gem` — पाषाणः · शिला · प्रस्तरः · अश्मा · उपलः · रत्नम् · मणिः
- `syn:teacher-or-pupil` — गुरुः · आचार्यः · उपाध्यायः · शिष्यः · छात्रः · अन्तेवासी
- `syn:minister-or-envoy` — मन्त्री · सचिवः · अमात्यः · दूतः
- `syn:merchant-or-farmer` — वणिक् · वाणिजः · सार्थवाहः · कृषकः · कृषीवलः · कर्षकः
- `syn:leaf-or-flower` — पुष्पम् · कुसुमम् · सुमनः · प्रसूनम् · पत्रम् · पर्णम् · दलम्
- `syn:bed-or-seat` — शय्या · तल्पः · पर्यङ्कः · मञ्चः · आसनम् · पीठम्
- `syn:cave-or-hole` — गुहा · गह्वरम् · कन्दरः · बिलम् · छिद्रम्
- `syn:hunger-or-thirst` — क्षुधा · बुभुक्षा · पिपासा · तृष्णा · उदन्या
- `syn:white` — श्वेतः · शुक्लः · धवलः · सितः · गौरः · पाण्डुरः
- `syn:gift` — दानम् · उपहारः · उपायनम् · प्राभृतम् · दत्तिः
- `syn:birth` — जन्म · जननम् · उत्पत्तिः · उद्भवः · जनिः
- `syn:actor` — नटः · नर्तकः · शैलूषः · भरतः
- `syn:wave` — तरङ्गः · ऊर्मिः · वीचिः · लहरी · भङ्गः  — **left out, not confirmable:** लहरी (not a verified word)
- `syn:shore` — तीरम् · कूलम् · तटम् · रोद्हः · पुलिनम्  — **left out, not confirmable:** तटम् (not a verified word) · रोद्हः (not a verified word)
- `syn:snow` — हिमम् · तुषारः · प्रालेयम् · नीहारः · अवश्यायः
- `syn:moonlight` — ज्योत्स्ना · चन्द्रिका · कौमुदी
- `syn:star` — तारा · नक्षत्रम् · तारका · उडुः · भम्
- `syn:smoke` — धूमः
- `syn:ash` — भस्म · भूतिः
- `syn:flame` — ज्वाला · अर्चिः · शिखा · कीला
- `syn:banner` — ध्वजः · पताका · केतुः · वैजयन्ती
- `syn:chariot` — रथः · स्यन्दनः
- `syn:boat` — नौका · नौः · तरी · पोतः · प्लवः  — **left out, not confirmable:** तरी (not a verified word)
- `syn:umbrella` — छत्रम् · आतपत्रम्
- `syn:fame` — कीर्तिः · यशः · ख्यातिः
- `syn:lamp` — दीपः · प्रदीपः
- `syn:rain` — वृष्टिः · वर्षः · वृष्टम्  — **left out, not confirmable:** वृष्टम् (not a verified word)
- `syn:fate` — दैवम् · भाग्यम् · नियतिः · भवितव्यम्  — **left out, not confirmable:** भवितव्यम् (not a verified word)
- `syn:compassion` — दया · करुणा · कृपा · अनुकम्पा
- `syn:sleep` — निद्रा · स्वापः · शयनम् · स्वप्नः
- `syn:year` — वर्षः · संवत्सरः · अब्दः · हायनः
- `syn:festival` — उत्सवः · महः
- `syn:dance` — नृत्यम् · नर्तनम् · लास्यम् · ताण्डवम्
- `syn:father` — पिता · जनकः · तातः
- `syn:brother` — भ्राता · सहोदरः · सोदरः
- `syn:physician` — वैद्यः · भिषक् · चिकित्सकः
- `syn:tiger` — व्याघ्रः · शार्दूलः
- `syn:rat` — मूषकः · आखुः · मूषिकः
- `syn:tortoise` — कूर्मः · कच्छपः · कमठः
- `syn:medicine` — औषधम् · भेषजम् · अगदः
- `syn:iron` — लोहः · अयः · लौहम् · लोहम्
- `syn:silver` — रजतम् · रूप्यम्
- `syn:axe` — परशुः · कुठारः
- `syn:armour` — कवचः · वर्म
- `syn:world` — लोकः · भुवनम् · जगत् · विश्वम्
- `syn:spy` — चरः · गूढपुरुषः · प्रणिधिः · चारः
- `syn:ghee` — घृतम् · आज्यम् · नवनीतम् · सर्पिः
- `syn:intellect` — बुद्धिः · मतिः · धीः · प्रज्ञा
- `syn:knowledge` — ज्ञानम् · विद्या · बोधः · प्रतीतिः
- `syn:truth` — सत्यम् · तत्थम् · ऋतम्  — **left out, not confirmable:** तत्थम् (not a verified word)
- `syn:patience` — क्षमा · धृतिः · तितिक्षा · क्षान्तिः  — **left out, not confirmable:** धृतिः (no keyword in MW)
- `syn:heat` — तापः · ऊष्मा · दाहः · घर्मः
- `syn:crown` — किरीटम् · मुकुटम्
- `syn:garland` — माला · स्रज् · माल्यम्  — **left out, not confirmable:** स्रज् (not a verified word)
- `syn:lake` — सरोवरः · तडागः · ह्रदः · कासारः
- `syn:tooth` — दन्तः · रदः · दशनः · रदनः
- `syn:victory` — जयः · विजयः
- `syn:queen` — राज्ञी · महिषी · देवी
- `syn:palace` — प्रासादः · सऔधम् · हर्म्यम्  — **left out, not confirmable:** सऔधम् (not a verified word)
- `syn:temple` — देवालयः · मन्दिरम् · देवागारम् · देवकुलम् · देवायतनम्
- `syn:guest` — अतिथिः · आगन्तुकः  — **left out, not confirmable:** आगन्तुकः (not a verified word)
- `syn:old-man` — वृद्धः · स्थविरः · जरठः  — **left out, not confirmable:** जरठः (no keyword in MW)
- `syn:girl` — कन्या · कुमारी · बाला
- `syn:donkey` — गर्धभः · खरः · रासभः  — **left out, not confirmable:** गर्धभः (not a verified word)
- `syn:camel` — उष्ट्रः · क्रमेलकः
- `syn:cat` — मार्जारः · बिडालः
- `syn:parrot` — शुकः · कीरः
- `syn:pigeon` — कपोतः · पारावतः
- `syn:crocodile` — नक्रः · ग्राहः · मकरः · कुम्भीरः
- `syn:seed` — बीजम्
- `syn:field` — क्षेत्रम् · केदारः
- `syn:village` — ग्रामः · पल्ली
- `syn:poverty` — दारिद्र्यम् · दैन्यम्  — **left out, not confirmable:** दैन्यम् (no keyword in MW)
- `syn:honour` — मानः · आदरः · सम्मानः
- `syn:effort` — यत्नः · प्रयत्नः · उद्यमः
- `syn:peace` — शान्तिः · शमः
- `syn:wonder` — विस्मयः · आश्चर्यम् · अद्भुतम्
- `syn:doubt` — संशयः · सन्देहः
- `syn:greed` — लोभः · तृष्णा  — **left out, not confirmable:** तृष्णा (no keyword in MW)
- `syn:hanuman` — हनुमान् · हनूमान् · आञ्जनेयः · मारुतिः · वायुपुत्रः · पवनसुतः  — **left out, not confirmable:** हनूमान् (not a verified word) · पवनसुतः (not a verified word)
- `syn:sita` — सीता · जानकी · वैदेही · मैथिली · भूमिजा
- `syn:karna` — कर्णः · राधेयः · सूतपुत्रः · अङ्गराजः · वसुषेणः  — **left out, not confirmable:** कर्णः (no keyword in MW) · अङ्गराजः (not a verified word)
- `syn:bhishma` — भीष्मः · गाङ्गेयः · देवव्रतः · शान्तनवः
- `syn:bhima` — भीमः · भीमसेनः · वृकोदरः  — **left out, not confirmable:** भीमसेनः (no keyword in MW)
- `syn:yudhishthira` — युधिष्ठिरः · धर्मराजः · अजातशत्रुः · धर्मपुत्रः
- `syn:draupadi` — द्रौपदी · पाञ्चाली · कृष्णा · याज्ञसेनी  — **left out, not confirmable:** द्रौपदी (no keyword in MW)
- `syn:brihaspati` — बृहस्पतिः · गुरुः · सुराचार्यः · वाचस्पतिः
- `syn:shukra` — शुक्रः · शुक्राचार्यः · उशना · भार्गवः  — **left out, not confirmable:** शुक्राचार्यः (not a verified word)
- `syn:rahu` — राहुः · स्वर्भानुः · सैंहिकेयः · विधुन्तुदः
- `syn:parashurama` — परशुरामः · जामदग्न्यः · भार्गवः  — **left out, not confirmable:** परशुरामः (no keyword in MW)
- `syn:narada` — नारदः · देवर्षिः
- `syn:agastya` — अगस्त्यः · कुम्भयोनिः · कुम्भजः  — **left out, not confirmable:** अगस्त्यः (no keyword in MW) · कुम्भजः (not a verified word)
- `syn:vyasa` — व्यासः · वेदव्यासः · बादरायणः · कृष्णद्वैपायनः  — **left out, not confirmable:** व्यासः (no keyword in MW)
- `syn:shesha` — शेषः · अनन्तः
- `syn:skilled` — कुशलः · निपुणः · प्रवीणः · दक्षः · चतुरः · पटुः
- `syn:excellent` — उत्तमः · श्रेष्ठः · मुख्यः · प्रवरः · वरः · अग्रः
- `syn:beautiful` — सुन्दरः · रुचिरः · चारुः · मनोज्ञः · मनोरमः · कान्तः · शोभनः
- `syn:near` — समीपः · निकटः · आसन्नः · अन्तिकः  — **left out, not confirmable:** निकटः (not a verified word)
- `syn:whole` — सर्वः · समस्तः · सकलः · अखिलः · निखिलः · पूर्णः · कृत्स्नः
- `syn:crooked` — वक्रः · कुटिलः · जिह्मः · भुग्नः · नतः
- `syn:terrible` — भयङ्करः · घोरः · भीषणः · दारुणः · भैरवः · भयानकः
- `syn:many` — बहुः · बहुलः · प्रचुरः · प्रभूतः · भूरिः
- `syn:unsteady` — चलः · चञ्चलः · लोलः · तरलः · चपलः
- `syn:hard` — कठिनः · कठोरः · क्रूरः · निष्ठुरः · दृढः
- `syn:cold` — शीतः · शीतलः · शिशिरः · हिमः · तुषारः
- `syn:new` — नवः · नूतनः · नवीनः · नव्यः · अभिनवः
- `syn:small` — अल्पः · सूक्ष्मः · कृशः · तनुः · स्तोकः
- `syn:large` — महान् · बृहन् · विशालः · विपुलः · पृथुः
- `syn:glad` — हृष्टः · मुदितः · प्रीतः · तृप्तः · प्रसन्नः
- `syn:ancient` — पुरातनः · पुराणः · प्राचीनः · चिरन्तनः  — **left out, not confirmable:** प्राचीनः (not a verified word)
- `syn:famous` — प्रसिद्धः · विश्रुतः · ख्यातः · विज्ञातः  — **left out, not confirmable:** प्रसिद्धः (not a verified word)
- `syn:foolish` — मूर्खः · मूढः · अज्ञः · बालिशः · जडः
- `syn:eternal` — नित्यः · शाश्वतः · सनातनः · ध्रुवः
- `syn:high` — उच्चः · उन्नतः · तुङ्गः · प्रांशुः
- `syn:quick` — शीघ्रः · त्वरितः · क्षिप्रः · द्रुतः · वेगवान्  — **left out, not confirmable:** क्षिप्रः (not a verified word)
- `syn:alike` — समः · तुल्यः · सदृशः · समानः
- `syn:blooming` — फुल्लः · प्रफुल्लः · विकचः · स्फुटः · उत्फुल्लः
- `syn:kind` — दयालुः · कृपालुः · कारुणिकः
- `syn:poor` — दरिद्रः · दीनः · निःस्वः · दुर्गतः
- `syn:greedy` — लुब्धः · गृध्नुः · तृष्णक् · लोलुपः
- `syn:timid` — भीरुः · भीरुकः · त्रस्तः
- `syn:talkative` — वाचालः · जल्पाकः · वाचाटः
- `syn:free` — स्वतन्त्रः · स्वच्छन्दः · स्वैरी
- `syn:adorned` — भूषितः · अलङ्कृतः · मण्डितः · परिष्कृतः
- `kind:tree` — आम्रः · वटः · अश्वत्थः · पिप्पलः · निम्बः · अशोकः · चन्दनः · तालः · बिल्वः · कदम्बः · शालः · नारिकेलः · खदिरः · पलाशः · न्यग्रोधः · देवदारुः · जम्बूः · उदुम्बरः  — **left out, not confirmable:** नारिकेलः (no keyword in MW)
- `kind:flower-or-creeper` — मल्लिका · जाती · मालती · यूथिका · चम्पकः · कुन्दम् · वल्ली · माधवी · कुमुदम् · शेफालिका · केतकी · जपा  — **left out, not confirmable:** शेफालिका (no keyword in MW) · केतकी (no keyword in MW)
- `kind:herb-or-grass` — दर्भः · कुशः · दूर्वा · तुलसी · हरिद्रा · शरः · वंशः · काशः · मुञ्जः · पिप्पली · शुण्ठी  — **left out, not confirmable:** शुण्ठी (no keyword in MW)
- `kind:ritual-thing` — हविः · होमः · यूपः · वेदिः · समित् · आज्यम् · स्रुवः · स्रुक् · दक्षिणा · आहुतिः · चरुः · पुरोडाशः  — **left out, not confirmable:** स्रुक् (not a verified word)
- `kind:weapon` — खड्गः · धनुः · शरः · बाणः · गदा · चक्रम् · शूलम् · कवचम् · असिः · परशुः · शक्तिः · तोमरः · वज्रम् · त्रिशूलम् · मुसलम्
- `kind:instrument` — वीणा · मृदङ्गः · दुन्दुभिः · वेणुः · शङ्खः · भेरी · ढक्का · पटहः · घण्टा · वंशः · मुरली · पणवः · डमरुः
- `kind:ornament` — भूषणम् · आभरणम् · अलङ्कारः
- `kind:gem-or-metal` — सुवर्णम् · रजतम् · ताम्रम् · लोहम् · लोहः · मौक्तिकम् · प्रवालः · वज्रम् · मरकतम् · नीलः · माणिक्यम् · हीरकः
- `kind:disease` — ज्वरः · कासः · रोगः · व्याधिः · कुष्ठम् · शूलम् · क्षयः · अतिसारः · श्वासः · पामा · व्रणः
- `kind:measure` — योजनम् · हस्तः · क्रोशः · अङ्गुलम् · द्रोणः · पलम् · प्रस्थः · तुला · भारः · मानम् · मात्रा · आधकः  — **left out, not confirmable:** अङ्गुलम् (not a verified word) · आधकः (not a verified word)
- `kind:sky-thing` — नक्षत्रम् · ग्रहः · विद्युत् · इन्द्रधनुः · तारका
- `kind:celestial-being` — गन्धर्वः · अप्सराः · यक्षः · राक्षसः · किन्नरः · असुरः · दानवः · दैत्यः · सिद्धः · पिशाचः · विद्याधरः · भूतम् · गुह्यकः
- `kind:land` — क्षेत्रम् · मरुः · केदारः · स्थलम् · उर्वरा
- `kind:fragrance` — चन्दनम् · कस्तूरी · कर्पूरः · कर्पूरम् · कुङ्कुमम् · अगुरु · धूपः · गन्धः · केसरः
- `kind:army-term` — सेना · योधः · रथः · पदातिः · सेनापतिः · ध्वजः · व्यूहः · सारथिः · वीरः · रथी · भटः · सेनानीः
- `kind:art-or-skill` — नृत्यम् · गीतम् · वाद्यम् · नाट्यम् · नटः · नर्तकी · तालः · लयः · रागः · स्वरः · अभिनयः · रङ्गः · नर्तकः · गानम् · सूत्रधारः · नाटकम्
- `kind:wealth-kind` — धनम् · निधिः · कोशः · वेतनम् · मूल्यम् · ऋणम् · शुल्कम् · द्रव्यम् · वित्तम् · भृथिः · भृतिः  — **left out, not confirmable:** भृथिः (not a verified word)
- `kind:direction` — पूर्वा · दक्षिणा · पश्चिमा · उत्तरा · प्राची · प्रतीची · उदीची · दिक् · आशा · अवाची  — **left out, not confirmable:** पश्चिमा (not a verified word)
- `kind:group` — गणः · समूहः · यूथम् · कुलम् · वृन्दम् · सङ्घः · वर्गः · सेना · राशिः · निकरः
- `kind:fire-or-light` — ज्वाला · अर्चिः · स्फुलिङ्गः · धूमः · अङ्गारः · उल्का
- `kind:fish` — मत्स्यः · मीनः · झषः · रोहितः · शफरी · शकुलः · पाठीनः · मद्गुरः · तिमिः · तिमिङ्गिलः
- `kind:deer` — मृगः · हरिणः · कुरङ्गः · सारङ्गः · एणः · कृष्णसारः · रुरुः · शम्बरः · पृषतः · न्यङ्कुः
- `kind:grain` — धान्यम् · व्रीहिः · यवः · गोधूमः · तिलः · मुद्गः · माषः · चणकः · शालिः · मसूरः · कलायः · कुलत्थः · तण्डुलः
- `kind:vegetable` — शाकम् · कूष्माण्डः · अलाबुः · वार्ताकी · पथोलः · मूलकम् · कारवेल्लः  — **left out, not confirmable:** कूष्माण्डः (no keyword in MW) · वार्ताकी (no keyword in MW) · पथोलः (not a verified word)
- `kind:fruit` — आम्रम् · कदलीफलम् · द्राक्षा · दाडिमम् · पनसः · बदरम् · जम्बूः · कपित्थम् · बिल्वम् · आमलकम् · नारिकेलः  — **left out, not confirmable:** कदलीफलम् (not a verified word) · दाडिमम् (not a verified word) · नारिकेलः (no keyword in MW)
- `kind:spice` — मरीचम् · पिप्पली · शुण्ठी · आर्द्रकम् · जीरकः · हिङ्गु · हरिद्रा · एला · लवङ्गम् · सर्षपः · धान्यकम्
- `kind:poison` — विषम् · गरलम् · हालाहलम् · कालकूटः · वत्सनाभः
- `kind:vessel` — पात्रम् · घटः · कलशः · कुम्भः · स्थाली · चषकः · कटाहः · कमण्डलुः · भाण्डम्
- `kind:house-part` — द्वारम् · कपाटः · वातायनम् · भित्तिः · सोपानम् · प्रकोष्ठः · अङ्गणम् · स्तम्भः · गवाक्षः
- `kind:drum` — मृदङ्गः · दुन्दुभिः · भेरी · ढक्का · पटहः · डमरुः · मुरजः
- `kind:flower` — मल्लिका · जाती · मालती · यूथिका · चम्पकः · कुन्दम् · कुमुदम् · शेफालिका · केतकी · जपा  — **left out, not confirmable:** शेफालिका (no keyword in MW) · केतकी (no keyword in MW)
- `kind:insect` — कीटः · मशकः · मक्षिका · पिपीलिका · भ्रमरः · शलभः · लूता · कृमिः
- `kind:grass` — दर्भः · कुशः · दूर्वा · शरः · वंशः · काशः · मुञ्जः
- `kind:water-bird` — हंसः · बकः · सारसः · चक्रवाकः · राजहंसः · कलहंसः  — **left out, not confirmable:** चक्रवाकः (no keyword in MW)
- `kind:metal` — सुवर्णम् · रजतम् · ताम्रम् · लोहम् · लोहः · सीसकम् · वङ्गम् · पित्तलम् · कांस्यम् · पारदः
- `kind:gem` — रत्नम् · मणिः · मौक्तिकम् · प्रवालः · वज्रम् · मरकतम् · नीलः · माणिक्यम् · हीरकः · वैदूर्यम् · पद्मरागः
- `kind:drink` — जलम् · दुग्धम् · क्षीरम् · तक्रम् · पानीयम् · पेयम् · रसः · मद्यम् · सुरा
- `kind:fruit-tree` — आम्रः · पनसः · जम्बूः · बदरी · कपित्थः · बिल्वः · तालः · नारिकेलः · खर्जूरः · दाडिमः  — **left out, not confirmable:** जम्बूः (no keyword in MW) · नारिकेलः (no keyword in MW)
- `kind:bird-of-prey` — गृध्रः · श्येनः · उलूकः · भासः · कुररः
- `kind:tool` — छुरिका · कर्तरी · सूची · मुसलः · हलम् · लाङ्गलम् · दात्रम् · कुठारः
- `kind:wild-beast` — सिंहः · व्याघ्रः · भल्लूकः · वृकः · शृगालः · वराहः
- `kind:domestic-animal` — गौः · धेनुः · वृषभः · अश्वः · अजः · मेषः · महिषः · उष्ट्रः · गर्धभः · शुनकः · मार्जारः  — **left out, not confirmable:** गर्धभः (not a verified word)
- `kind:face-part` — मुखम् · नेत्रम् · कर्णः · नासिका · ओष्ठः · दन्तः · जिह्वा · कपोलः · ललाटम् · भ्रूः
- `kind:limb-part` — हस्तः · पादः · बाहुः · अङ्गुलिः · अङ्गुष्ठः · नखः · स्कन्धः · जानु · ऊरुः

## F. Hand-keyed lore lists and their evidence

One line per confirmed item: nominative (stem, gender) — how the nominative is confirmed — headword families — DCS name-lemma counts by epic (R Rāmāyaṇa, M Mahābhārata, H Harivaṃśa) — the gloss keyword that matched. No dictionary wording is copied.

### aditya12 (13)

- धाता (धातृ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- मित्रः (मित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- अर्यमा (अर्यमन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- शक्रः (शक्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B6 H90 M847 R166 V53
- इन्द्रः (इन्द्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- वरुणः (वरुण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B7 H38 M195 R53 V15
- अंशः (अंश, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- भगः (भग, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — —
- विवस्वान् (विवस्वत्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H17 M47 R9 V15
- पूषा (पूषन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H1 M20 R1 V5
- सविता (सवितृ, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- त्वष्टा (त्वष्टृ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- विष्णुः (विष्णु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — B68 H128 M363 R107 V275

### apsaras (11)

- उर्वशी (उर्वशी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B2 H4 M25 R1 V21 — “Apsaras”
- मेनका (मेनका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — M33 R3 V1 — “Apsaras”
- रम्भा (रम्भा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Apsaras”
- तिलोत्तमा (तिलोत्तमा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — M13 V3 — “Apsaras”
- घृताची (घृताची, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Apsaras”
- मिश्रकेशी (मिश्रकेशी, f) — dcs+rule — mw/dcs — M9 R2 — “Apsaras”
- पुञ्जिकस्थला (पुञ्जिकस्थला, f) — dcs+rule — mw/dcs — M2 R1 V1 — “Apsaras”
- अलम्बुषा (अलम्बुषा, f) — dcs+rule+skd — mw/skd/dcs — — — “Apsaras”
- चित्रलेखा (चित्रलेखा, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Apsaras”
- हेमा (हेमा, f) — rule+skd — mw/skd/dcs — — — “Apsaras”
- सहजन्या (सहजन्या, f) — rule (regular vowel stem) + MW headword — mw — — — “Apsaras”

### astra (22)

- ब्रह्मास्त्रम् (ब्रह्मास्त्र, n) — dcs+rule+skd — mw/skd/dcs — M44 R9 V1 — “missile”
- सुदर्शनम् (सुदर्शन, n) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “weapon”
- गाण्डीवम् (गाण्डीव, n) — ap90+dcs+rule+shabda — amara/mw/ap90/dcs — — — “bow”
- पाशुपतम् (पाशुपत, n) — dcs+rule — mw/dcs — M3 — “weapon”
- वज्रः (वज्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “thunderbolt”
- त्रिशूलम् (त्रिशूल, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “weapon”
- पिनाकः (पिनाक, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “bow”
- आग्नेयास्त्रम् (आग्नेयास्त्र, n) — rule (regular vowel stem) + MW headword — mw — — — “weapon”
- शार्ङ्गम् (शार्ङ्ग, n) — dcs+rule+skd — mw/hal/skd/dcs — — — “bow”
- कौमोदकी (कौमोदकी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B1 H2 M2 V1 — “club”
- नन्दकः (नन्दक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “sword”
- नागपाशः (नागपाश, m) — rule+skd — mw/skd/vcp/dcs — — — “weapon”
- सम्मोहनम् (सम्मोहन, n) — ap90+rule+shabda — amara/mw/ap90/dcs — — — “arrow”
- ब्रह्मदण्डः (ब्रह्मदण्ड, m) — dcs+rule+skd — mw/skd/dcs — B4 M15 R8 — “weapon”
- ब्रह्मशिरः (ब्रह्मशिरस्, n) — dcs+rule — mw/dcs — B2 H7 M11 R4 — “weapon”
- विजयः (विजय, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “sword”
- अजगवम् (अजगव, n) — ap90+rule+shabda+skd — amara/hal/skd/ap90 — — — “bow”
- कोदण्डम् (कोदण्ड, n) — ap90+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “bow”
- चन्द्रहासः (चन्द्रहास, m) — rule+shabda+skd — amara/mw/hal/skd/dcs — — — “sword”
- शक्तिः (शक्ति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B2 M27 R1 V1 — “sword”
- परशुः (परशु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “thunderbolt”
- सुदर्शनचक्रम् (सुदर्शनचक्र, n) — rule (regular vowel stem) + MW headword — mw — — — “discus”

### asura (43)

- हिरण्यकशिपुः (हिरण्यकशिपु, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Daitya”
- हिरण्याक्षः (हिरण्याक्ष, m) — dcs+rule+skd — mw/skd/vcp/dcs — B7 H2 M7 V2 — “Daitya”
- प्रह्लादः (प्रह्लाद, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “Daitya”
- बलिः (बलि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Daitya”
- विरोचनः (विरोचन, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Asura”
- महिषः (महिष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Asura”
- महिषासुरः (महिषासुर, m) — rule+skd — mw/skd/vcp — — — “Asura”
- वृत्रः (वृत्र, m) — ap90+dcs+rule+shabda — amara/mw/ap90/vcp/dcs — B1 H3 M201 R39 — “demon”
- नमुचिः (नमुचि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M30 R7 V1 — “demon”
- शम्बरः (शम्बर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B3 H21 M43 R6 V18 — “demon”
- बाणः (बाण, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “Asura”
- मधुः (मधु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B8 H21 M24 R30 V11 — “Asura”
- कैटभः (कैटभ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H8 M14 R5 — “Asura”
- तारकः (तारक, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — H2 M20 V1 — “Daitya”
- शुम्भः (शुम्भ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H1 V1 — “Asura”
- निशुम्भः (निशुम्भ, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “Dānava”
- चण्डः (चण्ड, m) — dcs+rule+skd — amara/mw/skd/dcs — B1 — “demon”
- मुण्डः (मुण्ड, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — M7 V1 — “Daitya”
- अन्धकः (अन्धक, m) — dcs+rule+skd — mw/skd/vcp/dcs — B5 H43 M111 R3 V11 — “Asura”
- जलन्धरः (जलन्धर, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Asura”
- पूतना (पूतना, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — H9 M5 V10 — “demon”
- नरकः (नरक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H32 M24 R4 V14 — “demon”
- राहुः (राहु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H2 M33 R25 V3 — “Daitya”
- वातापिः (वातापि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M17 R8 V1 — “Asura”
- इल्वलः (इल्वल, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Daitya”
- मयः (मय, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B5 H9 M67 R14 — “Asura”
- कालनेमिः (कालनेमि, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H17 M1 V3 — “Asura”
- धुन्धुः (धुन्धु, m) — dcs+rule — mw/vcp/dcs — H11 M14 V1 — “Asura”
- हयग्रीवः (हयग्रीव, m) — dcs+rule+skd — mw/skd/vcp/dcs — H10 M6 R1 V1 — “Daitya”
- केशी (केशिन्, m) — dcs+hw+rule+shabda+skd — amara/mw/skd/dcs — — — “demon”
- अरिष्टः (अरिष्ट, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Asura”
- अघः (अघ, m) — rule (regular vowel stem) + MW headword — mw — — — “Asura”
- बकः (बक, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “demon”
- धेनुकः (धेनुक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M1 — “Asura”
- तृणावर्तः (तृणावर्त, m) — rule (regular vowel stem) + MW headword — mw/vcp — B1 — “Daitya”
- प्रलम्बः (प्रलम्ब, m) — dcs+rule+skd — mw/skd/dcs — — — “Daitya”
- मुरः (मुर, m) — ap90+rule+skd — mw/skd/ap90/vcp/dcs — B1 H4 M6 — “Daitya”
- सुन्दः (सुन्द, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — M15 R5 V1 — “Daitya”
- उपसुन्दः (उपसुन्द, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — M15 R1 — “Daitya”
- विप्रचित्तिः (विप्रचित्ति, m) — dcs+rule+skd — mw/skd/vcp/dcs — H7 M10 V5 — “Dānava”
- पुलोमा (पुलोमन्, m) — ap90+dcs+hw+rule+skd — mw/skd/ap90/vcp/dcs — H4 M5 R1 V2 — “demon”
- स्वर्भानुः (स्वर्भानु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H10 M16 R1 V4 — “demon”
- शङ्खचूडः (शङ्खचूड, m) — dcs+rule — mw/dcs — — — “Asura”

### deity (74)

- शिवः (शिव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- विष्णुः (विष्णु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — B68 H128 M363 R107 V275 — “N. of”
- गणेशः (गणेश, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “N. of”
- लक्ष्मीः (लक्ष्मी, f) — ap90+dcs+printed+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- सरस्वती (सरस्वती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “N. of”
- इन्द्रः (इन्द्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- अग्निः (अग्नि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- सूर्यः (सूर्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “deity”
- ब्रह्मा (ब्रह्मन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “god”
- पार्वती (पार्वती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “N. of”
- दुर्गा (दुर्गा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- काली (काली, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- वायुः (वायु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- वरुणः (वरुण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B7 H38 M195 R53 V15 — “N. of”
- यमः (यम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- कुबेरः (कुबेर, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “N. of”
- चन्द्रः (चन्द्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “god”
- सोमः (सोम, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- स्कन्दः (स्कन्द, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- कार्तिकेयः (कार्त्तिकेय, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H4 M28 R4 V2 — “N. of”
- कामः (काम, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “N. of”
- गङ्गा (गङ्गा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- यमुना (यमुना, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B5 H39 M67 R17 V18 — “N. of”
- उषाः (उषस्, f) — dcs+hw+rule — mw/dcs — — — “N. of”
- अदितिः (अदिति, f) — dcs+rule+skd — mw/hal/skd/vcp/dcs — — — “N. of”
- रुद्रः (रुद्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B37 H28 M320 R38 V40 — “N. of”
- विश्वकर्मा (विश्वकर्मन्, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- त्वष्टा (त्वष्टृ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- पूषा (पूषन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H1 M20 R1 V5 — “N. of”
- सविता (सवितृ, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “N. of”
- मित्रः (मित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “N. of”
- अर्यमा (अर्यमन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- भगः (भग, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — — — “god”
- बृहस्पतिः (बृहस्पति, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — B7 H16 M265 R19 V20 — “N. of”
- नारायणः (नारायण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- धन्वन्तरिः (धन्वन्तरि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 H2 M4 R1 V5 — “N. of”
- रतिः (रति, f) — ap90+dcs+rule+shabda+skd — mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- शची (शची, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “N. of”
- स्वाहा (स्वाहा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “god”
- सावित्री (सावित्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “N. of”
- गायत्री (गायत्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — — — “N. of”
- उमा (उमा, f) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — — — “N. of”
- श्रीः (श्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- भूमिः (भूमि, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — H2 — “N. of”
- निरृतिः (निरृति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “god”
- ईशानः (ईशान, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- प्रजापतिः (प्रजापति, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B55 H56 M249 R52 V48 — “N. of”
- रामः (राम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- कृष्णः (कृष्ण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- हनुमान् (हनुमत्, m) — hw+rule — mw/dcs — B3 M36 R456 V1 — “N. of”
- गणपतिः (गणपति, m) — dcs+rule+shabda+skd — mw/hal/skd/vcp/dcs — — — “N. of”
- विनायकः (विनायक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B1 — “N. of”
- महेशः (महेश, m) — dcs+rule+skd — mw/skd/vcp/dcs — M1 — “god”
- शङ्करः (शङ्कर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H8 M82 R11 V17 — “N. of”
- हरिः (हरि, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”
- गौरी (गौरी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M11 R1 V5 — “N. of”
- अम्बिका (अम्बिका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- भवानी (भवानी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B6 — “N. of”
- महेश्वरः (महेश्वर, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “god”
- ईश्वरः (ईश्वर, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “god”
- नीलकण्ठः (नीलकण्ठ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- षण्मुखः (षण्मुख, m) — dcs+rule+skd — mw/hal/skd/vcp/dcs — M1 — “N. of”
- कुमारः (कुमार, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “N. of”
- सुब्रह्मण्यः (सुब्रह्मण्य, m) — dcs+rule+skd — mw/skd/dcs — M1 — “N. of”
- राधा (राधा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “N. of”
- सीता (सीता, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- चण्डिका (चण्डिका, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B1 M1 — “N. of”
- नृसिंहः (नृसिंह, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “N. of”
- वराहः (वराह, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “N. of”
- वामनः (वामन, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “N. of”
- बलरामः (बलराम, m) — rule+skd — mw/skd/vcp — — — “N. of”
- दत्तात्रेयः (दत्तात्रेय, m) — dcs+rule — mw/vcp/dcs — H2 M5 V2 — “N. of”
- आदित्यः (आदित्य, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H39 M409 R104 V31 — “N. of”
- अरुणः (अरुण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “N. of”

### dikpala (21)

- इन्द्रः (इन्द्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- वह्निः (वह्नि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अग्निः (अग्नि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- पितृपतिः (पितृपति, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — M2
- यमः (यम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- नैरृतः (नैरृत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- निरृतिः (निरृति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- वरुणः (वरुण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B7 H38 M195 R53 V15
- मरुत् (मरुत्, m) — ap90+dcs+hw+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- वायुः (वायु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- कुबेरः (कुबेर, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — —
- ईशः (ईश, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- ईशानः (ईशान, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- ऐरावतः (ऐरावत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- पुण्डरीकः (पुण्डरीक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- वामनः (वामन, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- कुमुदः (कुमुद, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- अञ्जनः (अञ्जन, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- पुष्पदन्तः (पुष्पदन्त, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H1 M1
- सार्वभौमः (सार्वभौम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B2 H2 M8 R4 V2
- सुप्रतीकः (सुप्रतीक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — M16 V1

### divine-animal (20)

- ऐरावतः (ऐरावत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Nāga”
- उच्चैःश्रवाः (उच्चैःश्रवस्, m) — dcs+rule+shabda — amara/mw/hal/dcs — B2 H1 M15 R2 V1 — “horse”
- कामधेनुः (कामधेनु, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “cow”
- नन्दिनी (नन्दिनी, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “cow”
- नन्दी (नन्दिन्, m) — dcs+hw+rule+skd — mw/skd/dcs — — — “Śiva”
- गरुडः (गरुड, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B1 H35 M82 R33 V14 — “Garuḍa”
- जटायुः (जटायु, m) — ap90+rule+skd — mw/skd/ap90/dcs — M2 R5 — “vulture”
- सम्पातिः (सम्पाति, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M4 R23 — “bird”
- अरुणः (अरुण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Nāga”
- शेषः (शेष, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “serpent”
- वासुकिः (वासुकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B3 H4 M80 R7 V8 — “serpent”
- तक्षकः (तक्षक, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Nāga”
- कालियः (कालिय, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H10 M2 R1 V9 — “Nāga”
- सुप्रतीकः (सुप्रतीक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — M16 V1 — “elephant”
- पुण्डरीकः (पुण्डरीक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “bird”
- कपिला (कपिला, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “cow”
- शबला (शबला, f) — dcs+rule — mw/dcs — — — “cow”
- अनन्तः (अनन्त, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B21 H4 M23 R2 V27 — “snake”
- सुरभिः (सुरभि, f) — dcs+rule+shabda+skd — amara/hal/skd/dcs — — — “cow”
- कर्कोटकः (कर्कोटक, m) — ap90+dcs+rule — mw/ap90/dcs — — — “Nāga”

### epic-city (28)

- अयोध्या (अयोध्या, f) — dcs+rule+skd — mw/skd/dcs — — — “capital”
- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323 — “town”
- हस्तिनापुरम् (हस्तिनापुर, n) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — V1 — “city”
- हास्तिनपुरम् (हास्तिनपुर, n) — dcs+rule+skd — mw/skd/dcs — — — “city”
- मिथिला (मिथिला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H3 M29 R22 V1 — “city”
- द्वारका (द्वारका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “capital”
- द्वारवती (द्वारवती, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B3 H25 M30 V10 — “capital”
- इन्द्रप्रस्थम् (इन्द्रप्रस्थ, n) — dcs+rule+skd — mw/skd/vcp/dcs — M36 — “city”
- मथुरा (मथुरा, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B5 H39 M6 V26 — “town”
- किष्किन्धा (किष्किन्धा, f) — dcs+rule — mw/dcs — M8 R38 — “city”
- काशी (काशी, f) — ap90+rule+shabda+skd — mw/skd/ap90/vcp — — — “city”
- वाराणसी (वाराणसी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “city”
- उज्जयिनी (उज्जयिनी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “city”
- गिरिव्रजः (गिरिव्रज, m) — rule (regular vowel stem) + MW headword — mw/dcs — H1 M15 R2 — “capital”
- चम्पा (चम्पा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 M6 V1 — “town”
- माहिष्मती (माहिष्मती, f) — ap90+dcs+rule — mw/ap90/dcs — M8 R5 V2 — “city”
- कौशाम्बी (कौशाम्बी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — R1 V1 — “city”
- उपप्लव्यम् (उपप्लव्य, n) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M22 — “capital”
- विराटनगरम् (विराटनगर, n) — rule (regular vowel stem) + MW headword — mw — — — “city”
- एकचक्रा (एकचक्रा, f) — dcs+rule — mw/dcs — M18 — “town”
- वारणावतम् (वारणावत, n) — ap90+dcs+rule — mw/ap90/dcs — H1 M38 V2 — “town”
- शृङ्गवेरपुरम् (शृङ्गवेरपुर, n) — rule (regular vowel stem) + MW headword — mw — — — “town”
- प्राग्ज्योतिषम् (प्राग्ज्योतिष, n) — dcs+rule — mw/dcs — H7 M43 — “city”
- अमरावती (अमरावती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “residence”
- अलका (अलका, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “capital”
- भोगवती (भोगवती, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “city”
- कुशस्थली (कुशस्थली, f) — dcs+rule+skd — mw/skd/dcs — B1 H4 M4 V4 — “town”
- राजगृहम् (राजगृह, n) — dcs+rule — mw/dcs — — — “city”

### epic-place (65)

- अयोध्या (अयोध्या, f) — dcs+rule+skd — mw/skd/dcs — — — “capital”
- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323 — “town”
- हस्तिनापुरम् (हस्तिनापुर, n) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — V1 — “city”
- हास्तिनपुरम् (हास्तिनपुर, n) — dcs+rule+skd — mw/skd/dcs — — — “city”
- मिथिला (मिथिला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H3 M29 R22 V1 — “city”
- कुरुक्षेत्रम् (कुरुक्षेत्र, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H4 M96 V3 — “country”
- द्वारका (द्वारका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “capital”
- इन्द्रप्रस्थम् (इन्द्रप्रस्थ, n) — dcs+rule+skd — mw/skd/vcp/dcs — M36 — “city”
- मथुरा (मथुरा, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B5 H39 M6 V26 — “town”
- किष्किन्धा (किष्किन्धा, f) — dcs+rule — mw/dcs — M8 R38 — “mountain”
- द्वारवती (द्वारवती, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B3 H25 M30 V10 — “capital”
- काशिः (काशि, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H5 M56 R3 V15 — “people”
- काशी (काशी, f) — ap90+rule+shabda+skd — mw/skd/ap90/vcp — — — “people”
- वाराणसी (वाराणसी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “city”
- पञ्चालः (पञ्चाल, m) — dcs+rule+skd — mw/skd/vcp/dcs — B6 H1 M5 — “country”
- मगधः (मगध, m) — ap90+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “country”
- विदेहः (विदेह, m) — dcs+rule+skd — mw/skd/vcp/dcs — B7 H2 M27 R14 V4 — “country”
- कोसलः (कोसल, m) — ap90+rule — mw/ap90/vcp/dcs — M35 R18 V2 — “country”
- कौसलः (कौसल, m) — rule (regular vowel stem) + MW headword — mw — — — “country”
- गान्धारः (गान्धार, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H7 M84 R1 V2 — “people”
- मत्स्यः (मत्स्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “people”
- वङ्गः (वङ्ग, m) — dcs+rule+skd — mw/skd/dcs — — — “people”
- कलिङ्गः (कलिङ्ग, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “people”
- चेदिः (चेदि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H9 M152 V5 — “people”
- विदर्भः (विदर्भ, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H8 M36 R1 V3 — “country”
- सिन्धुः (सिन्धु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “country”
- मद्रः (मद्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “country”
- माहिष्मती (माहिष्मती, f) — ap90+dcs+rule — mw/ap90/dcs — M8 R5 V2 — “city”
- गिरिव्रजः (गिरिव्रज, m) — rule (regular vowel stem) + MW headword — mw/dcs — H1 M15 R2 — “mountain”
- चम्पा (चम्पा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 M6 V1 — “town”
- उज्जयिनी (उज्जयिनी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “city”
- चित्रकूटः (चित्रकूट, m) — dcs+rule+skd — mw/skd/vcp/dcs — M5 R41 — “district”
- दण्डकः (दण्डक, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “country”
- दण्डकारण्यम् (दण्डकारण्य, n) — rule (regular vowel stem) + MW headword — mw — — — “forest”
- पञ्चवटी (पञ्चवटी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “forest”
- जनस्थानम् (जनस्थान, n) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M4 R63 — “forest”
- पम्पा (पम्पा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M3 R36 — “lake”
- शृङ्गवेरपुरम् (शृङ्गवेरपुर, n) — rule (regular vowel stem) + MW headword — mw — — — “town”
- खाण्डवप्रस्थः (खाण्डवप्रस्थ, m) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M26 — “town”
- वारणावतम् (वारणावत, n) — ap90+dcs+rule — mw/ap90/dcs — H1 M38 V2 — “town”
- विराटनगरम् (विराटनगर, n) — rule (regular vowel stem) + MW headword — mw — — — “city”
- एकचक्रा (एकचक्रा, f) — dcs+rule — mw/dcs — M18 — “town”
- द्वैतवनम् (द्वैतवन, n) — dcs+rule — mw/vcp/dcs — M41 — “forest”
- प्राग्ज्योतिषम् (प्राग्ज्योतिष, n) — dcs+rule — mw/dcs — H7 M43 — “city”
- निषधः (निषध, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B1 H2 M42 V7 — “mountain”
- अवन्तिः (अवन्ति, m) — ap90+rule+skd — mw/skd/ap90/vcp/dcs — H2 M3 — “country”
- त्रिगर्तः (त्रिगर्त, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M107 — “people”
- सौवीरः (सौवीर, m) — rule+skd — mw/skd/dcs — B2 H2 M25 V2 — “people”
- काम्बोजः (काम्बोज, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “people”
- शूरसेनः (शूरसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B5 H6 M30 R2 V2 — “country”
- दशार्णः (दशार्ण, m) — rule+skd — mw/skd/vcp/dcs — H3 M29 — “people”
- पुण्ड्रः (पुण्ड्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H1 M20 R2 V2 — “people”
- सुह्मः (सुह्म, m) — dcs+rule — mw/dcs — H2 M11 V1 — “district”
- कुन्तलः (कुन्तल, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “people”
- केरलः (केरल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H3 M6 R1 — “people”
- चोलः (चोल, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “people”
- पाण्ड्यः (पाण्ड्य, m) — dcs+rule — mw/vcp/dcs — H7 M35 R2 — “people”
- द्रविडः (द्रविड, m) — ap90+rule — mw/ap90/vcp/dcs — B1 H1 M11 — “people”
- यवनः (यवन, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “country”
- शकः (शक, m) — ap90+rule+skd — mw/skd/ap90/vcp/dcs — H9 M35 R4 V2 — “people”
- कौशाम्बी (कौशाम्बी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — R1 V1 — “city”
- उपप्लव्यम् (उपप्लव्य, n) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M22 — “capital”
- अशोकवनिका (अशोकवनिका, f) — rule (regular vowel stem) + MW headword — mw — — — “grove”
- प्रभासम् (प्रभास, n) — dcs+rule — mw/dcs — H2 M5 R1 V2 — “pilgrimage”
- बदरिकाश्रमः (बदरिकाश्रम, m) — rule+skd — mw/skd/dcs — — — “hermitage”

### epic-woman (44)

- सीता (सीता, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- द्रौपदी (द्रौपदी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- कुन्ती (कुन्ती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 H6 M542 V2
- गान्धारी (गान्धारी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- दमयन्ती (दमयन्ती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M132
- सावित्री (सावित्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- शकुन्तला (शकुन्तला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 M61 V2
- तारा (तारा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- मन्दोदरी (मन्दोदरी, f) — dcs+rule+skd — mw/skd/vcp/dcs — M1 R7
- ऊर्मिला (ऊर्मिला, f) — ap90+dcs+rule — mw/ap90/vcp/dcs — R7
- सुभद्रा (सुभद्रा, f) — dcs+rule+skd — mw/skd/dcs — —
- रुक्मिणी (रुक्मिणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- सत्यभामा (सत्यभामा, f) — dcs+rule+skd — mw/skd/vcp/dcs — H16 M24 V18
- उत्तरा (उत्तरा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- हिडिम्बा (हिडिम्बा, f) — dcs+rule+skd — mw/skd/dcs — M32 V1
- उलूपी (उलूपी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M21 V1
- चित्राङ्गदा (चित्राङ्गदा, f) — dcs+rule — mw/dcs — M17
- माद्री (माद्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- कैकेयी (कैकेयी, f) — dcs+rule+skd — mw/skd/dcs — —
- कौसल्या (कौसल्या, f) — dcs+rule — mw/dcs — H1 M24 R139
- सुमित्रा (सुमित्रा, f) — dcs+rule+skd — mw/skd/vcp/dcs — M2 R56
- शबरी (शबरी, f) — dcs+rule — mw/dcs — —
- अनसूया (अनसूया, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- अरुन्धती (अरुन्धती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- लोपामुद्रा (लोपामुद्रा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H1 M18
- देवयानी (देवयानी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M118 V3
- शर्मिष्ठा (शर्मिष्ठा, f) — ap90+dcs+rule — mw/ap90/dcs — H3 M78 V4
- सत्यवती (सत्यवती, f) — dcs+rule+skd — mw/skd/dcs — B4 H3 M104 R2 V7
- अम्बा (अम्बा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अम्बिका (अम्बिका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अम्बालिका (अम्बालिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- शूर्पणखा (शूर्पणखा, f) — dcs+rule+skd — mw/skd/dcs — M5 R28
- त्रिजटा (त्रिजटा, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- मन्थरा (मन्थरा, f) — dcs+rule+skd — mw/skd/dcs — M3 R28
- रुमा (रुमा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — R11
- अञ्जना (अञ्जना, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — R5
- शान्ता (शान्ता, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- माण्डवी (माण्डवी, f) — rule (regular vowel stem) + MW headword — mw/dcs — R1
- श्रुतकीर्तिः (श्रुतकीर्ति, f) — rule+skd — mw/skd/vcp — M14 V1
- कैकसी (कैकसी, f) — dcs+rule — mw/dcs — R5
- सुरसा (सुरसा, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- सिंहिका (सिंहिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M2 R4 V2
- देवकी (देवकी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B30 H45 M40 V37
- दुःशला (दुःशला, f) — dcs+rule — mw/dcs — M18

### goddess (39)

- लक्ष्मीः (लक्ष्मी, f) — ap90+dcs+printed+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “goddess”
- दुर्गा (दुर्गा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “goddess”
- काली (काली, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Durgā”
- सरस्वती (सरस्वती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “goddess”
- गङ्गा (गङ्गा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “wife of”
- उषाः (उषस्, f) — dcs+hw+rule — mw/dcs — — — “wife of”
- अदितिः (अदिति, f) — dcs+rule+skd — mw/hal/skd/vcp/dcs — — — “goddess”
- शची (शची, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “wife of”
- रतिः (रति, f) — ap90+dcs+rule+shabda+skd — mw/hal/skd/ap90/vcp/dcs — — — “wife of”
- स्वाहा (स्वाहा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “wife of”
- सावित्री (सावित्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “wife of”
- गायत्री (गायत्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — — — “Durgā”
- उमा (उमा, f) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — — — “wife of”
- श्रीः (श्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Lakṣmī”
- निरृतिः (निरृति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “goddess”
- अम्बिका (अम्बिका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Pārvatī”
- भवानी (भवानी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B6 — “goddess”
- चामुण्डा (चामुण्डा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Durgā”
- चण्डिका (चण्डिका, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B1 M1 — “Durgā”
- राधा (राधा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “wife of”
- अपर्णा (अपर्णा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H1 — “Durgā”
- गौरी (गौरी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M11 R1 V5 — “Pārvatī”
- इन्द्राणी (इन्द्राणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “wife of”
- सञ्ज्ञा (संज्ञा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “wife of”
- अन्नपूर्णा (अन्नपूर्णा, f) — rule+skd — mw/skd — — — “goddess”
- कामाक्षी (कामाक्षी, f) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — — — “Durgā”
- मीनाक्षी (मीनाक्षी, f) — dcs+rule+skd — mw/skd/dcs — — — “goddess”
- ललिता (ललिता, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “Durgā”
- कौशिकी (कौशिकी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B1 H3 M25 R6 V1 — “goddess”
- कात्यायनी (कात्यायनी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Durgā”
- शाकम्भरी (शाकम्भरी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M3 — “Durgā”
- भुवनेश्वरी (भुवनेश्वरी, f) — dcs+rule — mw/vcp/dcs — — — “goddess”
- महेश्वरी (महेश्वरी, f) — dcs+rule+skd — mw/skd/dcs — — — “Durgā”
- वैष्णवी (वैष्णवी, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “Śakti”
- ब्राह्मी (ब्राह्मी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Śakti”
- वाराही (वाराही, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Śakti”
- कौमारी (कौमारी, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “Mātṛ”
- तारा (तारा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “goddess”
- महागौरी (महागौरी, f) — dcs+rule — mw/dcs — — — “Durgā”

### graha (24)

- सूर्यः (सूर्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sun”
- चन्द्रः (चन्द्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “moon”
- मङ्गलः (मङ्गल, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “planet”
- बुधः (बुध, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “planet”
- शुक्रः (शुक्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B1 H3 M94 R4 V10 — “planet”
- शनिः (शनि, m) — ap90+dcs+rule+shabda+skd — mw/skd/ap90/vcp/dcs — — — “planet”
- शनैश्चरः (शनैश्चर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “planet”
- राहुः (राहु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H2 M33 R25 V3 — “sun”
- केतुः (केतु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “node”
- अङ्गारकः (अङ्गारक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “planet”
- कुजः (कुज, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “planet”
- भौमः (भौम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “planet”
- गुरुः (गुरु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “planet”
- जीवः (जीव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Jupiter”
- सोमः (सोम, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “moon”
- रविः (रवि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sun”
- भास्करः (भास्कर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “sun”
- आदित्यः (आदित्य, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H39 M409 R104 V31 — “sun”
- अर्कः (अर्क, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “sun”
- भानुः (भानु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sun”
- दिवाकरः (दिवाकर, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “sun”
- शशी (शशिन्, m) — dcs+hw+rule+shabda+skd — mw/skd/vcp/dcs — — — “moon”
- इन्दुः (इन्दु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “moon”
- चन्द्रमाः (चन्द्रमस्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “moon”

### janapada (42)

- पञ्चालः (पञ्चाल, m) — dcs+rule+skd — mw/skd/vcp/dcs — B6 H1 M5 — “tribe”
- मगधः (मगध, m) — ap90+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “country”
- विदेहः (विदेह, m) — dcs+rule+skd — mw/skd/vcp/dcs — B7 H2 M27 R14 V4 — “country”
- कोसलः (कोसल, m) — ap90+rule — mw/ap90/vcp/dcs — M35 R18 V2 — “country”
- गान्धारः (गान्धार, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H7 M84 R1 V2 — “people”
- मत्स्यः (मत्स्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “people”
- अङ्गः (अङ्ग, m) — dcs+rule+skd — mw/skd/dcs — B6 H16 M56 R5 V7 — “inhabitant”
- वङ्गः (वङ्ग, m) — dcs+rule+skd — mw/skd/dcs — — — “inhabitant”
- कलिङ्गः (कलिङ्ग, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “people”
- चेदिः (चेदि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H9 M152 V5 — “people”
- विदर्भः (विदर्भ, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H8 M36 R1 V3 — “country”
- सिन्धुः (सिन्धु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “country”
- मद्रः (मद्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “country”
- अवन्तिः (अवन्ति, m) — ap90+rule+skd — mw/skd/ap90/vcp/dcs — H2 M3 — “country”
- त्रिगर्तः (त्रिगर्त, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M107 — “people”
- सौवीरः (सौवीर, m) — rule+skd — mw/skd/dcs — B2 H2 M25 V2 — “people”
- काम्बोजः (काम्बोज, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “tribe”
- केकयः (केकय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H1 M166 R11 V2 — “tribe”
- शूरसेनः (शूरसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B5 H6 M30 R2 V2 — “country”
- दशार्णः (दशार्ण, m) — rule+skd — mw/skd/vcp/dcs — H3 M29 — “people”
- पुण्ड्रः (पुण्ड्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H1 M20 R2 V2 — “people”
- सुह्मः (सुह्म, m) — dcs+rule — mw/dcs — H2 M11 V1 — “district”
- कुन्तलः (कुन्तल, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “people”
- केरलः (केरल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H3 M6 R1 — “inhabitant”
- चोलः (चोल, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “people”
- पाण्ड्यः (पाण्ड्य, m) — dcs+rule — mw/vcp/dcs — H7 M35 R2 — “people”
- द्रविडः (द्रविड, m) — ap90+rule — mw/ap90/vcp/dcs — B1 H1 M11 — “people”
- काशिः (काशि, m) — ap90+dcs+rule — mw/ap90/dcs — H5 M56 R3 V15 — “people”
- कुरुः (कुरु, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B32 H31 M1659 R6 V16 — “people”
- निषधः (निषध, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B1 H2 M42 V7 — “people”
- वत्सः (वत्स, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “country”
- कुन्तिः (कुन्ति, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H3 M21 V5 — “people”
- कारूषः (कारूष, m) — dcs+rule — mw/dcs — — — “country”
- आनर्तः (आनर्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — — — “country”
- सुराष्ट्रः (सुराष्ट्र, m) — rule+skd — mw/skd/vcp/dcs — B1 M10 R1 — “country”
- आन्ध्रः (आन्ध्र, m) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — — — “people”
- उत्कलः (उत्कल, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “country”
- कामरूपः (कामरूप, m) — rule+skd — mw/skd/vcp/dcs — — — “people”
- मालवः (मालव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M24 R1 V1 — “country”
- अश्मकः (अश्मक, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H1 M7 V1 — “tribe”
- कश्मीरः (कश्मीर, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 — “country”
- वृजिः (वृजि, m) — rule (regular vowel stem) + MW headword — mw — — — “people”

### kanda-parvan (60)

- बालकाण्डम् (बालकाण्ड, n) — rule; a compound of the confirmed headword बाल —  — —
- अयोध्याकाण्डम् (अयोध्याकाण्ड, n) — rule; a compound of the confirmed headword अयोध्या —  — —
- अरण्यकाण्डम् (अरण्यकाण्ड, n) — rule; a compound of the confirmed headword अरण्य —  — —
- आरण्यकाण्डम् (आरण्यकाण्ड, n) — rule; a compound of the confirmed headword आरण्य —  — —
- किष्किन्धाकाण्डम् (किष्किन्धाकाण्ड, n) — rule; a compound of the confirmed headword किष्किन्धा —  — —
- सुन्दरकाण्डम् (सुन्दरकाण्ड, n) — rule; a compound of the confirmed headword सुन्दर —  — —
- युद्धकाण्डम् (युद्धकाण्ड, n) — rule; a compound of the confirmed headword युद्ध —  — —
- लङ्काकाण्डम् (लङ्काकाण्ड, n) — rule; a compound of the confirmed headword लङ्का —  — —
- उत्तरकाण्डम् (उत्तरकाण्ड, n) — rule; a compound of the confirmed headword उत्तर —  — —
- आदिपर्व (आदिपर्वन्, n) — rule; a compound of the confirmed headword आदि —  — —
- सभापर्व (सभापर्वन्, n) — dcs+rule — mw/dcs — M3
- वनपर्व (वनपर्वन्, n) — rule; a compound of the confirmed headword वन —  — —
- आरण्यकपर्व (आरण्यकपर्वन्, n) — rule; a compound of the confirmed headword आरण्यक —  — —
- विराटपर्व (विराटपर्वन्, n) — rule; a compound of the confirmed headword विराट —  — —
- उद्योगपर्व (उद्योगपर्वन्, n) — dcs+rule — mw/vcp/dcs — M3
- भीष्मपर्व (भीष्मपर्वन्, n) — rule; a compound of the confirmed headword भीष्म —  — —
- द्रोणपर्व (द्रोणपर्वन्, n) — rule; a compound of the confirmed headword द्रोण —  — —
- कर्णपर्व (कर्णपर्वन्, n) — dcs+rule — mw/vcp/dcs — M4
- शल्यपर्व (शल्यपर्वन्, n) — dcs+rule — mw/dcs — M4
- सौप्तिकपर्व (सौप्तिकपर्वन्, n) — rule; a compound of the confirmed headword सौप्तिक —  — —
- स्त्रीपर्व (स्त्रीपर्वन्, n) — rule; a compound of the confirmed headword स्त्री —  — —
- शान्तिपर्व (शान्तिपर्वन्, n) — dcs+rule — mw/dcs — M4
- अनुशासनपर्व (अनुशासनपर्वन्, n) — rule; a compound of the confirmed headword अनुशासन —  — —
- आश्वमेधिकपर्व (आश्वमेधिकपर्वन्, n) — rule; a compound of the confirmed headword आश्वमेधिक —  — —
- आश्रमवासिकपर्व (आश्रमवासिकपर्वन्, n) — rule; a compound of the confirmed headword आश्रमवासिक —  — —
- मौसलपर्व (मौसलपर्वन्, n) — rule; a compound of the confirmed headword मौसल —  — —
- महाप्रस्थानिकपर्व (महाप्रस्थानिकपर्वन्, n) — rule; a compound of the confirmed headword महाप्रस्थानिक —  — —
- महाप्रस्थानपर्व (महाप्रस्थानपर्वन्, n) — rule; a compound of the confirmed headword महाप्रस्थान —  — —
- स्वर्गारोहणपर्व (स्वर्गारोहणपर्वन्, n) — rule; a compound of the confirmed headword स्वर्गारोहण —  — —
- हरिवंशः (हरिवंश, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- बालकाण्डम् (बालकाण्ड, n) — rule; a compound of the confirmed headword बाल —  — —
- अयोध्याकाण्डम् (अयोध्याकाण्ड, n) — rule; a compound of the confirmed headword अयोध्या —  — —
- अरण्यकाण्डम् (अरण्यकाण्ड, n) — rule; a compound of the confirmed headword अरण्य —  — —
- आरण्यकाण्डम् (आरण्यकाण्ड, n) — rule; a compound of the confirmed headword आरण्य —  — —
- किष्किन्धाकाण्डम् (किष्किन्धाकाण्ड, n) — rule; a compound of the confirmed headword किष्किन्धा —  — —
- सुन्दरकाण्डम् (सुन्दरकाण्ड, n) — rule; a compound of the confirmed headword सुन्दर —  — —
- युद्धकाण्डम् (युद्धकाण्ड, n) — rule; a compound of the confirmed headword युद्ध —  — —
- लङ्काकाण्डम् (लङ्काकाण्ड, n) — rule; a compound of the confirmed headword लङ्का —  — —
- उत्तरकाण्डम् (उत्तरकाण्ड, n) — rule; a compound of the confirmed headword उत्तर —  — —
- आदिपर्व (आदिपर्वन्, n) — rule; a compound of the confirmed headword आदि —  — —
- सभापर्व (सभापर्वन्, n) — dcs+rule — mw/dcs — M3
- वनपर्व (वनपर्वन्, n) — rule; a compound of the confirmed headword वन —  — —
- आरण्यकपर्व (आरण्यकपर्वन्, n) — rule; a compound of the confirmed headword आरण्यक —  — —
- विराटपर्व (विराटपर्वन्, n) — rule; a compound of the confirmed headword विराट —  — —
- उद्योगपर्व (उद्योगपर्वन्, n) — dcs+rule — mw/vcp/dcs — M3
- भीष्मपर्व (भीष्मपर्वन्, n) — rule; a compound of the confirmed headword भीष्म —  — —
- द्रोणपर्व (द्रोणपर्वन्, n) — rule; a compound of the confirmed headword द्रोण —  — —
- कर्णपर्व (कर्णपर्वन्, n) — dcs+rule — mw/vcp/dcs — M4
- शल्यपर्व (शल्यपर्वन्, n) — dcs+rule — mw/dcs — M4
- सौप्तिकपर्व (सौप्तिकपर्वन्, n) — rule; a compound of the confirmed headword सौप्तिक —  — —
- स्त्रीपर्व (स्त्रीपर्वन्, n) — rule; a compound of the confirmed headword स्त्री —  — —
- शान्तिपर्व (शान्तिपर्वन्, n) — dcs+rule — mw/dcs — M4
- अनुशासनपर्व (अनुशासनपर्वन्, n) — rule; a compound of the confirmed headword अनुशासन —  — —
- आश्वमेधिकपर्व (आश्वमेधिकपर्वन्, n) — rule; a compound of the confirmed headword आश्वमेधिक —  — —
- आश्रमवासिकपर्व (आश्रमवासिकपर्वन्, n) — rule; a compound of the confirmed headword आश्रमवासिक —  — —
- मौसलपर्व (मौसलपर्वन्, n) — rule; a compound of the confirmed headword मौसल —  — —
- महाप्रस्थानिकपर्व (महाप्रस्थानिकपर्वन्, n) — rule; a compound of the confirmed headword महाप्रस्थानिक —  — —
- महाप्रस्थानपर्व (महाप्रस्थानपर्वन्, n) — rule; a compound of the confirmed headword महाप्रस्थान —  — —
- स्वर्गारोहणपर्व (स्वर्गारोहणपर्वन्, n) — rule; a compound of the confirmed headword स्वर्गारोहण —  — —
- हरिवंशः (हरिवंश, m) — dcs+rule+skd — mw/skd/vcp/dcs — —

### kaurava (20)

- दुर्योधनः (दुर्योधन, m) — dcs+rule+skd — skd/vcp/dcs — B1 H5 M1313 V10 — “Dhṛtarāṣṭra”
- दुःशासनः (दुःशासन, m) — dcs+rule — mw/dcs — B1 M314 V2 — “Dhṛtarāṣṭra”
- विकर्णः (विकर्ण, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “Dhṛtarāṣṭra”
- युयुत्सुः (युयुत्सु, m) — dcs+rule — mw/dcs — — — “Dhṛtarāṣṭra”
- दुःशला (दुःशला, f) — dcs+rule — mw/dcs — M18
- चित्रसेनः (चित्रसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M144 V2 — “Dhṛtarāṣṭra”
- दुर्मुखः (दुर्मुख, m) — dcs+rule+skd — amara/mw/hal/skd/dcs — — — “Dhṛtarāṣṭra”
- दुःसहः (दुःसह, m) — dcs+rule — mw/dcs — — — “Dhṛtarāṣṭra”
- जलसन्धः (जलसंध, m) — dcs+rule — mw/vcp/dcs — M43 — “Dhṛtarāṣṭra”
- दुर्मर्षणः (दुर्मर्षण, m) — dcs+rule — mw/vcp/dcs — M32 — “Dhṛtarāṣṭra”
- विविंशतिः (विविंशति, m) — dcs+rule — mw/dcs — M56
- कौरवः (कौरव, m) — dcs+rule — mw/vcp/dcs — — — “Kuru”
- सुयोधनः (सुयोधन, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Dur-yodhana”
- धार्तराष्ट्रः (धार्तराष्ट्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Dhṛtarāṣṭra”
- दुर्मदः (दुर्मद, m) — dcs+rule — mw/dcs — — — “Dhṛtarāṣṭra”
- दुष्कर्णः (दुष्कर्ण, m) — dcs+rule — mw/dcs — M11 — “Dhṛtarāṣṭra”
- विन्दः (विन्द, m) — dcs+rule — mw/dcs — — — “Dhṛtarāṣṭra”
- अनुविन्दः (अनुविन्द, m) — dcs+rule — mw/dcs — H1 M46 V1
- सुबाहुः (सुबाहु, m) — dcs+rule — mw/dcs — H5 M28 R8 V2 — “Dhṛtarāṣṭra”
- उपचित्रः (उपचित्र, m) — dcs+rule — mw/dcs — M3

### kaurava100 (29)

- दुर्योधनः (दुर्योधन, m) — dcs+rule+skd — skd/vcp/dcs — B1 H5 M1313 V10
- सुयोधनः (सुयोधन, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- दुःशासनः (दुःशासन, m) — dcs+rule — mw/dcs — B1 M314 V2
- दुःसहः (दुःसह, m) — dcs+rule — mw/dcs — —
- दुःशलः (दुःशल, m) — dcs+rule — mw/dcs — M4
- जलसन्धः (जलसन्ध, m) — dcs+rule — mw/vcp/dcs — M43
- समः (सम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — M2
- सहः (सह, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- विन्दः (विन्द, m) — dcs+rule — mw/dcs — —
- अनुविन्दः (अनुविन्द, m) — dcs+rule — mw/dcs — H1 M46 V1
- दुर्धर्षः (दुर्धर्ष, m) — dcs+rule — mw/dcs — M6 R4
- सुबाहुः (सुबाहु, m) — dcs+rule — mw/dcs — H5 M28 R8 V2
- दुर्मर्षणः (दुर्मर्षण, m) — dcs+rule — mw/vcp/dcs — M32
- दुर्मुखः (दुर्मुख, m) — dcs+rule+skd — amara/mw/hal/skd/dcs — —
- दुष्कर्णः (दुष्कर्ण, m) — dcs+rule — mw/dcs — M11
- विविंशतिः (विविंशति, m) — dcs+rule — mw/dcs — M56
- विकर्णः (विकर्ण, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- शलः (शल, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- सुलोचनः (सुलोचन, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- चित्रः (चित्र, m) — dcs+rule+skd — amara/mw/hal/skd/dcs — —
- उपचित्रः (उपचित्र, m) — dcs+rule — mw/dcs — M3
- चित्राक्षः (चित्राक्ष, m) — dcs+rule — mw/dcs — M3
- चारुचित्रः (चारुचित्र, m) — dcs+rule — mw/vcp/dcs — M5
- दुर्मदः (दुर्मद, m) — dcs+rule — mw/dcs — —
- ऊर्णनाभः (ऊर्णनाभ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- चित्रसेनः (चित्रसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M144 V2
- चित्राङ्गः (चित्राङ्ग, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- युयुत्सुः (युयुत्सु, m) — dcs+rule — mw/dcs — —
- दुःशला (दुःशला, f) — dcs+rule — mw/dcs — M18

### kavya (25)

- रघुवंशः (रघुवंश, m) — rule+skd — mw/skd/vcp — — — “poem”
- कुमारसम्भवः (कुमारसम्भव, m) — rule (regular vowel stem) + MW headword — mw — — — “poem”
- मेघदूतः (मेघदूत, m) — rule (regular vowel stem) + MW headword — mw — — — “poem”
- शाकुन्तलम् (शाकुन्तल, n) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- मालविकाग्निमित्रम् (मालविकाग्निमित्र, n) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- विक्रमोर्वशी (विक्रमोर्वशी, f) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- ऋतुसंहारः (ऋतुसंहार, m) — rule (regular vowel stem) + MW headword — mw/vcp — — — “collection”
- किरातार्जुनीयम् (किरातार्जुनीय, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “poem”
- शिशुपालवधः (शिशुपालवध, m) — rule (regular vowel stem) + MW headword — mw — — — “poem”
- भट्टिकाव्यम् (भट्टिकाव्य, n) — rule (regular vowel stem) + MW headword — mw — — — “poem”
- मुद्राराक्षसम् (मुद्राराक्षस, n) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- उत्तररामचरितम् (उत्तररामचरित, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “drama”
- मालतीमाधवम् (मालतीमाधव, n) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- हर्षचरितम् (हर्षचरित, n) — rule (regular vowel stem) + MW headword — mw — — — “poem”
- गीतगोविन्दम् (गीतगोविन्द, n) — rule (regular vowel stem) + MW headword — mw — — — “drama”
- पञ्चतन्त्रम् (पञ्चतन्त्र, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “collection”
- हितोपदेशः (हितोपदेश, m) — rule+skd — mw/skd/vcp/dcs — — — “collection”
- कथासरित्सागरः (कथासरित्सागर, m) — rule (regular vowel stem) + MW headword — mw — — — “stories”
- नाट्यशास्त्रम् (नाट्यशास्त्र, n) — rule (regular vowel stem) + MW headword — mw — — — “work”
- अष्टाध्यायी (अष्टाध्यायी, f) — rule (regular vowel stem) + MW headword — mw — — — “collection”
- भगवद्गीता (भगवद्गीता, f) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M1 — “poem”
- वेतालपञ्चविंशतिः (वेतालपञ्चविंशति, f) — rule (regular vowel stem) + MW headword — mw — — — “collection”
- शुकसप्ततिः (शुकसप्तति, f) — rule (regular vowel stem) + MW headword — mw — — — “stories”
- रत्नावली (रत्नावली, f) — dcs+rule — mw/vcp/dcs — — — “drama”
- नागानन्दम् (नागानन्द, n) — rule (regular vowel stem) + MW headword — mw — — — “play”

### kavya6 (7)

- मृच्छकटिका (मृच्छकटिका, f) — rule (regular vowel stem) + MW headword — mw — —
- अभिज्ञानशकुन्तलम् (अभिज्ञानशकुन्तल, n) — rule (regular vowel stem) + MW headword — mw — —
- दशकुमारचरितम् (दशकुमारचरित, n) — rule (regular vowel stem) + MW headword — mw/dcs — —
- नैषधीयचरितम् (नैषधीयचरित, n) — rule (regular vowel stem) + MW headword — mw — —
- बुद्धचरितम् (बुद्धचरित, n) — rule (regular vowel stem) + MW headword — mw/dcs — —
- राजतरङ्गिणी (राजतरङ्गिणी, f) — rule (regular vowel stem) + MW headword — mw — —
- कादम्बरी (कादम्बरी, f) — rule+shabda+skd — amara/mw/hal/skd/vcp — —

### king (38)

- इक्ष्वाकुः (इक्ष्वाकु, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — B3 H13 M49 R99 V13 — “king”
- मान्धाता (मान्धातृ, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M51 R8 V13 — “king”
- हरिश्चन्द्रः (हरिश्चन्द्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H4 M18 V1 — “king”
- सगरः (सगर, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H11 M38 R39 V18 — “king”
- दिलीपः (दिलीप, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H6 M21 R11 V4 — “king”
- भगीरथः (भगीरथ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M39 R15 V3 — “king”
- रघुः (रघु, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “king”
- दशरथः (दशरथ, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M18 R227 V6 — “sovereign”
- त्रिशङ्कुः (त्रिशङ्कु, m) — dcs+rule+skd — mw/skd/vcp/dcs — H4 M6 R17 V2 — “king”
- खट्वाङ्गः (खट्वाङ्ग, m) — dcs+rule+skd — mw/skd/dcs — — — “king”
- अम्बरीषः (अम्बरीष, m) — dcs+rule+skd — mw/hal/skd/dcs — B1 H2 M23 R9 V5 — “king”
- अनरण्यः (अनरण्य, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H2 M3 R7 V2 — “king”
- निमिः (निमि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 H2 M9 R2 V7 — “king”
- जनकः (जनक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “king”
- पुरूरवाः (पुरूरवस्, m) — dcs+hw+rule — mw/vcp/dcs — H4 M18 R4 V6 — “king”
- नहुषः (नहुष, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H4 M151 R7 V6 — “king”
- ययातिः (ययाति, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H18 M185 R7 V9 — “monarch”
- पुरुः (पुरु, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “prince”
- यदुः (यदु, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B55 H94 M100 V49 — “king”
- दुष्यन्तः (दुष्यन्त, m) — ap90+dcs+rule — mw/ap90/dcs — M2 R1 V4 — “prince”
- भरतः (भरत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B4 H51 M1401 R479 V18 — “monarch”
- कुरुः (कुरु, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B32 H31 M1659 R6 V16 — “prince”
- शन्तनुः (शंतनु, m) — ap90+dcs+rule — mw/ap90/dcs — H5 M118 V9 — “king”
- प्रतीपः (प्रतीप, m) — dcs+rule+skd — mw/skd/dcs — — — “prince”
- विचित्रवीर्यः (विचित्रवीर्य, m) — dcs+rule+skd — mw/skd/vcp/dcs — H4 M35 V3 — “king”
- धृतराष्ट्रः (धृतराष्ट्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “king”
- परीक्षित् (परीक्षित्, m) — ap90+dcs+hw+rule+skd — mw/skd/ap90/dcs — B12 H4 V7 — “king”
- जनमेजयः (जनमेजय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H66 M300 R1 V7 — “king”
- नलः (नल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “king”
- शिबिः (शिबि, m) — ap90+dcs+rule — mw/ap90/dcs — B3 H4 M69 V5 — “king”
- मुचुकुन्दः (मुचुकुन्द, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “king”
- कार्तवीर्यः (कार्तवीर्य, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H5 M36 R7 V3 — “prince”
- ऋतुपर्णः (ऋतुपर्ण, m) — dcs+rule — mw/dcs — M32 V2 — “king”
- रन्तिदेवः (रन्तिदेव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 M17 V1 — “king”
- विक्रमादित्यः (विक्रमादित्य, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “king”
- भोजः (भोज, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “king”
- चन्द्रगुप्तः (चन्द्रगुप्त, m) — dcs+rule+skd — mw/skd/vcp/dcs — V1 — “king”
- अशोकः (अशोक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “king”

### krishna-story (28)

- कृष्णः (कृष्ण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Devakī”
- यशोदा (यशोदा, f) — dcs+rule+skd — mw/skd/dcs — B4 H29 V17 — “Nanda”
- नन्दः (नन्द, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Kṛṣṇa”
- देवकी (देवकी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B30 H45 M40 V37 — “Kṛṣṇa”
- वसुदेवः (वसुदेव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B29 H81 M38 V42 — “Kṛṣṇa”
- कंसः (कंस, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Devakī”
- पूतना (पूतना, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — H9 M5 V10 — “Kṛṣṇa”
- रुक्मिणी (रुक्मिणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “Kṛṣṇa”
- सत्यभामा (सत्यभामा, f) — dcs+rule+skd — mw/skd/vcp/dcs — H16 M24 V18 — “Kṛṣṇa”
- प्रद्युम्नः (प्रद्युम्न, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B8 H22 M72 V19 — “Kṛṣṇa”
- अनिरुद्धः (अनिरुद्ध, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Vṛṣṇi”
- शिशुपालः (शिशुपाल, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H9 M43 V8 — “Kṛṣṇa”
- जरासन्धः (जरासन्ध, m) — dcs+rule+skd — mw/skd/vcp/dcs — H59 M112 V13 — “Kaṃsa”
- कालियः (कालिय, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H10 M2 R1 V9 — “Kṛṣṇa”
- केशी (केशिन्, m) — dcs+hw+rule+shabda+skd — amara/mw/skd/dcs — — — “Kṛṣṇa”
- चाणूरः (चाणूर, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B1 H16 M2 V16 — “Kaṃsa”
- कुवलयापीडः (कुवलयापीड, m) — dcs+rule+skd — mw/skd/dcs — H4 V6 — “Kaṃsa”
- सान्दीपनिः (सान्दीपनि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H9 V3 — “Kṛṣṇa”
- रोहिणी (रोहिणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Vasudeva”
- उग्रसेनः (उग्रसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B5 H38 M27 V30
- कृतवर्मा (कृतवर्मन्, m) — dcs+rule — mw/vcp/dcs — H4 M238 V6
- अक्रूरः (अक्रूर, m) — dcs+rule+skd — mw/skd/dcs — B2 H35 M23 V43 — “Kṛṣṇa”
- साम्बः (साम्ब, m) — ap90+dcs+rule — mw/ap90/dcs — B6 H7 M43 V12 — “Kṛṣṇa”
- शम्बरः (शम्बर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B3 H21 M43 R6 V18 — “Vṛṣṇi”
- भीष्मकः (भीष्मक, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “Kṛṣṇa”
- रुक्मी (रुक्मिन्, m) — dcs+hw+rule+skd — mw/skd/dcs — B1 H36 M11 V23 — “Kṛṣṇa”
- शतधन्वा (शतधन्वन्, m) — dcs+rule — mw/dcs — H10 M2 V10
- सत्राजित् (सत्राजित्, m) — ap90+dcs+hw+rule+skd — mw/skd/ap90/vcp/dcs — H8 M1 V12 — “Kṛṣṇa”

### mahabharata-place (27)

- हास्तिनपुरम् (हास्तिनपुर, n) — dcs+rule+skd — mw/skd/dcs — — — “city”
- इन्द्रप्रस्थम् (इन्द्रप्रस्थ, n) — dcs+rule+skd — mw/skd/vcp/dcs — M36 — “place”
- कुरुक्षेत्रम् (कुरुक्षेत्र, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H4 M96 V3 — “country”
- द्वारका (द्वारका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “capital”
- द्वारवती (द्वारवती, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B3 H25 M30 V10 — “capital”
- मथुरा (मथुरा, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B5 H39 M6 V26 — “town”
- उपप्लव्यम् (उपप्लव्य, n) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M22 — “capital”
- वारणावतम् (वारणावत, n) — ap90+dcs+rule — mw/ap90/dcs — H1 M38 V2 — “town”
- एकचक्रा (एकचक्रा, f) — dcs+rule — mw/dcs — M18 — “town”
- खाण्डवम् (खाण्डव, n) — dcs+rule+skd — mw/skd/dcs — — — “forest”
- द्वैतवनम् (द्वैतवन, n) — dcs+rule — mw/vcp/dcs — M41 — “forest”
- पञ्चालः (पञ्चाल, m) — dcs+rule+skd — mw/skd/vcp/dcs — B6 H1 M5 — “country”
- मत्स्यः (मत्स्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “people”
- गान्धारः (गान्धार, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H7 M84 R1 V2 — “people”
- मगधः (मगध, m) — ap90+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “country”
- गिरिव्रजः (गिरिव्रज, m) — rule (regular vowel stem) + MW headword — mw/dcs — H1 M15 R2 — “mountain”
- चेदिः (चेदि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H9 M152 V5 — “people”
- विदर्भः (विदर्भ, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H8 M36 R1 V3 — “country”
- मद्रः (मद्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “country”
- प्रभासम् (प्रभास, n) — dcs+rule — mw/dcs — H2 M5 R1 V2 — “place”
- नैमिषम् (नैमिष, n) — dcs+rule — mw/vcp/dcs — B2 M31 R3 V1 — “forest”
- काशिः (काशि, m) — ap90+dcs+rule — mw/ap90/dcs — H5 M56 R3 V15 — “people”
- अङ्गः (अङ्ग, m) — dcs+rule+skd — mw/skd/dcs — B6 H16 M56 R5 V7 — “place”
- कलिङ्गः (कलिङ्ग, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “people”
- त्रिगर्तः (त्रिगर्त, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M107 — “people”
- कुरुजाङ्गलम् (कुरुजाङ्गल, n) — dcs+rule — mw/vcp/dcs — B1 M18 R1 — “country”
- प्राग्ज्योतिषम् (प्राग्ज्योतिष, n) — dcs+rule — mw/dcs — H7 M43 — “city”

### mbh (84)

- अर्जुनः (अर्जुन, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- कृष्णः (कृष्ण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- युधिष्ठिरः (युधिष्ठिर, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B13 H10 M2270 V8
- भीमः (भीम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- दुर्योधनः (दुर्योधन, m) — dcs+rule+skd — skd/vcp/dcs — B1 H5 M1313 V10
- कर्णः (कर्ण, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- द्रौपदी (द्रौपदी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- भीष्मः (भीष्म, m) — dcs+rule+skd — amara/mw/skd/dcs — —
- द्रोणः (द्रोण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- नकुलः (नकुल, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- सहदेवः (सहदेव, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M348 R2 V14
- कुन्ती (कुन्ती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 H6 M542 V2
- भीमसेनः (भीमसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H7 M1215 V8
- गान्धारी (गान्धारी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- धृतराष्ट्रः (धृतराष्ट्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- पाण्डुः (पाण्डु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B15 H7 M885 R2 V8
- विदुरः (विदुर, m) — dcs+rule+skd — amara/mw/skd/dcs — —
- अभिमन्युः (अभिमन्यु, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B3 H3 M207 V4
- शकुनिः (शकुनि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- दुःशासनः (दुःशासन, m) — dcs+rule — mw/dcs — B1 M314 V2
- अश्वत्थामा (अश्वत्थामन्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — B2 H1 M187 V2
- कृपः (कृप, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- माद्री (माद्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- घटोत्कचः (घटोत्कच, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M186 V1
- शिखण्डी (शिखण्डिन्, m) — dcs+hw+rule+skd — mw/hal/skd/vcp/dcs — —
- धृष्टद्युम्नः (धृष्टद्युम्न, m) — dcs+rule — mw/vcp/dcs — H1 M487 V1
- द्रुपदः (द्रुपद, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H5 M363 V1
- विराटः (विराट, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H1 M315
- उत्तरः (उत्तर, m) — dcs+rule+shabda — mw/dcs — B1 M54
- उत्तरा (उत्तरा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- सुभद्रा (सुभद्रा, f) — dcs+rule+skd — mw/skd/dcs — —
- सत्यवती (सत्यवती, f) — dcs+rule+skd — mw/skd/dcs — B4 H3 M104 R2 V7
- शन्तनुः (शंतनु, m) — ap90+dcs+rule — mw/ap90/dcs — H5 M118 V9
- शान्तनुः (शांतनु, m) — dcs+rule+skd — mw/skd/vcp/dcs — H4 M1 V1
- व्यासः (व्यास, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- सञ्जयः (संजय, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — —
- जयद्रथः (जयद्रथ, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H1 M194 V4
- शल्यः (शल्य, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- कीचकः (कीचक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B2 M92 R2
- हिडिम्बा (हिडिम्बा, f) — dcs+rule+skd — mw/skd/dcs — M32 V1
- एकलव्यः (एकलव्य, m) — dcs+rule — mw/vcp/dcs — H4 M20
- परिक्षित् (परिक्षित्, m) — ap90+dcs+hw+rule+skd — mw/skd/ap90/vcp/dcs — M32
- जनमेजयः (जनमेजय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H66 M300 R1 V7
- सात्यकिः (सात्यकि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- कृतवर्मा (कृतवर्मन्, m) — dcs+rule — mw/vcp/dcs — H4 M238 V6
- भूरिश्रवाः (भूरिश्रवस्, m) — dcs+rule+skd — mw/skd/vcp/dcs — H3 M107 V1
- विकर्णः (विकर्ण, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- युयुत्सुः (युयुत्सु, m) — dcs+rule — mw/dcs — —
- अम्बा (अम्बा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अम्बिका (अम्बिका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अम्बालिका (अम्बालिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- चित्राङ्गदा (चित्राङ्गदा, f) — dcs+rule — mw/dcs — M17
- उलूपी (उलूपी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M21 V1
- बभ्रुवाहनः (बभ्रुवाहन, m) — dcs+rule+skd — mw/skd/dcs — M22 V1
- जरासन्धः (जरासंध, m) — dcs+rule+skd — mw/skd/vcp/dcs — H59 M112 V13
- शिशुपालः (शिशुपाल, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H9 M43 V8
- वैशम्पायनः (वैशम्पायन, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H106 M1191 V3
- भगदत्तः (भगदत्त, m) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M119
- सुशर्मा (सुशर्मन्, m) — dcs+rule+skd — mw/skd/vcp/dcs — M66 V2
- पाण्डवः (पाण्डव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- कौरवः (कौरव, m) — dcs+rule — mw/vcp/dcs — —
- पार्थः (पार्थ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- धनञ्जयः (धनंजय, m) — ap90+dcs+rule+skd — amara/mw/hal/skd/ap90/dcs — —
- वृकोदरः (वृकोदर, m) — dcs+rule+skd — mw/skd/vcp/dcs — B4 M335
- वासुदेवः (वासुदेव, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- केशवः (केशव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B11 H83 M502 R1 V58
- कुरुः (कुरु, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B32 H31 M1659 R6 V16
- भरतः (भरत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B4 H51 M1401 R479 V18
- बलदेवः (बलदेव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- राधेयः (राधेय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- गाङ्गेयः (गाङ्गेय, m) — dcs+rule+skd — mw/hal/skd/vcp/dcs — H3 M163 V1
- देवव्रतः (देवव्रत, m) — dcs+rule+skd — mw/skd/vcp/dcs — B3 M49
- इरावान् (इरावत्, m) — dcs+hw+rule — mw/dcs — M32 V1
- रुक्मिणी (रुक्मिणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- प्रद्युम्नः (प्रद्युम्न, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B8 H22 M72 V19
- सावित्री (सावित्री, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- नलः (नल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- दमयन्ती (दमयन्ती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M132
- शकुन्तला (शकुन्तला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 M61 V2
- दुष्यन्तः (दुष्यन्त, m) — ap90+dcs+rule — mw/ap90/dcs — M2 R1 V4
- ययातिः (ययाति, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H18 M185 R7 V9
- अधिरथः (अधिरथ, m) — dcs+rule+skd — mw/skd/dcs — —
- पाञ्चाली (पाञ्चाली, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- सत्यभामा (सत्यभामा, f) — dcs+rule+skd — mw/skd/vcp/dcs — H16 M24 V18

### metre (40)

- गायत्री (गायत्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — — — “metre”
- उष्णिक् (उष्णिह्, f) — shabda+skd — mw/skd/vcp/dcs — B2 V1 — “metre”
- अनुष्टुप् (अनुष्टुभ्, f) — dcs+hw+rule+skd — mw/skd/vcp/dcs — — — “metre”
- बृहती (बृहती, f) — dcs+rule+shabda — amara/mw/dcs — B3 H2 M5 V2 — “metre”
- पङ्क्तिः (पङ्क्ति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “metre”
- त्रिष्टुप् (त्रिष्टुभ्, f) — rule+skd — mw/skd/vcp/dcs — — — “metre”
- जगती (जगती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “metre”
- अतिजगती (अतिजगती, f) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “metre”
- शक्वरी (शक्वरी, f) — dcs+rule+skd — mw/skd/dcs — — — “metre”
- इन्द्रवज्रा (इन्द्रवज्रा, f) — dcs+rule — mw/vcp/dcs — — — “metre”
- उपेन्द्रवज्रा (उपेन्द्रवज्रा, f) — rule (regular vowel stem) + MW headword — mw/vcp — — — “metre”
- उपजातिः (उपजाति, f) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “metre”
- वंशस्थम् (वंशस्थ, n) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- मालिनी (मालिनी, f) — dcs+rule+skd — mw/skd/dcs — — — “metre”
- मन्दाक्रान्ता (मन्दाक्रान्ता, f) — rule+skd — mw/skd/vcp — — — “metre”
- शिखरिणी (शिखरिणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “metre”
- शार्दूलविक्रीडितम् (शार्दूलविक्रीडित, n) — rule+skd — skd/vcp — — — “metre”
- स्रग्धरा (स्रग्धरा, f) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- पृथ्वी (पृथ्वी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “metre”
- हरिणी (हरिणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “metre”
- द्रुतविलम्बितम् (द्रुतविलम्बित, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “metre”
- भुजङ्गप्रयातम् (भुजङ्गप्रयात, n) — rule+skd — mw/skd/vcp — — — “metre”
- तोटकम् (तोटक, n) — rule+skd — mw/skd/vcp — — — “metre”
- रथोद्धता (रथोद्धता, f) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- स्वागता (स्वागता, f) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- आर्या (आर्या, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “metre”
- गीतिः (गीति, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “metre”
- श्लोकः (श्लोक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “metre”
- पुष्पिताग्रा (पुष्पिताग्रा, f) — rule+skd — mw/skd/vcp — — — “metre”
- प्रमिताक्षरा (प्रमिताक्षरा, f) — rule (regular vowel stem) + MW headword — mw/vcp — — — “metre”
- प्रहर्षिणी (प्रहर्षिणी, f) — ap90+rule — mw/ap90 — — — “metre”
- रुचिरा (रुचिरा, f) — dcs+rule+skd — mw/skd/dcs — — — “metre”
- दोधकम् (दोधक, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “metre”
- मत्तमयूरम् (मत्तमयूर, n) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- वैतालीयम् (वैतालीय, n) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- औपच्छन्दसिकम् (औपच्छन्दसिक, n) — ap90+rule — mw/ap90 — — — “metre”
- शालिनी (शालिनी, f) — ap90+rule — mw/ap90/dcs — — — “metre”
- स्रग्विणी (स्रग्विणी, f) — rule (regular vowel stem) + MW headword — mw — — — “metre”
- वियोगिनी (वियोगिनी, f) — ap90+rule — mw/ap90 — — — “metre”
- इन्द्रवंशा (इन्द्रवंशा, f) — rule (regular vowel stem) + MW headword — mw/vcp — — — “metre”

### mountain-names (13)

- उदयाचलः (उदयाचल, m) — dcs+rule — mw/dcs — —
- अस्ताचलः (अस्ताचल, m) — rule+skd — mw/skd/vcp — —
- मन्दराचलः (मन्दराचल, m) — rule; a compound of the confirmed headword मन्दर —  — —
- अरुणाचलः (अरुणाचल, m) — rule; a compound of the confirmed headword अरुण —  — —
- हिमाचलः (हिमाचल, m) — dcs+rule — mw/dcs — —
- हिमालयः (हिमालय, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- हिमाद्रिः (हिमाद्रि, m) — rule+skd — mw/skd/dcs — —
- गोवर्धनः (गोवर्धन, m) — dcs+rule+skd — mw/skd/dcs — —
- महेन्द्रः (महेन्द्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- ऋष्यमूकः (ऋष्यमूक, m) — rule+skd — skd/vcp/dcs — M1 R6
- पारियात्रः (पारियात्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — M8 R3 V5
- प्रस्रवणः (प्रस्रवण, m) — rule+skd — mw/skd/dcs — M1 R8
- वेङ्कटः (वेङ्कट, m) — ap90+rule — mw/ap90 — —

### naga (14)

- वासुकिः (वासुकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B3 H4 M80 R7 V8 — “serpent”
- शेषः (शेष, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “serpent”
- तक्षकः (तक्षक, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Nāga”
- कालियः (कालिय, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — H10 M2 R1 V9 — “Nāga”
- कर्कोटकः (कर्कोटक, m) — ap90+dcs+rule — mw/ap90/dcs — — — “Nāga”
- पद्मः (पद्म, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “serpent”
- महापद्मः (महापद्म, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — H1 M2 R2 V6 — “Nāga”
- शङ्खः (शङ्ख, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Nāga”
- कुलिकः (कुलिक, m) — dcs+rule+skd — mw/skd/dcs — — — “Nāga”
- ऐरावतः (ऐरावत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Nāga”
- धृतराष्ट्रः (धृतराष्ट्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Nāga”
- शेषनागः (शेषनाग, m) — rule (regular vowel stem) + MW headword — mw — — — “serpent”
- कौरव्यः (कौरव्य, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Nāga”
- उलूपी (उलूपी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M21 V1 — “Nāga”

### nakshatra (34)

- अश्विनी (अश्विनी, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — M1
- भरणी (भरणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- कृत्तिका (कृत्तिका, f) — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — H2 M23 R2 V4
- रोहिणी (रोहिणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- मृगशिरः (मृगशिरस्, n) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- मृगशीर्षम् (मृगशीर्ष, n) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- आर्द्रा (आर्द्रा, f) — dcs+rule+skd — mw/skd/dcs — —
- पुनर्वसुः (पुनर्वसु, m) — dcs+rule+skd — mw/skd/vcp/dcs — M5 R2 V2
- पुष्यः (पुष्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- तिष्यः (तिष्य, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H1 M3 R2 V2
- आश्लेषा (आश्लेषा, f) — dcs+rule — mw/dcs — M2
- मघा (मघा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M8 R1 V3
- पूर्वफल्गुनी (पूर्वफल्गुनी, f) — rule+skd — mw/skd — —
- उत्तरफल्गुनी (उत्तरफल्गुनी, f) — rule+skd — skd/vcp — —
- फल्गुनी (फल्गुनी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M5 R3
- हस्तः (हस्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- चित्रा (चित्रा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- स्वातिः (स्वाति, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — H1 M4 R3 V1
- विशाखा (विशाखा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- अनुराधा (अनुराधा, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- ज्येष्ठा (ज्येष्ठा, f) — dcs+rule+skd — mw/hal/skd/dcs — —
- मूलम् (मूल, n) — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — —
- पूर्वाषाढा (पूर्वाषाढा, f) — dcs+rule+skd — mw/skd/dcs — —
- उत्तराषाढा (उत्तराषाढा, f) — rule+skd — mw/skd/vcp/dcs — —
- अषाढा (अषाढा, f) — dcs+rule — mw/dcs — M4
- श्रवणः (श्रवण, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — B1 M6 R1
- श्रवणा (श्रवणा, f) — dcs+rule+skd — mw/skd/dcs — H3
- धनिष्ठा (धनिष्ठा, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- श्रविष्ठा (श्रविष्ठा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H4 M1
- शतभिषा (शतभिषा, f) — dcs+rule+skd — mw/skd/dcs — —
- भाद्रपदा (भाद्रपदा, f) — rule+shabda+skd — amara/mw/skd/vcp — —
- रेवती (रेवती, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H7 M7 V6
- अभिजित् (अभिजित्, m) — ap90+dcs+hw+rule — mw/ap90/dcs — B3 H3 M2 R2 V2
- प्रोष्ठपदा (प्रोष्ठपदा, f) — rule+shabda — amara/mw — —

### naraka (20)

- तामिस्रः (तामिस्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “hell”
- अन्धतामिस्रः (अन्धतामिस्र, m) — dcs+rule — mw/dcs — — — “hell”
- रौरवः (रौरव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “hell”
- महारौरवः (महारौरव, m) — rule+shabda+skd — amara/mw/skd/vcp/dcs — V1 — “hell”
- कुम्भीपाकः (कुम्भीपाक, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “hell”
- कालसूत्रम् (कालसूत्र, n) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “hell”
- असिपत्रवनम् (असिपत्रवन, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “hell”
- अवीचिः (अवीचि, m) — rule+shabda+skd — amara/mw/skd/vcp — — — “hell”
- वैतरणी (वैतरणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — B1 M20 R1 V2 — “region”
- सूकरमुखम् (सूकरमुख, n) — rule (regular vowel stem) + MW headword — mw — — — “hell”
- अन्धकूपः (अन्धकूप, m) — rule+skd — mw/skd/vcp/dcs — — — “hell”
- तप्तकुम्भः (तप्तकुम्भ, m) — dcs+rule+skd — mw/skd/vcp/dcs — V2 — “hell”
- लालाभक्षः (लालाभक्ष, m) — rule (regular vowel stem) + MW headword — mw/dcs — V2 — “hell”
- सारमेयादनम् (सारमेयादन, n) — rule (regular vowel stem) + MW headword — mw — — — “hell”
- अयःपानम् (अयःपान, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “hell”
- क्षारकर्दमः (क्षारकर्दम, m) — rule (regular vowel stem) + MW headword — mw — — — “hell”
- पूयोदः (पूयोद, m) — rule (regular vowel stem) + MW headword — mw — — — “hell”
- सन्दंशः (संदंश, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Naraka”
- शाल्मली (शाल्मली, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — M1 R4 — “infernal”
- महाज्वालः (महाज्वाल, m) — dcs+rule+skd — mw/skd/dcs — — — “hell”

### pandava (22)

- अर्जुनः (अर्जुन, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Arjuna”
- युधिष्ठिरः (युधिष्ठिर, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B13 H10 M2270 V8 — “Pāṇḍ”
- भीमः (भीम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “Pāṇḍ”
- नकुलः (नकुल, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “Mādrī”
- सहदेवः (सहदेव, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M348 R2 V14 — “Pāṇḍ”
- भीमसेनः (भीमसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H7 M1215 V8 — “Pāṇḍ”
- पाण्डवः (पाण्डव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Pāṇḍ”
- पार्थः (पार्थ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Yudhi”
- धनञ्जयः (धनंजय, m) — ap90+dcs+rule+skd — amara/mw/hal/skd/ap90/dcs — — — “Arjuna”
- वृकोदरः (वृकोदर, m) — dcs+rule+skd — mw/skd/vcp/dcs — B4 M335 — “Bhīma”
- धर्मराजः (धर्मराज, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Yudhi”
- कौन्तेयः (कौन्तेय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Kuntī”
- फाल्गुनः (फाल्गुन, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Arjuna”
- फल्गुनः (फल्गुन, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Arjuna”
- सव्यसाची (सव्यसाचिन्, m) — dcs+rule+skd — mw/skd/dcs — H1 M223 — “Arjuna”
- किरीटी (किरीटिन्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — M181 R1 V1 — “Arjuna”
- बीभत्सुः (बीभत्सु, m) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M136 — “Arjuna”
- गुडाकेशः (गुडाकेश, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Arjuna”
- अजातशत्रुः (अजातशत्रु, m) — dcs+rule+skd — mw/skd/vcp/dcs — B4 H1 M36 V1 — “Yudhi”
- धर्मपुत्रः (धर्मपुत्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Yudhi”
- माद्रेयः (माद्रेय, m) — ap90+dcs+rule — mw/ap90/dcs — — — “Nakula”
- जिष्णुः (जिष्णु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Arjuna”

### pandava5 (21)

- युधिष्ठिरः (युधिष्ठिर, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B13 H10 M2270 V8
- धर्मराजः (धर्मराज, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- अजातशत्रुः (अजातशत्रु, m) — dcs+rule+skd — mw/skd/vcp/dcs — B4 H1 M36 V1
- भीमः (भीम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — —
- भीमसेनः (भीमसेन, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H7 M1215 V8
- वृकोदरः (वृकोदर, m) — dcs+rule+skd — mw/skd/vcp/dcs — B4 M335
- अर्जुनः (अर्जुन, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- पार्थः (पार्थ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- धनञ्जयः (धनञ्जय, m) — ap90+dcs+rule+skd — amara/mw/hal/skd/ap90/dcs — —
- फाल्गुनः (फाल्गुन, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- फल्गुनः (फल्गुन, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- गुडाकेशः (गुडाकेश, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- जिष्णुः (जिष्णु, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- सव्यसाची (सव्यसाचिन्, m) — dcs+rule+skd — mw/skd/dcs — H1 M223
- किरीटी (किरीटिन्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — M181 R1 V1
- नकुलः (नकुल, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- सहदेवः (सहदेव, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H3 M348 R2 V14
- कौन्तेयः (कौन्तेय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- माद्रेयः (माद्रेय, m) — ap90+dcs+rule — mw/ap90/dcs — —
- बीभत्सुः (बीभत्सु, m) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M136
- धर्मपुत्रः (धर्मपुत्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — —

### poet (53)

- वाल्मीकिः (वाल्मीकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — M7 R27 V2 — “author”
- व्यासः (व्यास, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sage”
- कालिदासः (कालिदास, m) — rule+skd — mw/skd/vcp — — — “poet”
- भासः (भास, m) — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — — — “poet”
- भवभूतिः (भवभूति, m) — rule+skd — mw/skd/vcp — — — “poet”
- बाणः (बाण, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “poet”
- भारविः (भारवि, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “author”
- माघः (माघ, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “poet”
- दण्डी (दण्डिन्, m) — dcs+hw+rule+shabda+skd — mw/hal/skd/vcp/dcs — — — “author”
- श्रीहर्षः (श्रीहर्ष, m) — rule (regular vowel stem) + MW headword — mw — — — “author”
- जयदेवः (जयदेव, m) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — — — “author”
- भर्तृहरिः (भर्तृहरि, m) — rule+skd — mw/skd/vcp/dcs — — — “poet”
- अश्वघोषः (अश्वघोष, m) — rule (regular vowel stem) + MW headword — mw — — — “author”
- शूद्रकः (शूद्रक, m) — ap90+dcs+rule — mw/ap90/dcs — — — “author”
- विशाखदत्तः (विशाखदत्त, m) — rule (regular vowel stem) + MW headword — mw — — — “author”
- बिल्हणः (बिल्हण, m) — ap90+rule — mw/ap90 — — — “poet”
- कल्हणः (कल्हण, m) — rule (regular vowel stem) + MW headword — mw — — — “author”
- सोमदेवः (सोमदेव, m) — dcs+rule — mw/dcs — — — “author”
- विष्णुशर्मा (विष्णुशर्मन्, m) — dcs+rule — mw/dcs — — — “author”
- राजशेखरः (राजशेखर, m) — dcs+rule — mw/dcs — — — “author”
- मम्मटः (मम्मट, m) — ap90+rule — mw/ap90 — — — “author”
- आनन्दवर्धनः (आनन्दवर्धन, m) — rule (regular vowel stem) + MW headword — mw — — — “poet”
- अभिनवगुप्तः (अभिनवगुप्त, m) — dcs+rule — mw/dcs — — — “author”
- पाणिनिः (पाणिनि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “grammarian”
- पतञ्जलिः (पतञ्जलि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “grammarian”
- कात्यायनः (कात्यायन, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 M1 R4 — “author”
- चाणक्यः (चाणक्य, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “author”
- कौटिल्यः (कौटिल्य, m) — dcs+rule — mw/dcs — V2 — “grammarian”
- शङ्करः (शङ्कर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H8 M82 R11 V17 — “author”
- शङ्कराचार्यः (शङ्कराचार्य, m) — rule+skd — mw/skd — — — “teacher”
- रामानुजः (रामानुज, m) — dcs+rule — mw/dcs — R4 — “author”
- आर्यभटः (आर्यभट, m) — rule (regular vowel stem) + MW headword — mw — — — “astronomer”
- वराहमिहिरः (वराहमिहिर, m) — rule (regular vowel stem) + MW headword — mw — — — “astronomer”
- भास्करः (भास्कर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “author”
- ब्रह्मगुप्तः (ब्रह्मगुप्त, m) — dcs+rule — mw/dcs — — — “astronomer”
- चरकः (चरक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “physician”
- सुश्रुतः (सुश्रुत, m) — dcs+rule — vcp/dcs — M1 V2 — “author”
- वाग्भटः (वाग्भट, m) — dcs+rule — mw/dcs — — — “author”
- अमरसिंहः (अमरसिंह, m) — rule (regular vowel stem) + MW headword — mw — — — “lexicographer”
- हलायुधः (हलायुध, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H14 M30 V5 — “poet”
- यास्कः (यास्क, m) — ap90+dcs+rule+shabda — mw/ap90/dcs — — — “author”
- पिङ्गलः (पिङ्गल, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “author”
- जैमिनिः (जैमिनि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 M8 V3 — “sage”
- कणादः (कणाद, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “author”
- बादरायणः (बादरायण, m) — ap90+dcs+rule — mw/ap90/dcs — B4 M2 — “teacher”
- वात्स्यायनः (वात्स्यायन, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “author”
- नागार्जुनः (नागार्जुन, m) — dcs+rule — mw/dcs — — — “teacher”
- धर्मकीर्तिः (धर्मकीर्ति, m) — dcs+rule — mw/dcs — — — “philosopher”
- क्षेमेन्द्रः (क्षेमेन्द्र, m) — rule (regular vowel stem) + MW headword — mw — — — “poet”
- वररुचिः (वररुचि, m) — dcs+rule+skd — mw/skd/dcs — — — “grammarian”
- भरतः (भरत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B4 H51 M1401 R479 V18 — “teacher”
- कपिलः (कपिल, m) — dcs+rule+shabda — amara/mw/hal/vcp/dcs — — — “sage”
- गौतमः (गौतम, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “teacher”

### purana (28)

- ब्रह्मपुराणम् (ब्रह्मपुराण, n) — rule; a compound of the confirmed headword ब्रह्म —  — —
- पद्मपुराणम् (पद्मपुराण, n) — rule; a compound of the confirmed headword पद्म —  — —
- विष्णुपुराणम् (विष्णुपुराण, n) — rule; a compound of the confirmed headword विष्णु —  — —
- शिवपुराणम् (शिवपुराण, n) — rule; a compound of the confirmed headword शिव —  — —
- वायुपुराणम् (वायुपुराण, n) — rule; a compound of the confirmed headword वायु —  — —
- भागवतपुराणम् (भागवतपुराण, n) — rule; a compound of the confirmed headword भागवत —  — —
- भागवतम् (भागवत, n) — dcs+rule+skd — mw/skd/dcs — —
- नारदपुराणम् (नारदपुराण, n) — rule; a compound of the confirmed headword नारद —  — —
- नारदीयपुराणम् (नारदीयपुराण, n) — rule; a compound of the confirmed headword नारदीय —  — —
- मार्कण्डेयपुराणम् (मार्कण्डेयपुराण, n) — rule; a compound of the confirmed headword मार्कण्डेय —  — —
- अग्निपुराणम् (अग्निपुराण, n) — rule; a compound of the confirmed headword अग्नि —  — —
- भविष्यपुराणम् (भविष्यपुराण, n) — rule; a compound of the confirmed headword भविष्य —  — —
- ब्रह्मवैवर्तपुराणम् (ब्रह्मवैवर्तपुराण, n) — rule; a compound of the confirmed headword ब्रह्मवैवर्त —  — —
- लिङ्गपुराणम् (लिङ्गपुराण, n) — rule; a compound of the confirmed headword लिङ्ग —  — —
- वराहपुराणम् (वराहपुराण, n) — rule; a compound of the confirmed headword वराह —  — —
- वाराहपुराणम् (वाराहपुराण, n) — rule; a compound of the confirmed headword वाराह —  — —
- स्कन्दपुराणम् (स्कन्दपुराण, n) — rule; a compound of the confirmed headword स्कन्द —  — —
- वामनपुराणम् (वामनपुराण, n) — rule; a compound of the confirmed headword वामन —  — —
- कूर्मपुराणम् (कूर्मपुराण, n) — rule; a compound of the confirmed headword कूर्म —  — —
- मत्स्यपुराणम् (मत्स्यपुराण, n) — rule; a compound of the confirmed headword मत्स्य —  — —
- गरुडपुराणम् (गरुडपुराण, n) — rule; a compound of the confirmed headword गरुड —  — —
- ब्रह्माण्डपुराणम् (ब्रह्माण्डपुराण, n) — rule; a compound of the confirmed headword ब्रह्माण्ड —  — —
- कालिकापुराणम् (कालिकापुराण, n) — rule; a compound of the confirmed headword कालिका —  — —
- नरसिंहपुराणम् (नरसिंहपुराण, n) — rule; a compound of the confirmed headword नरसिंह —  — —
- साम्बपुराणम् (साम्बपुराण, n) — rule; a compound of the confirmed headword साम्ब —  — —
- कल्किपुराणम् (कल्किपुराण, n) — rule; a compound of the confirmed headword कल्कि —  — —
- गणेशपुराणम् (गणेशपुराण, n) — rule; a compound of the confirmed headword गणेश —  — —
- सौरपुराणम् (सौरपुराण, n) — rule; a compound of the confirmed headword सौर —  — —

### raga (15)

- भैरवः (भैरव, m) — dcs+rule+skd — amara/mw/skd/vcp/dcs — M3 — “Rāga”
- भैरवी (भैरवी, f) — dcs+rule+skd — mw/hal/skd/dcs — — — “Rāgiṇī”
- मालवः (मालव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M24 R1 V1 — “Rāga”
- मालकौशः (मालकौश, m) — ap90+rule+skd — mw/skd/ap90 — — — “Rāga”
- श्रीः (श्री, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rāga”
- हिन्दोलः (हिन्दोल, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “Rāga”
- मेघः (मेघ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rāga”
- दीपकः (दीपक, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “Rāga”
- केदारः (केदार, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rāga”
- कल्याणः (कल्याण, m) — dcs+rule — mw/dcs — — — “Rāga”
- मल्लारः (मल्लार, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “Rāga”
- कामोदः (कामोद, m) — rule (regular vowel stem) + MW headword — mw — — — “Rāga”
- गुर्जरी (गुर्जरी, f) — rule+skd — mw/skd — — — “Rāgiṇī”
- ललितः (ललित, m) — rule+skd — mw/skd/dcs — — — “Rāga”
- नटनारायणः (नटनारायण, m) — rule+skd — mw/skd/vcp — — — “Rāga”

### rakshasa (58)

- रावणः (रावण, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H10 M76 R962 V3 — “Rākṣas”
- कुम्भकर्णः (कुम्भकर्ण, m) — dcs+rule — mw/vcp/dcs — B1 M25 R171 — “Rākṣas”
- विभीषणः (विभीषण, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rāvaṇa”
- इन्द्रजित् (इन्द्रजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H1 M13 R93 — “Rāvaṇa”
- शूर्पणखा (शूर्पणखा, f) — dcs+rule+skd — mw/skd/dcs — M5 R28 — “Rāvaṇa”
- मारीचः (मारीच, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rākṣas”
- मेघनादः (मेघनाद, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rāvaṇa”
- खरः (खर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “demon”
- दूषणः (दूषण, m) — dcs+rule+skd — mw/skd/dcs — M8 R34 V1 — “Rāvaṇa”
- त्रिशिराः (त्रिशिरस्, m) — dcs+rule+skd — mw/skd/vcp/dcs — M12 R44 — “Rākṣas”
- अक्षः (अक्ष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Rāvaṇa”
- प्रहस्तः (प्रहस्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- सुबाहुः (सुबाहु, m) — dcs+rule — mw/dcs — H5 M28 R8 V2 — “demon”
- विराधः (विराध, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- कबन्धः (कबन्ध, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M6 R28 V2 — “Rākṣas”
- हिडिम्बः (हिडिम्ब, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M32 — “Rākṣas”
- बकः (बक, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “demon”
- घटोत्कचः (घटोत्कच, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M186 V1 — “Rākṣas”
- महोदरः (महोदर, m) — dcs+rule — mw/dcs — M9 R52 — “demon”
- अतिकायः (अतिकाय, m) — dcs+rule — mw/dcs — M1 R31 — “Rākṣas”
- कुम्भः (कुम्भ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rākṣas”
- निकुम्भः (निकुम्भ, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- त्रिजटा (त्रिजटा, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rākṣas”
- सिंहिका (सिंहिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M2 R4 V2 — “Rākṣas”
- धूम्राक्षः (धूम्राक्ष, m) — dcs+rule — mw/dcs — M6 R30
- मकराक्षः (मकराक्ष, m) — dcs+rule — mw/vcp/dcs — R12 — “Rākṣas”
- जम्बुमाली (जम्बुमालिन्, m) — dcs+rule — mw/dcs — R10
- कैकसी (कैकसी, f) — dcs+rule — mw/dcs — R5 — “Rākṣas”
- हिडिम्बा (हिडिम्बा, f) — dcs+rule+skd — mw/skd/dcs — M32 V1
- रावणः (रावण, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H10 M76 R962 V3 — “Rākṣas”
- कुम्भकर्णः (कुम्भकर्ण, m) — dcs+rule — mw/vcp/dcs — B1 M25 R171 — “Rākṣas”
- विभीषणः (विभीषण, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rāvaṇa”
- इन्द्रजित् (इन्द्रजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H1 M13 R93 — “Rāvaṇa”
- शूर्पणखा (शूर्पणखा, f) — dcs+rule+skd — mw/skd/dcs — M5 R28 — “Rāvaṇa”
- मारीचः (मारीच, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rākṣas”
- मेघनादः (मेघनाद, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rāvaṇa”
- खरः (खर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “demon”
- दूषणः (दूषण, m) — dcs+rule+skd — mw/skd/dcs — M8 R34 V1 — “Rāvaṇa”
- त्रिशिराः (त्रिशिरस्, m) — dcs+rule+skd — mw/skd/vcp/dcs — M12 R44 — “Rākṣas”
- अक्षः (अक्ष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Rāvaṇa”
- प्रहस्तः (प्रहस्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- सुबाहुः (सुबाहु, m) — dcs+rule — mw/dcs — H5 M28 R8 V2 — “demon”
- विराधः (विराध, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- कबन्धः (कबन्ध, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M6 R28 V2 — “Rākṣas”
- हिडिम्बः (हिडिम्ब, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M32 — “Rākṣas”
- बकः (बक, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — — — “demon”
- घटोत्कचः (घटोत्कच, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M186 V1 — “Rākṣas”
- महोदरः (महोदर, m) — dcs+rule — mw/dcs — M9 R52 — “demon”
- अतिकायः (अतिकाय, m) — dcs+rule — mw/dcs — M1 R31 — “Rākṣas”
- कुम्भः (कुम्भ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rākṣas”
- निकुम्भः (निकुम्भ, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Rākṣas”
- त्रिजटा (त्रिजटा, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rākṣas”
- सिंहिका (सिंहिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M2 R4 V2 — “Rākṣas”
- धूम्राक्षः (धूम्राक्ष, m) — dcs+rule — mw/dcs — M6 R30
- मकराक्षः (मकराक्ष, m) — dcs+rule — mw/vcp/dcs — R12 — “Rākṣas”
- जम्बुमाली (जम्बुमालिन्, m) — dcs+rule — mw/dcs — R10
- कैकसी (कैकसी, f) — dcs+rule — mw/dcs — R5 — “Rākṣas”
- हिडिम्बा (हिडिम्बा, f) — dcs+rule+skd — mw/skd/dcs — M32 V1

### ramayana (72)

- रामः (राम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- सीता (सीता, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- लक्ष्मणः (लक्ष्मण, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — H1 M89 R987 V5
- हनुमान् (हनुमत्, m) — hw+rule — mw/dcs — B3 M36 R456 V1
- रावणः (रावण, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H10 M76 R962 V3
- भरतः (भरत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B4 H51 M1401 R479 V18
- दशरथः (दशरथ, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M18 R227 V6
- सुग्रीवः (सुग्रीव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B2 H3 M79 R544 V2
- विभीषणः (विभीषण, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- कुम्भकर्णः (कुम्भकर्ण, m) — dcs+rule — mw/vcp/dcs — B1 M25 R171
- शत्रुघ्नः (शत्रुघ्न, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M6 R138 V7
- वाली (वालिन्, m) — dcs+rule — mw/dcs — H1 M20 R230 V1
- कौसल्या (कौसल्या, f) — dcs+rule — mw/dcs — H1 M24 R139
- कैकेयी (कैकेयी, f) — dcs+rule+skd — mw/skd/dcs — —
- सुमित्रा (सुमित्रा, f) — dcs+rule+skd — mw/skd/vcp/dcs — M2 R56
- अङ्गदः (अङ्गद, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — B1 H4 M21 R192 V2
- जाम्बवान् (जाम्बवत्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H7 M4 R70 V6
- इन्द्रजित् (इन्द्रजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H1 M13 R93
- मन्दोदरी (मन्दोदरी, f) — dcs+rule+skd — mw/skd/vcp/dcs — M1 R7
- शूर्पणखा (शूर्पणखा, f) — dcs+rule+skd — mw/skd/dcs — M5 R28
- मारीचः (मारीच, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- जटायुः (जटायु, m) — ap90+rule+skd — mw/skd/ap90/dcs — M2 R5
- जटायुः (जटायुस्, m) — ap90+hw+rule+skd — skd/ap90/dcs — M4 R27
- सम्पातिः (सम्पाति, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M4 R23
- शबरी (शबरी, f) — dcs+rule — mw/dcs — —
- गुहः (गुह, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B2 H8 M14 R54 V4
- जनकः (जनक, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- विश्वामित्रः (विश्वामित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B1 H14 M172 R163 V11
- वसिष्ठः (वसिष्ठ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B9 H24 M234 R148 V33
- वाल्मीकिः (वाल्मीकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — M7 R27 V2
- अगस्त्यः (अगस्त्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- अहल्या (अहल्या, f) — dcs+rule+skd — mw/skd/dcs — M8 R9 V3
- ऊर्मिला (ऊर्मिला, f) — ap90+dcs+rule — mw/ap90/vcp/dcs — R7
- मन्थरा (मन्थरा, f) — dcs+rule+skd — mw/skd/dcs — M3 R28
- सुमन्त्रः (सुमन्त्र, m) — dcs+rule+skd — mw/skd/dcs — R76
- लवः (लव, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- कुशः (कुश, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- खरः (खर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- दूषणः (दूषण, m) — dcs+rule+skd — mw/skd/dcs — M8 R34 V1
- नलः (नल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- नीलः (नील, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- सुषेणः (सुषेण, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- तारा (तारा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- रुमा (रुमा, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — R11
- अत्रिः (अत्रि, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- भरद्वाजः (भरद्वाज, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- शरभङ्गः (शरभङ्ग, m) — dcs+rule — mw/dcs — M3 R20
- सुतीक्ष्णः (सुतीक्ष्ण, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- कबन्धः (कबन्ध, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M6 R28 V2
- विराधः (विराध, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- अक्षः (अक्ष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- प्रहस्तः (प्रहस्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- त्रिजटा (त्रिजटा, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- मेघनादः (मेघनाद, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- राघवः (राघव, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- जानकी (जानकी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- वैदेही (वैदेही, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- मारुतिः (मारुति, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- दशग्रीवः (दशग्रीव, m) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M26 R151
- ऋष्यशृङ्गः (ऋष्यशृङ्ग, m) — dcs+rule+skd — skd/vcp/dcs — H1 M4 R16
- शान्ता (शान्ता, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- माण्डवी (माण्डवी, f) — rule (regular vowel stem) + MW headword — mw/dcs — R1
- विश्रवाः (विश्रवस्, m) — dcs+hw+rule — mw/dcs — B1 M6 R20
- कैकसी (कैकसी, f) — dcs+rule — mw/dcs — R5
- जम्बुमाली (जम्बुमालिन्, m) — dcs+rule — mw/dcs — R10
- भार्गवः (भार्गव, m) — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — —
- केसरी (केसरिन्, m) — dcs+hw+rule+shabda+skd — amara/hal/skd/dcs — —
- अञ्जना (अञ्जना, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — R5
- सुरसा (सुरसा, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- कुबेरः (कुबेर, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — —
- दशाननः (दशानन, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- दाशरथिः (दाशरथि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —

### ramayana-place (24)

- अयोध्या (अयोध्या, f) — dcs+rule+skd — mw/skd/dcs — — — “capital”
- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323 — “town”
- किष्किन्धा (किष्किन्धा, f) — dcs+rule — mw/dcs — M8 R38 — “mountain”
- मिथिला (मिथिला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H3 M29 R22 V1 — “city”
- चित्रकूटः (चित्रकूट, m) — dcs+rule+skd — mw/skd/vcp/dcs — M5 R41 — “district”
- जनस्थानम् (जनस्थान, n) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M4 R63 — “forest”
- पम्पा (पम्पा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M3 R36 — “river”
- नन्दिग्रामः (नन्दिग्राम, m) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M2 R15
- ऋष्यमूकः (ऋष्यमूक, m) — rule+skd — skd/vcp/dcs — M1 R6
- प्रस्रवणः (प्रस्रवण, m) — rule+skd — mw/skd/dcs — M1 R8 — “place”
- महेन्द्रः (महेन्द्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “mountain”
- कोसलः (कोसल, m) — ap90+rule — mw/ap90/vcp/dcs — M35 R18 V2 — “country”
- विदेहः (विदेह, m) — dcs+rule+skd — mw/skd/vcp/dcs — B7 H2 M27 R14 V4 — “country”
- केकयः (केकय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H1 M166 R11 V2
- गिरिव्रजः (गिरिव्रज, m) — rule (regular vowel stem) + MW headword — mw/dcs — H1 M15 R2 — “mountain”
- सरयूः (सरयू, f) — rule (regular vowel stem) + MW headword — mw/dcs — — — “river”
- तमसा (तमसा, f) — dcs+rule+skd — mw/skd/dcs — M2 R9 — “river”
- गोदावरी (गोदावरी, f) — dcs+rule+skd — mw/hal/skd/dcs — M10 R20 V1 — “river”
- मन्दाकिनी (मन्दाकिनी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H2 M11 R20 — “river”
- त्रिकूटः (त्रिकूट, m) — dcs+rule+shabda+skd — amara/skd/vcp/dcs — M3 R8 V1 — “mountain”
- सुवेलः (सुवेल, m) — rule+skd — mw/skd/vcp/dcs — R12 — “mountain”
- मलयः (मलय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 M18 R14 V2 — “mountain”
- विन्ध्यः (विन्ध्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H7 M25 R41 V3
- मधुवनम् (मधुवन, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H3 M1 R16 V1 — “forest”

### ramayana-yatra:ally.hanuman (1)

- हनुमान् (हनुमान्, m) — hw+rule — mw/dcs — B3 M36 R456 V1

### ramayana-yatra:ally.jambavan (1)

- जाम्बवान् (जाम्बवान्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H7 M4 R70 V6

### ramayana-yatra:ally.lakshmana (1)

- लक्ष्मणः (लक्ष्मण, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — H1 M89 R987 V5

### ramayana-yatra:ally.sugriva (1)

- सुग्रीवः (सुग्रीव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B2 H3 M79 R544 V2

### ramayana-yatra:enemy.dhumraksha (1)

- धूम्राक्षः (धूम्राक्ष, m) — dcs+rule — mw/dcs — M6 R30

### ramayana-yatra:enemy.dushana (1)

- दूषणम् (दूषण, n) — dcs+rule — mw/vcp/dcs — M8 R34 V1

### ramayana-yatra:enemy.hanuman_duel (1)

- हनुमान् (हनुमान्, m) — hw+rule — mw/dcs — B3 M36 R456 V1

### ramayana-yatra:enemy.indrajit (1)

- इन्द्रजित् (इन्द्रजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H1 M13 R93

### ramayana-yatra:enemy.kabandha (1)

- कबन्धः (कबन्ध, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H1 M6 R28 V2

### ramayana-yatra:enemy.kumbhakarna (1)

- कुम्भकर्णः (कुम्भकर्ण, m) — dcs+rule — mw/vcp/dcs — B1 M25 R171

### ramayana-yatra:enemy.lanka_devi (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:enemy.ravana (1)

- रावणः (रावण, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H10 M76 R962 V3

### ramayana-yatra:enemy.simhika (1)

- सिंहिका (सिंहिका, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M2 R4 V2

### ramayana-yatra:enemy.subahu (1)

- सुबाहुः (सुबाहु, m) — dcs+rule — mw/dcs — H5 M28 R8 V2

### ramayana-yatra:person.ahalya (1)

- अहल्या (अहल्या, f) — dcs+rule+skd — mw/skd/dcs — M8 R9 V3

### ramayana-yatra:person.angada (1)

- अङ्गदः (अङ्गद, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — B1 H4 M21 R192 V2

### ramayana-yatra:person.bharata (1)

- भरतः (भरत, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B4 H51 M1401 R479 V18

### ramayana-yatra:person.dasharatha (1)

- दशरथः (दशरथ, m) — dcs+rule+skd — mw/skd/vcp/dcs — H5 M18 R227 V6

### ramayana-yatra:person.guard (1)

- द्वारपालः (द्वारपाल, m) — dcs+rule+shabda — amara/mw/hal/dcs — M18 R2 V1

### ramayana-yatra:person.guha (1)

- गुहः (गुह, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B2 H8 M14 R54 V4

### ramayana-yatra:person.hanuman (1)

- हनुमान् (हनुमान्, m) — hw+rule — mw/dcs — B3 M36 R456 V1

### ramayana-yatra:person.hunter (1)

- निषादः (निषाद, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — B1 H3 M59 R20 V3

### ramayana-yatra:person.indrajit (1)

- इन्द्रजित् (इन्द्रजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H1 M13 R93

### ramayana-yatra:person.jambavan (1)

- जाम्बवान् (जाम्बवान्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — H7 M4 R70 V6

### ramayana-yatra:person.jatayu (1)

- जटायुः (जटायु, m) — ap90+rule+skd — mw/skd/ap90/dcs — M2 R5

### ramayana-yatra:person.kausalya (1)

- कौसल्या (कौसल्या, f) — dcs+rule — mw/dcs — H1 M24 R139

### ramayana-yatra:person.kumbhakarna (1)

- कुम्भकर्णः (कुम्भकर्ण, m) — dcs+rule — mw/vcp/dcs — B1 M25 R171

### ramayana-yatra:person.lakshmana (1)

- लक्ष्मणः (लक्ष्मण, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — H1 M89 R987 V5

### ramayana-yatra:person.lanka_devi (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:person.mainaka (1)

- मैनाकः (मैनाक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H3 M26 R9

### ramayana-yatra:person.narada (1)

- नारदः (नारद, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B53 H56 M452 R19 V21

### ramayana-yatra:person.ravana (1)

- रावणः (रावण, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H10 M76 R962 V3

### ramayana-yatra:person.sampati (1)

- सम्पातिः (सम्पाति, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M4 R23

### ramayana-yatra:person.sugriva (1)

- सुग्रीवः (सुग्रीव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B2 H3 M79 R544 V2

### ramayana-yatra:person.sumantra (1)

- सुमन्त्रः (सुमन्त्र, m) — dcs+rule+skd — mw/skd/dcs — R76

### ramayana-yatra:person.sumitra (1)

- सुमित्रा (सुमित्रा, f) — dcs+rule+skd — mw/skd/vcp/dcs — M2 R56

### ramayana-yatra:person.valmiki (1)

- वाल्मीकिः (वाल्मीकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — M7 R27 V2

### ramayana-yatra:person.vasishtha (1)

- वसिष्ठः (वसिष्ठ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B9 H24 M234 R148 V33

### ramayana-yatra:person.vishvamitra (1)

- विश्वामित्रः (विश्वामित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B1 H14 M172 R163 V11

### ramayana-yatra:place.chitrakuta (1)

- चित्रकूटः (चित्रकूट, m) — dcs+rule+skd — mw/skd/vcp/dcs — M5 R41

### ramayana-yatra:place.godavari (1)

- गोदावरी (गोदावरी, f) — dcs+rule+skd — mw/hal/skd/dcs — M10 R20 V1

### ramayana-yatra:place.kailasa (1)

- कैलासः (कैलास, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B1 H5 M53 R36 V4

### ramayana-yatra:place.khara_camp (1)

- जनस्थानम् (जनस्थान, n) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M4 R63

### ramayana-yatra:place.kishkindha_caves (1)

- किष्किन्धा (किष्किन्धा, f) — dcs+rule — mw/dcs — M8 R38

### ramayana-yatra:place.lanka_battlefield (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:place.lanka_city (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:place.lanka_gate (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:place.lanka_palace (1)

- लङ्का (लङ्का, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M24 R323

### ramayana-yatra:place.madhuvana (1)

- मधुवनम् (मधुवन, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H3 M1 R16 V1

### ramayana-yatra:place.mithila (1)

- मिथिला (मिथिला, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H3 M29 R22 V1

### ramayana-yatra:place.rishyamuka (1)

- ऋश्यमूकः (ऋश्यमूक, m) — dcs+rule — mw/dcs — M3 R17

### ramayana-yatra:place.shabari_ashrama (1)

- पम्पा (पम्पा, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M3 R36

### ramayana-yatra:place.siddhashrama (1)

- सिद्धाश्रमः (सिद्धाश्रम, m) — dcs+rule — mw/dcs — R12

### ramayana-yatra:place.siddhashrama_road (1)

- सिद्धाश्रमः (सिद्धाश्रम, m) — dcs+rule — mw/dcs — R12

### ramayana-yatra:place.suvela_camp (1)

- सुवेलः (सुवेल, m) — rule+skd — mw/skd/vcp/dcs — R12

### ramayana-yatra:place.tamasa_ashrama (1)

- तमसा (तमसा, f) — dcs+rule+skd — mw/skd/dcs — M2 R9

### ramayana-yatra:place.tamasa_bank (1)

- तमसा (तमसा, f) — dcs+rule+skd — mw/skd/dcs — M2 R9

### ramayana-yatra:place.vindhya_search (1)

- विन्ध्यः (विन्ध्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H7 M25 R41 V3

### rashi (14)

- मेषः (मेष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- वृषभः (वृषभ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- वृषः (वृष, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- मिथुनम् (मिथुन, n) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- कर्कटः (कर्कट, m) — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — —
- कर्कः (कर्क, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- सिंहः (सिंह, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- कन्या (कन्या, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- तुला (तुला, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- वृश्चिकः (वृश्चिक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- धनुः (धनुस्, n) — ap90+dcs+hw+rule+skd — amara/mw/hal/skd/ap90/dcs — —
- मकरः (मकर, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- कुम्भः (कुम्भ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- मीनः (मीन, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —

### rudra11 (14)

- अजः (अज, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B51 H6 M58 R6 V23 — “Rudra”
- अहिर्बुध्न्यः (अहिर्बुध्न्य, m) — dcs+rule+shabda — amara/mw/dcs — H1 M4 V1 — “Rudra”
- विरूपाक्षः (विरूपाक्ष, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H1 M27 R26 — “Rudra”
- रैवतः (रैवत, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rudra”
- बहुरूपः (बहुरूप, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — B1 H1 M6 V1 — “Rudra”
- त्र्यम्बकः (त्र्यम्बक, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “Rudra”
- सुरेश्वरः (सुरेश्वर, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H3 M36 R7 V2 — “Rudra”
- सावित्रः (सावित्र, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rudra”
- जयन्तः (जयन्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Rudra”
- पिनाकी (पिनाकिन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H4 M23 R2 — “Rudra”
- अपराजितः (अपराजित, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Rudra”
- मृगव्याधः (मृगव्याध, m) — dcs+rule — mw/dcs — — — “Rudra”
- कपाली (कपालिन्, m) — dcs+hw+rule+shabda+skd — mw/hal/skd/vcp/dcs — M2 V1 — “Rudra”
- शर्वः (शर्व, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B6 M42 V5 — “Rudra”

### sage (51)

- वसिष्ठः (वसिष्ठ, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B9 H24 M234 R148 V33 — “Ṛṣi”
- विश्वामित्रः (विश्वामित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B1 H14 M172 R163 V11 — “Ṛṣi”
- वाल्मीकिः (वाल्मीकि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — M7 R27 V2 — “author”
- व्यासः (व्यास, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sage”
- नारदः (नारद, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — B53 H56 M452 R19 V21 — “Ṛṣi”
- अगस्त्यः (अगस्त्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Ṛṣi”
- भृगुः (भृगु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B21 H3 M245 R7 V14 — “Brāhman”
- अत्रिः (अत्रि, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “Ṛṣi”
- गौतमः (गौतम, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “teacher”
- गोतमः (गोतम, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H1 — “Ṛṣi”
- कश्यपः (कश्यप, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Ṛṣi”
- जमदग्निः (जमदग्नि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — H2 M51 R2 V5 — “Ṛṣi”
- भरद्वाजः (भरद्वाज, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Ṛṣi”
- दुर्वासाः (दुर्वासस्, m) — dcs+rule+shabda+skd — mw/skd/vcp/dcs — B3 M30 R8 V10 — “Ṛṣi”
- मार्कण्डेयः (मार्कण्डेय, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — V1 — “sage”
- याज्ञवल्क्यः (याज्ञवल्क्य, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M29 V12 — “sage”
- कपिलः (कपिल, m) — dcs+rule+shabda — amara/mw/hal/vcp/dcs — — — “sage”
- शुकः (शुक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Brāhman”
- पराशरः (पराशर, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “author”
- पुलस्त्यः (पुलस्त्य, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B5 H4 M37 R18 V12 — “Ṛṣi”
- पुलहः (पुलह, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B4 H4 M19 R1 V7 — “Ṛṣi”
- क्रतुः (क्रतु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Ṛṣi”
- अङ्गिराः (अङ्गिरस्, m) — dcs+hw+rule+shabda — mw/vcp/dcs — B11 H18 M124 R3 V9 — “Ṛṣi”
- मरीचिः (मरीचि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B11 H5 M30 R5 V12 — “sage”
- च्यवनः (च्यवन, m) — dcs+rule — mw/vcp/dcs — — — “Ṛṣi”
- मतङ्गः (मतङ्ग, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “Muni”
- शरभङ्गः (शरभङ्ग, m) — dcs+rule — mw/dcs — M3 R20 — “Ṛṣi”
- सुतीक्ष्णः (सुतीक्ष्ण, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “Muni”
- जाबालिः (जाबालि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “sage”
- वामदेवः (वामदेव, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B3 H1 M38 R12 V1 — “Ṛṣi”
- कण्वः (कण्व, m) — dcs+rule+skd — mw/skd/dcs — B1 M61 R2 V7 — “Ṛṣi”
- धौम्यः (धौम्य, m) — dcs+rule — mw/dcs — B4 M119 R1 — “Ṛṣi”
- लोमशः (लोमश, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “Ṛṣi”
- बृहस्पतिः (बृहस्पति, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — B7 H16 M265 R19 V20 — “author”
- शुक्रः (शुक्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — B1 H3 M94 R4 V10 — “preceptor”
- सनकः (सनक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B7 M1 V2 — “Ṛṣi”
- सनत्कुमारः (सनत्कुमार, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B6 H16 M25 R3 V2 — “author”
- अष्टावक्रः (अष्टावक्र, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — M50 R1 V3 — “Brāhman”
- उद्दालकः (उद्दालक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — M17 R5 — “teacher”
- वैशम्पायनः (वैशम्पायन, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 H106 M1191 V3 — “sage”
- जैमिनिः (जैमिनि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B1 M8 V3 — “sage”
- पतञ्जलिः (पतञ्जलि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “author”
- पाणिनिः (पाणिनि, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “author”
- कणादः (कणाद, m) — ap90+rule+skd — mw/skd/ap90/vcp — — — “author”
- शौनकः (शौनक, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B12 H8 M47 V4 — “author”
- परशुरामः (परशुराम, m) — dcs+rule+skd — mw/skd/vcp/dcs — V4 — “Brāhman”
- विश्रवाः (विश्रवस्, m) — dcs+hw+rule — mw/dcs — B1 M6 R20 — “Ṛṣi”
- लोपामुद्रा (लोपामुद्रा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — H1 M18 — “sage”
- आरुणिः (आरुणि, m) — dcs+rule — mw/vcp/dcs — M7 V1 — “teacher”
- और्वः (और्व, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Ṛṣi”
- दीर्घतमाः (दीर्घतमस्, m) — dcs+rule — mw/vcp/dcs — M7 V2 — “Ṛṣi”

### season (7)

- वसन्तः (वसन्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- ग्रीष्मः (ग्रीष्म, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- वर्षाः (वर्षा, f) — ap90+dcs+rule; plural citation as AK prints it — mw/hal/ap90/vcp/dcs — —
- शरत् (शरद्, f) — hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- हेमन्तः (हेमन्त, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- शिशिरः (शिशिर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — H1 M1 R1 V5
- प्रावृट् (प्रावृष्, f) — shabda+skd — amara/mw/hal/skd/dcs — —

### tirtha (20)

- प्रयागः (प्रयाग, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “place”
- काशी (काशी, f) — ap90+rule+shabda+skd — mw/skd/ap90/vcp — — — “city”
- वाराणसी (वाराणसी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “city”
- गया (गया, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “city”
- पुष्करम् (पुष्कर, n) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “place”
- प्रभासम् (प्रभास, n) — dcs+rule — mw/dcs — H2 M5 R1 V2 — “place”
- गङ्गाद्वारम् (गङ्गाद्वार, n) — dcs+rule — mw/vcp/dcs — M22 — “town”
- केदारः (केदार, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Tīrtha”
- मथुरा (मथुरा, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — B5 H39 M6 V26 — “town”
- काञ्ची (काञ्ची, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “city”
- पृथूदकम् (पृथूदक, n) — dcs+rule+skd — mw/skd/vcp/dcs — M9 — “sacred”
- कनखलम् (कनखल, n) — ap90+dcs+rule — mw/ap90/dcs — M3 — “Tīrtha”
- अर्बुदः (अर्बुद, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “place”
- शालग्रामः (शालग्राम, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “sacred”
- पुरुषोत्तमः (पुरुषोत्तम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “holy”
- सेतुः (सेतु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “sacred”
- वृन्दावनम् (वृन्दावन, n) — dcs+rule+skd — mw/skd/dcs — — — “town”
- अवन्तिका (अवन्तिका, f) — rule+skd — mw/skd — — — “sacred”
- हरिद्वारम् (हरिद्वार, n) — rule+skd — mw/skd/vcp — — — “town”
- समन्तपञ्चकम् (समन्तपञ्चक, n) — dcs+rule+skd — mw/skd/vcp/dcs — M20 — “Tīrtha”

### tithi (26)

- प्रतिपत् (प्रतिपद्, f) — hw+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- प्रतिपदा (प्रतिपदा, f) — ap90+rule — mw/ap90 — —
- द्वितीया (द्वितीया, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- तृतीया (तृतीया, f) — ap90+dcs+rule+shabda+skd — mw/skd/ap90/vcp/dcs — —
- चतुर्थी (चतुर्थी, f) — ap90+dcs+rule+shabda+skd — mw/skd/ap90/dcs — —
- पञ्चमी (पञ्चमी, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- षष्ठी (षष्ठी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- सप्तमी (सप्तमी, f) — dcs+rule+skd — mw/skd/dcs — —
- अष्टमी (अष्टमी, f) — dcs+rule+skd — mw/skd/vcp/dcs — —
- नवमी (नवमी, f) — dcs+rule+skd — mw/skd/dcs — —
- दशमी (दशमी, f) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — —
- एकादशी (एकादशी, f) — dcs+rule+skd — mw/skd/dcs — —
- द्वादशी (द्वादशी, f) — dcs+rule+skd — mw/skd/dcs — —
- त्रयोदशी (त्रयोदशी, f) — dcs+rule+skd — mw/skd/dcs — —
- चतुर्दशी (चतुर्दशी, f) — dcs+rule+skd — mw/skd/dcs — —
- पूर्णिमा (पूर्णिमा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — —
- पौर्णमासी (पौर्णमासी, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — —
- अमावास्या (अमावास्या, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — —
- अमावस्या (अमावस्या, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — —
- दर्शः (दर्श, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- राका (राका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- कुहूः (कुहू, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- सिनीवाली (सिनीवाली, f) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — B2 H1 M4 V2
- अनुमतिः (अनुमति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- पञ्चदशी (पञ्चदशी, f) — dcs+rule+shabda+skd — amara/mw/skd/dcs — —
- पक्षतिः (पक्षति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —

### vanara (13)

- हनुमान् (हनुमत्, m) — hw+rule — mw/dcs — B3 M36 R456 V1 — “monkey”
- सुग्रीवः (सुग्रीव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — B2 H3 M79 R544 V2 — “monkey”
- वाली (वालिन्, m) — dcs+rule — mw/dcs — H1 M20 R230 V1 — “monkey”
- अङ्गदः (अङ्गद, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — B1 H4 M21 R192 V2 — “ape”
- नलः (नल, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “monkey”
- नीलः (नील, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “monkey”
- मैन्दः (मैन्द, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — H3 M5 R33 — “monkey”
- द्विविदः (द्विविद, m) — dcs+rule+skd — mw/skd/vcp/dcs — B2 H3 M5 R35 V2 — “monkey”
- सुषेणः (सुषेण, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “monkey”
- गवाक्षः (गवाक्ष, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “monkey”
- तारः (तार, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp — — — “monkey”
- शरभः (शरभ, m) — ap90+dcs+rule+shabda — amara/mw/ap90/vcp/dcs — — — “monkey”
- पनसः (पनस, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “monkey”

### vasu8 (5)

- धरः (धर, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “Vasu”
- ध्रुवः (ध्रुव, m) — dcs+rule+shabda+skd — amara/mw/skd/dcs — — — “Vasu”
- अनिलः (अनिल, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Vasu”
- अनलः (अनल, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Vasu”
- प्रभासः (प्रभास, m) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — H2 M5 R1 V2 — “Vasu”

### veda-purana (41)

- ऋग्वेदः (ऋग्वेद, m) — dcs+rule — mw/vcp/dcs — —
- यजुर्वेदः (यजुर्वेद, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- सामवेदः (सामवेद, m) — dcs+rule — mw/dcs — M8 V5
- अथर्ववेदः (अथर्ववेद, m) — dcs+rule — mw/vcp/dcs — M5 V3
- रामायणम् (रामायण, n) — dcs+rule+skd — mw/skd/vcp/dcs — M1 R6
- महाभारतम् (महाभारत, n) — dcs+rule+skd — mw/skd/dcs — —
- भगवद्गीता (भगवद्गीता, f) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — M1
- पुराणम् (पुराण, n) — dcs+rule+skd — mw/hal/skd/dcs — M1
- वेदः (वेद, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — M6
- भागवतपुराणम् (भागवतपुराण, n) — rule; a compound of the confirmed headword भागवत —  — —
- विष्णुपुराणम् (विष्णुपुराण, n) — rule; a compound of the confirmed headword विष्णु —  — —
- शिवपुराणम् (शिवपुराण, n) — rule; a compound of the confirmed headword शिव —  — —
- स्कन्दपुराणम् (स्कन्दपुराण, n) — rule; a compound of the confirmed headword स्कन्द —  — —
- ऋग्वेदः (ऋग्वेद, m) — dcs+rule — mw/vcp/dcs — —
- यजुर्वेदः (यजुर्वेद, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- सामवेदः (सामवेद, m) — dcs+rule — mw/dcs — M8 V5
- अथर्ववेदः (अथर्ववेद, m) — dcs+rule — mw/vcp/dcs — M5 V3
- ब्रह्मपुराणम् (ब्रह्मपुराण, n) — rule; a compound of the confirmed headword ब्रह्म —  — —
- पद्मपुराणम् (पद्मपुराण, n) — rule; a compound of the confirmed headword पद्म —  — —
- विष्णुपुराणम् (विष्णुपुराण, n) — rule; a compound of the confirmed headword विष्णु —  — —
- शिवपुराणम् (शिवपुराण, n) — rule; a compound of the confirmed headword शिव —  — —
- वायुपुराणम् (वायुपुराण, n) — rule; a compound of the confirmed headword वायु —  — —
- भागवतपुराणम् (भागवतपुराण, n) — rule; a compound of the confirmed headword भागवत —  — —
- नारदपुराणम् (नारदपुराण, n) — rule; a compound of the confirmed headword नारद —  — —
- नारदीयपुराणम् (नारदीयपुराण, n) — rule; a compound of the confirmed headword नारदीय —  — —
- मार्कण्डेयपुराणम् (मार्कण्डेयपुराण, n) — rule; a compound of the confirmed headword मार्कण्डेय —  — —
- अग्निपुराणम् (अग्निपुराण, n) — rule; a compound of the confirmed headword अग्नि —  — —
- भविष्यपुराणम् (भविष्यपुराण, n) — rule; a compound of the confirmed headword भविष्य —  — —
- ब्रह्मवैवर्तपुराणम् (ब्रह्मवैवर्तपुराण, n) — rule; a compound of the confirmed headword ब्रह्मवैवर्त —  — —
- लिङ्गपुराणम् (लिङ्गपुराण, n) — rule; a compound of the confirmed headword लिङ्ग —  — —
- वराहपुराणम् (वराहपुराण, n) — rule; a compound of the confirmed headword वराह —  — —
- वाराहपुराणम् (वाराहपुराण, n) — rule; a compound of the confirmed headword वाराह —  — —
- स्कन्दपुराणम् (स्कन्दपुराण, n) — rule; a compound of the confirmed headword स्कन्द —  — —
- वामनपुराणम् (वामनपुराण, n) — rule; a compound of the confirmed headword वामन —  — —
- कूर्मपुराणम् (कूर्मपुराण, n) — rule; a compound of the confirmed headword कूर्म —  — —
- मत्स्यपुराणम् (मत्स्यपुराण, n) — rule; a compound of the confirmed headword मत्स्य —  — —
- गरुडपुराणम् (गरुडपुराण, n) — rule; a compound of the confirmed headword गरुड —  — —
- ब्रह्माण्डपुराणम् (ब्रह्माण्डपुराण, n) — rule; a compound of the confirmed headword ब्रह्माण्ड —  — —
- हरिवंशः (हरिवंश, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- उपनिषत् (उपनिषद्, f) — hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — —
- भागवतम् (भागवत, n) — dcs+rule+skd — mw/skd/dcs — —

### vedic-deity (40)

- इन्द्रः (इन्द्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “Āditya”
- अग्निः (अग्नि, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- सोमः (सोम, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- वरुणः (वरुण, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B7 H38 M195 R53 V15 — “Āditya”
- मित्रः (मित्र, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “Āditya”
- अर्यमा (अर्यमन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Āditya”
- भगः (भग, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — — — “god”
- अंशः (अंश, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “Āditya”
- दक्षः (दक्ष, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “Āditya”
- सविता (सवितृ, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “deity”
- पूषा (पूषन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H1 M20 R1 V5 — “deity”
- सूर्यः (सूर्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “deity”
- उषाः (उषस्, f) — dcs+hw+rule — mw/dcs — — — “personif”
- अदितिः (अदिति, f) — dcs+rule+skd — mw/hal/skd/vcp/dcs — — — “god”
- रुद्रः (रुद्र, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B37 H28 M320 R38 V40 — “god”
- मरुत् (मरुत्, m) — ap90+dcs+hw+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- वायुः (वायु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- वातः (वात, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “god”
- पर्जन्यः (पर्जन्य, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “personif”
- त्वष्टा (त्वष्टृ, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “god”
- बृहस्पतिः (बृहस्पति, m) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — B7 H16 M265 R19 V20 — “deity”
- ब्रह्मणस्पतिः (ब्रह्मणस्पति, m) — dcs+rule — mw/dcs — — — “deity”
- विष्णुः (विष्णु, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — B68 H128 M363 R107 V275 — “god”
- यमः (यम, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — — — “god”
- पृथिवी (पृथिवी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “personif”
- सरस्वती (सरस्वती, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — — — “god”
- ऋभुः (ऋभु, m) — dcs+rule+skd — mw/hal/skd/vcp/dcs — — — “Āditya”
- मातरिश्वा (मातरिश्वन्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B3 M30 R4 — “divine”
- प्रजापतिः (प्रजापति, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B55 H56 M249 R52 V48 — “god”
- विश्वकर्मा (विश्वकर्मन्, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “divine”
- इन्द्राणी (इन्द्राणी, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “divine”
- भारती (भारती, f) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “deity”
- सिनीवाली (सिनीवाली, f) — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — B2 H1 M4 V2 — “god”
- राका (राका, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “god”
- कुहूः (कुहू, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “personif”
- अनुमतिः (अनुमति, f) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “personif”
- विवस्वान् (विवस्वत्, m) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — H17 M47 R9 V15 — “Āditya”
- आदित्यः (आदित्य, m) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B4 H39 M409 R104 V31 — “Āditya”
- त्रितः (त्रित, m) — dcs+rule — mw/vcp/dcs — B3 M35 — “deity”
- वेनः (वेन, m) — dcs+rule+skd — mw/skd/dcs — — — “divine”

### vidya (26)

- साङ्ख्यम् (सांख्य, n) — dcs+rule+skd — mw/skd/vcp/dcs — B16 H2 M86 V1 — “doctrine”
- योगः (योग, m) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “system”
- न्यायः (न्याय, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “system”
- वैशेषिकम् (वैशेषिक, n) — rule (regular vowel stem) + MW headword — mw/vcp/dcs — — — “doctrine”
- मीमांसा (मीमांसा, f) — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — — — “philosoph”
- वेदान्तः (वेदान्त, m) — dcs+rule+skd — mw/hal/skd/vcp/dcs — — — “Veda”
- लोकायतम् (लोकायत, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “system”
- शिक्षा (शिक्षा, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “study”
- कल्पः (कल्प, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “law”
- व्याकरणम् (व्याकरण, n) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “grammar”
- निरुक्तम् (निरुक्त, n) — dcs+rule+skd — mw/skd/vcp/dcs — V1 — “logic”
- छन्दः (छन्दस्, n) — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — — — “science”
- ज्योतिषम् (ज्योतिष, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “science”
- आयुर्वेदः (आयुर्वेद, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “science”
- धनुर्वेदः (धनुर्वेद, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “science”
- गान्धर्ववेदः (गान्धर्ववेद, m) — rule (regular vowel stem) + MW headword — mw — — — “Veda”
- नीतिशास्त्रम् (नीतिशास्त्र, n) — rule (regular vowel stem) + MW headword — mw/vcp — — — “science”
- शिल्पशास्त्रम् (शिल्पशास्त्र, n) — rule+skd — mw/skd/vcp — — — “knowledge”
- वास्तुविद्या (वास्तुविद्या, f) — rule (regular vowel stem) + MW headword — mw — — — “science”
- गणितम् (गणित, n) — dcs+rule+skd — mw/skd/vcp/dcs — M1 — “science”
- आन्वीक्षिकी (आन्वीक्षिकी, f) — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — — — “logic”
- दण्डनीतिः (दण्डनीति, f) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “science”
- सङ्गीतम् (सङ्गीत, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “science”
- नाट्यशास्त्रम् (नाट्यशास्त्र, n) — rule (regular vowel stem) + MW headword — mw — — — “knowledge”
- अर्थशास्त्रम् (अर्थशास्त्र, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “book”
- तर्कः (तर्क, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — — — “system”

### weekday (17)

- भानुवारः (भानुवार, m) — rule+skd — mw/skd — — — “Sunday”
- भृगुवारः (भृगुवार, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- रविदिनम् (रविदिन, n) — rule (regular vowel stem) + MW headword — mw — — — “day”
- रविवारः (रविवार, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- आदित्यवारः (आदित्यवार, m) — rule (regular vowel stem) + MW headword — mw — — — “Sunday”
- सोमवारः (सोमवार, m) — rule+skd — mw/skd/vcp/dcs — — — “day”
- मङ्गलवारः (मङ्गलवार, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- भौमवारः (भौमवार, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- बुधवारः (बुधवार, m) — rule+skd — mw/skd/vcp/dcs — — — “day”
- गुरुवारः (गुरुवार, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- बृहस्पतिवारः (बृहस्पतिवार, m) — rule (regular vowel stem) + MW headword — mw/vcp — — — “day”
- शुक्रवारः (शुक्रवार, m) — rule+skd — mw/skd — — — “day”
- शनिवारः (शनिवार, m) — rule+skd — mw/skd/vcp/dcs — — — “day”
- शनैश्चरवारः (शनैश्चरवार, m) — rule (regular vowel stem) + MW headword — mw — — — “Saturday”
- रविवासरः (रविवासर, m) — rule (regular vowel stem) + MW headword — mw — — — “day”
- सोमवासरः (सोमवासर, m) — rule (regular vowel stem) + MW headword — mw — — — “Monday”
- शुक्रवासरः (शुक्रवासर, m) — rule (regular vowel stem) + MW headword — mw — — — “Friday”

### worlds (29)

- भूलोकः (भूलोक, m) — rule; a compound of the confirmed headword भू —  — —
- भुवर्लोकः (भुवर्लोक, m) — dcs+rule+skd — skd/vcp/dcs — —
- स्वर्लोकः (स्वर्लोक, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- महर्लोकः (महर्लोक, m) — rule+skd — mw/skd/vcp — —
- जनलोकः (जनलोक, m) — dcs+rule+skd — mw/skd/dcs — —
- तपोलोकः (तपोलोक, m) — dcs+rule — mw/vcp/dcs — —
- सत्यलोकः (सत्यलोक, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 V1
- अतलम् (अतल, n) — dcs+rule+skd — mw/skd/vcp/dcs — —
- वितलम् (वितल, n) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — B2 V1
- सुतलम् (सुतल, n) — dcs+rule — mw/dcs — —
- तलातलम् (तलातल, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2
- महातलम् (महातल, n) — dcs+rule+skd — mw/skd/vcp/dcs — B2
- रसातलम् (रसातल, n) — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — B6 H3 M19 R21 V6
- पातालम् (पाताल, n) — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — —
- वैकुण्ठः (वैकुण्ठ, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — B20 H5 M12 V4
- गोलोकः (गोलोक, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- ब्रह्मलोकः (ब्रह्मलोक, m) — dcs+rule — mw/dcs — —
- यमलोकः (यमलोक, m) — rule; a compound of the confirmed headword यम —  — —
- पितृलोकः (पितृलोक, m) — rule+skd — mw/skd/vcp — —
- इन्द्रलोकः (इन्द्रलोक, m) — rule; a compound of the confirmed headword इन्द्र —  — —
- स्वर्गः (स्वर्ग, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — —
- नरकः (नरक, m) — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — H32 M24 R4 V14
- तामिस्रः (तामिस्र, m) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — —
- अन्धतामिस्रः (अन्धतामिस्र, m) — dcs+rule — mw/dcs — —
- रौरवः (रौरव, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- महारौरवः (महारौरव, m) — rule+shabda+skd — amara/mw/skd/vcp/dcs — V1
- कुम्भीपाकः (कुम्भीपाक, m) — dcs+rule+skd — mw/skd/vcp/dcs — —
- कालसूत्रम् (कालसूत्र, n) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — —
- असिपत्रवनम् (असिपत्रवन, n) — dcs+rule+skd — mw/skd/vcp/dcs — —

### yajna (31)

- अश्वमेधः (अश्वमेध, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “sacrifice”
- राजसूयः (राजसूय, m) — dcs+rule+skd — mw/skd/vcp/dcs — — — “sacrifice”
- वाजपेयः (वाजपेय, m) — dcs+rule — mw/vcp/dcs — — — “Soma”
- अग्निष्टोमः (अग्निष्टोम, m) — dcs+rule+skd — mw/skd/vcp/dcs — B1 H1 M40 R3 V1 — “ceremony”
- अग्निहोत्रम् (अग्निहोत्र, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “oblation”
- ज्योतिष्टोमः (ज्योतिष्टोम, m) — dcs+rule+skd — mw/skd/vcp/dcs — H1 M2 R1 — “Soma”
- सोमयागः (सोमयाग, m) — rule+skd — mw/skd/vcp — — — “sacrifice”
- सर्पसत्रम् (सर्पसत्र, n) — rule+skd — mw/skd/vcp/dcs — — — “sacrifice”
- चातुर्मास्यम् (चातुर्मास्य, n) — ap90+dcs+rule+skd — mw/skd/ap90/dcs — — — “sacrifice”
- सौत्रामणी (सौत्रामणी, f) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “sacrifice”
- विश्वजित् (विश्वजित्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — — — “rite”
- प्रवर्ग्यः (प्रवर्ग्य, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “ceremony”
- अतिरात्रः (अतिरात्र, m) — dcs+rule — mw/vcp/dcs — — — “sacrifice”
- उक्थ्यः (उक्थ्य, m) — dcs+rule — mw/dcs — — — “libation”
- षोडशी (षोडशिन्, m) — dcs+hw+rule+skd — mw/skd/vcp/dcs — — — “libation”
- अप्तोर्यामः (अप्तोर्याम, m) — ap90+dcs+rule — mw/ap90/vcp/dcs — — — “offering”
- दर्शः (दर्श, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “sacrifice”
- पौर्णमासः (पौर्णमास, m) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “sacrifice”
- पिण्डपितृयज्ञः (पिण्डपितृयज्ञ, m) — dcs+rule — mw/vcp/dcs — — — “oblation”
- गर्भाधानम् (गर्भाधान, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “rite”
- पुंसवनम् (पुंसवन, n) — dcs+rule+skd — mw/skd/vcp/dcs — B1 M6 — “rite”
- जातकर्म (जातकर्मन्, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “ceremony”
- नामकरणम् (नामकरण, n) — dcs+rule+skd — mw/skd/vcp/dcs — — — “ceremony”
- चूडाकरणम् (चूडाकरण, n) — dcs+rule+skd — mw/skd/dcs — — — “ceremony”
- उपनयनम् (उपनयन, n) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “ceremony”
- समावर्तनम् (समावर्तन, n) — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — — — “ceremony”
- अन्त्येष्टिः (अन्त्येष्टि, f) — dcs+rule+skd — mw/skd/vcp/dcs — — — “sacrifice”
- श्राद्धम् (श्राद्ध, n) — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — — — “ceremony”
- केशान्तः (केशान्त, m) — dcs+rule — mw/vcp/dcs — — — “ceremony”
- गोदानम् (गोदान, n) — dcs+rule — mw/vcp/dcs — — — “ceremony”
- पुत्रकामेष्टिः (पुत्रकामेष्टि, f) — rule (regular vowel stem) + MW headword — mw — — — “oblation”

### Second-chance familiar words (225)

- `syn:cloud` पयोदः — dcs+rule — mw/vcp/dcs — “cloud”
- `syn:lotus` पुण्डरीकम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “lotus”
- `syn:tree` भूरुहः — dcs+rule+skd — mw/skd/vcp/dcs — “tree”
- `syn:tree` अगः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “tree”
- `syn:lion` पञ्चाननः — dcs+rule+skd — mw/hal/skd/dcs — “lion”
- `syn:monkey` प्लवङ्गमः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “monkey”
- `syn:arrow` सायकः — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — “arrow”
- `syn:arrow` नाराचः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “arrow”
- `syn:arrow` शिलीमुखः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “arrow”
- `syn:eye-or-ear` श्रवणम् — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “ear”
- `syn:woman` ललना — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “woman”
- `syn:woman` अङ्गना — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “woman”
- `syn:woman` कामिनी — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “woman”
- `syn:friend-or-enemy` वयस्यः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “friend”
- `syn:forest-or-garden` कान्तारः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “forest”
- `syn:forest-or-garden` उपवनम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “forest”
- `syn:forest-or-garden` आरामः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “garden”
- `syn:sound` घोषः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “noise”
- `syn:wealth` सम्पत् — ap90+hw+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “riches”
- `syn:wealth` स्वम् — dcs+rule+shabda — amara/mw/hal/vcp/dcs — “wealth”
- `syn:sacrifice` दानम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “gift”
- `syn:heaven-or-hell` त्रिदिवम् — dcs+rule — mw/dcs — “heaven”
- `syn:dog-or-jackal` क्रोष्टा — dcs+rule+skd — mw/hal/skd/dcs — “jackal”
- `syn:cuckoo` कलकण्ठः — rule+skd — mw/hal/skd/dcs — “cuckoo”
- `syn:anger-or-fear` मन्युः — ap90+rule — mw/ap90 — “anger”
- `syn:desire` तृष्णा — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “desire”
- `syn:mind` मेधा — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “intelligence”
- `syn:servant-or-thief` अनुचरः — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — “servant”
- `syn:town` पुरम् — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “city”
- `syn:wife-or-husband` कान्तः — dcs+rule+skd — amara/mw/hal/skd/vcp/dcs — “husband”
- `syn:wife-or-husband` स्वामी — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “husband”
- `syn:army` सैन्यम् — dcs+rule+skd — mw/hal/skd/dcs — “army”
- `syn:lalita` ललिता — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “Durg”
- `syn:lalita` भवानी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Pārvatī”
- `syn:lalita` अम्बिका — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Pārvatī”
- `syn:lalita` उमा — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — “Pārvatī”
- `syn:lalita` गौरी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Pārvatī”
- `syn:lalita` दुर्गा — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “wife of Śiva”
- `syn:lalita` शिवा — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Durg”
- `syn:lalita` अपर्णा — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Durg”
- `syn:ganesha` गणेशः — dcs+rule+skd — mw/skd/vcp/dcs — “Gaṇeśa”
- `syn:kama` कामदेवः — dcs+rule — mw/vcp/dcs — “god of love”
- `syn:krishna` कृष्णः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Viṣṇu”
- `syn:krishna` गोपालः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Kṛṣṇa”
- `syn:krishna` माधवः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Kṛṣṇa”
- `syn:krishna` केशवः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “Viṣṇu”
- `syn:rama` रामः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Rāma”
- `syn:rama` राघवः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Raghu”
- `syn:rama` दाशरथिः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Daśa-ratha”
- `syn:arjuna` अर्जुनः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Arjuna”
- `syn:arjuna` पार्थः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Arjuna”
- `syn:arjuna` फल्गुनः — dcs+rule+skd — mw/skd/vcp/dcs — “Arjuna”
- `syn:arjuna` गुडाकेशः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Arjuna”
- `syn:ganga` मन्दाकिनी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Ganges”
- `syn:buddha` सिद्धार्थः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “Buddha”
- `syn:epic-hero` पाञ्चाली — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “Draupadī”
- `syn:epic-hero` राधेयः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Karṇa”
- `syn:epic-hero` धर्मराजः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Yudhi”
- `syn:dawn` उषाः — dcs+hw+rule — mw/dcs — “morning”
- `syn:beauty` लावण्यम् — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “beauty”
- `syn:strength` सामर्थ्यम् — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “power”
- `syn:strength` ओजः — dcs+hw+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “strength”
- `syn:strength` वीर्यम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “strength”
- `syn:love` प्रीतिः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “affection”
- `syn:love` अनुरागः — dcs+rule+skd — mw/skd/vcp/dcs — “affection”
- `syn:pride` अभिमानः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “pride”
- `syn:pride` अहङ्कारः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “pride”
- `syn:play` विहारः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “amusement”
- `syn:son` नन्दनः — dcs+rule+skd — mw/hal/skd/vcp/dcs — “son”
- `syn:fisherman` दाशः — ap90+dcs+rule+shabda+skd — amara/skd/ap90/dcs — “fisherman”
- `syn:cloth` चैलम् — dcs+rule — mw/dcs — “cloth”
- `syn:ascetic` यतिः — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “ascetic”
- `syn:ascetic` मुनिः — ap90+dcs+rule — mw/ap90/dcs — “ascetic”
- `syn:ravana` रावणः — dcs+rule+skd — mw/skd/vcp/dcs — “Laṅkā”
- `syn:hunter` शाकुनिकः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “fowler”
- `syn:swan` मरालः — dcs+rule+skd — mw/skd/vcp/dcs — “goose”
- `syn:swan` कलहंसः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “goose”
- `syn:swan` राजहंसः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “goose”
- `syn:cave-or-hole` कन्दरः — ap90+rule+shabda+skd — amara/mw/hal/skd/ap90 — “cave”
- `syn:white` पाण्डुरः — dcs+rule+shabda — amara/mw/hal/vcp/dcs — “white”
- `syn:gift` उपहारः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “gift”
- `syn:gift` उपायनम् — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — “present”
- `syn:gift` प्राभृतम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “present”
- `syn:shore` पुलिनम् — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — “bank”
- `syn:banner` केतुः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “flag”
- `syn:boat` प्लवः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “raft”
- `syn:rain` वर्षः — ap90+dcs+rule+shabda — amara/hal/ap90/vcp/dcs — “rain”
- `syn:year` वर्षः — ap90+dcs+rule+shabda — amara/hal/ap90/vcp/dcs — “year”
- `syn:brother` सहोदरः — dcs+rule+skd — mw/skd/dcs — “brother”
- `syn:iron` लौहम् — dcs+rule — mw/dcs — “iron”
- `syn:heat` दाहः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “heat”
- `syn:lake` ह्रदः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “lake”
- `syn:queen` महिषी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “queen”
- `syn:queen` देवी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “queen”
- `syn:palace` हर्म्यम् — ap90+dcs+rule+skd — amara/mw/hal/skd/ap90/vcp/dcs — “palace”
- `syn:girl` बाला — ap90+dcs+rule+shabda+skd — mw/skd/ap90/vcp/dcs — “girl”
- `syn:village` पल्ली — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “village”
- `syn:honour` मानः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “respect”
- `syn:honour` आदरः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “respect”
- `syn:effort` यत्नः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “effort”
- `syn:effort` प्रयत्नः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “effort”
- `syn:effort` उद्यमः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “exertion”
- `syn:wonder` अद्भुतम् — dcs+rule+skd — mw/hal/skd/vcp/dcs — “wonder”
- `syn:hanuman` हनुमान् — hw+rule — mw/dcs — “Hanumat”
- `syn:hanuman` आञ्जनेयः — ap90+rule+skd — mw/skd/ap90/vcp — “Hanumat”
- `syn:sita` सीता — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “Sītā”
- `syn:sita` वैदेही — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Sītā”
- `syn:sita` भूमिजा — rule+skd — mw/skd — “Sitā”
- `syn:karna` राधेयः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Karṇa”
- `syn:bhishma` भीष्मः — dcs+rule+skd — amara/mw/skd/dcs — “Bhīṣma”
- `syn:bhishma` गाङ्गेयः — dcs+rule+skd — mw/hal/skd/vcp/dcs — “Bhīṣma”
- `syn:bhima` भीमः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “Bhīma-sena”
- `syn:yudhishthira` युधिष्ठिरः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Yudhiṣṭhira”
- `syn:yudhishthira` धर्मराजः — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “Yudhiṣṭhira”
- `syn:yudhishthira` अजातशत्रुः — dcs+rule+skd — mw/skd/vcp/dcs — “Yudhiṣṭhira”
- `syn:draupadi` पाञ्चाली — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “Draupadī”
- `syn:parashurama` जामदग्न्यः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Jāmadagnya”
- `syn:narada` नारदः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “Nārada”
- `syn:narada` देवर्षिः — dcs+rule+skd — mw/skd/vcp/dcs — “Nārada”
- `syn:vyasa` बादरायणः — ap90+dcs+rule — mw/ap90/dcs — “Vyāsa”
- `syn:excellent` वरः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “best”
- `syn:unsteady` चपलः — rule+shabda+skd — amara/mw/skd — “shaking”
- `syn:glad` प्रसन्नः — dcs+rule+skd — amara/mw/skd/vcp/dcs — “pleased”
- `syn:foolish` जडः — dcs+rule+skd — amara/mw/hal/skd/vcp/dcs — “stupid”
- `syn:quick` वेगवान् — dcs+rule — mw/dcs — “rapid”
- `syn:greedy` लोलुपः — dcs+rule+skd — amara/mw/hal/skd/dcs — “covetous”
- `kind:tree` जम्बूः — rule+shabda+skd — amara/mw/skd — “tree”
- `kind:flower-or-creeper` जाती — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Jasminum”
- `kind:flower-or-creeper` जपा — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “rose”
- `kind:herb-or-grass` पिप्पली — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “plant”
- `kind:ritual-thing` यूपः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “post”
- `kind:ritual-thing` आज्यम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “butter”
- `kind:ritual-thing` दक्षिणा — ap90+dcs+rule+shabda+skd — mw/hal/skd/ap90/dcs — “fee”
- `kind:ritual-thing` आहुतिः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “offering”
- `kind:ritual-thing` पुरोडाशः — dcs+rule+skd — mw/skd/dcs — “oblation”
- `kind:weapon` गदा — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “mace”
- `kind:weapon` चक्रम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “discus”
- `kind:weapon` शूलम् — ap90+dcs+rule+shabda — amara/ap90/dcs — “spear”
- `kind:weapon` कवचम् — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — “armour”
- `kind:weapon` मुसलम् — ap90+dcs+rule+shabda — amara/mw/ap90/dcs — “pestle”
- `kind:instrument` शङ्खः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “conch”
- `kind:instrument` घण्टा — ap90+dcs+rule — mw/ap90/vcp/dcs — “bell”
- `kind:instrument` वंशः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “pipe”
- `kind:instrument` मुरली — ap90+rule+skd — mw/skd/ap90 — “flute”
- `kind:ornament` भूषणम् — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “ornament”
- `kind:gem-or-metal` ताम्रम् — dcs+rule+skd — mw/hal/skd/vcp/dcs — “copper”
- `kind:gem-or-metal` मौक्तिकम् — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — “pearl”
- `kind:gem-or-metal` नीलः — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — “sapphire”
- `kind:measure` योजनम् — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “distance”
- `kind:measure` हस्तः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “measure”
- `kind:measure` क्रोशः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “measure”
- `kind:measure` मानम् — dcs+rule+skd — mw/skd/vcp/dcs — “measure”
- `kind:celestial-being` अप्सराः — dcs+hw+rule — mw/hal/dcs — “nymph”
- `kind:land` स्थलम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “land”
- `kind:fragrance` कुङ्कुमम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “saffron”
- `kind:fragrance` धूपः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “incense”
- `kind:fragrance` केसरः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — “filament”
- `kind:army-term` सेना — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “army”
- `kind:army-term` सेनापतिः — dcs+rule+skd — mw/skd/vcp/dcs — “general”
- `kind:army-term` ध्वजः — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — “banner”
- `kind:art-or-skill` गीतम् — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “song”
- `kind:art-or-skill` नटः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “actor”
- `kind:art-or-skill` रागः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “song”
- `kind:art-or-skill` स्वरः — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “note”
- `kind:art-or-skill` अभिनयः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “gestur”
- `kind:art-or-skill` रङ्गः — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “drama”
- `kind:art-or-skill` नर्तकः — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “sing”
- `kind:art-or-skill` गानम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “sing”
- `kind:art-or-skill` सूत्रधारः — dcs+rule+skd — mw/skd/vcp/dcs — “stage”
- `kind:art-or-skill` नाटकम् — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “danc”
- `kind:wealth-kind` ऋणम् — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “debt”
- `kind:direction` पूर्वा — dcs+rule+shabda+skd — mw/hal/skd/dcs — “east”
- `kind:direction` दक्षिणा — ap90+dcs+rule+shabda+skd — mw/hal/skd/ap90/dcs — “south”
- `kind:fire-or-light` स्फुलिङ्गः — ap90+rule — amara/hal/ap90/vcp — “spark”
- `kind:fire-or-light` धूमः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “smoke”
- `kind:fire-or-light` अङ्गारः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — “charcoal”
- `kind:fish` शफरी — dcs+rule+shabda — amara/mw/hal/dcs — “fish”
- `kind:grain` तिलः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “sesam”
- `kind:grain` मुद्गः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “bean”
- `kind:grain` माषः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “bean”
- `kind:grain` कुलत्थः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “pulse”
- `kind:grain` तण्डुलः — ap90+rule+shabda+skd — amara/mw/skd/ap90/vcp — “grain”
- `kind:vegetable` शाकम् — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/dcs — “potherb”
- `kind:vegetable` अलाबुः — ap90+dcs+rule — mw/hal/ap90/dcs — “gourd”
- `kind:vegetable` मूलकम् — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — “radish”
- `kind:vegetable` कारवेल्लः — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — “gourd”
- `kind:fruit` आम्रम् — dcs+rule — mw/dcs — “mango”
- `kind:fruit` पनसः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “fruit”
- `kind:fruit` कपित्थम् — dcs+rule — mw/dcs — “fruit”
- `kind:fruit` बिल्वम् — dcs+rule — mw/dcs — “fruit”
- `kind:fruit` आमलकम् — dcs+rule+skd — mw/skd/dcs — “fruit”
- `kind:spice` मरीचम् — dcs+rule+shabda+skd — amara/mw/skd/dcs — “pepper”
- `kind:spice` धान्यकम् — dcs+rule+skd — mw/hal/skd/dcs — “coriander”
- `kind:poison` हालाहलम् — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “poison”
- `kind:vessel` कुम्भः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “jar”
- `kind:vessel` कटाहः — ap90+dcs+rule+skd — hal/skd/ap90/vcp/dcs — “pan”
- `kind:house-part` कपाटः — ap90+rule — amara/ap90 — “door”
- `kind:house-part` प्रकोष्ठः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “room”
- `kind:house-part` स्तम्भः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “pillar”
- `kind:flower` मल्लिका — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “Jasminum”
- `kind:flower` जाती — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Jasminum”
- `kind:flower` चम्पकः — ap90+dcs+rule+skd — mw/skd/ap90/vcp/dcs — “Michelia”
- `kind:flower` जपा — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “rose”
- `kind:insect` पिपीलिका — ap90+dcs+rule+skd — mw/skd/ap90/dcs — “ant”
- `kind:grass` काशः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “grass”
- `kind:water-bird` कलहंसः — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “goose”
- `kind:metal` कांस्यम् — dcs+rule+skd — mw/hal/skd/vcp/dcs — “tin”
- `kind:gem` मणिः — ap90+rule+shabda — amara/ap90 — “gem”
- `kind:gem` मौक्तिकम् — ap90+dcs+rule+shabda+skd — amara/hal/skd/ap90/vcp/dcs — “pearl”
- `kind:gem` प्रवालः — ap90+dcs+rule+shabda — amara/mw/hal/ap90/dcs — “coral”
- `kind:gem` वज्रम् — dcs+rule+shabda+skd — amara/mw/hal/skd/vcp/dcs — “diamond”
- `kind:gem` नीलः — dcs+rule+shabda+skd — amara/mw/skd/vcp/dcs — “sapphire”
- `kind:drink` जलम् — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “water”
- `kind:drink` तक्रम् — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “buttermilk”
- `kind:drink` पानीयम् — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “drink”
- `kind:drink` पेयम् — dcs+rule+skd — mw/skd/dcs — “drink”
- `kind:drink` रसः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “juice”
- `kind:fruit-tree` बदरी — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/dcs — “jujube”
- `kind:fruit-tree` कपित्थः — ap90+dcs+rule+shabda+skd — amara/mw/skd/ap90/vcp/dcs — “fruit”
- `kind:fruit-tree` बिल्वः — ap90+dcs+rule+shabda — amara/mw/hal/ap90/vcp/dcs — “wood-apple”
- `kind:fruit-tree` खर्जूरः — ap90+dcs+rule+shabda — amara/mw/ap90/dcs — “fruit”
- `kind:bird-of-prey` भासः — ap90+dcs+rule+skd — mw/hal/skd/ap90/vcp/dcs — “vulture”
- `kind:bird-of-prey` कुररः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “osprey”
- `kind:tool` कुठारः — ap90+dcs+rule+shabda+skd — amara/mw/hal/skd/ap90/vcp/dcs — “axe”
- `lore:river` कृष्णा — dcs+rule+shabda+skd — amara/mw/hal/skd/dcs — “river”

## G. Held back: hand-keyed items that could not be confirmed item by item (200)

- `apsaras` — not a dictionary headword with this gender: प्रम्लोचा
- `astra` — consonant stem: no source in the clones prints its nominative: ऐषीक
- `astra` — no gloss evidence for the list in Monier-Williams: पाञ्चजन्य · पाशुपतास्त्र · वासवी
- `astra` — not a dictionary headword with this gender: वारुणास्त्र · वायव्यास्त्र · नारायणास्त्र · वैष्णवास्त्र · ऐन्द्रास्त्र
- `deity` — no gloss evidence for the list in Monier-Williams: पृथिवी · चामुण्डा
- `epic-place` — consonant stem: no source in the clones prints its nominative: काम्यक
- `epic-place` — no gloss evidence for the list in Monier-Williams: अङ्ग · नन्दिग्राम · केकय · अवन्ती · नैमिषारण्य
- `epic-place` — not a dictionary headword with this gender: काम्यकवन · खाण्डववन
- `goddess` — no gloss evidence for the list in Monier-Williams: पार्वती · यमुना · पृथिवी
- `graha` — no gloss evidence for the list in Monier-Williams: बृहस्पति
- `kaurava` — not attested as a name in DCS M: चित्राङ्ग · ऊर्णनाभ
- `kavya` — no gloss evidence for the list in Monier-Williams: कादम्बरी · दशकुमारचरित · राजतरङ्गिणी · अर्थशास्त्र · महाभाष्य · योगसूत्र · मनुस्मृति · नीतिशतक · बृहत्संहिता
- `kavya` — not a dictionary headword with this gender: अमरकोश
- `king` — no gloss evidence for the list in Monier-Williams: अज · ककुत्स्थ · पाण्डु
- `krishna-story` — no gloss evidence for the list in Monier-Williams: उषा
- `krishna-story` — not attested as a name in DCS B/H/V: उद्धव · शम्भर · जाम्बवती
- `mahabharata-place` — consonant stem: no source in the clones prints its nominative: काम्यक
- `mahabharata-place` — not attested as a name in DCS M: हस्तिनापुर · मणिपुर
- `mbh` — not a dictionary headword with this gender: उत्तङ्क · अनिरुध्ध
- `mbh` — not attested as a name in DCS M: परीक्षित् · बलराम · द्रोणाचार्य · कृपी
- `metre` — consonant stem: no source in the clones prints its nominative: विराज्
- `metre` — not a dictionary headword with this gender: वसन्ततिलका
- `naga` — no gloss evidence for the list in Monier-Williams: अनन्त
- `naga` — not a dictionary headword with this gender: ऐलापत्र · आदिशेष
- `nakshatra` — consonant stem: no source in the clones prints its nominative: शतभिषज्
- `nakshatra` — not a dictionary headword with this gender: स्वाती · पूर्वभाद्रपदा · उत्तरभाद्रपदा · पूर्वाफल्गुनी · उत्तराफल्गुनी · शततारका
- `poet` — no gloss evidence for the list in Monier-Williams: वेदव्यास
- `raga` — no gloss evidence for the list in Monier-Williams: वसन्त · देश · भूपाली
- `raga` — not a dictionary headword with this gender: तोडी · देशाक्षी · वेलावली
- `rakshasa` — not a dictionary headword with this gender: सुमालिन् · सुमालिन्
- `rakshasa` — not attested as a name in DCS R/M: ताडका · ताडका
- `ramayana` — not a dictionary headword with this gender: सुमालिन्
- `ramayana` — not attested as a name in DCS R: ताडका · अनसूया · श्रुतकीर्ति · परशुराम · हनूमत्
- `ramayana-place` — not a dictionary headword with this gender: संकाश्या
- `ramayana-place` — not attested as a name in DCS R: दण्डक · दण्डकारण्य · पञ्चवटी · शृङ्गवेरपुर · अशोकवनिका
- `ramayana-yatra:ally` — not attested as a name in the DCS Rāmāyaṇa (a common noun in that game): शिष्य · राम · विभीषण
- `ramayana-yatra:enemy` — no verified dictionary entry for this form: ताटका
- `ramayana-yatra:enemy` — not attested as a name in the DCS Rāmāyaṇa (a common noun in that game): निशाचर · यातुधान · राक्षसी · मायामृग · वृक · सुरसा · मारीच · खर · अक्ष · भरद्वाज · पण्डित
- `ramayana-yatra:kanda` — no verified dictionary entry for this form: बालकाण्डम् · अयोध्याकाण्डम्
- `ramayana-yatra:kanda` — not attested as a name in the DCS Rāmāyaṇa (a common noun in that game): अरण्यकाण्डम् · किष्किन्धाकाण्डम् · सुन्दरकाण्डम् · युद्धकाण्डम्
- `ramayana-yatra:person` — no verified dictionary entry for this form: वणिज् · शिष्या
- `ramayana-yatra:person` — not attested as a name in the DCS Rāmāyaṇa (a common noun in that game): जनक · गौतम · जामदग्न्य · गङ्गा · मृग · सागर · दधिमुख · नल · भरद्वाज · राम · सीता · कैकेयी · शबरी · अगस्त्य · विभीषण · सुरसा · ऋषि · पण्डित · वानर · राक्षस · राक्षसी · क्रौञ्च · मृग · शिष्य · बाल · ग्रामीण · कुश · लव
- `ramayana-yatra:place` — not attested as a name in the DCS Rāmāyaṇa (a common noun in that game): ऋषभ · आश्रम · वन · अयोध्या · अयोध्या · अयोध्या · शृङ्गवेरपुर · दण्डकारण्य · पञ्चवटी · वन · दण्डकारण्य · महेन्द्र · समुद्र · अशोकवनिका · समुद्र · सेतु · अयोध्या
- `rudra11` — no gloss evidence for the list in Monier-Williams: हर
- `sage` — no gloss evidence for the list in Monier-Williams: दधीचि · ऋश्यशृङ्ग · श्वेतकेतु · नचिकेतस् · काणाद · सूत · गार्गी · मैत्रेयी · सत्यकाम · रैक्व · कहोड · ऋचीक
- `sage` — not a dictionary headword with this gender: दद्धीचि · उत्तङ्क
- `tirtha` — no gloss evidence for the list in Monier-Williams: अयोध्या · द्वारका · द्वारवती · कुरुक्षेत्र · बदरिकाश्रम
- `vanara` — no gloss evidence for the list in Monier-Williams: केसरिन्
- `vanara` — not attested as a name in DCS R/M: हनूमत्
- `vasu8` — no gloss evidence for the list in Monier-Williams: सोम · प्रत्यूष
- `veda-purana` — consonant stem: no source in the clones prints its nominative: ईशोपनिषद् · केनोपनिषद् · कठोपनिषद् · प्रश्नोपनिषद् · मुण्डकोपनिषद् · माण्डूक्योपनिषद् · तैत्तिरीयोपनिषद् · ऐतरेयोपनिषद् · छान्दोग्योपनिषद् · बृहदारण्यक
- `vedic-deity` — consonant stem: no source in the clones prints its nominative: वाच्
- `vedic-deity` — no gloss evidence for the list in Monier-Williams: अश्विन् · अग्नायी · इडा
- `vidya` — no gloss evidence for the list in Monier-Williams: धर्मशास्त्र
- `weekday` — not a dictionary headword with this gender: चन्द्रवार · मङ्गलवासर · बुधवासर · गुरुवासर · शनिवासर
- `yajna` — not a dictionary headword with this gender: अन्नप्राशन

## H. Dropped by rule

- Cannot be typed on the game keyboard (a vowel letter after another letter): तितउः · पुरएता · यादईशः · विष्णुऋक्षम् · स्रोतईशः
- Proper names taken out of the class (`kind`) prompts (93): bird आटिः · bird आटिः · bird भरद्वाजः · bird शुद्धः · bird दर्द्रुः · bird द्रोणः · bird जरिता · bird जटायुः · bird जटायुः · bird जृम्भः · bird कैरातः · bird पिङ्गाक्षः · bird सम्पातिः · bird सुबलः · bird सुपार्श्वः · bird सुपत्त्रः · bird वातिकः · animal खरः · animal शल्यः · animal केसरी · animal कृष्णः · animal तारापतिः · animal तारेयः · priest-or-scholar आदिकविः · priest-or-scholar भार्गवः · priest-or-scholar शाक्यमुनिः · priest-or-scholar शाक्यसिंहः · priest-or-scholar शौद्धोदनिः · priest-or-scholar शुक्रः · priest-or-scholar अगस्त्यः · priest-or-scholar अर्कबन्धुः · priest-or-scholar दैत्यगुरुः · priest-or-scholar द्वैपायनः · priest-or-scholar गौतमः · priest-or-scholar काव्यः · priest-or-scholar कुम्भसम्भवः · priest-or-scholar मायादेवीसुतः · priest-or-scholar मैत्रावरुणिः · priest-or-scholar पाराशर्यः · priest-or-scholar प्राचेताः · priest-or-scholar सर्वार्थसिद्धः · priest-or-scholar सत्यवतीसुतः · priest-or-scholar उशना · priest-or-scholar वाल्मीकिः · priest-or-scholar व्यासः · celestial-being धनाधिपः · celestial-being धनदः · celestial-being ऐलविलः · celestial-being खगेश्वरः · celestial-being श्रीदः · celestial-being अञ्जनः · celestial-being एकपिङ्गः · celestial-being गरुडः · celestial-being गरुत्मान् · celestial-being गुह्यकेश्वरः · celestial-being हाहाः · celestial-being हूहूः · celestial-being जनेश्वरः · celestial-being किन्नरेशः · celestial-being कुबेरः · celestial-being कुमुदः · celestial-being मातलिः · celestial-being मनुष्यधर्मा · celestial-being नागान्तकः · celestial-being नलकूबरः · celestial-being नरवाहनः · celestial-being पौलस्त्यः · celestial-being पन्नगाशनः · celestial-being पुण्डरीकः · celestial-being पुण्यम् · celestial-being पुष्पदन्तः · celestial-being राजराजः · celestial-being सार्वभौमः · celestial-being सनत्कुमारः · celestial-being सुपर्णः · celestial-being सुप्रतीकः · celestial-being तार्क्ष्यः · celestial-being त्र्यम्बकसखः · celestial-being त्वष्टा · celestial-being वामनः · celestial-being वैधात्रः · celestial-being वैश्रवणः · celestial-being वैनतेयः · celestial-being विश्वकर्मा · celestial-being विष्णुरथः · celestial-being यक्षराट् · r5-excl lore:asura कीचकः · r5-excl lore:asura त्रिशिराः · r5-excl lore:asura दशग्रीवः · r5-excl lore:asura महोदरः · r5-excl lore:asura वाली · r5-excl lore:asura सुबाहुः · r5-excl lore:asura सुशर्मा

## I. Learner test (400 everyday words, 10 topics) against the final catalogue

| topic | words | accepted | refused | in the pack elsewhere | not in the pack |
|---|---|---|---|---|---|
| animals | 40 | 40 | 0 (0 %) | 0 | 0 |
| birds | 40 | 40 | 0 (0 %) | 0 | 0 |
| body | 40 | 40 | 0 (0 %) | 0 | 0 |
| food | 40 | 40 | 0 (0 %) | 0 | 0 |
| nature | 40 | 40 | 0 (0 %) | 0 | 0 |
| people & family | 40 | 37 | 3 (8 %) | 2 | 1 |
| professions | 40 | 37 | 3 (8 %) | 3 | 0 |
| places | 40 | 36 | 4 (10 %) | 2 | 2 |
| time | 40 | 38 | 2 (5 %) | 0 | 2 |
| house & clothing | 40 | 38 | 2 (5 %) | 2 | 0 |
| **total** | 400 | 386 | 14 (3.5 %) | | |

Every remaining refusal:

- people & family: युवा — not in the pack
- people & family: वृद्धः — in the pack, but only under syn:shiva
- people & family: अतिथिः — in the pack, but only under syn:fire
- professions: छात्रः — in the pack, but only under syn:teacher-or-pupil, kind:school-thing
- professions: शिष्यः — in the pack, but only under syn:teacher-or-pupil, kind:school-thing
- professions: सूदः — in the pack, but only under shape prompts
- places: राज्यम् — not in the pack
- places: तीर्थम् — in the pack, but only under kind:household, kind:speech-word
- places: प्राङ्गणम् — in the pack, but only under kind:house-part
- places: हट्टः — not in the pack
- time: उषा — not in the pack
- time: घटिका — not in the pack
- house & clothing: कपाटः — in the pack, but only under kind:house-part
- house & clothing: स्तम्भः — in the pack, but only under kind:house-part

## J. First-year reach

- Prompts with no member under rarity 100 (149): `syn:gold` `syn:bee` `syn:arrow` `syn:eye-or-ear` `syn:war` `syn:sin-or-merit` `syn:sacrifice` `syn:demon` `syn:heaven-or-hell` `syn:lightning-or-thunderbolt` `syn:sword` `syn:bow` `syn:death-or-killing` `syn:servant-or-thief` `syn:army` `syn:multitude` `syn:vishnu` `syn:shiva` `syn:parvati` `syn:lalita` `syn:lakshmi` `syn:sarasvati` `syn:brahma` `syn:indra` `syn:kartikeya` `syn:ganesha` `syn:kama` `syn:yama` `syn:kubera-or-varuna` `syn:garuda` `syn:krishna` `syn:balarama` `syn:arjuna` `syn:ganga` `syn:buddha` `syn:epic-hero` `syn:blood` `syn:speech` `syn:beauty` `syn:welfare` `syn:deceit` `syn:insult` `syn:blame` `syn:liberation` `syn:love` `syn:pride` `syn:shame` `syn:marriage` `syn:praise` `syn:charioteer` `syn:fisherman` `syn:ascetic` `syn:ravana` `syn:hunter` `syn:cowherd` `syn:dust-or-mud` `syn:stone-or-gem` `syn:minister-or-envoy` `syn:cave-or-hole` `syn:white` `syn:gift` `syn:birth` `syn:actor` `syn:compassion` `syn:dance` `syn:iron` `syn:spy` `syn:intellect` `syn:heat` `syn:lake` `syn:crocodile` `syn:effort` `syn:hanuman` `syn:sita` `syn:karna` `syn:bhishma` `syn:yudhishthira` `syn:draupadi` `syn:rahu` `syn:vyasa` `syn:skilled` `syn:excellent` `syn:beautiful` `syn:unsteady` `syn:hard` `syn:small` `syn:glad` `syn:quick` `kind:herb-or-grass` `kind:plant` `kind:gem-or-metal` `kind:measure` `kind:fragrance` `kind:group` `kind:grain` `kind:spice` `kind:poison` `kind:drum` `kind:insect` `kind:grass` `kind:metal` `kind:gem` `kind:bird-of-prey` `kind:tool` `kind:wild-beast` `kind:limb-part` `lore:mahabharata-character` `lore:vanara-or-rakshasa` `lore:pandava-or-kaurava` `lore:sage` `lore:river` `lore:mountain` `lore:epic-place` `lore:naga` `lore:apsaras` `lore:nakshatra-or-rashi` `lore:sacred-text` `lore:astra` `lore:heaven-hell-world` `lore:asura` `lore:king` `lore:tirtha` `lore:janapada` `lore:epic-city` `lore:vedic-deity` `lore:goddess` `lore:epic-woman` `lore:purana` `lore:epic-book` `lore:poet` `lore:kavya` `lore:vidya` `lore:graha` `lore:yajna` `lore:naraka` `lore:krishna-story` `lore:tithi` `lore:metre` `lore:raga` `lore:rakshasa` `lore:dikpala` `lore:aditya-vasu-rudra` `lore:divine-animal` `lore:ramayana-place` `lore:mahabharata-place` `lore:pandava` `lore:kaurava` `verb:shining` `shape:ends-pati`
- Prompts with fewer than 3 members under rarity 100: 244; with fewer than 4 under 200: 0; `daily: false`: kind:plant
- Banks under 60 members: 168
