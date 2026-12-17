# Sanskrit review: Śabdasāgaraḥ kosha, round 12 (17 Dec)

Scope: the 11 new cards (8 adjective cards, 3 verb cards), the 29 older cards whose members or jewels changed, how the game treats an adjective typed in another gender, and the round-12 candidates that did not ship.
Read: `catalog.json` and `pack.json` against `/tmp/*.r11.json`, `catalog_report.json`, `prompts.py` (round 12), `overrides.json` (round 12), `03_lexicon.py` (`akadj`), `05_catalog.py` (`adjcard`, `BARE1`), `match.ts`, and the UoH Amarakośa CSV and MW (csl-orig) entries for every flagged word. No repo file was edited.

Severity: **P0** wrong Sanskrit, sensitive, or misleading as a familiar answer or jewel · **P1** drop or fix · **P2** polish.
Each word is given as Devanagari / SLP1 (the key `overrides.json` uses).

---

## P0

| prompt | word | action | reason |
|---|---|---|---|
| `syn:excellent` | श्रेयाः / SreyAH | **fix the nominative to श्रेयान् / SreyAn** | The masculine of the comparative *śreyas* is श्रेयान्, and AK 3.1.58 prints it that way ("श्रेयान् श्रेष्ठः पुष्कलः …"). श्रेयाः is an invented form: lex.json "confirms" it by `hw`+`rule`, but neither source prints it. **Build note:** the `rule` nominative turns -(ī)yas comparatives into -yāḥ (lex also has अल्पीयाः for alpIyas). For comparatives it must give -(ī)yān (वरीयान्, कनीयान् and दवीयान् are already right). |
| `syn:sky`, `kind:sky-thing` | अव्ययः / avyayaH | drop | A parsing artefact. The UoH row 1.2.1.4.4 `avyaya,vi.` comes from the verse's "…द्युरपि स्यात् **तदव्ययम्**", meaning "that word (*dyu*) is an indeclinable". It is a grammatical label, not a word for the sky. It sits at rarity 441, with the gloss "the sky" on kind:sky-thing. **Build note:** exclude `avyaya` vi. rows in `03_lexicon.py`. The same artefact is in 3.1.67.2.6 ("अभितोऽव्ययम्"), which puts अव्ययः on the held-back syn:near. अव्ययः on syn:vishnu (MW, "imperishable") is fine. |
| `syn:beautiful` (jewel) | यशस्वी / yaSasvI | drop (and change the jewel) | Every learner reads it as "famous, glorious" (यशस्वी भव). MW lists "beautiful, splendid" first, but nobody would agree it means "beautiful". New jewel: **सुषमः / suzamaH** (AK 3.1.52, DCS). |
| `verb:making` (jewel) | व्याकरोति / vyAkaroti | drop | *vy-ā-kṛ* means "to separate; to expound, explain" (MW), the verb behind *vyākaraṇa*. It is not "makes". |
| `verb:staying` (jewel) | अतिशेते / atiSete | drop | *ati-śī* means "to surpass, excel" (MW; compare अतिशय). |
| `verb:staying` (jewel) | निस्तिष्ठति / nistizWati | drop | *niḥ-ṣṭhā* means "to grow forth, rise; to finish" (MW). It is not staying. |

Replacement jewels: verb:making keeps प्रकुरुते and can add प्रकरोति. verb:staying keeps आवसति and can add अधिवसति ("dwells in").

## P1: drops on the new cards

| prompt | word | reason |
|---|---|---|
| syn:excellent | वसुः / vasuH (r 353) | "excellent" is Vedic only. A learner reads it as a Vasu god or as "wealth". This is the same case as उष्णः. |
| syn:excellent | गोप्रकाण्डम् / goprakARqam | A neuter noun meaning "an excellent cow" (a *praśasta* compound). It is not a word for "excellent". |
| syn:excellent (jewel) | उत्सदः / utsadaH | Change the jewel; the word can stay at the tail or be dropped. MW gives only "excellent, Divyāv." (Buddhist Hybrid Sanskrit, supplement). That is a poor treasure. Better jewels: **वरेण्यः / vareRyaH** (AK 3.1.57; the Gāyatrī's वरेण्यम्) or परार्ध्यः. |
| syn:beautiful | पुद्गलः / pudgalaH (r 480) | The Jaina/Buddhist "matter, person, ego". "Beautiful" has a single MārkP citation. |
| syn:beautiful | जातरूपः / jAtarUpaH | Everyone knows it as जातरूपम्, "gold". |
| syn:beautiful | साधुः / sADuH | AK 3.1.52 does list it, but a learner reads it as "a holy man" or "good". This is the उष्णः precedent. |
| syn:beautiful | रमः / ramaH | MW: "pleasing … **only ifc.** (cf. mano-r˚)". It is never "beautiful" on its own. |
| syn:unsteady | मन्थी / manTI | MW: "shaking, agitating", the same case as the dropped क्षोभकः and क्षोभणः. Its masculine noun sense in MW also includes "semen virile". |
| syn:hard | मूर्तिमान् / mUrtimAn (r 440) | Read as "embodied, personified" (धर्मो मूर्तिमान्). AK 3.1.76 uses it as "solid". |
| syn:hard | स्थास्नुः / sTAsnuH | MW: "firm, stationary, immovable; durable". That is "fixed", not "hard or harsh". |
| syn:quick | जीरः / jIraH | The RV adjective "quick" is real, but a learner reads जीरः as "cumin" (जीरकः). |
| syn:quick | जज्जः / jajjaH | MW marks it "(etymol.)": an etymologist's coinage with a variant reading. Also drop it from `shape:ends-ja`, where it joined this round. |
| syn:quick | शीघ्रम् / SIGram, त्वरितम् / tvaritam, द्रुतम् / drutam | Neuter adverbs ("quickly", AK 1.1.64–65) next to their own masculine answers शीघ्रः, त्वरितः, द्रुतः, so one word scores twice. The card's other neuter adverbs (क्षिप्रम्, तूर्णम्, आशु …) can stay; see C. |
| verb:making | उपाकरोति / upAkaroti, उपाकुरुते / upAkurute | *upā-kṛ*: "to bring near, fetch; to begin (Vedic study)". |
| verb:making | अधिकुरुते / aDikurute | *adhi-kṛ*: "to place at the head, appoint; to be entitled". |
| verb:making | विकुरुते / vikurute (jewel) | *vi-kṛ*: "to alter, transform". The platform's own prefixed pack glosses विकरोति "to alter, to change". |
| verb:making | उपकुरुते / upakurute | *upa-kṛ*: "to help". The platform pack glosses उपकरोति "to help". |
| verb:making | निष्करोति / nizkaroti | *niṣ-kṛ*: "to drive away, expel; to atone". |
| verb:making | आकरोति / Akaroti | *ā-kṛ*: "to bring near". |
| **verb:making** | (whole card) | After these 8 drops the card has **11 members, under the verb floor of 15**. Hold it back unless real making verbs with sources are found. Prefixes of कृ mostly change its meaning. |
| verb:staying | उपास्ते / upAste (r 501) | Read as "worships, meditates on" (उपासना). |
| verb:staying | अभितिष्ठति / aBitizWati | *abhi-ṣṭhā*: "to tread upon, overcome". |
| verb:staying | अतितिष्ठति / atitizWati | *ati-ṣṭhā*: "to be at the head of, govern". |
| verb:staying | प्रतिष्ठति / pratizWati | *pra-sthā*: "to set out, depart", the opposite of staying. The Pāṇinian form is प्रतिष्ठते anyway (1.3.22). |
| verb:staying | परितिष्ठति / paritizWati | *pari-ṣṭhā*: "to stand round, obstruct". |
| verb:staying | अभ्यातिष्ठति / aByAtizWati | *abhy-ā-sthā*: "to mount; to resort to". |
| verb:staying | उपशेते / upaSete | MW's second sense is "to lie by the side of (for sexual intercourse)", and in medical texts it means "suits". Drop it for this audience. |

The card sizes after these drops are all still at or above their floors except verb:making. syn:beautiful goes from 20 to 15 (14 primary), syn:unsteady from 16 to 15, syn:hard from 17 to 15, syn:quick from 27 to 22, verb:staying from 33 to 25. Keep खरः on syn:hard (see P2), or that card drops to 14.

**General note for the verb build:** "prefix + a staying, making or shining base" is not a safe rule. ati-, abhi-, upa-, vi- and ā- often change a root's meaning. verb:shining survived this because *bhā*, *rāj*, *dīp* and *jval* keep their sense under prefixes; *kṛ*, *sthā* and *śī* do not. The platform's own prefixed glosses could serve as a veto.

## P1: familiar words with a source on disk that the cards miss

| prompt | add | evidence |
|---|---|---|
| syn:beautiful | **रम्यः / ramyaH** | MW: "to be enjoyed, enjoyable, pleasing, delightful, beautiful"; lex ok (dcs, mw, skd). The most familiar missing word. |
| syn:beautiful | सुरूपः / surUpaH | MW first sense: "well-formed, handsome, beautiful"; lex ok (dcs, mw). |
| syn:small | **क्षुद्रः / kzudraH** | MW first sense: "minute, diminutive, tiny, very small"; AK row; lex ok. It probably missed the first-sense route because of MW's leading "(compar. …)". |

Also missing but **not** verified on disk, so they cannot be added yet: मनोहरः (only the neuter is verified), रमणीयः, उत्कृष्टः, प्रहृष्टः, हर्षितः.

## B. The changed older cards (29 by my diff)

**Removals: all correct.** These are by-readings that left because the word now has its own AK adjective row: कुशलः and सूक्ष्मः (syn:shiva, lore:deity), सूक्ष्मः (kind:tree, kind:plant), पटुः (= पटोलः; kind:flower-or-creeper, kind:plant), चपलः (= पारदः; kind:metal), पूर्णः and सुन्दरः (lore:naga). The jewel change on kind:instrument (वाणीची → परिवादिनी, AK 1.7.4) is good.

**Additions:**

| prompt | word | verdict |
|---|---|---|
| syn:sky, kind:sky-thing | अव्ययः / avyayaH | **P0**, see above. |
| lore:naga, lore:mahabharata-character | मनोरमः / manoramaH, समृद्धः / samfdDaH | **P1 drop.** MW names a nāga (मनोरमः "L." only), but both are everyday adjectives with their own AK rows. That is the exact reason सुन्दरः and पूर्णः left lore:naga this round, so keeping these is inconsistent. |
| lore:mountain | मनोरमः / manoramaH | **P1 drop.** MW "N. of a mountain, L." only. |
| kind:plant | शयितः / SayitaH | **P1 drop.** "Lying, asleep"; the plant sense is Wilson only. |
| kind:plant | नुत्तः / nuttaH | **P1 drop.** "Pushed, driven"; "N. of a plant", Wilson only. |
| kind:bird | वरिष्ठः / varizWaH | **P1 drop.** Read as "best, most excellent"; the bird sense is Śabdakalpadruma only. |
| kind:animal | प्रमीतः / pramItaH | **P1 drop.** MW: "dead, deceased; an animal immolated". Not a mammal, and morbid for this audience. |
| kind:animal | तिर्यङ् / tiryaN | OK (P2). *Tiryañc* means "a beast, an animal"; the nominative is right. |
| kind:grain | आशुः / ASuH | OK. AK 2.9.15 "आशुर्व्रीहिः", a quick-ripening rice. |
| syn:god, kind:celestial-being | दिव्योपपादुकः | OK. AK 3.1.50 "दिव्योपपादुका देवाः". |
| syn:vishnu, lore:deity | सदातनः | OK. MW "= aja, N. of Viṣṇu". |
| syn:shiva, lore:deity | हुतः, अलङ्करिष्णुः, क्षान्तः | P2. These are sahasranāma by-readings. MW confirms हुतः as "N. of Śiva, MBh". They are consistent with the earlier deep epithets, but हुतः at 697 is shallow for a by-reading; ≥800 would fit better. |
| syn:kartikeya, lore:deity | स्वच्छन्दः | P2, the same: a deep epithet. |
| shape cards | गुणवान्, गोमान्, मतिमान्, अहङ्कारवान्, तिर्यङ्, त्वः (AK 3.1.82, "another"), अभिज्ञः, मनोज्ञः, यज्ञियः, शिक्षितः, क्षियति, क्षान्तः, सम्प्रतीक्षते, प्रवेकः, आन्धसिकः, कान्दविकः, एजत्कः, दिव्योपपादुकः, वनीयकः, तनुकः, सुषमः, सुकृती, सुक्रतुः, स्वच्छन्दः, समर्यादः, बहुकरः | All real words, all fine. उत्सदः on `shape:ends-da` is P2 (Buddhist Hybrid Sanskrit only). जज्जः on `shape:ends-ja` is P1, as above. |

Sensitivity: no nudity, sexual or caste word was added. The two नग्नः entries were already dropped by override. दिगम्बरः and दिग्वासाः are older Śiva epithets and acceptable. Everything else is a gender relabel (m → mfn on -mat/-vat words) or a small rarity shift.

## C. Adjectives typed in another gender

`match.ts` accepts only an exact spelling or the bare stem. The result for another gender:

- When the other form is not a kośa word, the game says "Another ending." (live region: "That word is in this list, but not with this ending."). Examples: कुशला, निपुणम्.
- When it is a kośa word, it is refused as known elsewhere ("Filed under …" or "Not on this card."). Examples: कुशलम् goes to syn:welfare, सुन्दरी to the woman cards, चञ्चला to lightning.
- The bare stem (कुशल) is accepted.

Nothing is wrongly accepted, so this is acceptable.

Consistency with syn:white: the mechanism is the same. The difference is that syn:white also carries colour neuters as separate answers (श्वेतम्, गौरम्, अर्जुनम्, श्वितम्, सितप्रभम्; rule R8), so it gives double credit for श्वेतः and श्वेतम्. The new cards are masculine-only, except syn:quick, which has the AK neuter adverbs. On syn:quick that causes the double credit fixed above, and an oddity: क्षिप्रः is refused as "Another ending" while शीघ्रः is accepted (क्षिप्रः is not verified, only क्षिप्रम्).

P2: a line in the adjective cards' "?" small print, "answers in the masculine: कुशलः, शुक्लः", would explain the refusal.

## D. Held-back candidates

I am not certain any of them can ship. Two leads for the data engineer, neither verified in full because I could not see the full member lists of the held-back cards:

- **syn:near** fails only on "4 under rarity 200". निकटः is "not a verified word" because the UoH CSV misspells it `nikata` (dental *t*) at 3.1.66.2.2. Correcting it to *nikaṭa* would supply the fourth familiar answer. The card must also lose the अव्ययः artefact, and नाहुषः (r 521) needs checking.
- **syn:whole** has 14 of 15. सम्पूर्णः / sampUrRaH (MW "complete, whole, entire"; lex ok) would be the 15th. विश्वम् (neuter, read as "universe") should be checked first.

## P2 (polish)

- **Labels.** "Hard words" and "Small words" read as "difficult words" and "short words"; "Excellent words" reads as praise. Suggest "Hard or harsh", "Small or thin", "Best or excellent" (or "Words for hard" …).
- **syn:excellent title.** "Name a word meaning excellent" fits poorly with मुख्यः, अग्रः, प्रमुखः, ज्येष्ठः, अग्र्यः ("chief, foremost"). "best or excellent" would cover them.
- **verb:staying gloss.** It was cut to "a verb of staying"; "a verb of staying or resting" would match the title.
- **Jewels.**
  - syn:small अल्पकः is just the chip with -क; better क्षुल्लकः (AK 3.1.61) or दहरः.
  - syn:hard महासारः (MW "firm, strong; valuable") is weak; better कर्कशः or कर्करः.
  - syn:quick सरण्युः (Vedic) is acceptable; तरस्वी or जवनः (AK 2.8.73) are more classical.
  - syn:skilled सुक्रतुः (Vedic epithet) and syn:glad मोदमानः (a plain participle) are acceptable; प्रमनाः (AK 3.1.7) would be nicer for glad.
  - syn:unsteady एजत्कः is acceptable (MW "trembling", BhP).
- **अभिरामः** (syn:beautiful) sits at 985 as a secondary sense, but MW's first sense is "pleasing, delightful, beautiful" (and it is familiar from लोकाभिरामम्). It should be primary; it would also make a good jewel.
- **Secondary readings to keep, noted only:**
  - ऋभुः (Ṛbhus), ज्येष्ठः ("eldest"), वरः ("boon"), अग्रः (everyday अग्रम्), पुष्कलः ("abundant"), निःश्रेयसः (n. "bliss")
  - अर्भकः ("child"), श्लक्ष्णः ("smooth"), अप्तुः (MW doubts it: "Comm."), जरठः ("old")
  - मूर्तः ("solid"), स्थिरः, खरः. MW's first sense of खरः is "hard, harsh", so keep it, though learners know Khara the rākṣasa.
  - जवः (read as the noun "speed"), लघु and अरम् (adverbs)
  - उत्कम्पः and प्रकम्पः (MW's first sense is the adjective "trembling", so fine), चलः as chip (चञ्चलः reads more like "unsteady")
- **verb:staying, keep but noted:**
  - उपतिष्ठति (usually "approaches, attends"), आतिष्ठति (MW's first sense "stand or remain on" fits; usage leans to "resort to")
  - अनुशेते (MW "to sleep with, lie along"; harmless), सम्प्रतीक्षते ("waits for")
  - अवतिष्ठति is epic usage; the Pāṇinian form is अवतिष्ठते (1.3.22).
- **verb:shining.** इन्द्धे and इन्धे are the same form spelled two ways (8.4.65); one is enough. प्रतिभाति, आभासते and प्रतिभासते usually mean "appears, seems"; MW's first sense still allows them.
