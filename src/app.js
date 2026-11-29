/**
 * Fearless Draft HQ - Application Entry Point
 * Wires the Fearless Draft Engine to the interactive UI
 */

import {
  createSeries,
  applyAction,
  completeGame,
  currentStep,
  availableChampions,
  isAvailable,
  phaseNameForStep
} from './draftEngine.js';
import { CHAMPION_NAMES } from './champions.js';
import { teamSummary, championMeta, insightCards } from './tendencies.js';
import { SAMPLE_TENDENCIES } from './sampleData.js';

let series = null;
let searchQuery = '';
let tendenciesData = null;
let selectedTendencyTeam = '';

/**
 * Render champion tiles with state classes
 * @param {string[]} championList - List of champion names to display
 */
function renderChampionGrid(championList) {
  const gridContainer = document.getElementById('champion-grid');
  if (!gridContainer || !series) return;

  gridContainer.innerHTML = '';
  const step = currentStep(series);

  championList.forEach((name) => {
    const tile = document.createElement('div');
    tile.textContent = name;
    tile.dataset.champion = name;

    if (series.fearlessLocked.includes(name)) {
      tile.className = 'champion-tile fearless';
    } else if (
      series.currentGame.picks.blue.includes(name) ||
      series.currentGame.picks.red.includes(name)
    ) {
      tile.className = 'champion-tile picked';
    } else if (
      series.currentGame.bans.blue.includes(name) ||
      series.currentGame.bans.red.includes(name)
    ) {
      tile.className = 'champion-tile banned';
    } else if (step && isAvailable(series, name)) {
      tile.className = 'champion-tile available';
    } else {
      tile.className = 'champion-tile';
    }

    gridContainer.appendChild(tile);
  });
}

/**
 * Render draft slots for bans and picks
 */
function renderDraftSlots() {
  if (!series || !series.currentGame) return;

  const { bans, picks } = series.currentGame;

  // Blue Bans
  const blueBanSlots = document.querySelectorAll('#blue-bans .slot');
  blueBanSlots.forEach((slot, index) => {
    const champ = bans.blue[index];
    if (champ) {
      slot.className = 'slot ban-slot filled';
      slot.innerHTML = `<span>${champ}</span>`;
    } else {
      slot.className = 'slot ban-slot empty';
      slot.innerHTML = `<span>${index + 1}</span>`;
    }
  });

  // Red Bans
  const redBanSlots = document.querySelectorAll('#red-bans .slot');
  redBanSlots.forEach((slot, index) => {
    const champ = bans.red[index];
    if (champ) {
      slot.className = 'slot ban-slot filled';
      slot.innerHTML = `<span>${champ}</span>`;
    } else {
      slot.className = 'slot ban-slot empty';
      slot.innerHTML = `<span>${index + 1}</span>`;
    }
  });

  // Blue Picks
  const bluePickSlots = document.querySelectorAll('#blue-picks .slot');
  bluePickSlots.forEach((slot, index) => {
    const champ = picks.blue[index];
    if (champ) {
      slot.className = 'slot pick-slot filled';
      slot.innerHTML = `<span class="slot-num">B${index + 1}</span><span class="slot-name">${champ}</span>`;
    } else {
      slot.className = 'slot pick-slot empty';
      slot.innerHTML = `<span class="slot-num">B${index + 1}</span><span class="slot-name">Empty</span>`;
    }
  });

  // Red Picks
  const redPickSlots = document.querySelectorAll('#red-picks .slot');
  redPickSlots.forEach((slot, index) => {
    const champ = picks.red[index];
    if (champ) {
      slot.className = 'slot pick-slot filled';
      slot.innerHTML = `<span class="slot-num">R${index + 1}</span><span class="slot-name">${champ}</span>`;
    } else {
      slot.className = 'slot pick-slot empty';
      slot.innerHTML = `<span class="slot-num">R${index + 1}</span><span class="slot-name">Empty</span>`;
    }
  });
}

/**
 * Render all UI components based on series state
 */
function render() {
  if (!series) return;

  // Series Score
  const scoreEl = document.querySelector('.series-score');
  if (scoreEl) {
    scoreEl.textContent = `${series.score.A} : ${series.score.B}`;
  }

  // Game Indicator
  const gameIndicatorEl = document.querySelector('.game-indicator');
  if (gameIndicatorEl) {
    if (series.finished) {
      gameIndicatorEl.textContent = 'Series Complete';
    } else {
      gameIndicatorEl.textContent = `Game ${series.currentGame.gameNumber}`;
    }
  }

  // Team Labels
  const blueLabel = document.querySelector('.blue-label');
  const redLabel = document.querySelector('.red-label');
  if (blueLabel && series.currentGame) {
    blueLabel.textContent = `${series.currentGame.blueTeam} (Blue)`;
  }
  if (redLabel && series.currentGame) {
    redLabel.textContent = `${series.currentGame.redTeam} (Red)`;
  }

  // Phase Banner
  const phaseBanner = document.getElementById('phase-banner');
  if (phaseBanner) {
    if (series.finished) {
      phaseBanner.textContent = 'Series complete';
    } else {
      const step = currentStep(series);
      if (step) {
        const actionIdx = series.currentGame.actions.length;
        const phaseName = phaseNameForStep(actionIdx);
        const teamName = step.side === 'blue' ? series.currentGame.blueTeam : series.currentGame.redTeam;
        const sideCapitalized = step.side === 'blue' ? 'Blue' : 'Red';
        phaseBanner.textContent = `Game ${series.currentGame.gameNumber} — ${phaseName}: ${teamName} (${sideCapitalized}) to ${step.type}`;
      } else {
        phaseBanner.textContent = 'Draft complete — record the winner';
      }
    }
  }

  // Winner Actions & Complete Game Button
  const winnerActions = document.getElementById('winner-actions');
  const completeGameBtn = document.getElementById('complete-game-btn');
  if (completeGameBtn) {
    completeGameBtn.style.display = 'none';
  }

  if (winnerActions) {
    const isDraftFinished = series.currentGame && series.currentGame.actions.length === 20;
    if (isDraftFinished && !series.finished) {
      winnerActions.style.display = 'flex';
    } else {
      winnerActions.style.display = 'none';
    }
  }

  // Fearless Locked Panel
  const fearlessLockedEl = document.getElementById('fearless-locked');
  if (fearlessLockedEl) {
    if (series.fearlessLocked.length === 0) {
      const gNum = series.currentGame ? series.currentGame.gameNumber : 1;
      fearlessLockedEl.innerHTML = `<p class="placeholder-text">No champions locked yet (Game ${gNum}).</p>`;
    } else {
      fearlessLockedEl.innerHTML = series.fearlessLocked
        .map((champ) => `<span class="fearless-chip">${champ}</span>`)
        .join('');
    }
  }

  // Pool Remaining Counter
  const poolRemainingEl = document.getElementById('pool-remaining');
  if (poolRemainingEl) {
    poolRemainingEl.textContent = availableChampions(series).length.toString();
  }

  // Draft Slots
  renderDraftSlots();

  // Champion Grid with Search Filtering
  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredChampions = CHAMPION_NAMES.filter((name) =>
    name.toLowerCase().includes(normalizedQuery)
  );
  renderChampionGrid(filteredChampions);
}

/**
 * Reset and start a new Best-of-5 Fearless Series
 */
function startNewSeries() {
  const blueInput = document.getElementById('blue-team-name');
  const redInput = document.getElementById('red-team-name');
  const teamA = (blueInput && blueInput.value.trim()) || 'Blue Side';
  const teamB = (redInput && redInput.value.trim()) || 'Red Side';

  series = createSeries({
    champions: CHAMPION_NAMES,
    teamA,
    teamB
  });

  render();
}

/**
 * Helper to render a tendency list item with bar
 * @param {{ name: string, count: number, share?: number }} item
 * @param {boolean} showShare
 * @returns {string} HTML string
 */
function renderTendencyRow(item, showShare = false) {
  const pct = Math.round((item.share || 0) * 100);
  const shareText = showShare ? ` (${pct}%)` : '';
  const barWidth = Math.min(100, Math.max(8, pct));
  return `
    <li class="tendency-item">
      <div class="item-info">
        <span class="item-name">${item.name}</span>
        <span class="item-count">${item.count}${shareText}</span>
      </div>
      <div class="item-bar-bg">
        <div class="item-bar-fill" style="width: ${barWidth}%;"></div>
      </div>
    </li>
  `;
}

/**
 * Render Opponent Tendencies Panel
 */
function renderTendencies() {
  const contentEl = document.getElementById('tendency-content');
  if (!contentEl) return;

  if (!tendenciesData || !selectedTendencyTeam) {
    contentEl.innerHTML = '<p class="placeholder-text">No team selected.</p>';
    return;
  }

  const summary = teamSummary(tendenciesData, selectedTendencyTeam);
  if (!summary) {
    contentEl.innerHTML = '<p class="placeholder-text">No data for selected team.</p>';
    return;
  }

  const cards = insightCards(tendenciesData, selectedTendencyTeam);
  const metaTop = championMeta(tendenciesData, 8);
  const losses = summary.games - summary.wins;
  const winRatePct = (summary.winRate * 100).toFixed(1);

  let html = '';

  // Team Record & Win Rate
  html += `
    <div class="tendency-record-badge">
      <div class="record-stat">${summary.wins}W - ${losses}L</div>
      <div class="winrate-stat">${winRatePct}% Win Rate</div>
      <div class="games-stat">(${summary.games} games)</div>
    </div>
  `;

  // Highlighted Insight Cards
  if (cards.length > 0) {
    html += `
      <div class="insight-cards-wrapper">
        <div class="section-subtitle">Coaching Insights</div>
        <div class="insight-cards-list">
          ${cards
            .map(
              (card) => `
            <div class="insight-card">
              <span class="insight-icon">💡</span>
              <p class="insight-text">${card}</p>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  // Top Picks (top 8)
  if (summary.topPicks.length > 0) {
    html += `
      <div class="tendency-section">
        <h4 class="tendency-section-title">Top Picks</h4>
        <ul class="tendency-list">
          ${summary.topPicks.map((p) => renderTendencyRow(p, true)).join('')}
        </ul>
      </div>
    `;
  }

  // Top Bans (top 8)
  if (summary.topBans.length > 0) {
    html += `
      <div class="tendency-section">
        <h4 class="tendency-section-title">Top Bans</h4>
        <ul class="tendency-list">
          ${summary.topBans.map((b) => renderTendencyRow(b, false)).join('')}
        </ul>
      </div>
    `;
  }

  // Most Banned Against (top 8)
  if (summary.topBansAgainst.length > 0) {
    html += `
      <div class="tendency-section">
        <h4 class="tendency-section-title">Most Banned Against</h4>
        <ul class="tendency-list">
          ${summary.topBansAgainst.map((b) => renderTendencyRow(b, false)).join('')}
        </ul>
      </div>
    `;
  }

  // First Picks (top 5)
  if (summary.topFirstPicks.length > 0) {
    html += `
      <div class="tendency-section">
        <h4 class="tendency-section-title">First Picks</h4>
        <ul class="tendency-list">
          ${summary.topFirstPicks.map((p) => renderTendencyRow(p, true)).join('')}
        </ul>
      </div>
    `;
  }

  // Meta snapshot mini-list of top 8 champions by presence
  if (metaTop.length > 0) {
    html += `
      <div class="tendency-section meta-snapshot-section">
        <h4 class="tendency-section-title">Meta Snapshot (Presence)</h4>
        <ul class="tendency-list meta-list">
          ${metaTop
            .map(
              (m) => `
            <li class="tendency-item meta-item">
              <span class="item-name">${m.name}</span>
              <span class="meta-stats-text">
                P:${m.picks} B:${m.bans} (${m.presence} pres)${
                m.winRateWhenPicked !== null
                  ? ` · ${Math.round(m.winRateWhenPicked * 100)}% WR`
                  : ''
              }
              </span>
            </li>
          `
            )
            .join('')}
        </ul>
      </div>
    `;
  }

  contentEl.innerHTML = html;
}

/**
 * Load tendencies dataset and initialize UI controls
 */
async function initTendencies() {
  const noteEl = document.getElementById('tendency-source-note');
  try {
    const res = await fetch('data/tendencies.json');
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    tendenciesData = await res.json();
    if (noteEl) {
      noteEl.textContent = `Aggregated from GRID starter data: ${
        tendenciesData.seriesProcessed || 0
      } series, ${tendenciesData.gamesProcessed || 0} games.`;
    }
  } catch {
    tendenciesData = SAMPLE_TENDENCIES;
    if (noteEl) {
      noteEl.textContent =
        'Sample data \u2014 run tools/ingest_grid.py to generate real tendencies.';
    }
  }

  const teamNames = Object.keys(tendenciesData?.teams || {});
  teamNames.sort((a, b) => {
    const gamesA = tendenciesData.teams[a]?.games || 0;
    const gamesB = tendenciesData.teams[b]?.games || 0;
    if (gamesB !== gamesA) {
      return gamesB - gamesA;
    }
    return a.localeCompare(b);
  });

  const selectEl = document.getElementById('tendency-team-select');
  if (selectEl) {
    selectEl.innerHTML = teamNames
      .map((name) => `<option value="${name}">${name}</option>`)
      .join('');

    if (teamNames.includes('Cloud9 Kia')) {
      selectedTendencyTeam = 'Cloud9 Kia';
    } else if (teamNames.length > 0) {
      selectedTendencyTeam = teamNames[0];
    }
    selectEl.value = selectedTendencyTeam;

    selectEl.addEventListener('change', (e) => {
      selectedTendencyTeam = e.target.value;
      renderTendencies();
    });
  }

  renderTendencies();
}

/**
 * Initialize application wiring and event listeners
 */
function init() {
  // Start initial series
  startNewSeries();

  // Search filter listener
  const searchInput = document.getElementById('champion-search');
  if (searchInput) {
    searchInput.addEventListener('input', (event) => {
      searchQuery = event.target.value;
      const normalizedQuery = searchQuery.trim().toLowerCase();
      const filtered = CHAMPION_NAMES.filter((name) =>
        name.toLowerCase().includes(normalizedQuery)
      );
      renderChampionGrid(filtered);
    });
  }

  // Champion grid delegation listener
  const gridContainer = document.getElementById('champion-grid');
  if (gridContainer) {
    gridContainer.addEventListener('click', (event) => {
      const tile = event.target.closest('.champion-tile');
      if (!tile) return;
      const champion = tile.dataset.champion;
      if (!champion || !series) return;

      const step = currentStep(series);
      if (step && isAvailable(series, champion)) {
        try {
          applyAction(series, champion);
          render();
        } catch {
          // Ignore invalid actions
        }
      }
    });
  }

  // Winner recording buttons
  const blueWinBtn = document.getElementById('blue-win-btn');
  if (blueWinBtn) {
    blueWinBtn.addEventListener('click', () => {
      if (series && !series.finished && series.currentGame.actions.length === 20) {
        completeGame(series, 'blue');
        render();
      }
    });
  }

  const redWinBtn = document.getElementById('red-win-btn');
  if (redWinBtn) {
    redWinBtn.addEventListener('click', () => {
      if (series && !series.finished && series.currentGame.actions.length === 20) {
        completeGame(series, 'red');
        render();
      }
    });
  }

  // New Series button
  const newSeriesBtn = document.getElementById('new-series-btn');
  if (newSeriesBtn) {
    newSeriesBtn.addEventListener('click', () => {
      startNewSeries();
    });
  }

  // Initialize tendencies panel
  initTendencies();
}

// Bootstrap once DOM content is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
