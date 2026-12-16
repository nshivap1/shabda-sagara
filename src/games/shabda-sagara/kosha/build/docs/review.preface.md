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
- `kind:celestial-being` still has named individuals where the source gives no sign that the word is a name (ताम्रकर्णी, a female elephant of a quarter). The proper-name rules removed {{NAMES_REMOVED}} such rows (§H); it cannot be complete.
- गलति is not accepted as a verb of eating although the Dhātupāṭha gives that sense first; पीयते is accepted as a verb of drinking (पीङ् पाने). Both would matter only if `verb:eating` is shipped.

## Decisions that a reviewer may want to overturn

- **Avatāras and epic heroes are not in `lore:deity`.** Rāma, Kṛṣṇa, Hanumān, Garuḍa and Śeṣa have their own prompts; the deity prompt opens with शिवः, विष्णुः, गणेशः, लक्ष्मीः, सरस्वती, इन्द्रः, अग्निः, सूर्यः.
- **A platform word is a head only where it is the same item.** कर्णः "ear" is a head of `kind:body-part`; in the Mahābhārata prompt कर्णः is the hero, a reviewed-familiar word with no headId. वनम् is a deep answer of `syn:water`, not a head.
- **Many-meaninged words are deep in class prompts.** A word with four or more Amarakośa meanings (हरिः) sits at rarity 800+ in every `kind` prompt, whichever row put it there.
- **The genus word is an answer of its class** where the platform or the reviewed list has it (वृक्षः in `kind:tree`, भूषणम् in `kind:ornament`), but कुसुमम् is only a deep answer of the flower prompt.
- **Time adverbs are answers of `kind:time`** (अद्य, श्वः, प्रातः; gender `x`), because learners give them.
