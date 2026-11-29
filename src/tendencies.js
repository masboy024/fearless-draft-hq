/**
 * Tendencies Engine for Fearless Draft HQ
 * Pure, DOM-free module for calculating team tendencies, meta statistics, and coaching insights.
 */

/**
 * Returns array of { name, count } sorted by count descending, then name ascending.
 * @param {Record<string, number>|null|undefined} countMap - Object mapping names to counts
 * @param {number} [n] - Maximum number of entries to return
 * @returns {Array<{ name: string, count: number }>}
 */
export function topEntries(countMap, n) {
  if (!countMap || typeof countMap !== 'object') {
    return [];
  }

  const entries = Object.entries(countMap).map(([name, count]) => ({
    name,
    count: typeof count === 'number' ? count : 0
  }));

  entries.sort((a, b) => {
    if (b.count !== a.count) {
      return b.count - a.count;
    }
    return a.name.localeCompare(b.name);
  });

  return typeof n === 'number' ? entries.slice(0, n) : entries;
}

/**
 * Computes comprehensive summary statistics for a given team.
 * @param {object} data - Aggregated tendencies data
 * @param {string} teamName - Name of the team to summarize
 * @returns {object|null} Summary object or null if team is not found
 */
export function teamSummary(data, teamName) {
  if (!data || !data.teams || !teamName || !data.teams[teamName]) {
    return null;
  }

  const teamData = data.teams[teamName];
  const games = typeof teamData.games === 'number' ? teamData.games : 0;
  const wins = typeof teamData.wins === 'number' ? teamData.wins : 0;
  const winRate = games > 0 ? wins / games : 0;

  const attachShare = (entries) =>
    entries.map((item) => ({
      ...item,
      share: games > 0 ? item.count / games : 0
    }));

  const topPicks = attachShare(topEntries(teamData.picks, 8));
  const topBans = attachShare(topEntries(teamData.bans, 8));
  const topBansAgainst = attachShare(topEntries(teamData.bansAgainst, 8));
  const topFirstPicks = attachShare(topEntries(teamData.firstPicks, 5));
  const lateGamePicks = attachShare(topEntries(teamData.lateGamePicks, 5));

  return {
    team: teamName,
    games,
    wins,
    winRate,
    topPicks,
    topBans,
    topBansAgainst,
    topFirstPicks,
    lateGamePicks
  };
}

/**
 * Returns top champions by presence across all games.
 * @param {object} data - Aggregated tendencies data
 * @param {number} [n=10] - Number of top champions to return
 * @returns {Array<{ name: string, picks: number, bans: number, wins: number, presence: number, winRateWhenPicked: number|null }>}
 */
export function championMeta(data, n = 10) {
  if (!data || !data.champions || typeof data.champions !== 'object') {
    return [];
  }

  const list = Object.entries(data.champions).map(([name, stats]) => {
    const picks = typeof stats.picks === 'number' ? stats.picks : 0;
    const bans = typeof stats.bans === 'number' ? stats.bans : 0;
    const wins = typeof stats.wins === 'number' ? stats.wins : 0;
    const presence = typeof stats.presence === 'number' ? stats.presence : 0;
    const winRateWhenPicked = picks > 0 ? wins / picks : null;

    return {
      name,
      picks,
      bans,
      wins,
      presence,
      winRateWhenPicked
    };
  });

  list.sort((a, b) => {
    if (b.presence !== a.presence) {
      return b.presence - a.presence;
    }
    return a.name.localeCompare(b.name);
  });

  return typeof n === 'number' ? list.slice(0, n) : list;
}

/**
 * Generates coaching insight cards for a given team.
 * @param {object} data - Aggregated tendencies data
 * @param {string} teamName - Name of the team
 * @returns {string[]} Array of human-readable insight strings
 */
export function insightCards(data, teamName) {
  const summary = teamSummary(data, teamName);
  if (!summary || summary.games === 0) {
    return [];
  }

  const cards = [];
  const teamRaw = data.teams[teamName];

  // Card (a): First-pick tendency (share >= 0.35 and games >= 5)
  if (summary.games >= 5 && summary.topFirstPicks.length > 0) {
    const topFp = summary.topFirstPicks[0];
    if (topFp && topFp.share >= 0.35) {
      const pct = Math.round(topFp.share * 100);
      cards.push(
        `${teamName} first-picks ${topFp.name} in ${pct}% of their games (${topFp.count} of ${summary.games}) \u2014 consider an early ban or a prepared answer.`
      );
    }
  }

  // Card (b): Most banned against them
  if (summary.topBansAgainst.length > 0 && summary.topBansAgainst[0].count > 0) {
    const topBan = summary.topBansAgainst[0];
    cards.push(
      `Opponents ban ${topBan.name} against ${teamName} more than anything else (${topBan.count} bans in ${summary.games} games).`
    );
  }

  // Card (c): Most successful pick with at least 4 picks
  const pickEntries = Object.entries(teamRaw.picks || {}).filter(
    ([, count]) => typeof count === 'number' && count >= 4
  );

  if (pickEntries.length > 0) {
    const candidates = pickEntries.map(([champ, picksCount]) => {
      let wins = 0;
      if (teamRaw.pickWins && typeof teamRaw.pickWins[champ] === 'number') {
        wins = teamRaw.pickWins[champ];
      } else if (data.champions && data.champions[champ] && typeof data.champions[champ].wins === 'number') {
        wins = data.champions[champ].wins;
      }
      const losses = Math.max(0, picksCount - wins);
      const winRate = picksCount > 0 ? wins / picksCount : 0;
      return {
        name: champ,
        picks: picksCount,
        wins,
        losses,
        winRate
      };
    });

    candidates.sort((a, b) => {
      if (b.winRate !== a.winRate) {
        return b.winRate - a.winRate;
      }
      if (b.wins !== a.wins) {
        return b.wins - a.wins;
      }
      if (b.picks !== a.picks) {
        return b.picks - a.picks;
      }
      return a.name.localeCompare(b.name);
    });

    const best = candidates[0];
    const pct = Math.round(best.winRate * 100);
    cards.push(
      `${best.name} is ${teamName}'s most-picked winner: ${best.wins}-${best.losses} (${pct}% win rate across ${best.picks} picks).`
    );
  }

  return cards;
}
