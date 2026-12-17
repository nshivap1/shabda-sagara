# Sanskrit review: epic-names.json (round 11, DCS "son / daughter of X" names)

Reviewer: Sanskrit-accuracy pass, 17 Dec. Scope: all 173 entries in
`kosha/build/curated/epic-names.json`, checked against the cited DCS sentence and its surrounding sentences, plus the full answer lists of the two new cards `syn:karna` and `syn:vyasa` (catalog.json + pack.json). No project files were edited.

**Verdict: epic-names.json, 173 entries: 171 OK, 0 P0, 2 P1** (both entries stay: one needs a new citation, one is a keep-with-reason). Some OK entries carry P2 notes.
**New cards (existing answer lists, not from epic-names.json): 6 P0, 1 P1** — `syn:karna`: वृषसेनः, सूतपुत्रः, सौतिः; `syn:vyasa`: द्रौणिः, त्रय्यारुणिः, त्रिवृषः (P0); महामुनिः (P1).

How it was checked (scripted, `/home/claude/rev-epic/`): every ref was found by chapter file + `sent_id` in the `.conllu` files (no `.conllu_parsed`). All 173 quotes match the `# text` line exactly. For each sentence the tokens were split into compounds (a run of `Case=Cpd` members plus the inflected final member). In every entry the name is the whole compound: either parent + kin head (for example `vāsava+ātmaja`, or `deva+indra+nandana` where the parent is itself a compound) or a single lexicalised DCS lemma (`dharmasuta`, `śakrātmaja`, …) with no `Cpd` member before it. None of the names is a sub-part of a longer compound. The referent was read from ±4–6 sentences of context. Devanagari was re-derived from the `iast` field by script. The endings are right: m. -ः (u-stems -उः), f. -ा/-ी, duhitṛ → -दुहिता. There is no anusvāra before a stop in any `word`, and nothing in the list is caste-related, sexual or scatological.

## P0 — must fix

### epic-names.json
None.

### syn:karna (existing list)
1. **Remove `syn:karna` वृषसेनः.** Vṛṣasena is Karṇa's *son*, not Karṇa. In DCS they appear side by side, for example MBh 7.120 (sent 251141) "duryodhanaś ca karṇaś ca vṛṣaseno 'tha madrarāṭ", MBh 7.79 (sent 247079) "bhūriśravāḥ śalaḥ karṇo vṛṣaseno jayadrathaḥ", and Arjuna to Karṇa in MBh 7.123 (sent 251636): "hantāsmi vṛṣasenaṃ te prekṣamāṇasya". MW's line ("N. of a son of the 10th Manu, Hariv.; of Karṇa, MBh.") is an elliptical "[a son] of Karṇa". The same word is also on `syn:epic-hero` ("Name an epic hero by another name"), where it is wrong for the same reason.
2. **Remove `syn:karna` सूतपुत्रः.** It should not stay under rule 3. On this card the word does not name the charioteer's trade, which is the exception that keeps कुम्भकारः or सूतः on trade cards. It names Karṇa by his birth-rank: *sūta* is Manu's mixed (pratiloma) caste, and in the epic "sūtaputra" is the caste taunt used against him (the svayaṃvara, Bhīma, Śalya). That falls under "caste and varṇa names and caste-derogatory terms" in `curated/sensitive.json`. Keeping it would need an explicit owner exception, logged as such. The same word is also on `syn:epic-hero`. The foster-parent names that carry no caste word stay: राधेयः, आधिरथिः, राधासुतः.
3. **Remove `syn:karna` सौतिः.** MW: "patr. of Karṇa (so called from having been brought up by the Sūta Adhiratha)". It is the same caste-derived word as सूतपुत्रः. It is also the usual name of Ugraśravas, the Mahābhārata's narrator, so it is ambiguous as well.

### syn:vyasa (existing list)
The card names one person ("Name Vyāsa by any of *his* names", with कृष्णद्वैपायनः, बादरायणः, and the sons of Parāśara and Satyavatī). These three are other people who hold the title Vyāsa:
4. **Remove `syn:vyasa` द्रौणिः.** It means Aśvatthāman (about 520 DCS uses). MW's Vyāsa sense is "N. of Vyāsa in a future Dvāpara, VP.", which is Aśvatthāman as the *next* Vyāsa, not Kṛṣṇa Dvaipāyana.
5. **Remove `syn:vyasa` त्रय्यारुणिः.** MW: "N. of the Vyāsa of the 15th Dvāpara". This is a different sage.
6. **Remove `syn:vyasa` त्रिवृषः.** MW: "N. of the Vyāsa in the 11th Dvāpara". This is a different sage.

## P1 — doubtful (recommendation given)

1. **`lore:graha` सूर्यपुत्रः: keep the word and change the citation.** The cited MBh 12.337 (sent 302834), "śanaiścaraḥ sūryaputro bhaviṣyati manur mahān … tasmin manvantare … saptarṣi…", is about a *future Manu* (Sāvarṇi), not the planet. Use MBh 6.3 (sent 229138) instead: "bhāgyaṃ nakṣatram ākramya sūryaputreṇa pīḍyate". This is Saturn among the planetary omens, next to aṅgārakaḥ, bṛhaspatiḥ and śukraḥ, and matches MW "of the planet Saturn, MBh.". A second option is GarPur 1.59 (sent 544146), "sūryaputro dahet ṣaṣṭhīm".
2. **`syn:garuda` कश्यपसुतः: keep.** It is the only DCS use (KūPur 1.25, sent 454233), and the context is unambiguous: Suparṇa has just reported, then Kṛṣṇa goes "āruhya kaśyapasutam". "Son of Kaśyapa" is generic in theory, but the lexica treat it as a Garuḍa name: MW *kaśyapa-nandana* "'son of K°', N. of Garuḍa", and *kāśyapi* "N. of Garuḍa". The card already accepts कश्यपनन्दनः, so leaving out the synonym would be inconsistent.
3. **`syn:vyasa` महामुनिः: remove.** It is a generic "great sage". MW's main sense is "esp. N. of a Buddha or Jina", and the Vyāsa sense comes only from Wilson's lexicon ("W."). It would also accept the word for Vālmīki, Nārada or the Buddha. It is also on `kind:priest-or-scholar`, where it is correct.

## P2 — notes (no change required)

- **Better citations (optional).** `syn:yudhishthira` पाण्डुतनयः cites an Arjuna line (MBh 7.118, "uvāca pāṇḍutanayaḥ … phalgunaḥ"). That is allowed by the pāṇḍu-name rule, but a Yudhiṣṭhira line exists: BhāMañj 15 (sent 586264), "śrutvaitat pāṇḍutanayo … śuśoca sānujaḥ kuntīm … rājā kṛtvā jalakriyām". `syn:parvati` गिरिपुत्री cites Śiva addressing a demon disguised as Umā (MPur 156). The direct use is MPur 154 (sent 348377), "śaṃkaraṃ yojaya kṣipraṃ giriputryā manobhava". `lore:graha` भूमिपुत्रः cites a weekday rule (GarPur 1.59). The planet itself is named in SkPur (Rkh) 148 (sent 416860), "kujāya bhūmiputrāya raktāṅgāya".
- **`iast` field cosmetic.** Entries 61, 62 and 81 have `puraṃdarasutaḥ` and `śaṃtanusutaḥ` (DCS lemma spelling), while `word` correctly has पुरन्दरसुतः and शन्तनुसुतः. Normalise to `purandarasutaḥ` and `śantanusutaḥ` if `iast` is ever shown.
- **Hapax or poetic but sound.** सिद्धसिन्धुसुतः and सरिद्वरासुतः (Bhīṣma; "celestial river", "best of rivers" = Gaṅgā). अग्निसूनुः (BCar 1, a simile: the infant like Skanda in the goddess's lap). हिमाद्रिसम्भवा (SkPur Rkh 186, Kanakeśvarī as the mountain-born Śivapriyā, i.e. Pārvatī). मेनजा (LiPur 1.103, short first member, attested as written). गन्धवहात्मजः (DCS tags it nominative, but Jāmbavān is addressing Hanumān; the compound is fine).
- **Shared names are on the right cards.** शैलराजसुता is on both Pārvatī (MBh 12.274) and Gaṅgā (MBh 3.108); both are Himavat's daughters and each citation matches its card. गौरीनन्दनः is attested here only of Skanda ("skanda jaya gaurīnandana"). In modern use it is mostly Gaṇeśa, so don't add it to a Gaṇeśa card on this evidence. विश्रवात्मजः also names Rāvaṇa and his brothers; the cited line is Kubera (dhaneśvara, Laṅkā), so it is fine on `syn:kubera-or-varuna`. वैदेहसुता is Sītā, "daughter of the Videha king". It is not the caste word वैदेहकः.
- **`syn:karna` कर्णः** carries gloss index → "ear" (from course vocabulary). On a person card, the gloss shown should be "Karṇa".
- **`syn:karna` आर्किः: keep.** MW lists Karṇa ("T." = Trikāṇḍaśeṣa), but all 6 DCS uses are Saturn (astronomy).
- **Other sūta words.** `shape:ends-ja` has सूतजः (MW "son of a charioteer"). It is a shape card, so the meaning isn't the answer, but flag it if the caste rule is applied to every card.

## All 173 entries

| # | card | word | verdict | ref | deciding words in context |
|---|---|---|---|---|---|
| 0 | lore:pandava | पाण्डुपुत्रः | OK | MBh, 1, 155 (sent 176272) | sadṛśī pāṇḍuputrasya arjunasya (Arjuna) |
| 1 | syn:yudhishthira | कुन्तीपुत्रः | OK | MBh, 1, 122 (sent 172194) | kuntīputro yudhiṣṭhiraḥ |
| 2 | syn:arjuna | कुन्तीपुत्रः | OK | MBh, 1, 160 (sent 176612) | kuntīputraṃ dhanaṃjayam |
| 3 | lore:pandava | कुन्तीपुत्रः | OK | MBh, 1, 119 (sent 171615) | kuntīputro vṛkodaraḥ (Bhīma) |
| 4 | syn:yudhishthira | पाण्डुनन्दनः | OK | MBh, 3, 257 (sent 207861) | dharmarājo yudhiṣṭhiraḥ … mārkaṇḍeyam abravīt pāṇḍunandanaḥ |
| 5 | syn:arjuna | पाण्डुनन्दनः | OK | MBh, 1, 123 (sent 172379) | arjune … yogyāṃ cakre … pāṇḍunandanaḥ (Arjuna) |
| 6 | lore:pandava | पाण्डुनन्दनः | OK | MBh, 1, 119 (sent 171721) | bhīmaḥ … rasaṃ pibati … aśeta bhīmasenaḥ |
| 7 | syn:yudhishthira | पाण्डुसुतः | OK | MBh, 5, 3 (sent 216138) | pāṇḍusuto rājyaṃ labhatāṃ … yudhiṣṭhiraḥ |
| 8 | syn:arjuna | पाण्डुसुतः | OK | MBh, 1, 178 (sent 177991) | hastaṃ gatāṃ pāṇḍusutasya (svayaṃvara winner, Arjuna) |
| 9 | lore:pandava | पाण्डुसुतः | OK | MBh, 1, 178 (sent 177991) | hastaṃ gatāṃ pāṇḍusutasya (svayaṃvara winner, Arjuna) |
| 10 | lore:pandava | कुन्तीसुतः | OK | MBh, 1, 125 (sent 172719) | phalgunaḥ … eṣa kuntīsutaḥ … putro mahendrasya |
| 11 | lore:pandava | पृथासुतः | OK | MPur, 103 (sent 341504) | prāptarājye pṛthāsute … rājā kuntīputro yudhiṣṭhiraḥ |
| 12 | syn:yudhishthira | पाण्डुतनयः | OK (P2 re-cite) | MBh, 7, 118 (sent 250998) | uvāca pāṇḍutanayaḥ … phalgunaḥ (Arjuna) |
| 13 | syn:arjuna | पाण्डुतनयः | OK | MBh, 7, 118 (sent 250998) | uvāca pāṇḍutanayaḥ … phalgunaḥ (Arjuna) |
| 14 | lore:pandava | पाण्डुतनयः | OK | MBh, 7, 118 (sent 250998) | uvāca pāṇḍutanayaḥ … phalgunaḥ (Arjuna) |
| 15 | syn:yudhishthira | पाण्डुसूनुः | OK | MPur, 103 (sent 341503) | pāṇḍusūnave … rājā kuntīputro yudhiṣṭhiraḥ |
| 16 | syn:arjuna | पाण्डुसूनुः | OK | MBh, 7, 120 (sent 251298) | athārjunaḥ … taṃ … pāṇḍusūnuṃ |
| 17 | lore:pandava | पाण्डुसूनुः | OK | MBh, 7, 120 (sent 251298) | athārjunaḥ … taṃ … pāṇḍusūnuṃ |
| 18 | lore:pandava | माद्रीपुत्रः | OK | MBh, 1, 1 (sent 157569) | mādrīputraṃ nakulam |
| 19 | lore:pandava | माद्रीसुतः | OK | MBh, 1, 184 (sent 178426) | mādrīsutaḥ sahadevaḥ |
| 20 | lore:pandava | माद्रीतनयः | OK | BhāMañj, 9 (sent 581428) | sahadevaḥ … śakuneḥ śiraḥ … mādrītanayaḥ |
| 21 | lore:pandava | धर्मसुतः | OK | MBh, 3, 80 (sent 194535) | dharmasutaṃ … dharmarājaṃ yudhiṣṭhiram |
| 22 | lore:pandava | धर्मजः | OK | MBh, 7, 132 (sent 252547) | droṇa … yudhiṣṭhire … astrāṇi dharmajaḥ |
| 23 | lore:pandava | धर्मसूनुः | OK | MBh, 6, 80 (sent 236080) | yudhiṣṭhiro rājā … preṣitān dharmasūnunā |
| 24 | lore:pandava | धर्मात्मजः | OK | MBh, 14, 61 (sent 321354) | vyāso dharmātmajaṃ nṛpam … dharmarājo 'pi |
| 25 | lore:pandava | धर्मनन्दनः | OK | MBh, 8, 50 (sent 263403) | mādhavo dharmanandanam: yudhiṣṭhira imaṃ bībhatsuṃ … |
| 26 | lore:pandava | धर्मतनयः | OK | MBh, 7, 132 (sent 252551) | droṇa … jighāṃsur dharmatanayam (Yudhiṣṭhira) |
| 27 | lore:pandava | पवनात्मजः | OK | MBh, 7, 25 (sent 242595) | bhīmasenasya nārācaiḥ … pavanātmajaḥ … bhīmaḥ |
| 28 | lore:pandava | मारुतात्मजः | OK | MBh, 15, 30 (sent 324708) | bhīmakarmā vṛkodaraḥ … prayayau mārutātmajaḥ |
| 29 | lore:pandava | वायुपुत्रः | OK | MBh, 5, 103 (sent 223208) | bhīmaḥ … vāyuputro mahābalaḥ |
| 30 | lore:pandava | वायुसुतः | OK | MBh, 3, 146 (sent 199228) | kaunteyaḥ śrīmān vāyusuto yayau (flower quest, Bhīma) |
| 31 | lore:pandava | अनिलात्मजः | OK | MBh, 7, 25 (sent 242600) | kurvāṇam anilātmajam … bhīmo vivyādha |
| 32 | lore:pandava | वातात्मजः | OK | MBh, 5, 159 (sent 226762) | bhīmasenaḥ … ārtaṃ vātātmajaṃ dṛṣṭvā |
| 33 | lore:pandava | वायुतनयः | OK | MBh, 3, 147 (sent 199345) | pāṇḍavo vāyutanayo bhīmasena iti śrutaḥ |
| 34 | lore:pandava | समीरजः | OK | MBh, 1, 138 (sent 174413) | mātaraṃ ca vahan bhrātṝn … samīrajaḥ (Bhīma) |
| 35 | syn:hanuman | समीरजः | OK | MBh, 1, 216 (sent 182329) | hanūmān nāma … kāmarūpī samīrajaḥ |
| 36 | lore:pandava | पवननन्दनः | OK | BhāMañj, 7 (sent 580222) | vṛkodaraḥ … unmamātha … pavananandanaḥ |
| 37 | lore:pandava | वायुनन्दनः | OK | BhāMañj, 7 (sent 580176) | karṇaḥ … vṛkodaram … nadantaṃ vāyunandanam |
| 38 | lore:pandava | समीरात्मजः | OK | BhāMañj, 8 (sent 581208) | vṛkodaraḥ … bhīmasya … samīrātmajaḥ |
| 39 | syn:hanuman | गन्धवहात्मजः | OK | Rām, Yu, 61 (sent 140760) | Jāmbavān: hanuman … gandhavahātmaja(ḥ) |
| 40 | syn:hanuman | प्रभञ्जनसुतः | OK | SkPur (Rkh), Revākhaṇḍa, 83 (sent 412961) | vanaṃ bhagnaṃ prabhañjanasutena … akṣakumārakaḥ |
| 41 | syn:arjuna | शक्रात्मजः | OK | MBh, 3, 43 (sent 192036) | mātaliḥ … arjunam abravīt: bho śakrātmaja |
| 42 | lore:pandava | शक्रात्मजः | OK | MBh, 3, 43 (sent 192036) | mātaliḥ … arjunam abravīt: bho śakrātmaja |
| 43 | syn:arjuna | शक्रसूनुः | OK | MBh, 6, 100 (sent 238139) | arjunaḥ … śakrasūnur mahārathaḥ … pārthena |
| 44 | lore:pandava | शक्रसूनुः | OK | MBh, 6, 100 (sent 238139) | arjunaḥ … śakrasūnur mahārathaḥ … pārthena |
| 45 | syn:arjuna | शक्रनन्दनः | OK | BhāMañj, 5 (sent 578243) | dharmasuto babhāṣe śvetavāhanam … śakranandanaḥ |
| 46 | lore:pandava | शक्रनन्दनः | OK | BhāMañj, 5 (sent 578243) | dharmasuto babhāṣe śvetavāhanam … śakranandanaḥ |
| 47 | syn:arjuna | शक्रपुत्रः | OK | MBh, 1, 212 (sent 181390) | vivāhaṃ … śakraputrasya (Subhadrā wedding, Arjuna) |
| 48 | lore:pandava | शक्रपुत्रः | OK | MBh, 1, 212 (sent 181390) | vivāhaṃ … śakraputrasya (Subhadrā wedding, Arjuna) |
| 49 | syn:arjuna | शक्रतनयः | OK | BhāMañj, 8 (sent 581122) | keśavaḥ nināya śakratanayaṃ … dhanaṃjayaḥ |
| 50 | lore:pandava | शक्रतनयः | OK | BhāMañj, 8 (sent 581122) | keśavaḥ nināya śakratanayaṃ … dhanaṃjayaḥ |
| 51 | syn:arjuna | इन्द्रसूनुः | OK | Kir, 17 (sent 359641) | Kir. 17, Arjuna vs Kirāta-Śiva: … indrasūnuḥ |
| 52 | lore:pandava | इन्द्रसूनुः | OK | Kir, 17 (sent 359641) | Kir. 17, Arjuna vs Kirāta-Śiva: … indrasūnuḥ |
| 53 | syn:arjuna | इन्द्रात्मजः | OK | MBh, 6, 56 (sent 234018) | kirīṭinaṃ … indrātmajaṃ … arjunasya suto |
| 54 | lore:pandava | इन्द्रात्मजः | OK | MBh, 6, 56 (sent 234018) | kirīṭinaṃ … indrātmajaṃ … arjunasya suto |
| 55 | syn:arjuna | महेन्द्रपुत्रः | OK | MBh, 1, 154 (sent 176141) | mahendraputraḥ … jitavān arjunaḥ |
| 56 | lore:pandava | महेन्द्रपुत्रः | OK | MBh, 1, 154 (sent 176141) | mahendraputraḥ … jitavān arjunaḥ |
| 57 | syn:arjuna | देवेन्द्रनन्दनः | OK | MBh, 1, 179 (sent 178042) | arjuno dhanuṣo 'bhyāśe … devendranandanaḥ |
| 58 | lore:pandava | देवेन्द्रनन्दनः | OK | MBh, 1, 179 (sent 178042) | arjuno dhanuṣo 'bhyāśe … devendranandanaḥ |
| 59 | syn:arjuna | वासवनन्दनः | OK | MBh, 7, 121 (sent 251375) | Kṛṣṇa to Arjuna (Jayadratha's head): vāsavanandana |
| 60 | lore:pandava | वासवनन्दनः | OK | MBh, 7, 121 (sent 251375) | Kṛṣṇa to Arjuna (Jayadratha's head): vāsavanandana |
| 61 | syn:arjuna | पुरन्दरसुतः | OK (P2 iast) | MBh, 5, 186 (sent 228285) | arjunaḥ pāṇḍavaśreṣṭhaḥ puraṃdarasutaḥ |
| 62 | lore:pandava | पुरन्दरसुतः | OK (P2 iast) | MBh, 5, 186 (sent 228285) | arjunaḥ pāṇḍavaśreṣṭhaḥ puraṃdarasutaḥ |
| 63 | syn:arjuna | शतमन्युजः | OK | BhāMañj, 6 (sent 578795) | phalguṇaratham … śatamanyujaḥ … kṛṣṇasārathiḥ |
| 64 | lore:pandava | शतमन्युजः | OK | BhāMañj, 6 (sent 578795) | phalguṇaratham … śatamanyujaḥ … kṛṣṇasārathiḥ |
| 65 | syn:arjuna | आखण्डलसुतः | OK | BhāMañj, 8 (sent 581294) | vijayaḥ … karṇasya ākhaṇḍalasutaḥ dhvajam |
| 66 | lore:pandava | आखण्डलसुतः | OK | BhāMañj, 8 (sent 581294) | vijayaḥ … karṇasya ākhaṇḍalasutaḥ dhvajam |
| 67 | syn:arjuna | शक्रसम्भवः | OK | BhāMañj, 1 (sent 576547) | śakrasaṃbhavaḥ śuśrāva … pārtho rakṣatu |
| 68 | lore:pandava | शक्रसम्भवः | OK | BhāMañj, 1 (sent 576547) | śakrasaṃbhavaḥ śuśrāva … pārtho rakṣatu |
| 69 | syn:arjuna | वासवात्मजः | OK | MBh, 1, 115 (sent 171053) | dadau pārthāya … vāsavātmajaḥ |
| 70 | lore:pandava | वासवात्मजः | OK | MBh, 1, 115 (sent 171053) | dadau pārthāya … vāsavātmajaḥ |
| 71 | syn:arjuna | वज्रधरात्मजः | OK | MBh, 1, 207 (sent 180747) | vajradharātmajaḥ … kaunteyaḥ (Arjuna's pilgrimage) |
| 72 | lore:pandava | वज्रधरात्मजः | OK | MBh, 1, 207 (sent 180747) | vajradharātmajaḥ … kaunteyaḥ (Arjuna's pilgrimage) |
| 73 | syn:arjuna | पाकशासननन्दनः | OK | MBh, 2, 25 (sent 185479) | pāṇḍavaḥ … pākaśāsananandanaḥ … pārtha |
| 74 | lore:pandava | पाकशासननन्दनः | OK | MBh, 2, 25 (sent 185479) | pāṇḍavaḥ … pākaśāsananandanaḥ … pārtha |
| 75 | syn:arjuna | वासवजः | OK | MBh, 4, 49 (sent 214862) | hatās tu pārthena … vāsavajena |
| 76 | lore:pandava | वासवजः | OK | MBh, 4, 49 (sent 214862) | hatās tu pārthena … vāsavajena |
| 77 | lore:pandava | शक्रसुतः | OK | MBh, 6, 81 (sent 236191) | dhanaṃjayaḥ … tāḍitāḥ śakrasutena |
| 78 | lore:pandava | इन्द्रसुतः | OK | MBh, 5, 103 (sent 223209) | dhanaṃjayaś cendrasutaḥ |
| 79 | syn:sita | वैदेहसुता | OK | Rām, Su, 34 (sent 133529) | rāmasaṃkīrtanavītaśokā … vaidehasutā (Sītā) |
| 80 | syn:bhishma | भागीरथीपुत्रः | OK | MBh, 1, 2 (sent 158514) | bhīṣmād bhāgīrathīputrāt |
| 81 | syn:bhishma | शन्तनुसुतः | OK (P2 iast) | BhāMañj, 6 (sent 578670) | pitāmahaḥ … śantanusutaṃ … bhīṣmo 'pi |
| 82 | syn:bhishma | भागीरथीसुतः | OK | MBh, 14, 2 (sent 317542) | bhīṣmād bhāgīrathīsutāt |
| 83 | syn:bhishma | जाह्नवीपुत्रः | OK | MBh, 6, 115 (sent 240204) | śaraśatācitaḥ … jāhnavīputraḥ (Bhīṣma) |
| 84 | syn:bhishma | सरिद्वरासुतः | OK | MBh, 12, 161 (sent 288217) | papraccha saridvarāsutaṃ … dharmam (Bhīṣma) |
| 85 | syn:bhishma | सिद्धसिन्धुसुतः | OK | BhāMañj, 13 (sent 583088) | vaktāraṃ sarvadharmāṇāṃ siddhasindhusutam (Bhīṣma) |
| 86 | syn:draupadi | द्रुपदकन्या | OK | MBh, 1, 198 (sent 179786) | kṛṣṇayā … drupadakanyāṃ ca labdhavantaḥ |
| 87 | syn:draupadi | पाञ्चालपुत्री | OK | MBh, 15, 17 (sent 324200) | draupadīśokavardhanam … pāñcālaputryā |
| 88 | syn:draupadi | द्रुपदपुत्री | OK | MBh, 14, 69 (sent 321697) | kuntī drupadaputrī ca subhadrā |
| 89 | syn:draupadi | पाञ्चालकन्या | OK | MBh, 4, 1 (sent 211382) | Bhīma: prādāḥ pāñcālakanyāyai padmāni |
| 90 | syn:rama | दशरथात्मजः | OK | Rām, Bā, 1 (sent 112212) | rāmo daśarathātmajaḥ |
| 91 | syn:krishna | देवकीसुतः | OK | MBh, 2, 2 (sent 183213) | kṛṣṇaḥ … dārukeṇa … devakīsutaḥ |
| 92 | syn:krishna | वसुदेवसुतः | OK | MBh, 3, 15 (sent 189905) | vāsudevaḥ … vasudevasuto gataḥ |
| 93 | syn:krishna | वसुदेवात्मजः | OK | MBh, 8, 57 (sent 264269) | viṣṇor jiṣṇor vasudevātmajasya … kṛṣṇau |
| 94 | syn:krishna | वसुदेवपुत्रः | OK | MBh, 6, 55 (sent 233876) | vasudevaputraḥ … cakram … kṛṣṇaḥ … bhīṣmam |
| 95 | syn:krishna | वसुदेवजः | OK | HV, 65 (sent 781069) | kṛṣṇaṃ ca vasudevajam |
| 96 | syn:krishna | देवकीतनयः | OK | KūPur, 2, 11 (sent 457661) | nārāyaṇo … devakītanayo hariḥ … arjunāya |
| 97 | syn:balarama | रोहिणीसुतः | OK | HV, 58 (sent 780242) | saṃkarṣaṇaḥ … pralambaṃ rohiṇīsutaḥ |
| 98 | syn:kartikeya | अग्निपुत्रः | OK | MBh, 9, 44 (sent 270394) | kārttikeyāya … agniputrāya |
| 99 | syn:kartikeya | पावकात्मजः | OK | MBh, 3, 216 (sent 205235) | kumāraḥ … pāvakātmajam … kārttikeyasya |
| 100 | syn:kartikeya | रुद्रसूनुः | OK | MBh, 3, 218 (sent 205355) | rudram agniṃ … rudrasūnuḥ (Skanda's birth) |
| 101 | syn:kartikeya | ज्वलनात्मजः | OK | MBh, 13, 86 (sent 311328) | kumāraṃ jvalanātmajam … ṣaḍānanam |
| 102 | syn:kartikeya | हुताशनसुतः | OK | MBh, 9, 44 (sent 270392) | kārttikeyāya … hutāśanasutāya |
| 103 | syn:kartikeya | कृत्तिकासुतः | OK | MBh, 3, 221 (sent 205649) | devasenāpatiḥ … kṛttikāsutaḥ … mahāsenam |
| 104 | syn:kartikeya | वह्निनन्दनः | OK | MBh, 3, 221 (sent 205765) | skandaṃ … vahninandanaḥ … skandasya |
| 105 | syn:kartikeya | अनलपुत्रः | OK | MBh, 9, 44 (sent 270370) | skandāya … dadāv analaputrāya |
| 106 | syn:kartikeya | उमात्मजः | OK | MPur, 135 (sent 344840) | umātmajaṃ devavaraṃ kumāram |
| 107 | syn:kartikeya | गौरीनन्दनः | OK | MPur, 159 (sent 349558) | skanda jaya gaurīnandana |
| 108 | syn:kartikeya | अग्निसूनुः | OK | BCar, 1 (sent 477317) | devyaṅkasaṃviṣṭam ivāgnisūnum (simile, Skanda) |
| 109 | syn:kartikeya | कृत्तिकापुत्रः | OK | MBh, 1, 127 (sent 172902) | kṛttikāputraḥ … guhaḥ |
| 110 | syn:garuda | विनतात्मजः | OK | MBh, 1, 26 (sent 160650) | garuḍasya … vinatātmajaḥ … kaśyapam |
| 111 | syn:garuda | विनतासुतः | OK | MBh, 1, 28 (sent 160848) | pakṣanakhatuṇḍāgraiḥ abhinad vinatāsutaḥ |
| 112 | syn:garuda | विनतासूनुः | OK | MBh, 5, 110 (sent 223504) | vinatāsūnuḥ … ārurohātha … garuḍam |
| 113 | syn:garuda | कश्यपसुतः | P1 (keep) | KūPur, 1, 25 (sent 454233) | suparṇaḥ … kṛṣṇaḥ … āruhya kaśyapasutam |
| 114 | syn:parvati | शैलराजसुता | OK | MBh, 12, 274 (sent 296208) | devaḥ … śailarājasutā cāsya pārśve |
| 115 | syn:ganga | शैलराजसुता | OK | MBh, 3, 108 (sent 197015) | śailarājasutāṃ nadīm … saricchreṣṭhām (Gaṅgā) |
| 116 | syn:parvati | गिरीन्द्रजा | OK | KūPur, 1, 20 (sent 453459) | tapasā toṣitā devī … girīndrajā |
| 117 | syn:parvati | पर्वतात्मजा | OK | HV, 107 (sent 785149) | pārvatyāḥ … parvatātmajā … devī |
| 118 | syn:parvati | पर्वतराजकन्या | OK | MBh, 1, 178 (sent 177907) | parvatarājakanyām umām |
| 119 | syn:parvati | गिरिपुत्री | OK (P2 re-cite) | MPur, 156 (sent 349281) | giriśaḥ … girisutām … giriputri (to disguised demon) |
| 120 | syn:parvati | भूधरात्मजा | OK | MPur, 154 (sent 348594) | himācale tapo … bhūdharātmajā |
| 121 | syn:parvati | हिमाद्रिजा | OK | MPur, 155 (sent 349201) | himādrijā … gaṇāḥ: kva mātaḥ (Pārvatī) |
| 122 | syn:parvati | गिरिनन्दिनी | OK | SkPur (Rkh), Revākhaṇḍa, 76 (sent 412715) | himavadduhitā gaurī … girinandini |
| 123 | syn:parvati | शैलराजतनया | OK | KumSaṃ, 8 (sent 486255) | śailarājatanayā … pārvatīm |
| 124 | syn:parvati | हिमवत्पुत्री | OK | KūPur, 1, 11 (sent 451658) | pārvatī himavatputrī |
| 125 | syn:parvati | गिरिराजपुत्री | OK | LiPur, 1, 71 (sent 376518) | nandī … ṣaṇmukhena … girirājaputryā … bhavaḥ |
| 126 | syn:parvati | हिमशैलपुत्री | OK | LiPur, 1, 72 (sent 376716) | devīṃ himaśailaputrīm |
| 127 | syn:parvati | पर्वतराजसम्भवा | OK | LiPur, 1, 72 (sent 376819) | parvatarājasaṃbhavām … adrisutāsutam … maheśvaram |
| 128 | syn:parvati | मेनजा | OK | LiPur, 1, 103 (sent 381710) | Viṣṇu gives devī to Śiva: menajā |
| 129 | syn:parvati | हिमशैलसुता | OK | MPur, 154 (sent 348160) | himaśailasutā devī |
| 130 | syn:parvati | अद्रिसुता | OK | MPur, 156 (sent 349238) | umāpi … adrisutā |
| 131 | syn:parvati | महीध्रपुत्री | OK | SkPur, 13 (sent 106070) | svayaṃvare … mahīdhraputryāḥ (Devī's svayaṃvara) |
| 132 | syn:parvati | शैलनन्दिनी | OK | SkPur (Rkh), Revākhaṇḍa, 38 (sent 409603) | maheśvara uvāca … śailanandini |
| 133 | syn:parvati | हिमाद्रिसम्भवा | OK | SkPur (Rkh), Revākhaṇḍa, 186 (sent 419549) | himādrisambhavā devī … śivapriyā |
| 134 | syn:parvati | शैलराजदुहिता | OK | KumSaṃ, 8 (sent 486158) | pāṇipīḍana … śailarājaduhituḥ haraṃ prati |
| 135 | syn:parvati | शैलदुहिता | OK | Rām, Bā, 34 (sent 113946) | śailaduhitā … tapas tepe … dadau sutām (Umā) |
| 136 | syn:parvati | गिरिकन्या | OK | MPur, 154 (sent 348731) | girikanyayā … giriśaṃ draṣṭum |
| 137 | syn:parvati | शैलेन्द्रनन्दिनी | OK | KūPur, 1, 29 (sent 454788) | Śiva: mama śailendranandini |
| 138 | syn:parvati | शैलेन्द्रपुत्री | OK | BCar, 13 (sent 479099) | śailendraputrīṃ prati … śambhuḥ |
| 139 | syn:ganga | भगीरथसुता | OK | MBh, 5, 179 (sent 227859) | jāhnavī … bhagīrathasutā nadī … ajījanat |
| 140 | syn:ganga | जह्नुकन्या | OK | MBh, 13, 14 (sent 304655) | puṇyapavitratoyayā … jahnukanyayā |
| 141 | syn:ganga | शैलेन्द्रदुहिता | OK | Rām, Bā, 36 (sent 114023) | ākāśagā gaṅgā … jyeṣṭhā śailendraduhitā |
| 142 | syn:lakshmi | भृगुसुता | OK | ViPur, 1, 9 (sent 507630) | kṣīrābdhau śrīḥ … bhṛgusutā |
| 143 | syn:rahu | सिंहिकासुतः | OK | Rām, Utt, 35 (sent 147374) | rāhuḥ … saroṣaḥ siṃhikāsutaḥ |
| 144 | lore:graha | सिंहिकासुतः | OK | Rām, Utt, 35 (sent 147374) | rāhuḥ … saroṣaḥ siṃhikāsutaḥ |
| 145 | lore:graha | सिंहिकापुत्रः | OK | LiPur, 1, 61 (sent 374041) | svarbhānuḥ siṃhikāputraḥ |
| 146 | syn:brihaspati | अङ्गिरःसुतः | OK | LiPur, 1, 61 (sent 374036) | devācāryo 'ṅgiraḥsutaḥ |
| 147 | lore:graha | अङ्गिरःसुतः | OK | LiPur, 1, 61 (sent 374036) | devācāryo 'ṅgiraḥsutaḥ |
| 148 | lore:graha | सूर्यपुत्रः | P1 (re-cite) | MBh, 12, 337 (sent 302834) | sūryaputro bhaviṣyati manur mahān (a future Manu) |
| 149 | syn:karna | सूर्यपुत्रः | OK | MBh, 18, 4 (sent 326761) | sūryaputraḥ … rādheya iti viśrutaḥ |
| 150 | lore:graha | सूर्यात्मजः | OK | GarPur, 1, 16 (sent 541473) | śanaiścarāya sūryātmajāya |
| 151 | lore:graha | भूमिपुत्रः | OK (P2) | GarPur, 1, 59 (sent 544136) | bhūmiputreṇa … śanaiścare (Mars-day) |
| 152 | lore:graha | क्षितिसुतः | OK | GarPur, 1, 16 (sent 541469) | aṅgārakāya kṣitisutāya |
| 153 | lore:graha | सोमपुत्रः | OK | Rām, Utt, 79 (sent 149322) | somaputrasya vācam (Budha) |
| 154 | lore:graha | सोमसुतः | OK | Rām, Utt, 79 (sent 149292) | budhaṃ somasutam |
| 155 | lore:graha | सोमजः | OK | Rām, Utt, 80 (sent 149342) | somajaṃ … tapyantam (Budha) |
| 156 | lore:graha | भृगुसुतः | OK | GarPur, 1, 16 (sent 541472) | śukrāya … bhṛgusutāya |
| 157 | lore:graha | भृगुसूनुः | OK | LiPur, 1, 92 (sent 380037) | śukreṇa bhṛgusūnunā |
| 158 | syn:buddha | शुद्धोदनसुतः | OK | AgniPur, 16 (sent 484587) | buddhāvatāram … śuddhodanasutaḥ |
| 159 | syn:karna | सूर्यजः | OK | MBh, 12, 1 (sent 275798) | kuntī … sūryajam … rādheyam |
| 160 | syn:karna | तपनसम्भवः | OK | BhāMañj, 7 (sent 580511) | taṃ karṇaṃ … tapanasaṃbhavam |
| 161 | syn:karna | आदित्यतनयः | OK | MBh, 18, 3 (sent 326686) | karṇaḥ … ādityatanayam |
| 162 | syn:karna | आदित्यनन्दनः | OK | MBh, 6, 117 (sent 240386) | Bhīṣma to Karṇa: ādityanandana … karṇa uvāca |
| 163 | syn:karna | रवितनयः | OK | MBh, 8, 21 (sent 259570) | ravitanayo 'bhyahanac chinipravīram (Karṇa) |
| 164 | syn:karna | तपनात्मजः | OK | BhāMañj, 8 (sent 581257) | śalyena tapanātmajaḥ … rādheya |
| 165 | syn:karna | राधासुतः | OK | MBh, 1, 181 (sent 178302) | rādhāsutaṃ karṇam |
| 166 | syn:vyasa | पराशरसुतः | OK | MBh, 12, 327 (sent 301366) | parāśarasutaḥ śrīmān vyāsaḥ |
| 167 | syn:vyasa | सत्यवतीपुत्रः | OK | MBh, 1, 100 (sent 169267) | vyāsaḥ satyavatīputraḥ |
| 168 | syn:vyasa | पराशरात्मजः | OK | MBh, 1, 1 (sent 157093) | vyāsaṃ … parāśarātmajaṃ vande |
| 169 | syn:vyasa | सत्यवतीसूनुः | OK | KūPur, 1, 28 (sent 454701) | satyavatīsūnum … pārāśaryāya … vyāsāya |
| 170 | syn:vyasa | पराशरसूनुः | OK | MBh, 1, 1 (sent 157078) | parāśarasūnuḥ … vyāsaḥ |
| 171 | syn:vyasa | सत्यवतीसुतः | OK | MBh, 1, 1 (sent 157254) | satyavatīsutaḥ … kṛṣṇadvaipāyanaṃ vyāsam |
| 172 | syn:kubera-or-varuna | विश्रवात्मजः | OK | Rām, Utt, 3 (sent 144889) | laṅkāyāṃ viśravātmajaḥ … dhaneśvaraḥ (Kubera) |

---

# Follow-up review: Sanskrit UI words and Devanagari names in English copy (17 Dec)

Scope: `WORDS` in `src/games/shabda-sagara/light.ts`; the names written in Devanagari inside card titles, labels and glosses (`DEVA_NAMES` in `kosha/build/05_catalog.py`, results in `kosha/catalog.json`); the source names in `pack.json` refs. Nothing was edited.

## 1. Button and UI words

| key | word | verdict | note / better word |
|---|---|---|---|
| dive | निमज्ज | **OK** | 2sg imperative of ni-√majj (majjati, class 6, P.): "plunge in!". It suits a sea of words (शब्दसागरे निमज्ज). |
| start | आरभस्व | **OK** | ā-√rabh is ātmanepada (ārabhate), so the imperative 2sg is ārabhasva. This is correct and the usual "Start". |
| next | अग्रे | **Change (P2)** | It is grammatical (loc. of agra, "ahead, in front"), but as a button it is a bare adverb, really the Hindi आगे carried into Sanskrit. Better: **अग्रिमम्** ("the next one", the standard Sanskrit UI word for Next). If you want it to match the other imperatives, use **अग्रे गच्छ**. |
| log | फलम् | **OK** | n. nom. "the result", as in परीक्षाफलम्. फलानि ("results") also works if the screen is a list. |
| finish | समापय | **OK** | sam-ā-√āp causative, ipv. 2sg: "complete it". |
| back | प्रतिगच्छ | **OK** | prati-√gam ipv. 2sg: "go back". निवर्तस्व would also do. |
| unit | योजनानि | **OK** | nom. pl. of योजनम् (n.). Depth is always a multiple of 100 (`YOJANAS_PER_POINT`), so "0 / 3,000 योजनानि" and "+30 · 3,000 योजनानि" are always plural and right. The one edge: `useCountUp` (Game.tsx) rounds to every integer, so with a small target a frame could show "1 योजनानि" or "2 योजनानि" (these should be योजनम् or योजने). If you care, count up in steps of 100. |
| kosha | कोशः | **OK** | "the lexicon", as a tag. If the mark is meant to read "from the kośa" (its `en`), **कोशात्** says that exactly. Either is correct. |

All six buttons use the 2sg imperative, which is the normal register for a learner UI. Mood and person are consistent.

## 2. Names in Devanagari inside English titles, labels and glosses

**Rule to use: a name inside an English sentence takes its citation form. For a stem ending in a vowel, that is the stem itself (राम, विष्णु, शिव, ग्रह, गङ्गा, सीता, पार्वती). For a stem ending in a consonant, it is the nominative singular (हनुमत् → हनुमान्, ब्रह्मन् → ब्रह्मा, अप्सरस् → अप्सराः).** This matches the English-Indology convention already behind the English titles (Rāma, Viṣṇu, but Brahmā, Hanumān). Standalone Sanskrit labels (chips, refs, buttons) keep the full nominative (विष्णुः, अमरकोशः, महाभारतम्).

Why not the two pure rules:
- **Bare stem everywhere** would print हनुमत् and ब्रह्मन्. Learners don't recognise those, and ब्रह्मन् reads as the neuter Brahman (the Absolute), not the god Brahmā.
- **Nominative everywhere** would put visargas and Sanskrit plural endings into English grammar ("Name a ग्रहः", "वानराः and राक्षसाः"). It would change about 45 names to gain nothing.

`DEVA_NAMES` already follows this rule except for one entry:

- **Change `'Apsaras': 'अप्सरस्'` → `'अप्सराः'`.** अप्सरस् is a bare consonant stem, not a form anyone writes; the nominative singular is अप्सराः. MW has no ā-stem headword *apsarā*, so don't use अप्सरा. This changes three strings on `lore:apsaras`:
  - title "Name an अप्सरस्" → **"Name an अप्सराः"**
  - label "अप्सरस्" → **"अप्सराः"**
  - gloss "an अप्सरस्" → **"an अप्सराः"**

No other title, label or gloss changes under the rule. Checked and correct: बलराम, भीष्म, ब्रह्मा, बृहस्पति, धृतराष्ट्र, द्रौपदी, गरुड, गङ्गा, गणेश, हनुमान्, कर्ण, काम, कार्त्तिकेय (classical double त्त, fine), कृष्ण, लक्ष्मी, महाभारत, नक्षत्र, नाग, पुराण, पार्वती, पाण्डव, कौरव, राग, रागिणी, राहु, राक्षस, राम, रामायण, रावण, सरस्वती, सीता, तीर्थ, वरुण, कुबेर, विष्णु, व्यास, वानर, युधिष्ठिर, राशि, आदित्य, वसु, रुद्र, शिव, ग्रह. The articles are right too ("an आदित्य", "an अप्सराः", "a वसु").

Other wording points the conversion caused:
- **P1 `lore:naraka`**: "Name a hell of the पुराण". The English plural "Purāṇas" was folded into a singular stem, so it now reads "of the (one) Purāṇa". Write **"Name a hell of the पुराण texts"** in the source title (`prompts.py:704`).
- **P1 `shape:one-akshara`**: `catalog.json` still shows "Name a word of one अक्षर" / "One-अक्षर words" / "a one-अक्षर word" from an earlier build. The current `deva_names()` turns the title and label into "syllable". The card gloss is `'a one-akṣara word'` (`prompts.py:214`, lower-case "one-akṣara"), and it matches neither the `.replace` calls nor `DEVA_NAMES` any more. After the next build it would show untouched IAST. Add `.replace('a one-akṣara word', 'a one-syllable word')`, or keep अक्षर in Devanagari for all three strings; either is fine.
- **P2 IAST still in card glosses** (transliterated copy, if glosses are shown): these 11 shape cards — `shape:ends-ta` "-tā", `starts-maha` "mahā-", `ends-pati` "-patiḥ", `ends-kara` "-kāraḥ / -karaḥ", `ends-ja` "-jaḥ / -jam", `ends-da` "-daḥ", `ends-man-van` "-mān / -vān", `has-jna` "jña", `has-ksha` "kṣa", `starts-ri` "ṛ", `ends-aka` "-kaḥ". Write them in Devanagari as their titles already are ("a word ending in -ता" …).
- **P2 `syn:ganga`**: "Name the गङ्गा by any of her names" / gloss "a name of the गङ्गा". This is idiomatic English for the river, but every other name card and its own label ("Names of गङ्गा") have no article. Drop "the" so the cards read alike.
- **P2 `lore:krishna-story`**: "a figure of कृष्ण's story" / label "कृष्ण's story". A Latin 's on a Devanagari name reads awkwardly. Better: **"Name a figure in the story of कृष्ण"**, label **"The story of कृष्ण"**.

## 3. Source names on the reveal (`pack.json` refs)

All correct as standalone nominatives: **अमरकोशः** (m.), **शब्दकल्पद्रुमः** (m.), **वाचस्पत्यम्** (n.), **धातुपाठः** (m.), **रामायणम्** (n.), **महाभारतम्** (n.). "अमरकोशः 2.3.4" is a normal citation. Titles inside English use the stem (रामायण, महाभारत) and refs use the nominative (रामायणम्, महाभारतम्): that difference is the rule above, not an inconsistency. The remaining refs ("corpus (DCS)", "dictionary", "curated list", "course vocabulary", "course verbs", "epics (corpus)", "रामायणम् (corpus)") are English, not transliteration, so they are fine.
