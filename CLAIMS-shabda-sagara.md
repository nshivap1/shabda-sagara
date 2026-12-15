# Game id claimed by the Krillion-adaptation build (15 Dec 2026)

Built as a self-contained game folder following AGENTS.md, docs/GAME_CONTRACT.md and docs/SANSKRIT_ACCURACY.md.
Platform folders are not touched.

| Id | Title | What it is |
|---|---|---|
| `shabda-sagara` | शब्दसागरः · Śabdasāgaraḥ — Ocean of Words | A daily dive after *Krillion*: seven open prompts, one typed Sanskrit word each, and the rarer the accepted answer the deeper it sinks the diver (six tiers, 10–100 points; depth in yojanas through the seven lower worlds). A near-miss is never corrected silently: the game asks "Did you mean …?" and a yes counts one tier lower. All answers come from the vocab, shabda, dhatu and samasa packs and the number engine (the sentences, subhashita and sandhi packs are read only to recognise a typed word as a word); game-local Sanskrit (title, six tier names, eight zone names, three suffix names) is listed in the game's `REVIEW.md`. |

Standalone build: `SAMSKURU_GAME=shabda-sagara node tools/vercel-build.mjs` (opens straight into the game).

Gate: `node tools/check.mjs --e2e --game=shabda-sagara` — registry, typecheck, unit (106 tests), contract, e2e (10 browser tests) all pass.

Status: `beta` — no human Sanskrit reviewer has signed `src/games/shabda-sagara/REVIEW.md` yet.

Not to be confused with `varna-gola`, which is the platform's take on the 1988 ball game *Crillion*.

Platform findings from this build: `PLATFORM-BUG-from-shabda-sagara-qa.md`. The generated games table in the top-level `README.md` and `STATUS.md` were not edited.
