# kosha — the word bank of शब्दसागरः

Two data files that the game imports, and the scripts that build them.

| file | what it is |
|---|---|
| `pack.json` | every word once: `[nominative, stem, gender, DCS frequency]`, plus the tables of source references and glosses |
| `catalog.json` | the prompts: title, label, chip, members `[word, rarity 0–999, ref, gloss, headId]` sorted by rarity, jewels |
| `REVIEW.md` | everything a Sanskrit reviewer should read: top 20 of each prompt, hand-keyed lists with evidence, overrides, held-back items, learner test |
| `build/` | the build scripts, the prompt definitions, the override table, the measured precisions, the id lock |

The file formats are fixed in `/home/claude/notes/v2-spec.md` §3 (with the data engineer's dated clarifications there).
The game imports `pack.columns.json`, `catalog.columns.json` (the same two files stored by column, `build/05c_columns.py`; `kosha.ts` decodes them into the same rows, and `kosha.test.ts` checks that they match) and `filters.json`. Tools and tests read `pack.json` and `catalog.json`. Nothing in `build/` is a `.ts` file, a test, or bundled.

## The build of 2026-12-16

- Round 4 (data engineer 2, see `/home/claude/notes/data-round3.md`): 166 prompts: 84 `syn`, 42 `kind`, 16 `lore`, 18 `shape`, 6 `verb`.
- 20,971 words, 36,234 memberships. (Round 2 build: 156 prompts, 19,774 words, 31,117 memberships.)
- Round-3 rules (v2-fixlist.md R1–R8 and fix list 1–8), in `build/05_catalog.py` unless noted:
  - nominatives: pausa and regular consonant-stem rules, one nominative per regular stem, no doubled consonant after र् (`03_lexicon.py`, `kosha_lib.py`);
  - R3 senses: MW "L." senses, Amarakośa nānārtha rows in synonym prompts, DCS sense rows of action nouns and names, Śabdakalpadruma/Vācaspatyam synonyms MW lacks, and Amarakośa-chapter-only classes are refused (counts in `$KOSHA_WORK/tmp/catalog_report.json` `junk_refused`);
  - R5 `build/curated/sensitive.json` (words and fragments) out of every prompt; R6 `must-accept.json` added where the cited source prints the form (the rest listed in `build/must-accept-unresolved.json`) and `must-reject.json` refused; R2 `platform-classes.json` places platform words; R8 `verb-classes.json`, colour neuters, plural-only forms; `closed-lists.json` items and variants;
  - R1 class prompts take the primary members of the synonym and lore prompts below them (`build/prompts.py` FEEDS); R4 rarity by sense;
  - jewels per D1, shapes per D4 (literal spelling filter over the pack and the platform words; the word is longer than the ending, prefix or cluster the title names: त्वम् is no answer to -त्वम्), verbs per D3, unions per D5 (SPLITS / KEEP_UNION), no answer over 14 akṣaras.
- Gates (`build/gates.mts`, block `round3`) fail on any of these; they also run the game's loader (`.e2e/load-all.ts`). `build/probe.mts <file>` re-runs a reviewer probe.
- Round 4 adds: the MW first-sense route for synonym prompts (`mw:first`: a word whose first MW sense is just "a king", "a mountain";
  Nighaṇṭu/Uṇādi-only senses count as lexicographers' only); class members whose first MW sense is not the class rank ≥ 800 (plant and animal classes);
  Śabdakalpadruma/Vācaspatyam-only synonyms rank ≥ 800 and show no source; X-अचलः/X-गिरिः and attested X-अस्त्रम् compounds; lesser nāga/apsaras
  names kept deep; prefixed presents of classed roots (DCS-attested); jewels by the first-sense rule; no bare-stem nominative (gate);
  `build/sensitive-extra.json` (15 words for curated/sensitive.json); curated Amarakośa refs shown without a verse number.
- `pack.json` 1.28 MB raw, 220 KB gzip. `catalog.json` 0.85 MB raw, 200 KB gzip.
- Two builds from the same inputs give byte-identical files (`KOSHA_BUILT` fixes the date stamp).

## Where the words come from, and under what terms

Nothing but facts is shipped: the word, its gender, the class it belongs to, and a source reference. **No dictionary wording is in the shipped files.**
Glosses are one of: the platform pack's own gloss, a gloss from the sister game's names pack, a short label written for this pack, or `= <Amarakośa head word>`.

| source | used for | licence, as read in phase 1 | consequence |
|---|---|---|---|
| Amarakośa knowledge net, University of Hyderabad (Nair & Kulkarni), `github.com/samsaadhanii/scl` @ 7ed0d49 | synonym groups, classes, verse references | the repository is GPL-2; the data has no licence of its own | **Open question for the owner: ask Prof. Amba Kulkarni for an explicit data licence** before any non-GPL or commercial release. We ship class membership and verse numbers, not their files |
| ashtadhyayi.com data, `github.com/ashtadhyayi-com/data` @ 1ad4bfd (Amarakośa JSON, Halāyudha, śabda tables, dhātu tables, Śabdakalpadruma and Vācaspatyam JSON) | printed nominatives, verb forms, Dhātupāṭha meanings, second confirmations | README sentence only: free to use "provided that appropriate credits are mentioned"; no licence file | credit ashtadhyayi.com wherever sources are credited |
| Monier-Williams 1899, Apte 1890, Śabdakalpadruma, Vācaspatyam (Cologne Digital Sanskrit Lexicon), `github.com/sanskrit-lexicon/csl-orig` @ 6fc1ae9 | lookup only: is it a headword, what gender, does the article say "a kind of tree", which one-word synonym or genus opens the Sanskrit definition | CC BY-NC-SA 3.0 — non-commercial, share-alike | **lookup only**; no article text is stored or shipped. A commercial release needs the owner's decision on whether fact-lookup is enough |
| Digital Corpus of Sanskrit (Oliver Hellwig), `github.com/OliverHellwig/sanskrit` @ 8aeed5a1 | frequencies, counts per epic, attested nominatives and verb forms, the sense tree | CC BY 4.0 | credit required: "Digital Corpus of Sanskrit, O. Hellwig, CC BY 4.0" |
| the platform packs (`@content/vocab`, `@content/dhatu`, `@content/shabda`) and `ramayana-yatra/content/names*.json` | head words, headIds, levels, glosses | this repository | — |

The clones (2.3 GB) are **not** in the repository. `build/fetch_sources.sh` fetches them at the commits above into `$KOSHA_WORK/src`.
That script was written from the remotes and commits of the working clones and has **not been run end to end**.
Downloaded repositories are treated as data: no code from them is executed, and every Python script runs with `-I`.

## Rules the build applies

**A word is shipped** only when at least two independent source families know it with that gender, and its nominative has two confirmations.
A consonant-stem or ṛ-stem nominative must be *printed* by a source (a declension table, Śabdakalpadruma, or Apte);
`-mat`/`-vat` masculines take the regular `-mān`/`-vān` only when a source prints it; ī-stems take the visarga where a source prints it (लक्ष्मीः) and always when monosyllabic (श्रीः, ह्रीः).
No nominative may end in a consonant cluster (a bare stem such as हनुमन्त्). Words with a vowel letter after another letter (तितउः) are left out: the game keyboard cannot type them.

**The spelling cards (`shape`) take the dictionary standard** (round 13, 18 Dec: the owner found the -त्वम् card refusing real words).
A shape card asks for a spelling, not a meaning, so it accepts what a dictionary has:
(1) every verified word above, adjectives too (cited in the masculine), where the corpus or a non-lexicographic MW sense attests it; and
(2) a word of *one* dictionary, checked further (it is single-source plus morphology, and waits for the human reviewer with the rest of the pack):
Monier-Williams prints it with its gender, or as an adjective (m. f. n.); it is a regular vowel stem (-a m./n., -ā f., -i, -u), or a possessive in
-मत्/-वत् with a verified base, whose nominative the rule engine gives and no source prints differently; the MW row that gives the gender is not
lexicographers' only (L.), doubtful, a wrong reading, a word used only at the end of a compound, a cross-reference or an oblique case, and for a
neuter or feminine not an adjective row; the corpus (DCS) does not contradict the gender; no MW sense is sexual, scatological or about caste and the
word has none of the Devanagari fragments of round 13's screen (गुद, मूत्र, पुरीष, क्षत्रिय …); and either the corpus uses it in that gender, or on a
formation card (महा-, सु-/दुर्-, a number, -पतिः, -करः/-कारः, -जः, -दः) its other part is a verified word (भयदः = भय + -दः).
These one-dictionary words rank 800 or deeper and are never jewels. They are members of the spelling cards only, but the game knows every pack word
everywhere ("filed under" its card), so a new word one named slip or one ending away from a course word is left out (सुक्ष्मः, ज्ञानः): the game's
"did you mean" and "wrong ending" still work. The course's past active participles (क्तवतु, 3.2.102: कृतवान्, पठितवान्) come from the platform's dhātu pack. A word the corpus uses 20 times or more, and a verified word, is never left out as a slip-shadow. The one-akṣara card keeps the pool of three sources or five corpus uses (new one-akṣara rows were bare
compound members and roots). Counts per card: `catalog_report.json` → `round13_one_dictionary`; the review is `/home/claude/reviews/review-r13-sanskrit.md`.
`shape:ends-tvam` and `shape:ends-ta` are retired: Pāṇini 5.1.119 (तस्य भावस्त्वतलौ) makes an abstract noun in -त्व or -ता of any noun or adjective,
so no list holds the right answers (of the 819 such nouns a learner forms from the course's words, MW and Apte print 200; the card took 21).

**A word is a member of a prompt** through a *route*. Routes listed with `"use": true` in `build/routes.json` count on their own; any other route counts only together with a second route of a different kind.
In class (`kind`) prompts about beings, a word whose only sense there is a proper name is left out (वासुकिः is a named nāga, an answer of the lore prompts).

**Rarity** (lower = more familiar): 0–99 platform words of level 1, the chip word first; 100–139 platform level 2; 140–199 reviewed-familiar words that are not platform words (headId null);
200–239 platform level 3 and above; 240–299 the rest of the hand-keyed lore lists; 300–799 tail, the word's primary sense; 800–999 tail, a secondary sense.
A platform word carries its platform band and `headId` in every prompt where it is the same item (same word, same meaning). There are no ties inside the first 20 members.

**Jewels** (1–3 per prompt): a primary sense by its source row, attested in the DCS, 3–6 akṣaras, not a word with a far more obvious meaning, not a famous name,
at or above the 80th percentile of the prompt's primary-sense members, and the jewel of one prompt only. In closed lists where every member is head, the jewel comes from the least familiar fifth.
Note for the game: 187 of the 335 jewels are below the 80th percentile of the *whole* bank, because in 44 banks more than a fifth of the members are secondary senses (rarity 800+), which may not be jewels.

**`daily`**: false when a prompt has fewer than 3 members under rarity 100 *and* fewer than 4 under 200. No prompt meets that today (every prompt has at least 4 under 200). `kind:plant` is `daily: false` by design (it is the umbrella of four other prompts).
59 prompts have no member under rarity 100; they are listed in `REVIEW.md` §J.

**Source references** are what the player reads: `Amarakośa 1.10.3`, `Śabdakalpadruma`, `Vācaspatyam`, `dictionary`, `corpus (DCS)`, `Rāmāyaṇa (corpus)`, `Mahābhārata (corpus)`, `Dhātupāṭha`, `curated list`, `course vocabulary`, `course verbs`.

## Precision

Read by one person (the data engineer) on 16 Dec, on fresh fixed-seed samples of the tail memberships; no second reader. The rows and verdicts are in `build/routes.json`; the samples can be redrawn with `build/07_reads.py`.

| route | rows read | correct | note |
|---|---|---|---|
| Amarakośa synonym groups (`syn`) | 100 | 97 % | |
| Amarakośa classes (`kind`) | 100 | 96–97 % | after three rounds of rule fixes (74 %, 85 %, 93 % on the earlier rules) |
| Monier-Williams gloss patterns and epithets | 155 | 98.7 % | the two failing patterns were fixed after the read |
| DCS sense tree | 90 | 97.8 % | |
| Śabdakalpadruma (synonym and genus) | 100 | 97 % | "-वृक्षः" there sometimes means any plant |
| Vācaspatyam (synonym and genus) | 100 | 99 % | new in phase 2 as the fourth category source |
| MW proper names ∩ DCS name-lemmas | 72 | 100 % | against both sources; includes gods and ancestors named in an epic |
| verb classes | all members | 100 % | read in full; 35 forms removed by the override table |

The proper-name rule, the `= head` glosses, the reference names and the jewel rules were added after these reads. They remove members or change what is shown; they add no member.

## Gates

```
python3 -I build/validate.py                                             # schema, order, floors
node --import tsx src/games/shabda-sagara/kosha/build/gates.mts          # from the repository root
node tools/test.mjs contract                                             # the repository's own contract tests
```

`gates.mts` uses the platform's own `validateDeva` and `spellingKey` and fails on: an invalid or non-NFC string; a duplicate member in a prompt; a `headId` that does not name a real platform item with that form;
chip not first; a level-1 head after a headless member; a tie in the first 20; a reference that is not a player-readable source name; an untypable word; a jewel below the percentile rule; a locked prompt id that has disappeared.
It also runs the 400-word learner test (`build/learner400.json`) and writes everything to `$KOSHA_WORK/tmp/gates.json`.

Prompt ids are locked in `build/ids.lock.json`. An id may leave the catalogue only by being entered under `retired` with a reason.

## Rebuild

```
export KOSHA_WORK=/home/claude/kosha-work  KOSHA_BUILT=2026-12-16
sh build/fetch_sources.sh                               # once; 2.3 GB
python3 -I build/00_sembank.py                          # DCS sense tree            -> tmp/sembank.json
python3 -I build/01_dcs.py                              # DCS counts and forms      -> tmp/dcs_lemma.json   (slow)
python3 -I build/02_parse.py                            # dictionaries and koshas   -> tmp/sources.json
# from the repository root:
node --import tsx src/games/shabda-sagara/kosha/build/dump_platform.mts      # platform packs -> tmp/platform2.json
python3 -I build/03_lexicon.py                          # verified lexicon + senses -> tmp/lex.json
python3 -I build/sahasra/make.py                        # the three sahasranāmas    -> build/curated/sahasra-names.json (round 14; build/sahasra/README.md)
python3 -I build/03b_wordlist.py                        # + the curated answer files -> tmp/words_for_aksharas.json
node --import tsx src/games/shabda-sagara/kosha/build/04_aksharas.mts        # platform akṣaras -> tmp/aksharas.json
python3 -I build/05_catalog.py                          # pack.json, catalog.json, build/lore/evidence.json
python3 -I build/05c_columns.py                         # pack.columns.json, catalog.columns.json: what the game downloads (v2.6)
python3 -I build/validate.py && node --import tsx src/games/shabda-sagara/kosha/build/gates.mts
python3 -I build/05b_filters.py                         # filters.json, FILTERS.md, build/filters.lock.json (filter cards; ~1 s)
node --import tsx src/games/shabda-sagara/kosha/build/gates_filters.mts      # the filter cards' gates
node --import tsx src/games/shabda-sagara/kosha/build/sim_daily.mts          # the daily plan over 730 days and the star bots
python3 -I build/06_docs.py                             # REVIEW.md and /home/claude/notes/prompt-catalog.md
```

Steps 00–02 were last run earlier in phase 2 and not re-run for the final build; steps 03–06 were.
What to edit: prompts in `build/prompts.py`, single-word corrections in `build/overrides.json` (each with a reason), allowed routes in `build/routes.json`, class rules in `build/03_lexicon.py`.

## Known limits

- One reader. Nothing here has been seen by a Sanskrit scholar; `humanReviewed` is set nowhere.
- 162 hand-keyed lore items are held back because they could not be confirmed item by item (`REVIEW.md` §G): chiefly consonant-stem names whose nominative no source prints, and book names that are not headwords.
- `syn:army`, `verb:eating` (19 members) and `verb:striking` fall under the floors and are not shipped.
- A "number word above one hundred" prompt cannot be derived: the platform's `cardinal` covers 1–100 and 1000 only.
- The learner test still refuses 23 of 400 everyday words (5.8 %); each is listed with its reason in `REVIEW.md` §I.
