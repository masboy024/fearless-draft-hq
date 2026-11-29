# AI Showcase — How Fearless Draft HQ Was Built with Junie

*This document is the project's entry for the "Best AI-Powered Workflow Story" bonus prize. It describes, honestly and specifically, how **Junie** (the JetBrains AI coding agent) was used to build Fearless Draft HQ. Every claim below is backed by artifacts committed in this repository or by the session records referenced.*

## TL;DR

Fearless Draft HQ was built in **three dedicated Junie CLI sessions**, each with a single clear engineering goal, spaced at least five minutes apart to respect Junie's authentication rate limits. Junie wrote the application scaffold, the Fearless draft engine, the GRID data-ingest pipeline, and the tendencies analytics. A human-supervised verification pass then independently re-ran every test, cross-checked the DOM wiring, and replayed a full best-of-five simulation before any of it was accepted. The committed [`.junie/`](.junie/) folder — including the project guidelines Junie itself authored in session 2 — is the in-repo evidence of this workflow.

## The workflow, session by session

### Session 1 — Scaffold (`session-261129-220041-124e`, ~3 min, exit 0)

**Prompt goal:** create the static web app skeleton.

Junie produced:

- `package.json`, `index.html` (series setup bar, champion grid, draft board, sidebar with Fearless Locked / Pool / Tendencies panels)
- `styles.css` — dark theme with slot states (empty / filled / locked)
- A first `src/app.js` (placeholder champion rendering + search filter)
- `.gitignore`, `LICENSE` (MIT), and the first `README.md`

Verified afterwards with `node --check src/app.js`.

### Session 2 — Fearless draft engine (`session-261129-220914-1ncu`, ~5 min, exit 0)

**Prompt goal:** implement the real draft logic and wire the UI to it.

Junie produced:

- `src/draftEngine.js` — a pure, DOM-free state machine: the standard 20-step draft order (Ban 1 ×6 → Pick 1 ×6 → Ban 2 ×4 → Pick 2 ×4), per-game side swaps, strict action validation (a champion that is Fearless-locked, already used this game, or outside the pool throws), series completion at 3 wins or 5 games, and the Fearless lock rule (all 10 picks of a finished game lock for the rest of the series, shrinking the available pool from 173 to 133 by game 5).
- `src/champions.js` — the 173-champion roster from Riot Data Dragon 16.23.1, fetched by Junie during the session.
- `.junie/guidelines.md` — Junie created the project's own guidelines file (vanilla stack only, engine must stay pure and tested, GRID data must never be committed), which is committed in this repo as workflow evidence.
- A full rewiring of `src/app.js`: tile states (available / picked / banned / fearless), phase banner, Fearless Locked chips, pool counter, winner buttons.
- `tests/draftEngine.test.mjs` — 8 tests, including a full 5-game series simulation (50 unique picks, pool 173 → 133, 3–2 finish).

### Session 3 — GRID ingest + tendencies (`session-261129-222006-1h65`, ~7 min, exit 0)

**Prompt goal:** turn the official GRID starter dataset into opponent scouting analytics.

Junie produced:

- `tools/ingest_grid.py` — a streaming Python pipeline that reads the compressed `.jsonl.zst` event feeds, tracks game numbers per feed (including feed rollbacks and restarts), and aggregates per-team and per-champion pick/ban statistics into `data/tendencies.json`.
- `src/tendencies.js` — team summaries (win rate, pick/ban shares), champion meta (win rate when picked, presence), and `insightCards`: 2–3 coach-style insight cards that **always carry their sample size** and are suppressed when the evidence is too thin (e.g. the first-pick card only appears at ≥35% share over ≥5 games).
- `src/sampleData.js` — a clearly labeled illustrative fallback dataset, used only when no ingest output exists, so the app never silently presents invented numbers as real.
- The tendencies panel wiring (team selector sorted by games played, record, top picks / bans / bans-against / first picks, insight cards, meta snapshot) and `tests/tendencies.test.mjs` — 11 more tests.

## Verification: the human side of the workflow

Junie's output was never accepted on its own word. After the three sessions, an independent verification pass:

- Re-ran the full suite: **`npm test` → 19/19 pass** (8 engine + 11 tendencies), plus `node --check` on every JS file and `py_compile` on the ingest script.
- Ran the **full ingest: 745 series, 1,739 games in ~77 seconds** → 54 teams, 157 champions. Spot-checked Cloud9 Kia: 142 games, 90 wins (63.4%), top pick Corki (24), most-banned-against Ziggs (43) — matching the panel output.
- Served the app locally and confirmed all 9 assets load (HTTP 200).
- Replayed a **full best-of-5 simulation** against the real modules: no errors, zero repeated picks across the series, pool shrinking 173 → 163 → 153 per game.
- Cross-checked the DOM contract: all 15 `getElementById` ids and 4 class selectors used by `src/app.js` exist in `index.html`.
- Audited data-license compliance: `git ls-files` contains **no GRID data files or extracts** — the dataset and its aggregates stay local (gitignored); only code is committed.

## What the app does (the product Junie built)

- **Fearless Draft board** — simulate a full Bo5 draft with the real 20-step order; every click is validated by the engine, Fearless locks accumulate between games, sides swap each game, and the live pool counter shows the shrinking champion pool (173 → 133 by game 5).
- **Opponent tendencies panel** — pick/ban tendencies per team from the real GRID dataset (745 series / 1,739 games), with win rates, first-pick tendencies, bans targeted at the team, a global meta snapshot, and insight cards that quote their sample size.
- **Zero dependencies, zero build step** — vanilla HTML/CSS/ES modules; open `index.html` via any static server and it runs.

## Why this workflow worked

1. **Small, verifiable sessions.** Each Junie session had one goal and produced artifacts that could be tested immediately (a scaffold that loads, an engine with unit tests, a pipeline with a `--limit` self-test).
2. **Guidelines as a contract.** The `.junie/guidelines.md` Junie wrote in session 2 (pure engine, tests required, no licensed data in git) constrained session 3 without re-briefing.
3. **Tests as the acceptance gate.** 19 automated tests plus scripted end-to-end simulations meant Junie's claims ("it works") were always replaced by evidence ("19/19 pass, ingest totals match").
4. **Honesty guardrails.** The labeled sample-data fallback and the sample-size requirement on insight cards were deliberate design choices so the AI-built tool can never present fabricated scouting numbers as real.

## Tools used

- **Junie** (JetBrains AI coding agent, CLI, non-interactive mode) — all application code across the three sessions above.
- JetBrains ecosystem conventions — committed `.junie/` project folder as supporting evidence, as encouraged by the hackathon rules.
- Supporting (non-JetBrains) tooling: Node.js built-in test runner, Python 3 + `zstandard` for the ingest pipeline, Riot Data Dragon for static champion data, GRID official starter dataset for match data.
