# Names from the texts (round 11, 17 Dec)

The owner decided that a person's names may come from the epics and purāṇas themselves. These scripts find
"son / daughter of X" names in the DCS CoNLL-U texts and write `../curated/epic-names.json` (same contract as
recall-accept.json; 05_catalog.py and gates.mts R9 read it).

1. `python3 config.py`: the parents of each person (from the parent's own card and explicit names) -> parents.json.
2. `python3 scan.py`: Mahābhārata, Rāmāyaṇa, Harivaṃśa, 15 purāṇas, Bhāratamañjarī, Kirātārjunīya, Kumārasaṃbhava,
   Buddhacarita, Saundarānanda, Lalitavistara (`.conllu` files only). A name counts when it is a whole compound: parent
   + kin head (putra, suta, tanaya, ātmaja, nandana, sūnu, ja, …), nothing else inside the compound. -> occ.jsonl
3. `python3 agg.py`, `python3 decide.py`: each name with the person its context names (characters' names within four
   sentences). `python3 show.py <stem>,<stem> [n]` prints passages.
4. `python3 final.py`: the hand decisions (card by card, with the passages read) -> epic-names.draft.json, copied to
   ../curated/epic-names.json without the draft-only fields. It compares against the catalogue before the round
   (`before/`), so a name already on a card is not repeated.

Paths are absolute (`/home/claude/kin2`, `$KOSHA_WORK/src/dcs`), like the other build scripts. The Sanskrit review of
every entry: `/home/claude/notes/review-sa-epic-names.md`.
