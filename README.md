# Fearless Draft HQ

A League of Legends **Fearless Draft (Best-of-5) planning board** with **opponent pick/ban tendency analysis** powered by official GRID esports data — built for the Cloud9 x JetBrains **"Sky's The Limit"** hackathon (Category 2: LoL Macro Scouting & Draft Management).

In Fearless Draft, every champion picked in an earlier game of a series is banned for the rest of that series. The champion pool shrinks from 173 to just 133 by Game 5 — and that is exactly where drafts are won and lost in the film room. Fearless Draft HQ lets coaching staffs rehearse that shrinking-pool draft ahead of time, and backs every rehearsal with real pick/ban tendencies from **745 professional series (1,739 games)** of GRID data.

![Fearless Draft HQ — Game 2 with the Fearless Locked panel and a pool of 163](docs/screenshots/fearless-game2.png)

## Features

- **Full Fearless Draft board** — the standard 20-step draft order (Ban 1 ×6 → Pick 1 ×6 → Ban 2 ×4 → Pick 2 ×4), per-game side swaps, series score tracking, and winner recording across a best-of-5.
- **A draft engine that enforces the rules** — every action is validated: a champion that is banned, already picked, or Fearless-locked cannot be selected. Finished games lock all 10 of their picks for the rest of the series, and the live pool counter shows the pool shrinking (173 → 163 → 153 → 143 → 133).
- **Opponent tendencies panel** — per-team win rate, top picks, bans, bans-against, and first picks from the real GRID dataset, plus a global champion meta snapshot (presence, win rate when picked).
- **Coach-style insight cards** — generated recommendations (e.g. which champion opponents keep banning against this team, which first pick to prepare an answer for) that **always quote their sample size** and are automatically suppressed when the evidence is too thin.
- **Zero dependencies, zero build step** — vanilla HTML/CSS/ES modules. Serve the folder statically and it runs.

![Opponent tendencies panel with coaching insights](docs/screenshots/tendencies-panel.png)

## Run it locally

Requirements: any static file server (Python 3 works), Node.js ≥ 18 for the tests. No install step — there are no runtime dependencies.

```bash
npm run serve          # python3 -m http.server 5173
```

Then open <http://localhost:5173>.

The app works out of the box with a clearly labeled built-in **sample dataset**. To use the real GRID tendencies, generate the aggregate file once (next section).

### Generate the real tendencies data (optional)

The ingest pipeline reads the official GRID starter dataset (LoL event feeds, `.jsonl.zst`) and writes `data/tendencies.json`. It needs Python 3 with the `zstandard` package.

```bash
pip install zstandard
STL_DATA_DIR=/path/to/grid-starter-clone python3 tools/ingest_grid.py
# quick smoke test on 5 series:  ... ingest_grid.py --limit 5
```

A full run processes 745 series / 1,739 games in about 80 seconds. `STL_DATA_DIR` points at your local clone of the official starter repository; without it, the script looks for `../../grid-starter` relative to the project root.

### Run the tests

```bash
npm test               # node --test — 19 tests, all passing
```

The suite covers the draft engine (draft order, phase names, a full 5-game Fearless simulation, error cases) and the tendencies analytics (summaries, meta, insight-card evidence thresholds).

![A fresh draft board at Game 1](docs/screenshots/draft-board.png)

## How it is put together

| Piece | What it does |
|---|---|
| `src/draftEngine.js` | Pure, DOM-free Fearless draft state machine (series, games, validation, locks). |
| `src/champions.js` | 173-champion roster from Riot Data Dragon 16.23.1. |
| `src/tendencies.js` | Team summaries, champion meta, and sample-size-checked insight cards. |
| `src/sampleData.js` | Labeled illustrative fallback dataset (used only when no ingest output exists). |
| `src/app.js` | UI wiring: champion grid states, phase banner, panels. |
| `tools/ingest_grid.py` | Streaming GRID `.jsonl.zst` → aggregate pick/ban JSON pipeline. |
| `tests/` | Node.js built-in test runner suites (19 tests). |

## Data & licensing notes

- **GRID data is not in this repository.** The hackathon dataset is licensed; raw feeds and derived extracts must never be redistributed, so `data/` is gitignored and the ingest output stays on your machine. Only code is committed here. The in-app source note always states which dataset is loaded (real aggregate vs. labeled sample).
- Champion names/metadata come from Riot's public Data Dragon CDN.
- This is a fan-made hackathon project, not affiliated with Riot Games or GRID beyond the data provided for this event.

## Built with JetBrains tools

This project was built with **Junie**, the JetBrains AI coding agent (CLI), across three dedicated sessions: app scaffold, Fearless draft engine, and the GRID ingest + tendencies analytics. The committed [`.junie/`](.junie/) folder — including the project guidelines Junie authored — documents that workflow, and the full story is in **[AI_SHOWCASE.md](AI_SHOWCASE.md)**.

## License

MIT — see [LICENSE](LICENSE).
