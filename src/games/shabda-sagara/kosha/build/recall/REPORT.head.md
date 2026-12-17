# Recall audit of the daily cards (stream B, v4)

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

