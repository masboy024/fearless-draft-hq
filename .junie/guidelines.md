# Project Guidelines: Fearless Draft HQ

## Architecture & Technology
- **Vanilla Web Stack**: Use only vanilla HTML5, CSS3, and modern JavaScript ES modules (`import`/`export`).
- **Zero Build / Zero Dependencies**: No UI frameworks, build steps, bundlers, or external runtime npm dependencies.
- **Pure Draft Engine**: `src/draftEngine.js` must remain completely pure and DOM-free with no browser API dependencies. It handles all series and draft state logic deterministically.
- **Data Source**: Champion names and metadata originate from Riot Data Dragon (e.g. Data Dragon 16.23.1).
- **Data Licensing Restriction**: NEVER add GRID data files or derived extracts to this repository. All licensed game data is strictly protected (`.gitignore` covers `data/`, `*.zst`, `*.jsonl`).

## Development & Code Quality
- Keep functions small, modular, cohesive, and easy to maintain.
- Ensure all business logic in `src/draftEngine.js` is thoroughly tested using Node.js built-in test runner (`node:test`) and assertions (`node:assert/strict`).
- Maintain clean, standard JavaScript code that passes syntax validation (`node --check`).
