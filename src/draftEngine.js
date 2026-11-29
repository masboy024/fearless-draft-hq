/**
 * League of Legends Fearless Draft Best-of-5 Series Engine
 * Pure, DOM-free ES module with JSON-serializable state
 */

/**
 * Standard 20-step draft order:
 * Phase 1: 3 bans each (B, R, B, R, B, R), 3 picks each (B, R, R, B, B, R)
 * Phase 2: 2 bans each (R, B, R, B), 2 picks each (R, B, B, R)
 */
export const DRAFT_ORDER = [
  // Ban Phase 1 (steps 0-5)
  { type: 'ban', side: 'blue' },
  { type: 'ban', side: 'red' },
  { type: 'ban', side: 'blue' },
  { type: 'ban', side: 'red' },
  { type: 'ban', side: 'blue' },
  { type: 'ban', side: 'red' },
  // Pick Phase 1 (steps 6-11)
  { type: 'pick', side: 'blue' },
  { type: 'pick', side: 'red' },
  { type: 'pick', side: 'red' },
  { type: 'pick', side: 'blue' },
  { type: 'pick', side: 'blue' },
  { type: 'pick', side: 'red' },
  // Ban Phase 2 (steps 12-15)
  { type: 'ban', side: 'red' },
  { type: 'ban', side: 'blue' },
  { type: 'ban', side: 'red' },
  { type: 'ban', side: 'blue' },
  // Pick Phase 2 (steps 16-19)
  { type: 'pick', side: 'red' },
  { type: 'pick', side: 'blue' },
  { type: 'pick', side: 'blue' },
  { type: 'pick', side: 'red' }
];

export const PHASES = [
  { name: 'Ban Phase 1', start: 0, end: 5 },
  { name: 'Pick Phase 1', start: 6, end: 11 },
  { name: 'Ban Phase 2', start: 12, end: 15 },
  { name: 'Pick Phase 2', start: 16, end: 19 }
];

/**
 * Get human-readable phase name for a given draft step index (0-19)
 * @param {number} stepIndex
 * @returns {string}
 */
export function phaseNameForStep(stepIndex) {
  if (stepIndex >= 0 && stepIndex <= 5) return 'Ban Phase 1';
  if (stepIndex >= 6 && stepIndex <= 11) return 'Pick Phase 1';
  if (stepIndex >= 12 && stepIndex <= 15) return 'Ban Phase 2';
  if (stepIndex >= 16 && stepIndex <= 19) return 'Pick Phase 2';
  return '';
}

/**
 * Creates an empty game state object
 * @param {number} gameNumber
 * @param {string} blueTeam
 * @param {string} redTeam
 * @returns {object}
 */
function createGameState(gameNumber, blueTeam, redTeam) {
  return {
    gameNumber,
    blueTeam,
    redTeam,
    actions: [],
    bans: { blue: [], red: [] },
    picks: { blue: [], red: [] },
    winner: null
  };
}

/**
 * Initialize a new Best-of-5 Fearless Draft series
 * @param {object} params
 * @param {string[]} params.champions - Array of champion names
 * @param {string} [params.teamA='Blue Side'] - Initial Blue team in Game 1
 * @param {string} [params.teamB='Red Side'] - Initial Red team in Game 1
 * @returns {object} Series state
 */
export function createSeries({ champions = [], teamA = 'Blue Side', teamB = 'Red Side' } = {}) {
  const initialGame = createGameState(1, teamA, teamB);
  return {
    champions: [...champions],
    teamA,
    teamB,
    games: [initialGame],
    fearlessLocked: [],
    score: { A: 0, B: 0 },
    currentGame: initialGame,
    finished: false
  };
}

/**
 * Get the next draft step for the current game
 * @param {object} series
 * @returns {object|null} {type, side} or null if draft is done or series finished
 */
export function currentStep(series) {
  if (!series || !series.currentGame || series.finished) {
    return null;
  }
  const actionCount = series.currentGame.actions.length;
  if (actionCount >= DRAFT_ORDER.length) {
    return null;
  }
  return DRAFT_ORDER[actionCount];
}

/**
 * Check if a champion is available for pick or ban in the current game
 * @param {object} series
 * @param {string} champion
 * @returns {boolean}
 */
export function isAvailable(series, champion) {
  if (!series || !series.champions || !series.champions.includes(champion)) {
    return false;
  }
  if (series.fearlessLocked && series.fearlessLocked.includes(champion)) {
    return false;
  }
  if (series.currentGame) {
    const { bans, picks } = series.currentGame;
    if (bans && (bans.blue.includes(champion) || bans.red.includes(champion))) {
      return false;
    }
    if (picks && (picks.blue.includes(champion) || picks.red.includes(champion))) {
      return false;
    }
  }
  return true;
}

/**
 * Returns all currently available champions for pick or ban
 * @param {object} series
 * @returns {string[]}
 */
export function availableChampions(series) {
  if (!series || !series.champions) return [];
  return series.champions.filter((champion) => isAvailable(series, champion));
}

/**
 * Apply a draft action (pick/ban) for the next step in the current game
 * @param {object} series
 * @param {string} champion
 * @returns {object} The applied action { type, side, champion }
 */
export function applyAction(series, champion) {
  if (!series || !series.currentGame) {
    throw new Error('Cannot apply action: no active game found');
  }

  const step = currentStep(series);
  if (!step) {
    throw new Error('Cannot apply action: draft is already complete for this game');
  }

  if (!series.champions.includes(champion)) {
    throw new Error(`Cannot apply action: champion "${champion}" is not in the champion pool`);
  }

  if (series.fearlessLocked.includes(champion)) {
    throw new Error(`Cannot apply action: champion "${champion}" is locked by Fearless Draft rules`);
  }

  const { bans, picks } = series.currentGame;
  if (
    bans.blue.includes(champion) ||
    bans.red.includes(champion) ||
    picks.blue.includes(champion) ||
    picks.red.includes(champion)
  ) {
    throw new Error(`Cannot apply action: champion "${champion}" has already been selected or banned in this game`);
  }

  const action = {
    type: step.type,
    side: step.side,
    champion
  };

  series.currentGame.actions.push(action);
  if (step.type === 'ban') {
    series.currentGame.bans[step.side].push(champion);
  } else {
    series.currentGame.picks[step.side].push(champion);
  }

  return action;
}

/**
 * Completes the current game and updates series score & fearless locks
 * @param {object} series
 * @param {'blue'|'red'} winnerSide
 * @returns {object} Updated series
 */
export function completeGame(series, winnerSide) {
  if (!series || !series.currentGame) {
    throw new Error('Cannot complete game: no active game in series');
  }

  if (series.finished) {
    throw new Error('Cannot complete game: series is already finished');
  }

  if (series.currentGame.winner) {
    throw new Error('Cannot complete game: current game is already completed');
  }

  if (series.currentGame.actions.length !== DRAFT_ORDER.length) {
    throw new Error(
      `Cannot complete game: draft has only completed ${series.currentGame.actions.length}/${DRAFT_ORDER.length} actions`
    );
  }

  if (winnerSide !== 'blue' && winnerSide !== 'red') {
    throw new Error(`Invalid winnerSide "${winnerSide}". Expected 'blue' or 'red'`);
  }

  series.currentGame.winner = winnerSide;

  // Determine winning team and update series score
  const winningTeam = winnerSide === 'blue' ? series.currentGame.blueTeam : series.currentGame.redTeam;
  if (winningTeam === series.teamA) {
    series.score.A += 1;
  } else if (winningTeam === series.teamB) {
    series.score.B += 1;
  }

  // Fearless rule: locked champions are those picked in completed games
  const currentPicks = [
    ...series.currentGame.picks.blue,
    ...series.currentGame.picks.red
  ];
  series.fearlessLocked.push(...currentPicks);

  const completedGamesCount = series.games.filter((g) => g.winner !== null).length;

  // Check Bo5 win condition (first to 3 wins or max 5 games)
  if (series.score.A >= 3 || series.score.B >= 3 || completedGamesCount >= 5) {
    series.finished = true;
  } else {
    const nextGameNumber = completedGamesCount + 1;
    // Swap sides for the next game
    const nextBlue = nextGameNumber % 2 === 1 ? series.teamA : series.teamB;
    const nextRed = nextGameNumber % 2 === 1 ? series.teamB : series.teamA;

    const nextGame = createGameState(nextGameNumber, nextBlue, nextRed);
    series.games.push(nextGame);
    series.currentGame = nextGame;
  }

  return series;
}

/**
 * Returns the current series score
 * @param {object} series
 * @returns {{ A: number, B: number }}
 */
export function seriesScore(series) {
  if (!series || !series.score) return { A: 0, B: 0 };
  return { A: series.score.A, B: series.score.B };
}

/**
 * Check if the series is complete
 * @param {object} series
 * @returns {boolean}
 */
export function isSeriesComplete(series) {
  return Boolean(series && series.finished);
}

/**
 * Returns remaining available champions count
 * @param {object} series
 * @returns {number}
 */
export function poolRemaining(series) {
  return availableChampions(series).length;
}
