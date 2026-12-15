# संस्कुरु · Samskuru

Samskuru is one installable web app (a PWA) that hosts many small Sanskrit learning games on a
shared platform: a game SDK, a design system, a Sanskrit engine, verified content packs and a test
harness. Each game is a self-contained folder, so many people and coding agents can add games in
parallel without touching each other's work or a central list.

The idea comes from the project's founding deck: most learners meet Sanskrit in a weekly class and
then do not use it until the next one. Samskuru fills that gap with **daily, lightweight, engaging
practice** — two-minute quick hits, a streak worth keeping, results you can share without spoilers,
and variable rewards (stars, personal bests, unlocks, a new daily puzzle) — so that what was taught
on Sunday is used on Monday. Two rules outrank everything else: the Sanskrit must be correct, and
nothing half-built ships. Both are spelled out in [AGENTS.md](AGENTS.md).

## Screenshots

<!-- SCREENSHOTS: replace this block with images once the first release is cut.
     Generate them with:  node tools/screenshot.mjs "#/learn?e2e=1" docs/screenshots/learn.png -->

| Learn (path, streak, daily puzzles) | A game in play | Result and share card |
|---|---|---|
| _placeholder_ | _placeholder_ | _placeholder_ |

## Quick start

Requires Node 22.6 or newer.

```bash
npm install        # once
npm run dev        # http://127.0.0.1:5173 — rebuilds on save, refresh the page
npm run check      # the gate: registry · types · content · unit · contract · build
```

Add `-- --e2e` to `npm run check` to include the browser tests (first run:
`npx playwright install chromium`). To work on one game in isolation use
`npm run check -- --e2e --game=<id>`. All commands are listed in [AGENTS.md](AGENTS.md#commands).

## Repository map

| Path | What lives there | Owner doc |
|---|---|---|
| `src/sanskrit` | Deterministic Sanskrit engine: transliteration, akṣara segmentation, sandhi, metre, numbers | [src/sanskrit/README.md](src/sanskrit/README.md) |
| `src/content` | Verified content packs, imported as `@content/<pack>`: `shabda`, `dhatu`, `vocab`, `sentences`, `sandhi`, `samasa`, `subhashita` — each with provenance, a `README.md` and a `REVIEW.md`. `npm run validate` prints the content report | [docs/SANSKRIT_ACCURACY.md](docs/SANSKRIT_ACCURACY.md) |
| `src/sdk` | The game contract, seeded RNG, quiz engine, progress (XP, streak, mastery), storage, share | [docs/GAME_CONTRACT.md](docs/GAME_CONTRACT.md) |
| `src/ui` | Design system: tokens, components, hooks, `<QuizRunner>`, the akṣara keyboard | [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) |
| `src/games/<id>` | One folder per game: manifest, pure logic, tests, component, browser test, PRD | [AGENTS.md](AGENTS.md) |
| `src/app` | The shell: routing, catalogue, learning path, profile, game host, result screen | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) |
| `labs` | Experiments, hidden unless Labs is switched on | [labs/README.md](labs/README.md) |
| `tests` | Repo-wide contract tests and the browser-test harness | [docs/TESTING.md](docs/TESTING.md) |
| `tools` | Zero-config scripts: build, dev server, test runner, scaffolder, gate, screenshots | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#build-pipeline) |
| `docs` | Contract, architecture, decisions (`docs/adr`), PRDs (`docs/prd`), research | this table |
| `public` | Static files: HTML template, web manifest, service worker template, fonts, icons | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#pwa-and-service-worker) |

## Where to go next

- **Build or change a game** → [AGENTS.md](AGENTS.md), then [docs/GAME_CONTRACT.md](docs/GAME_CONTRACT.md).
- **Contribute in any other way** (PRD, content, Sanskrit review, bug report) → [CONTRIBUTING.md](CONTRIBUTING.md).
- **Understand the platform** → [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and the decision records in [docs/adr](docs/adr/0001-react-typescript-esbuild.md).
- **Use the UI kit** → [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md).
- **Write tests** → [docs/TESTING.md](docs/TESTING.md).
- **See what is planned** → [docs/ROADMAP.md](docs/ROADMAP.md) for the platform and the PRD index [docs/prd/README.md](docs/prd/README.md) for games.
- **Know what "verified Sanskrit" means here** → [docs/SANSKRIT_ACCURACY.md](docs/SANSKRIT_ACCURACY.md).

## Games

<!-- GAMES-TABLE -->
3 games

| Id | Game | Kind | Skills | Levels | Modes | Status |
|---|---|---|---|---|---|---|
| [`akshara-paricaya`](src/games/akshara-paricaya/PRD.md) | अक्षरपरिचयः · Meet the letters | lesson | akshara | L0 | practice | stable |
| [`shabda-sagara`](src/games/shabda-sagara/PRD.md) | शब्दसागरः · Ocean of Words | daily | shabdakosha, vibhakti, kriyapada, krdanta, sankhya, samasa | L1 L2 L3 L4 L5 | daily, endless, practice | beta |
| [`smrti-yugala`](src/games/smrti-yugala/PRD.md) | स्मृतियुगलम् · Memory pairs | puzzle | akshara | L0 | practice, daily | stable |
<!-- /GAMES-TABLE -->

## Licence

- **Code:** to be chosen by the maintainers. **TODO** — until a `LICENSE` file is added, no licence
  is granted beyond what the law allows by default; do not assume the code is open source.
- **Fonts:** Noto Sans Devanagari and Tiro Devanagari Sanskrit are distributed under the SIL Open
  Font License 1.1. The licence texts ship next to the font files:
  [OFL-NotoSansDevanagari.txt](public/fonts/OFL-NotoSansDevanagari.txt),
  [OFL-TiroDevanagariSanskrit.txt](public/fonts/OFL-TiroDevanagariSanskrit.txt).
- **Content:** every content pack under `src/content` lists its own sources, and each item carries
  its provenance; see the pack's `README.md` / `REVIEW.md` and
  [docs/SANSKRIT_ACCURACY.md](docs/SANSKRIT_ACCURACY.md). Third-party material is used only under
  the terms stated there.
