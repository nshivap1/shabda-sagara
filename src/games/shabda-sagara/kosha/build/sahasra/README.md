# The sahasranāmas (round 14, 18 Dec)

The owner asked for "the sahasra naama of common gods" and chose that every name counts on its god's card.

| file | what |
|---|---|
| `extract.js` | run in a browser page on sanskritdocuments.org (the workspace has no network): aligns each nāmāvalī (the names in the dative with नमः) with its stotra (the hymn, the names in the nominative) and keeps a name only where both documents agree |
| `vishnu.names.txt` | the Viṣṇusahasranāma (Mahābhārata 13.135): `vishnaam.itx` (sha256 00f61971…) against `vsahasranew.itx` (38def221…); 927 names, sha256 bec04324… (two names removed after the second pass of `extract.js`, 255 and 274: the nāmāvalī's सिद्धिसाधाय and प्रकाशाय are typos for सिद्धिसाधनाय and प्रकाशनाय, which the stotra has) |
| `lalita.names.txt` | the Lalitāsahasranāma (Brahmāṇḍapurāṇa, Lalitopākhyāna): `lalitaa1000.itx` (63af631a…) against `lalita.itx` (1baf7f36…); 925 names, sha256 61394f22… |
| `make.py` | reads the two lists and the DCS text of MBh 13.17 (the Śivasahasranāma: every nominative singular from "sthiraḥ sthāṇuḥ" to "śrīmāñ śrīvardhano jagat"), applies the game's rules and writes `../curated/sahasra-names.json` and `$KOSHA_WORK/tmp/sahasra_report.json` |

Each list line is `<name number> <nominative in SLP1>`. The files of sanskritdocuments.org are "for personal study and
research" and are not copied here: the traditional names are, with their numbers and the files' hashes as the citation.

Checks: the Viṣṇu list agrees with the DCS text of 13.135 for 306 of the 319 names the DCS holds (the DCS text has 74
verses of the chapter; the rest of the differences are critical-edition readings, स्वयम्भुः for स्वयम्भूः). The Sanskrit
review of the round is `/home/claude/reviews/review-r14-sanskrit.md`.

Rebuild: `python3 -I build/sahasra/make.py`, then the kośa steps from `03b_wordlist.py` (the curated answer files feed the
platform's akṣara split) and `04_aksharas.mts` to the gates.
