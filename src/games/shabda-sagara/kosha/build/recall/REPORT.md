# Recall audit of the daily cards (stream B, v4)
_The per-card judged probe sheets (`cards/<card>.json`, written by `report.py`) are packed in `cards.tar.gz` beside this file: `tar xzf cards.tar.gz`._

The owner typed **अर्चकः** for "Name a priest, sage or teacher" and got no points. This audit measures, card by card, how
often the game refuses a right answer, and fixes the refusals that a source on disk supports.

**Result.** On 7,003 probe words judged correct across the 259 daily syn / kind / lore cards, the game accepts **90.6 %**
today (syn 92.8 %, kind 87.6 %, lore 91.7 %). With `curated/recall-accept.json` (**577 entries on 175 cards**) it accepts
**98.1 %** (syn 98.4 %, kind 98.7 %, lore 96.6 %). The rest are 136 correct answers that no source on disk knows in the
typed form (closed world: listed below, not added) and 306 words that are right only in a secondary sense (kept out on
purpose by the precision rules).

**Checked on a sandbox build.** 05_catalog.py was run with this file on a copy of `kosha/` (in `.e2e/recall-sbx`, outside
the shipped tree; nothing owned by another stream was written). Then:
- all 577 entries are members of their cards;
- the game's own `check()` accepts every one of them;
- no probe word that was accepted before is refused after;
- `gates.mts` passes every check (must-reject 775/775, sensitive, typability, the new R9, order, ties, jewels).
  The one exception is the loader step: it runs `.e2e/load-all.ts` from a path two folders too deep, so it cannot run in
  the sandbox. `recall/sbx_check.mts` loads the sandbox pack into the game instead: 594 prompts, 0 bad.

## The owner's example: kind:priest-or-scholar

The card had 63 members. On its 84 judged-correct probe words it accepted 54 (64 %). It now accepts 83 (99 %).
- Added (36), each with its source:
  - **priests**: अर्चकः, पूजकः, याजकः, पुरोधाः, याज्ञिकः, आग्नीध्रः, उन्नेता, अथर्वा
  - **sages**: महर्षिः, देवर्षिः, ब्रह्मर्षिः, राजर्षिः, महामुनिः, मुनिवरः, वाचंयमः, तपोधनः, वानप्रस्थः, वैखानसः, प्रव्रजितः, श्रमणः, तपस्विनी, तापसी, भिक्षुणी
  - **teachers and scholars**: उपदेष्टा, देशिकः, कुलगुरुः, दीक्षागुरुः, विद्यागुरुः, धर्माचार्यः, धर्मोपदेशकः, आचार्या, उपाध्याया, अनूचानः, मेधावी, नैयायिकः, वैयाकरणः
- **Why अर्चकः was refused.**
  - It was not in the pack at all: the lexicon refused it as "attested by MW only".
  - In fact Apte, the Śabdakalpadruma and the Vācaspatyam all print it. Apte and the Vācaspatyam print it as an adjective entry ("a. … --kaH A worshipper"). The Śabdakalpadruma spells it अर्च्चकः and defines it as पूजकः, अर्च्चनाकारकः, with the verse on the arcaka in image worship.
  - The lexicon's attestation count reads none of those three. See proposal 1.
- **Why the other three named in the brief were refused.**
  - पूजकः: never entered the lexicon as a noun.
  - याजकः: Amarakośa 2.7.17 lists it beside ऋत्विक्, but the card's class route did not take it. It was only on `shape:ends-aka`.
  - पुरोधाः: Amarakośa 2.8.5 lists it beside पुरोहितः. It sat only on `kind:ruler-or-officer`.
- **Still refused, on purpose.**
  - ब्राह्मणः is on the sensitive list (varṇa); विप्रः is a varṇa word, kept out by the guard.
  - छात्रः and शिष्यः are pupils: the card title asks for teachers.
  - Named sages (वसिष्ठः, वाल्मीकिः …) are refused because kind cards leave proper names to the lore cards. See proposal 3.

## Final: the current build (re-measured 2026-12-17)

The same judged-correct core probe sets as below (every word judged correct before the fix: accepted then, added, or right with no source), re-checked with the game's own `check()` at level 3 on the integrated build (`recall-accept.json` now 588 entries on 176 cards, proposals 2-4 and the key fix applied by the data engineer). A suggestion is not a point and counts as refused.

| scope | judged correct | accepted before | recall before | accepted now | recall now | now a suggestion | accepted before, refused now |
|---|---:|---:|---:|---:|---:|---:|---:|
| syn | 2739 | 2541 | 92.8 % | 2691 | 98.2 % | 2 | 1 |
| kind | 2568 | 2249 | 87.6 % | 2533 | 98.6 % | 1 | 1 |
| lore | 1696 | 1555 | 91.7 % | 1646 | 97.1 % | 1 | 0 |
| all | 7003 | 6345 | 90.6 % | 6870 | 98.1 % | 4 | 2 |

**kind:priest-or-scholar**: 54 of 84 (64 %) before, **82 of 84 (98 %) now**. अर्चकः: accepted.
Still refused there: प्राध्यापकः (refused:unknown, source on disk: no); विद्वाः (refused:ending, source on disk: yes (was a member)).
Accepted before, refused now: विद्वाः (refused:ending). This is the wrong nominative of vidvas, removed by the data engineer as the side finding asked; विद्वान् is accepted on both cards.

### Remaining refusals, worst cards first

Every judged-correct word the current build still refuses, on the cards below 100 %. "Source" says whether a source on disk supports it.

| card | recall now | refused, source on disk | refused, no source on disk |
|---|---:|---|---|
| lore:raga | 48 % (11/23) |  | आसावरी खमाजः तोडी दरबारी पूर्वी बहारः बागेश्री बिलावलः मल्हारः मारवा मालकोशः (suggest) हंसध्वनिः |
| syn:hanuman | 62 % (10/16) |  | अञ्जनासुतः अञ्जनीसुतः कपीशः केसरीनन्दनः पवनपुत्रः समीरणात्मजः |
| syn:sita | 71 % (10/14) |  | अवनिजा धरणिसुता (suggest) रामपत्नी वसुधासुता |
| syn:yudhishthira | 78 % (7/9) |  | ज्येष्ठपाण्डवः यमसुतः |
| syn:bhishma | 80 % (8/10) |  | भीष्मपितामहः शन्तनुसुतः |
| lore:weekday | 84 % (16/19) |  | बृहस्पतिवासरः भानुवासरः भौमवासरः |
| syn:spy | 86 % (6/7) |  | गुप्तचरः |
| kind:vehicle | 86 % (31/36) |  | अग्निरथः डोलिका धूमशकटम् वायुयानम् हस्तियानम् |
| syn:krishna | 86 % (19/22) |  | कन्हैया द्वारकाधीशः राधावल्लभः |
| kind:drum | 87 % (13/15) |  | तबला नगाडः |
| lore:krishna-story | 87 % (26/30) |  | नरकासुरः बकासुरः शकटासुरः सुदामा |
| syn:rama | 87 % (13/15) |  | कोदण्डपाणिः रघुकुलतिलकः |
| kind:fruit | 87 % (20/23) |  | आम्रफलम् जम्बुफलम् पनसफलम् |
| lore:kavya | 87 % (27/31) |  | प्रतिमानाटकम् विक्रमोर्वशीयम् वेणीसंहारम् स्वप्नवासवदत्तम् |
| syn:draupadi | 88 % (7/8) |  | द्रुपदसुता |
| syn:ganesha | 88 % (15/17) |  | मूषकवाहनः विघ्नहर्ता |
| lore:astra | 90 % (36/40) |  | गन्धर्वास्त्रम् गारुडास्त्रम् पर्जन्यास्त्रम् ब्रह्मशिरास्त्रम् |
| syn:actor | 90 % (9/10) |  | अभिनेत्री |
| lore:tirtha | 90 % (19/21) |  | रामेश्वरम् सोमनाथः |
| syn:ravana | 91 % (10/11) |  | राक्षसराजः |
| lore:ramayana-place | 92 % (22/24) |  | अशोकवाटिका रामेश्वरम् |
| syn:peacock | 92 % (11/12) |  | भुजगभुक् |
| kind:instrument | 92 % (36/39) |  | तबला नगाडः नादस्वरम् |
| syn:insult | 92 % (12/13) |  | अपमाननम् |
| syn:sarasvati | 92 % (12/13) |  | हंसवाहिनी |
| kind:ruler-or-officer | 93 % (38/41) |  | पट्टमहिषी प्रधानमन्त्री राजकुमारी |
| kind:wild-beast | 93 % (13/14) |  | वन्यगजः |
| syn:merchant-or-farmer | 93 % (13/14) |  | क्षेत्रजीवः (suggest) |
| syn:dawn | 93 % (14/15) |  | उषःकालः |
| lore:vanara-or-rakshasa | 93 % (57/61) |  | अक्षकुमारः अयोमुखी ऋक्षराजः लङ्किनी |
| kind:poison | 94 % (15/16) |  | सर्पविषम् |
| syn:ganga | 94 % (15/16) |  | देवापगा |
| syn:person | 94 % (15/16) |  | मनुष्यकः |
| lore:poet | 94 % (31/33) |  | अप्पय्यदीक्षितः भारतचन्द्रः |
| kind:army-term | 94 % (34/36) |  | क्रौञ्चव्यूहः गरुडव्यूहः |
| syn:path | 94 % (17/18) | व्रजः |  |
| syn:king | 95 % (36/38) |  | धरणीपतिः महीशः |
| syn:lakshmi | 95 % (19/20) |  | समुद्रतनया |
| lore:goddess | 95 % (39/41) |  | अन्नदा बगलामुखी |
| lore:purana | 95 % (21/22) |  | देवीभागवतम् |
| syn:kartikeya | 95 % (21/22) |  | मुरुगः |
| kind:ornament | 96 % (43/45) |  | कण्ठहारः नासाभरणम् |
| kind:drink | 96 % (22/23) |  | शर्बतम् |
| lore:naga | 96 % (22/23) |  | आदिशेषः |
| syn:shiva | 96 % (66/69) |  | कैलासवासी नटराजः भोलेनाथः |
| syn:cloud | 96 % (23/24) | अब्दः |  |
| kind:land | 96 % (24/25) |  | कृष्टभूमिः |
| kind:group | 96 % (27/28) |  | झुण्डः |
| kind:limb-part | 96 % (27/28) |  | पादाङ्गुली |
| kind:tool | 96 % (27/28) |  | खनित्री |
| lore:asura | 97 % (28/29) |  | बकासुरः |
| syn:wise-person | 97 % (28/29) | विद्वाः |  |
| kind:art-or-skill | 97 % (29/30) |  | रङ्गमञ्चः |
| syn:vishnu | 97 % (60/62) |  | कमलापतिः शेषशायी |
| syn:brahma | 97 % (32/33) |  | सरोजयोनिः |
| kind:flower | 97 % (33/34) |  | गुलाबः |
| lore:rakshasa | 97 % (34/35) |  | माली |
| syn:moon | 97 % (38/39) |  | उडुराजः |
| lore:ramayana-character | 98 % (80/82) |  | अक्षकुमारः श्रवणकुमारः |
| kind:priest-or-scholar | 98 % (82/84) | विद्वाः | प्राध्यापकः |
| syn:indra | 98 % (42/43) |  | ऐरावतवाहनः |
| kind:weapon | 98 % (44/45) |  | भिण्डिपालः (suggest) |
| kind:spice | 98 % (45/46) |  | दालचीनी |
| lore:mountain | 98 % (46/47) |  | कैलासपर्वतः |
| lore:nakshatra-or-rashi | 98 % (54/55) |  | शततारका |
| lore:epic-place | 98 % (56/57) |  | हस्तिनापुरी |
| kind:relative | 98 % (62/63) |  | पितृव्यपत्नी |
| syn:sun | 98 % (64/65) |  | कमलबन्धुः |
| kind:time | 99 % (81/82) |  | शताब्दी |
| lore:deity | 99 % (87/88) |  | अय्यप्पः |
| lore:mahabharata-character | 99 % (88/89) |  | बर्बरीकः |

Remaining refused: 4 with a source on disk (the two entries the verifier dropped, व्रजः on syn:path and अब्दः on syn:cloud, and the wrong form विद्वाः), 129 with none. The ones with none are modern or Hindustani words (proposal 6), the kinship kennings whose exact compound no source prints (proposal 4 as applied does not reach अञ्जनासुतः, धरणिसुता, शन्तनुसुतः, यमसुतः, द्रुपदसुता …), and three plays no source on disk names.

**Precision side-check.** Of the words judged right only in a secondary sense (`decisions.SEC`), 7 are now accepted: bhishma गङ्गासुतः, effort उत्साहः, forest-or-garden दवः, hanuman पवनतनयः, person चर्षणिः, sacrifice मेधः, war सम्परायः. Of the core probe words judged *not an answer*, 2 are now accepted: group परिषद्, ruler-or-officer सभासद्.

The full card table is near the end of this report.

## Method and totals

Built by `recall/probe_build.py` → `triage.py` → `sheet.py` (judged by hand in `decisions.py`) → `make_accept.py` → `report.py`.
Verdicts are the game's own `check()` at level 3 (`recall/measure.mts`), on the catalogue of 2026-12-16.

**Probe set of a card** ("what players type"):
1. the course's own words whose English gloss starts with the card's head noun (`spec.EN`), and the words `platform-classes.json` files under the card;
2. the Amarakośa paryāyas of the card's concept (prompts.py heads + `spec.HEADS`; for kind and lore cards the members of the card's Amarakośa class that the corpus knows, DCS ≥ 20);
3. reverse lookups: nouns whose first Monier-Williams row (or Apte's first sense) *is* the concept (head noun, ≤ 1 modifier), known to the corpus or to Apte (syn cards and the role / object kind cards);
4. a teacher's brainstorm (`bs_*.py`, 3,000 words written before looking at the banks) and the earlier reviewers' held-out probes (`/home/claude/sa-review`).

**Core** = 1, 2 (synset heads), 4; every refused core word was judged. **Extended** = core + the reverse-lookup words that were judged (first MW row names the card and DCS ≥ 100). Words judged *not an answer* (wrong sense, wrong card, adjective) leave the denominator.
Recall = accepted / (accepted + refused correct answers). "After" counts the `curated/recall-accept.json` entries as accepted (the 05 hook makes each one a member; the gate checks it).

## Summary

| scope | cards | probe words judged correct | accepted now | recall now | + recall-accept | recall after | correct, no source on disk | secondary sense (guard keeps out) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| syn core | 149 | 2739 | 2541 | 92.8 % | 153 | 98.4 % | 45 | 220 |
| syn ext | 149 | 2766 | 2541 | 91.9 % | 180 | 98.4 % | 45 | 229 |
| kind core | 65 | 2568 | 2249 | 87.6 % | 285 | 98.7 % | 34 | 22 |
| kind ext | 65 | 2596 | 2249 | 86.6 % | 313 | 98.7 % | 34 | 29 |
| lore core | 45 | 1696 | 1555 | 91.7 % | 84 | 96.6 % | 57 | 64 |
| lore ext | 45 | 1696 | 1555 | 91.7 % | 84 | 96.6 % | 57 | 64 |
| all core | 259 | 7003 | 6345 | 90.6 % | 522 | 98.1 % | 136 | 306 |
| all ext | 259 | 7058 | 6345 | 89.9 % | 577 | 98.1 % | 136 | 322 |

`curated/recall-accept.json`: **577 entries on 175 cards** (MW 491, Apte 36, AK 21, SKD 16, course 9, VCP 3, DCS 1).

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

## All daily cards, worst first (core probe, recall now)

| card | judged correct | accepted | recall now | added | recall after | no source | secondary | refused correct answers (sample) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| lore:raga | 23 | 8 | 35 % | 3 | 48 % | 12 | 6 | आसावरी कानडा खमाजः तोडी दरबारी पूर्वी बहारः बागेश्री |
| syn:hanuman | 16 | 6 | 38 % | 4 | 62 % | 6 | 1 | अञ्जनासुतः अञ्जनीसुतः कपीशः केसरीनन्दनः पवनपुत्रः पवनसुतः वातात्मजः वायुसुतः |
| syn:sita | 14 | 6 | 43 % | 4 | 71 % | 4 | 1 | अवनिजा जनकनन्दिनी जनकसुता जनकात्मजा धरणिसुता भूसुता रामपत्नी वसुधासुता |
| kind:tool | 28 | 14 | 50 % | 13 | 96 % | 1 | 0 | उपकरणम् कशा कुञ्चिका कुद्दालः खनित्री चालनी तर्कुः तुला |
| syn:yudhishthira | 9 | 5 | 56 % | 2 | 78 % | 2 | 3 | कौन्तेयः ज्येष्ठपाण्डवः धर्मात्मजः यमसुतः |
| syn:teacher-or-pupil | 16 | 9 | 56 % | 7 | 100 % | 0 | 1 | अध्यापिका छात्रा देशिकः ब्रह्मचारी विद्यार्थी शिक्षिका शैक्षः |
| kind:fruit-tree | 30 | 17 | 57 % | 13 | 100 % | 0 | 3 | आम्रम् क्रमुकः खर्जूरम् गुवाकः तिन्दुकः दाडिमम् नारङ्गः निम्बूकः |
| syn:bhishma | 10 | 6 | 60 % | 2 | 80 % | 2 | 2 | गङ्गापुत्रः तालकेतुः भीष्मपितामहः शन्तनुसुतः |
| lore:yajna | 25 | 16 | 64 % | 9 | 100 % | 0 | 0 | दर्शपूर्णमासः देवयज्ञः पञ्चमहायज्ञः पितृयज्ञः ब्रह्मयज्ञः भूतयज्ञः मनुष्ययज्ञः सर्वमेधः |
| kind:priest-or-scholar | 84 | 54 | 64 % | 29 | 99 % | 1 | 1 | अनूचानः अर्चकः आचार्या उपदेष्टा उपाध्याया कुलगुरुः तपोधनः दीक्षागुरुः |
| lore:kavya | 31 | 20 | 65 % | 0 | 65 % | 11 | 0 | अभिज्ञानशाकुन्तलम् ऋतुसंहारम् कुमारसम्भवम् प्रतिमानाटकम् मृच्छकटिकम् मेघदूतम् रघुवंशम् विक्रमोर्वशीयम् |
| kind:flower | 34 | 22 | 65 % | 11 | 97 % | 1 | 0 | कदम्बम् कर्णिकारम् कल्हारम् किंशुकम् कुरबकः कुसुमम् गुलाबः प्रसूनम् |
| syn:dawn | 15 | 10 | 67 % | 4 | 93 % | 1 | 0 | अरुणोदयः उषःकालः प्रातः प्रातःकालः ब्राह्ममुहूर्तः |
| kind:speech-word | 53 | 37 | 70 % | 16 | 100 % | 0 | 0 | आदेशः आशीः उपदेशः कथनम् गद्यम् जल्पः नमस्कारः निन्दा |
| syn:beauty | 10 | 7 | 70 % | 3 | 100 % | 0 | 3 | चारुता श्रीः सुषमा |
| syn:lake | 7 | 5 | 71 % | 2 | 100 % | 0 | 0 | जलाशयः पद्माकरः |
| kind:domestic-animal | 25 | 18 | 72 % | 7 | 100 % | 0 | 0 | अश्वतरः कुक्कुटी खरः छागः बलीवर्दः वडवा सूकरः |
| syn:ascetic | 19 | 14 | 74 % | 5 | 100 % | 0 | 0 | वाचंयमः वानप्रस्थः वैखानसः संयमी साधुः |
| kind:army-term | 36 | 27 | 75 % | 7 | 94 % | 2 | 0 | अतिरथः अर्धरथः केतुः क्रौञ्चव्यूहः गरुडव्यूहः चक्रव्यूहः पताका महारथः |
| syn:draupadi | 8 | 6 | 75 % | 1 | 88 % | 1 | 0 | द्रुपदसुता द्रुपदात्मजा |
| syn:welfare | 16 | 12 | 75 % | 4 | 100 % | 0 | 4 | आशीः शर्म श्रेयः स्वस्ति |
| kind:ritual-thing | 41 | 31 | 76 % | 10 | 100 % | 0 | 0 | अग्निहोत्रम् आचमनम् जपः जपमाला पाद्यम् रुद्राक्षः श्राद्धम् सोमः |
| kind:place-in-nature | 42 | 32 | 76 % | 10 | 100 % | 0 | 0 | कच्छः कन्दरः कासारः कूपः तटः तटी दरी दीर्घिका |
| lore:tirtha | 21 | 16 | 76 % | 3 | 90 % | 2 | 5 | उज्जयिनी गङ्गासागरः प्रभासः रामेश्वरम् सोमनाथः |
| kind:trade-or-craft | 68 | 52 | 76 % | 16 | 100 % | 0 | 1 | कंसकारः कर्मारः कुलालः गान्धिकः तुन्नवायः तैलिकः दन्तकारः न्यायाधीशः |
| lore:krishna-story | 30 | 23 | 77 % | 3 | 87 % | 4 | 2 | अघासुरः गोपी तृणावर्तः नरकासुरः बकासुरः शकटासुरः सुदामा |
| syn:dust-or-mud | 13 | 10 | 77 % | 3 | 100 % | 0 | 1 | चिखल्लम् मलम् मृत्तिका |
| syn:insult | 13 | 10 | 77 % | 2 | 92 % | 1 | 0 | अपमाननम् तिरस्कारः धिक्कारः |
| syn:cowherd | 9 | 7 | 78 % | 2 | 100 % | 0 | 1 | गोधुक् गोरक्षः |
| kind:ruler-or-officer | 41 | 32 | 78 % | 6 | 93 % | 3 | 0 | अधिपतिः दौवारिकः पट्टमहिषी प्रधानमन्त्री महामात्यः माण्डलिकः राजकुमारी राजपुत्रः |
| kind:fruit | 23 | 18 | 78 % | 2 | 87 % | 3 | 0 | आम्रफलम् जम्बुफलम् तिन्दुकम् पनसफलम् बीजपूरः |
| kind:group | 28 | 22 | 79 % | 5 | 96 % | 1 | 0 | कुटुम्बम् झुण्डः परिवारः परिषत् पुञ्जः स्तबकः |
| kind:wild-beast | 14 | 11 | 79 % | 2 | 93 % | 1 | 2 | केसरी मृगः वन्यगजः |
| syn:merchant-or-farmer | 14 | 11 | 79 % | 2 | 93 % | 1 | 0 | कीनाशः क्षेत्रजीवः वणिजः |
| lore:poet | 33 | 26 | 79 % | 5 | 94 % | 2 | 5 | अप्पय्यदीक्षितः अमरुः कुमारदासः बाणभट्टः भट्टिः भामहः भारतचन्द्रः |
| lore:vidya | 29 | 23 | 79 % | 6 | 100 % | 0 | 2 | अलङ्कारशास्त्रम् इतिहासः काव्यशास्त्रम् तर्कशास्त्रम् त्रयी स्थापत्यवेदः |
| kind:land | 25 | 20 | 80 % | 4 | 96 % | 1 | 0 | कृष्टभूमिः वालुका शाद्वलम् सिकता स्थली |
| syn:actor | 10 | 8 | 80 % | 1 | 90 % | 1 | 0 | अभिनेत्री कुशीलवः |
| syn:bed-or-seat | 15 | 12 | 80 % | 3 | 100 % | 0 | 0 | आसन्दः आसन्दी विष्टरः |
| syn:play | 10 | 8 | 80 % | 2 | 100 % | 0 | 3 | परिहासः विलासः |
| syn:rama | 15 | 12 | 80 % | 1 | 87 % | 2 | 0 | कोदण्डपाणिः कौसल्येयः रघुकुलतिलकः |
| syn:son | 10 | 8 | 80 % | 2 | 100 % | 0 | 1 | कुमारः दायादः |
| kind:measure | 31 | 25 | 81 % | 6 | 100 % | 0 | 0 | तोलकः नल्वः परिमाणम् प्रादेशः मणः व्यामः |
| kind:fragrance | 26 | 21 | 81 % | 5 | 100 % | 0 | 0 | अगरु अङ्गरागः अनुलेपनम् नलदम् मलयजम् |
| kind:insect | 26 | 21 | 81 % | 5 | 100 % | 0 | 0 | उपदीका चीरी जलौका तैलपायिका शतपदी |
| syn:sacrifice | 26 | 21 | 81 % | 5 | 100 % | 0 | 4 | अर्चनम् आराधनम् उपासना यजनम् हविः |
| kind:vegetable | 21 | 17 | 81 % | 4 | 100 % | 0 | 0 | कन्दः कलायः गृञ्जनम् भिण्डकः |
| syn:king | 38 | 31 | 82 % | 5 | 95 % | 2 | 3 | अधिपः अवनीपतिः जनाधिपः धरणीपतिः पृथ्वीपतिः मनुजेन्द्रः महीशः |
| lore:mahabharata-place | 22 | 18 | 82 % | 4 | 100 % | 0 | 1 | काम्पिल्यम् खाण्डवप्रस्थम् प्रभासः विराटनगरम् |
| syn:brihaspati | 11 | 9 | 82 % | 2 | 100 % | 0 | 0 | देवगुरुः देवेज्यः |
| syn:deceit | 11 | 9 | 82 % | 2 | 100 % | 0 | 3 | छद्म वञ्चना |
| syn:ravana | 11 | 9 | 82 % | 1 | 91 % | 1 | 1 | रक्षोनाथः राक्षसराजः |
| syn:mountain | 28 | 23 | 82 % | 5 | 100 % | 0 | 2 | कुधरः कुभृत् धरणीधरः पर्वतराजः शैलेन्द्रः |
| kind:gem | 17 | 14 | 82 % | 3 | 100 % | 0 | 0 | नीलमणिः प्रवालम् वैडूर्यम् |
| kind:drink | 23 | 19 | 83 % | 3 | 96 % | 1 | 0 | क्वाथः पानकम् शर्बतम् सोमः |
| kind:flower-or-creeper | 46 | 38 | 83 % | 8 | 100 % | 0 | 0 | कदम्बम् कर्णिकारम् कल्हारम् किंशुकम् नवमल्लिका पाटला शिरीषम् सोमलता |
| kind:face-part | 29 | 24 | 83 % | 5 | 100 % | 0 | 0 | कनीनिका पक्ष्म भालम् वदनम् श्मश्रु |
| kind:house-part | 53 | 44 | 83 % | 9 | 100 % | 0 | 0 | कुट्टिमम् गर्भगृहम् द्वाः पाकशाला प्राङ्गणम् शाला शौचालयः स्नानगृहम् |
| kind:vehicle | 36 | 30 | 83 % | 1 | 86 % | 5 | 0 | अग्निरथः डोलिका तरणी धूमशकटम् वायुयानम् हस्तियानम् |
| lore:ramayana-place | 24 | 20 | 83 % | 2 | 92 % | 2 | 1 | अशोकवाटिका प्रयागः प्रवर्षणः रामेश्वरम् |
| syn:fisherman | 6 | 5 | 83 % | 1 | 100 % | 0 | 0 | मत्स्यबन्धः |
| syn:heat | 6 | 5 | 83 % | 1 | 100 % | 0 | 0 | आतपः |
| syn:mother | 6 | 5 | 83 % | 1 | 100 % | 0 | 0 | मातृका |
| kind:grass | 19 | 16 | 84 % | 3 | 100 % | 0 | 0 | उशीरम् कत्तृणम् बल्वजः |
| lore:weekday | 19 | 16 | 84 % | 0 | 84 % | 3 | 0 | बृहस्पतिवासरः भानुवासरः भौमवासरः |
| lore:astra | 40 | 34 | 85 % | 2 | 90 % | 4 | 1 | अञ्जलिकम् गन्धर्वास्त्रम् गारुडास्त्रम् पर्जन्यास्त्रम् ब्रह्मशिरास्त्रम् वज्रम् |
| syn:multitude | 34 | 29 | 85 % | 5 | 100 % | 0 | 3 | उत्करः कुलम् पूगः यूथम् संस्त्यायः |
| lore:goddess | 41 | 35 | 85 % | 4 | 95 % | 2 | 4 | अन्नदा त्रिपुरसुन्दरी बगलामुखी भैरवी महासरस्वती शीतला |
| kind:deer | 21 | 18 | 86 % | 3 | 100 % | 0 | 0 | कस्तूरीमृगः चमूरुः चित्रमृगः |
| kind:limb-part | 28 | 24 | 86 % | 3 | 96 % | 1 | 0 | कनिष्ठिका करतलम् पादतलम् पादाङ्गुली |
| syn:effort | 7 | 6 | 86 % | 1 | 100 % | 0 | 1 | श्रमः |
| syn:spy | 7 | 6 | 86 % | 0 | 86 % | 1 | 0 | गुप्तचरः |
| syn:krishna | 22 | 19 | 86 % | 0 | 86 % | 3 | 1 | कन्हैया द्वारकाधीशः राधावल्लभः |
| kind:drum | 15 | 13 | 87 % | 0 | 87 % | 2 | 0 | तबला नगाडः |
| syn:friend-or-enemy | 31 | 27 | 87 % | 4 | 100 % | 0 | 2 | अमित्रम् द्वेषी प्रतिपक्षः सहचरः |
| kind:instrument | 39 | 34 | 87 % | 2 | 92 % | 3 | 0 | करतालः कांस्यतालः तबला नगाडः नादस्वरम् |
| kind:poison | 16 | 14 | 88 % | 1 | 94 % | 1 | 0 | अहिफेनम् सर्पविषम् |
| syn:boat | 8 | 7 | 88 % | 1 | 100 % | 0 | 0 | उडुपः |
| syn:love | 8 | 7 | 88 % | 1 | 100 % | 0 | 3 | वात्सल्यम् |
| syn:praise | 8 | 7 | 88 % | 1 | 100 % | 0 | 2 | श्लाघा |
| kind:feeling | 58 | 51 | 88 % | 7 | 100 % | 0 | 0 | आलस्यम् कृतज्ञता दैन्यम् निराशा वैराग्यम् शङ्का श्रमः |
| lore:divine-animal | 17 | 15 | 88 % | 2 | 100 % | 0 | 0 | नन्दिकेश्वरः शेषनागः |
| syn:cave-or-hole | 17 | 15 | 88 % | 2 | 100 % | 0 | 2 | गर्तः दरी |
| syn:ganesha | 17 | 15 | 88 % | 0 | 88 % | 2 | 0 | मूषकवाहनः विघ्नहर्ता |
| kind:disease | 43 | 38 | 88 % | 5 | 100 % | 0 | 0 | अजीर्णम् छर्दिः पाण्डुरोगः वातरोगः शिरःशूलम् |
| kind:grain | 35 | 31 | 89 % | 4 | 100 % | 0 | 0 | आढकी प्रियङ्गुः राजमाषः सस्यम् |
| kind:herb-or-grass | 36 | 32 | 89 % | 4 | 100 % | 0 | 0 | जटामांसी बल्वजः यष्टीमधु शुण्ठी |
| kind:relative | 63 | 56 | 89 % | 6 | 98 % | 1 | 0 | दौहित्री पितृव्यपत्नी पुत्रवधूः भ्रातृपुत्रः सपिण्डः सहोदरः सोदरः |
| lore:epic-city | 27 | 24 | 89 % | 3 | 100 % | 0 | 1 | अवन्ती काम्पिल्यम् तक्षशिला |
| syn:birth | 9 | 8 | 89 % | 1 | 100 % | 0 | 0 | सम्भवः |
| syn:cloth | 9 | 8 | 89 % | 1 | 100 % | 0 | 1 | दुकूलम् |
| syn:food | 18 | 16 | 89 % | 2 | 100 % | 0 | 0 | पक्वान्नम् भोज्यम् |
| syn:hunger-or-thirst | 9 | 8 | 89 % | 1 | 100 % | 0 | 0 | क्षुधा |
| syn:intellect | 9 | 8 | 89 % | 1 | 100 % | 0 | 0 | मेधा |
| syn:town | 18 | 16 | 89 % | 2 | 100 % | 0 | 2 | खेटकम् ग्रामकः |
| lore:mountain | 47 | 42 | 89 % | 4 | 98 % | 1 | 0 | कैलासपर्वतः नीलगिरिः प्रवर्षणः मलयाचलः हिमगिरिः |
| lore:naraka | 19 | 17 | 89 % | 2 | 100 % | 0 | 0 | तप्तसूर्मिः वज्रकण्टकशाल्मली |
| syn:moon | 39 | 35 | 90 % | 3 | 97 % | 1 | 5 | उडुराजः तारापतिः निशाकान्तः रजनीशः |
| kind:art-or-skill | 30 | 27 | 90 % | 2 | 97 % | 1 | 0 | नेपथ्यम् रङ्गमञ्चः वादकः |
| syn:lakshmi | 20 | 18 | 90 % | 1 | 95 % | 1 | 1 | पद्मवासा समुद्रतनया |
| kind:produce | 52 | 47 | 90 % | 5 | 100 % | 0 | 0 | आढकी कन्दः कपित्थम् तिन्दुकम् बिल्वम् |
| syn:cow-or-bull | 21 | 19 | 90 % | 2 | 100 % | 0 | 2 | बहुला शाक्करः |
| syn:brahma | 33 | 30 | 91 % | 2 | 97 % | 1 | 2 | कमलयोनिः विश्वसृट् सरोजयोनिः |
| kind:weapon | 45 | 41 | 91 % | 3 | 98 % | 1 | 0 | क्षुरप्रः ढालः भिण्डिपालः शिरस्त्राणम् |
| lore:epic-place | 57 | 52 | 91 % | 4 | 98 % | 1 | 1 | काम्पिल्यम् खाण्डवप्रस्थम् तक्षशिला नन्दिग्रामः हस्तिनापुरी |
| kind:spice | 46 | 42 | 91 % | 3 | 98 % | 1 | 2 | अजमोदा दालचीनी मेथिका यवानी |
| syn:shiva | 69 | 63 | 91 % | 3 | 96 % | 3 | 1 | कैलासवासी गौरीशः नटराजः भैरवः भोलेनाथः शिपिविष्टः |
| syn:peacock | 12 | 11 | 92 % | 0 | 92 % | 1 | 0 | भुजगभुक् |
| lore:vanara-or-rakshasa | 61 | 56 | 92 % | 1 | 93 % | 4 | 3 | अक्षकुमारः अयोमुखी ऋक्षराजः रुमा लङ्किनी |
| lore:heaven-hell-world | 50 | 46 | 92 % | 4 | 100 % | 0 | 2 | अमरावती कैलासः त्रिदिवम् सूकरमुखम् |
| syn:house | 26 | 24 | 92 % | 2 | 100 % | 0 | 4 | आवसथः वसतिः |
| syn:sarasvati | 13 | 12 | 92 % | 0 | 92 % | 1 | 0 | हंसवाहिनी |
| kind:fire-or-light | 28 | 26 | 93 % | 2 | 100 % | 0 | 0 | उल्मुकम् दवाग्निः |
| kind:gem-or-metal | 42 | 39 | 93 % | 3 | 100 % | 0 | 0 | नीलमणिः वैडूर्यम् हिङ्गुलम् |
| lore:sage | 70 | 65 | 93 % | 5 | 100 % | 0 | 1 | ऋष्यशृङ्गः बादरायणः माण्डव्यः शाण्डिल्यः शुक्राचार्यः |
| syn:blame | 14 | 13 | 93 % | 1 | 100 % | 0 | 2 | भर्त्सनम् |
| syn:forest-or-garden | 14 | 13 | 93 % | 1 | 100 % | 0 | 2 | निष्कुटः |
| syn:indra | 43 | 40 | 93 % | 2 | 98 % | 1 | 3 | ऐरावतवाहनः बलारिः स्वाराट् |
| kind:building | 72 | 67 | 93 % | 5 | 100 % | 0 | 0 | कोष्ठागारम् नाट्यशाला पाकशाला यज्ञशाला रङ्गशाला |
| lore:asura | 29 | 27 | 93 % | 1 | 97 % | 1 | 2 | बकासुरः भस्मासुरः |
| syn:wise-person | 29 | 27 | 93 % | 2 | 100 % | 0 | 1 | मेधावी विशारदः |
| kind:ornament | 45 | 42 | 93 % | 1 | 96 % | 2 | 0 | कण्ठहारः कण्ठाभरणम् नासाभरणम् |
| kind:water-bird | 15 | 14 | 93 % | 1 | 100 % | 0 | 0 | जलकुक्कुटः |
| syn:fish-or-frog | 15 | 14 | 93 % | 1 | 100 % | 0 | 2 | शफरः |
| syn:goat-or-sheep | 15 | 14 | 93 % | 1 | 100 % | 0 | 1 | छगलः |
| syn:head-or-hair | 15 | 14 | 93 % | 1 | 100 % | 0 | 1 | अलकः |
| syn:speech | 15 | 14 | 93 % | 1 | 100 % | 0 | 3 | वाक् |
| syn:elephant | 31 | 29 | 94 % | 2 | 100 % | 0 | 3 | गजराजः वारणेन्द्रः |
| syn:servant-or-thief | 31 | 29 | 94 % | 2 | 100 % | 0 | 0 | दासी भृतकः |
| syn:vishnu | 62 | 58 | 94 % | 2 | 97 % | 2 | 3 | कमलापतिः चक्रधरः मधुसूदनः शेषशायी |
| kind:celestial-being | 32 | 30 | 94 % | 2 | 100 % | 0 | 0 | डाकिनी मरुत् |
| kind:vessel | 48 | 45 | 94 % | 3 | 100 % | 0 | 0 | उदकुम्भः गडुकः जलपात्रम् |
| syn:anger-or-fear | 16 | 15 | 94 % | 1 | 100 % | 0 | 0 | शङ्का |
| syn:ganga | 16 | 15 | 94 % | 0 | 94 % | 1 | 0 | देवापगा |
| syn:person | 16 | 15 | 94 % | 0 | 94 % | 1 | 5 | मनुष्यकः |
| syn:lotus | 33 | 31 | 94 % | 2 | 100 % | 0 | 1 | कोकनदम् शतदलम् |
| syn:ocean | 33 | 31 | 94 % | 2 | 100 % | 0 | 0 | जलराशिः वाराशिः |
| syn:yama | 17 | 16 | 94 % | 1 | 100 % | 0 | 2 | जीवितेशः |
| lore:rakshasa | 35 | 33 | 94 % | 1 | 97 % | 1 | 0 | जटासुरः माली |
| syn:joy-or-sorrow | 35 | 33 | 94 % | 2 | 100 % | 0 | 4 | अर्तिः आर्तिः |
| lore:deity | 88 | 83 | 94 % | 4 | 99 % | 1 | 7 | अय्यप्पः परशुरामः भद्रकाली भैरवः शीतला |
| syn:boar-or-buffalo | 18 | 17 | 94 % | 1 | 100 % | 0 | 0 | वाहद्विषत् |
| syn:night | 18 | 17 | 94 % | 1 | 100 % | 0 | 2 | रात्री |
| syn:path | 18 | 17 | 94 % | 1 | 100 % | 0 | 1 | व्रजः |
| syn:eye-or-ear | 19 | 18 | 95 % | 1 | 100 % | 0 | 0 | श्रोत्रेन्द्रियम् |
| syn:child | 20 | 19 | 95 % | 1 | 100 % | 0 | 2 | कुमारी |
| syn:horse | 20 | 19 | 95 % | 1 | 100 % | 0 | 1 | अत्यः |
| kind:animal | 65 | 62 | 95 % | 3 | 100 % | 0 | 2 | अश्वतरः कस्तूरीमृगः खरः |
| lore:purana | 22 | 21 | 95 % | 0 | 95 % | 1 | 0 | देवीभागवतम् |
| syn:kartikeya | 22 | 21 | 95 % | 0 | 95 % | 1 | 0 | मुरुगः |
| kind:tree | 68 | 65 | 96 % | 3 | 100 % | 0 | 2 | अगरुः कदली कल्पवृक्षः |
| lore:apsaras | 23 | 22 | 96 % | 1 | 100 % | 0 | 1 | ऋतुस्थला |
| lore:naga | 23 | 22 | 96 % | 0 | 96 % | 1 | 3 | आदिशेषः |
| syn:lion | 23 | 22 | 96 % | 1 | 100 % | 0 | 0 | मृगद्विट् |
| syn:cloud | 24 | 23 | 96 % | 1 | 100 % | 0 | 0 | अब्दः |
| kind:household | 73 | 70 | 96 % | 3 | 100 % | 0 | 0 | करण्डः तुला दृषत् |
| syn:sky | 25 | 24 | 96 % | 1 | 100 % | 0 | 2 | आकाशम् |
| kind:direction | 26 | 25 | 96 % | 1 | 100 % | 0 | 0 | दिशा |
| lore:ramayana-character | 82 | 79 | 96 % | 1 | 98 % | 2 | 0 | अक्षकुमारः मातलिः श्रवणकुमारः |
| lore:nakshatra-or-rashi | 55 | 53 | 96 % | 1 | 98 % | 1 | 0 | मृगशीर्षः शततारका |
| kind:plant-part | 28 | 27 | 96 % | 1 | 100 % | 0 | 2 | प्ररोहः |
| syn:kama | 28 | 27 | 96 % | 1 | 100 % | 0 | 0 | पुष्पबाणः |
| lore:mahabharata-character | 89 | 86 | 97 % | 2 | 99 % | 1 | 1 | गङ्गा बर्बरीकः रुक्मी |
| kind:wealth-kind | 31 | 30 | 97 % | 1 | 100 % | 0 | 0 | भाटकम् |
| lore:aditya-vasu-rudra | 32 | 31 | 97 % | 1 | 100 % | 0 | 4 | प्रत्यूषः |
| lore:metre | 32 | 31 | 97 % | 1 | 100 % | 0 | 0 | पञ्चचामरम् |
| syn:demon | 32 | 31 | 97 % | 1 | 100 % | 0 | 2 | देवारिः |
| syn:sun | 65 | 63 | 97 % | 1 | 98 % | 1 | 7 | कमलबन्धुः दिनपतिः |
| lore:vedic-deity | 33 | 32 | 97 % | 1 | 100 % | 0 | 0 | अहिर्बुध्न्यः |
| syn:parvati | 34 | 33 | 97 % | 1 | 100 % | 0 | 1 | नगनन्दिनी |
| lore:janapada | 36 | 35 | 97 % | 1 | 100 % | 0 | 0 | कर्णाटः |
| kind:clothing | 38 | 37 | 97 % | 1 | 100 % | 0 | 0 | शाटकः |
| kind:water-creature-or-plant | 38 | 37 | 97 % | 1 | 100 % | 0 | 0 | शैवलम् |
| kind:reptile-or-insect | 41 | 40 | 98 % | 1 | 100 % | 0 | 0 | जलौका |
| lore:king | 42 | 41 | 98 % | 1 | 100 % | 0 | 4 | उग्रसेनः |
| lore:epic-woman | 43 | 42 | 98 % | 1 | 100 % | 0 | 2 | गङ्गा |
| syn:death-or-killing | 46 | 45 | 98 % | 1 | 100 % | 0 | 1 | प्रमीतिः |
| kind:food-or-drink | 100 | 98 | 98 % | 2 | 100 % | 0 | 0 | खाद्यम् पिष्टकम् |
| lore:river | 53 | 52 | 98 % | 1 | 100 % | 0 | 1 | ताम्रपर्णी |
| kind:time | 82 | 81 | 99 % | 0 | 99 % | 1 | 1 | शताब्दी |
| kind:bird | 49 | 49 | 100 % | 0 | 100 % | 0 | 0 |  |
| kind:bird-of-prey | 7 | 7 | 100 % | 0 | 100 % | 0 | 0 |  |
| kind:body-part | 69 | 69 | 100 % | 0 | 100 % | 0 | 0 |  |
| kind:colour | 46 | 46 | 100 % | 0 | 100 % | 0 | 0 |  |
| kind:fish | 18 | 18 | 100 % | 0 | 100 % | 0 | 0 |  |
| kind:metal | 48 | 48 | 100 % | 0 | 100 % | 0 | 6 |  |
| kind:sky-thing | 33 | 33 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:dikpala | 21 | 21 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:epic-book | 27 | 27 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:graha | 39 | 39 | 100 % | 0 | 100 % | 0 | 1 |  |
| lore:kaurava | 14 | 14 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:month-or-season | 39 | 39 | 100 % | 0 | 100 % | 0 | 3 |  |
| lore:pandava | 21 | 21 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:pandava-or-kaurava | 46 | 46 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:sacred-text | 59 | 59 | 100 % | 0 | 100 % | 0 | 0 |  |
| lore:tithi | 27 | 27 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:arjuna | 15 | 15 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:army | 13 | 13 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:arrow | 15 | 15 | 100 % | 0 | 100 % | 0 | 5 |  |
| syn:balarama | 20 | 20 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:bee | 20 | 20 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:bird | 30 | 30 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:blood | 7 | 7 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:body | 16 | 16 | 100 % | 0 | 100 % | 0 | 6 |  |
| syn:bow | 7 | 7 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:buddha | 26 | 26 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:charioteer | 7 | 7 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:compassion | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:crocodile | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:crow-or-owl | 21 | 21 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:cuckoo | 8 | 8 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:dance | 6 | 6 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:darkness-or-day | 14 | 14 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:daughter | 8 | 8 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:desire | 18 | 18 | 100 % | 0 | 100 % | 0 | 3 |  |
| syn:dog-or-jackal | 20 | 20 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:earth | 41 | 41 | 100 % | 0 | 100 % | 0 | 5 |  |
| syn:epic-hero | 25 | 25 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:face | 7 | 7 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:fire | 41 | 41 | 100 % | 0 | 100 % | 0 | 6 |  |
| syn:garuda | 12 | 12 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:ghee | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:gift | 17 | 17 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:girl | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:god | 30 | 30 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:gold | 21 | 21 | 100 % | 0 | 100 % | 0 | 4 |  |
| syn:hand-or-foot | 8 | 8 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:heaven-or-hell | 23 | 23 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:hunter | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:iron | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:kubera-or-varuna | 26 | 26 | 100 % | 0 | 100 % | 0 | 3 |  |
| syn:leaf-or-flower | 11 | 11 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:liberation | 8 | 8 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:lightning-or-thunderbolt | 21 | 21 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:marriage | 7 | 7 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:milk-or-honey | 9 | 9 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:mind | 23 | 23 | 100 % | 0 | 100 % | 0 | 3 |  |
| syn:minister-or-envoy | 6 | 6 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:monkey | 17 | 17 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:pride | 8 | 8 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:rahu | 5 | 5 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:ray-or-light | 33 | 33 | 100 % | 0 | 100 % | 0 | 6 |  |
| syn:river | 21 | 21 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:shame | 5 | 5 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:sin-or-merit | 18 | 18 | 100 % | 0 | 100 % | 0 | 4 |  |
| syn:snake | 37 | 37 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:sound | 22 | 22 | 100 % | 0 | 100 % | 0 | 3 |  |
| syn:stone-or-gem | 9 | 9 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:strength | 14 | 14 | 100 % | 0 | 100 % | 0 | 2 |  |
| syn:swan | 7 | 7 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:sword | 11 | 11 | 100 % | 0 | 100 % | 0 | 1 |  |
| syn:tree | 18 | 18 | 100 % | 0 | 100 % | 0 | 7 |  |
| syn:war | 35 | 35 | 100 % | 0 | 100 % | 0 | 5 |  |
| syn:water | 32 | 32 | 100 % | 0 | 100 % | 0 | 3 |  |
| syn:wealth | 17 | 17 | 100 % | 0 | 100 % | 0 | 5 |  |
| syn:white | 14 | 14 | 100 % | 0 | 100 % | 0 | 0 |  |
| syn:wife-or-husband | 19 | 19 | 100 % | 0 | 100 % | 0 | 4 |  |
| syn:wind | 21 | 21 | 100 % | 0 | 100 % | 0 | 4 |  |
| syn:woman | 21 | 21 | 100 % | 0 | 100 % | 0 | 2 |  |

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
