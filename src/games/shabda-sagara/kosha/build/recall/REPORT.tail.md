## Why right answers were refused

The 577 added words, by the reason the build gave (`$KOSHA_WORK/tmp/recall/causes.json`):

| count | cause | examples |
|---:|---|---|
| 305 | The word is in the pack, but no route of this card reaches it. The kind cards' routes are Amarakośa classes, platform topics and, for plants and animals, MW gloss patterns; a role or object card has no route for a dictionary word whose first sense is the card. | खरः (ass) on the animal cards, पताका and केतुः (banner) on army-term, कुसुमम् on kind:flower, कुञ्चिका (key) on kind:tool (it sat only on kind:household), याजकः and पुरोधाः on priest-or-scholar, वाक् on syn:speech, क्षुधा on syn:hunger-or-thirst |
| 142 | The word is verified in the lexicon, but no card takes it. | अश्वतरः (mule), अतिरथः, चक्रव्यूहः, नाट्यशाला, वैखानसः, दिशा, वैडूर्यम् |
| 53 | Not in the pack: the lexicon refused it because MW is its only family. | अर्चकः, कृतज्ञता, निराशा, पाण्डुरोगः, कस्तूरीमृगः, किंशुकम्, यज्ञशाला |
| 30 | Not in the pack: several families attest it, but the nominative was not confirmed. | वैयाकरणः, पुत्रवधूः, कनिष्ठिका, जपमाला, गर्भगृहम्, जलराशिः |
| 19 | Not in the pack: not in the lexicon at all (an MW noun sense inside an adjective article; Apte- or ŚKD-only words). | पूजकः, करतलम्, बल्वजः, वाराशिः, शाक्करः |
| 5 | Not in the pack: the lexicon refused it as attested by one family. | गेहः, गोधुक्, छद्म, अमित्रम्, गङ्गासागरः |
| 8 | Removed by the round-6 rules: 6 by rule (a), 2 by rule (b). See proposal 2. | सम्भवः (birth), प्रतिपक्षः, अत्यः (steed), आवसथः, अवनीपतिः, चक्रधरः; तल्पः (couch) on household, कलत्रम् (wife) on relative |
| 15 | Other: the judge's own additions, mostly to the priest card, and two spelling fixes. | आचार्या, उपाध्याया, कुलगुरुः, दीक्षागुरुः, परिषत्, कल्हारम् |

The two precision rules are **not** the main cause: they account for 8 of the 577.

The misses come mostly from **routes**: a verified word that a card's routes never reach. Second come the **lexicon's attestation count** and **nominative confirmation**.

## Rule-change proposals (for the data engineer; 05_catalog.py / 03_lexicon.py)

### 1. Count Apte, ŚKD and VCP adjective headwords as a second family for the masculine noun (03_lexicon.py)

- **Rule.** When MW has an `m.` noun row, count an Apte entry (`a.`, with `--kaH`, `--tA` or `--I` …), a Śabdakalpadruma `त्रि` entry or a Vācaspatyam `त्रि०` entry of the same stem as attestation of that noun.
- **Also.** Extend the doubled-consonant-after-r list in `kosha_lib.lkey` (it has rt, rm, ry, rv, rṇ, rg, rj, rd, rdh) to every consonant, so that the Śabdakalpadruma's अर्च्चकः meets अर्चकः. `recall/recall_lib.lk2` does this in one regex.
- **What it restores.**
  - 2,343 masculine rows now refused as "MW only" would pass verification.
  - 404 of them are agent nouns in -aka / -tṛ / -in: अर्चकः, आदेशकः, आमन्त्रयिता …
  - Verification alone puts nothing on a card. A word still needs a route, so this change cannot let a wrong-sense word in.
- **What it lets in.** Nothing on any card by itself. It makes the pack larger only when a route then takes the word.

### 2. Rule (a) / (b): one pointer bug, wider card vocabularies, Apte as a second opinion (05_catalog.py `first_sense6`, `sense6`)

- **Pointer bug.** `first_sense6.resolve()` returns the text after a pointer as the sense when that text is longer than two characters.
  - MW's only row for अवनीपतिः is "= {avani-p˚} above", so its "first sense" becomes **"above"**, and rule (a) drops it from syn:king.
  - Fix: treat a tail of "above", "below" or "q.v." as part of the pointer, and expand the ˚ abbreviation against the headword (avani-p˚ → avani-pati) so that the pointer is followed.
- **Card vocabulary.** Some first senses name the card with a synonym the card's pattern lacks. Add each card's English synonyms:
  - horse: steed, courser (अत्यः: "a courser, steed")
  - house: dwelling, abode (आवसथः: "dwelling-place, abode, habitation")
  - `recall/spec.py` `EN` has a tested list for every daily card.
- **Apte as a second opinion.** MW's first `m.` row of सम्भवः is "being or coming together, meeting, union"; Apte's first sense is "Birth, production, springing up". Rule (a) could pass a word when either dictionary's first sense names the card.
- **Rule (b).** तल्पः ("a couch, bed") and कलत्रम् ("a wife, consort") lost their household and relative memberships as "secondary senses", though these are their first MW rows. Rule (b) should spare a membership whose sense is the word's first MW row.
- **What it restores.** 6 of the 8 words in the table above, and the same pattern on other cards. All 8 are now in recall-accept.json.
  - The other two were judged by hand and would not come back through these changes: प्रतिपक्षः (MW: "the opposite side, hostile party", then "an adversary"); चक्रधरः (MW: "wheel-bearer"; the Śabdakalpadruma glosses it विष्णुः).
- **What it lets in.** Some rows the rules removed would return. The next precision read should re-read 100 of the returned rows.
  - The risk is low: each change accepts a row only when a dictionary's first sense names the card.

### 3. kind:priest-or-scholar takes the named sages of lore:sage (prompts.py `FEEDS`; an exception to "proper names stay on the lore cards")

- **Why.** The title says "Name a priest, sage or teacher". A player who types **वसिष्ठः** or **वाल्मीकिः** is right, and a refusal hurts exactly as अर्चकः did.
- **What it restores.** 51 names of lore:sage's reviewed band (rarity < 300) are not on the card: वसिष्ठः, विश्वामित्रः, वाल्मीकिः, व्यासः, नारदः, अगस्त्यः, भृगुः, अत्रिः, गौतमः, कश्यपः, जमदग्निः, भरद्वाजः, दुर्वासाः, मार्कण्डेयः, याज्ञवल्क्यः, कपिलः, पराशरः, पुलस्त्यः …
- **What it lets in.** A few names are also common words: शुकः (parrot), कपिलः (tawny), गौतमः (the Buddha).
  - Each is still a sage, so accepting it is never wrong. It does make those words easy answers.
- **Two changes needed.**
  - must-reject.json lists नारदः for this card. Lift that entry.
  - Keep these names out of the jewels.

### 4. Kinship kennings on the new bearer cards (syn:hanuman, syn:sita, syn:bhishma, syn:yudhishthira, syn:draupadi)

- **Rule.** Accept "son / daughter of the parent" compounds when a source attests one compound of the same series. This is a productive-compound rule like the X-अचल / X-अस्त्रम् rules already in the build. The series:
  - the parent's name or a synonym of it
  - one of -सुत, -पुत्र, -तनय, -आत्मज, -नन्दन, -सुता, -तनया, -आत्मजा, -नन्दिनी, -जा
- **What it restores** (11 refused probe words with no source as typed):
  - अञ्जनासुतः, अञ्जनीसुतः, केसरीनन्दनः, पवनपुत्रः, समीरणात्मजः (Hanumān)
  - धरणिसुता, वसुधासुता, अवनिजा (Sītā)
  - शन्तनुसुतः (Bhīṣma)
  - यमसुतः (Yudhiṣṭhira)
  - द्रुपदसुता (Draupadī)
  - Their attested siblings are already in this file: वायुसुतः, वातात्मजः, पवनसुतः (DCS), जनकसुता, जनकात्मजा, भूसुता, द्रुपदात्मजा, धर्मात्मजः.
- **What it lets in.** A wind-son compound is also Bhīma's (पवनतनयः, MW "N. of Bhīmasena"). On the Hanumān card that is still a true answer.
  - The risk is a compound whose parent has another famous child. Restrict the rule to the bearer's attested parents.

### 5. Neuter title forms on lore:kavya (a title-variant rule, or closed-list variants in closed-lists.json)

- **Where the card stands.** It holds the masculine headwords MW prints: रघुवंशः, कुमारसम्भवः, मेघदूतः, शिशुपालवधः, ऋतुसंहारः, and मृच्छकटिका.
- **What it refuses.** The titles as Indian editions and classrooms print them: **रघुवंशम्, कुमारसम्भवम्, मेघदूतम्, शिशुपालवधम्, ऋतुसंहारम्, मृच्छकटिकम्, अभिज्ञानशाकुन्तलम्** (the card has अभिज्ञानशकुन्तलम्), and विक्रमोर्वशीयम् (the card has विक्रमोर्वशी).
  - Three more works the probe expected are not on the card in any form, and no source on disk names them: वेणीसंहारम्, प्रतिमानाटकम्, स्वप्नवासवदत्तम्.
- **The bind.** No source on disk prints these forms, so they cannot go into recall-accept.json. They need a rule:
  - Accept a neuter -म् form of a member title, for this card only, with the member's MW row as evidence.
  - Add the -शाकुन्तलम् spelling as a variant.
  - The v3 Sanskrit review already asked for the title forms (P1-13 and P2-18 in `/home/claude/notes/review-sa-v3.md` and `review-sa-v3-verify.md`). On this measure they are 11 of the card's 31 judged answers: the card stays at 65 %.
- **Risk.** None: they are titles.

### 6. A small modern-usage list (closed-lists.json or the course vocabulary)

- **The words.** 136 correct answers have no source on disk in the typed form. Most are modern Sanskrit or Hindustani:
  - प्राध्यापकः, वायुयानम्, अभिनेत्री, राजकुमारी, प्रधानमन्त्री, शताब्दी, गुलाबः, तबला, दालचीनी, शर्बतम्, गुप्तचरः (as spy)
  - the Hindustani rāga names on lore:raga: तोडी, मल्हारः, बागेश्री, आसावरी, दरबारी …
- **Where they belong.** The course vocabulary counts as a source (the contract's `course`). The owner can decide which belong in a teen word game and add them there, and the build will accept them.
- **The worst card.** lore:raga is the worst daily card on this measure: 35 % now, 48 % after. Its likely answers are Hindustani names that no Sanskrit dictionary prints.

### Considered and rejected

**Amarakośa synset closure on kind cards** means giving a card every primary paryāya of any synset one of its members belongs to.
- It would add 7,228 words. Most of the ones read are homonyms that share a synset with a member only through a minor sense. Do not do it.

**An automatic MW first-sense route for the role / object kind cards** was also judged.
- On the refused reverse-lookup words whose first MW row names the card and whose DCS count is ≥ 100, the judge accepted 23 of 179 on kind cards (13 %) and 23 of 128 on syn cards (18 %).
- Most dictionary words with the right first sense are already members. The rest are mostly wrong.
- Keep recall-accept.json (judged by hand) as the channel, not a new automatic route.

## Kept refused on purpose

- **306 secondary-sense words** (`decisions.SEC`). Each is right only in a sense that is not the word's main one, so the guard keeps it out. Examples:
  - अजः for Viṣṇu; हरिः for Indra, the lion, the horse or the sun
  - खड्गः (rhinoceros), अर्जुनः (the tree), नगः (tree), अविः (sheep)
  - शिखी (fire), पलाशः (rākṣasa), कीलालम् (blood)
  - These are the farming answers rule (b) exists for. Changing that is the owner's call; this audit does not recommend it.
- **Curated refusals.** 346 refused probe words (all scopes, before judging) are on sensitive.json, must-reject.json or a reviewed override drop. None was overridden.
- **Varṇa words.** No caste or varṇa word was added (ब्राह्मणः, विप्रः, राजन्यः, मूर्धाभिषिक्तः stay out).
- **Mixed-caste labels.** Where MW glosses an occupation with a mixed-caste label, the trade sense was kept only when it is the word's main sense, and the quote leaves the label out. Examples: कंसकारः, गान्धिकः.
  - कैवर्तः, शौण्डिकः and मत्स्यजीवी were not added.

## Side findings (not recall; for the data engineer)

- **अध्वर्युः** is in pack.json with gender `f`. MW's `f.` row is "the wife of an Adhvaryu". The priest is masculine.
- **विद्वाः** (rarity 693 on kind:priest-or-scholar) is not a nominative: vidvas makes विद्वान्. The game accepts both today, so no player loses a point, but the wrong form can show in the answer list.
  - `kosha_lib.rule_nom` turns every -as stem into -āḥ. The perfect participles in -vas need an exception.
- **कव्यम्** is a member of kind:priest-or-scholar. It means an oblation to the manes, not a person.
- **The earlier reviewers' probes in `/home/claude/sa-review`** were written for union cards that have since been split.
  - Their syn:krishna-or-balarama words now resolve to syn:balarama, peacock words to syn:cuckoo, and so on.
  - They are useful as probes only after each word is re-filed under its own card. The judge did this here and counted the stray ones as "not an answer".
- **Spellings that get a suggestion, not a point.** A doubled consonant typed single gets a *suggestion*, which the player must confirm: on kind:flower, शतपत्री gets the suggestion शतपत्त्री.
  - That is the designed behaviour, but it is close to a refusal for a player who expects the point.
  - The pack could carry the undoubled spelling (MW śata-patrī) as the nominative.

## Files and how to re-run

All under `src/games/shabda-sagara/kosha/build/` unless noted. Intermediates live outside the repo in `$KOSHA_WORK/tmp/recall/` (`/home/claude/kosha-work/tmp/recall/`).

| file | what |
|---|---|
| `curated/recall-accept.json` | the fix: 577 entries `{card, word, stem, gender, source:{dict, ref, quote}, note}`, read by the 05 recall hook and checked by gate R9 |
| `recall/REPORT.md` | this report (composed by `report.py` from `REPORT.head.md`, the generated `REPORT.body.md` and `REPORT.tail.md`) |
| `recall/cards/<card>.json` | the judged probe of every daily card: each word with its sources, the game's verdict now, the judgment and its evidence |
| `recall/decisions.py` | the hand judgments: `ADD` (into recall-accept), `SEC` (secondary sense, kept out), `NOSRC` (right, no source on disk) |
| `recall/src_override.py` | hand-picked source rows where the automatic pick was a wrong row |
| `recall/spec.py`, `bs_syn.py`, `bs_kind.py`, `bs_lore.py` | the card head nouns and the teacher's brainstorm |
| `recall/recall_lib.py`, `probe_build.py`, `triage.py`, `sheet.py`, `make_accept.py`, `report.py`, `ev.py` | the pipeline |
| `recall/measure.mts` | the game's own `check()` at level 3 on `{card: [words]}` |
| `recall/sbx_check.mts` | loads a sandbox pack and catalogue into the game and checks every recall-accept word |

Re-run, from the repository root (Python with `-I`; two shared cores, so one step at a time):

```
node --import tsx src/games/shabda-sagara/kosha/build/dump_platform.mts $KOSHA_WORK/tmp/recall/platform-now.json   # course vocabulary
python3 -I src/games/shabda-sagara/kosha/build/recall/probe_build.py     # raw probes  -> $KOSHA_WORK/tmp/recall/cards
python3 -I src/games/shabda-sagara/kosha/build/recall/triage.py          # why each refused word is refused
python3 -I src/games/shabda-sagara/kosha/build/recall/sheet.py           # judging sheet; judge into decisions.py
python3 -I src/games/shabda-sagara/kosha/build/recall/make_accept.py     # -> curated/recall-accept.json
python3 -I src/games/shabda-sagara/kosha/build/recall/report.py          # measure with the game, -> REPORT.md, recall/cards
node --import tsx src/games/shabda-sagara/kosha/build/recall/measure.mts $KOSHA_WORK/tmp/recall/measure_in.json $KOSHA_WORK/tmp/recall/measure_final.json
python3 -I src/games/shabda-sagara/kosha/build/recall/final.py           # the Final section: same judged sets on the current build
```

After the data engineer's next 05 run with this file, `node --import tsx src/games/shabda-sagara/kosha/build/gates.mts` checks R9. The sandbox used for the check here is `.e2e/recall-sbx/` (a copy of `kosha/`; safe to delete).
