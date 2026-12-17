# Game id claimed by the Krillion-adaptation build (15 Dec 2026)

Built as a self-contained game folder following AGENTS.md, docs/GAME_CONTRACT.md and docs/SANSKRIT_ACCURACY.md.
v2 made small, guarded platform edits (single-game builds, an opt-in `titleScreen` manifest field, lazy audio,
UTF-8 bundles): each is listed with its reason in `PLATFORM-BUG-from-shabda-sagara-qa.md` §6–§8 (v3 adds an opt-in `ownShare`
manifest field and a clipboard / copy-command fallback in `@sdk share()`).

| Id | Title | What it is |
|---|---|---|
| `shabda-sagara` | शब्दसागरः · Śabdasāgaraḥ — Ocean of Words | A daily dive after *Krillion*: seven one-sentence prompts ("Name a word for water", "Name a tree", "Name a character of the Rāmāyaṇa", "Name a word ending in -त्वम्", "Name a verb of motion"), one typed Sanskrit word each (on-screen akṣara keyboard with swipe typing, or Roman letters), and the rarer the accepted answer the deeper it sinks the diver (six tiers, 10–100 points; depth in yojanas through the seven lower worlds). v3: 256 kośa prompts in five kinds (45 of them epic and tradition cards, one in every daily) and 293 filter cards ("Name a tree starting with प", at most one a day), plus the v1 grammar families as a pack; answers from the platform packs (head) and a game-local kośa pack of 21,524 verified words (Amarakośa, Monier-Williams, Apte, Śabdakalpadruma, Vācaspatyam, DCS — see `src/games/shabda-sagara/kosha/README.md`). A near-miss is never corrected silently: the game asks "Did you mean …?" and a yes counts one tier lower. |

Standalone build: `SAMSKURU_GAME=shabda-sagara node tools/vercel-build.mjs` (opens straight into the game).

Gate: `node tools/check.mjs --e2e --game=shabda-sagara` — registry, typecheck, unit (203 tests), contract, e2e (22 browser tests) all pass (16 Dec 2026, v3).

Status: `beta` — no human Sanskrit reviewer has signed `src/games/shabda-sagara/REVIEW.md` yet.

Not to be confused with `varna-gola`, which is the platform's take on the 1988 ball game *Crillion*.

Platform findings from this build: `PLATFORM-BUG-from-shabda-sagara-qa.md`. The generated games table in the top-level `README.md` and `STATUS.md` were not edited.
