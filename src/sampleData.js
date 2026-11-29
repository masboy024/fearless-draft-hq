/**
 * ILLUSTRATIVE SAMPLE data used only when data/tendencies.json has not been generated.
 * Provides fallback mock data matching the GRID tendencies.json aggregate schema.
 */

export const SAMPLE_TENDENCIES = {
  source: "GRID Sky's The Limit starter data (LoL) (Sample)",
  seriesProcessed: 8,
  gamesProcessed: 22,
  teams: {
    'Cloud9 Kia': {
      games: 10,
      wins: 7,
      picks: {
        Ahri: 5,
        Jinx: 4,
        Vi: 4,
        Sion: 3,
        Thresh: 3,
        Azir: 3,
        Renekton: 2,
        "Kai'Sa": 2,
        Rakan: 1,
        Leona: 1
      },
      bans: {
        Kalista: 6,
        Ashe: 5,
        Varus: 4,
        Rumble: 3,
        Aurora: 3,
        Jax: 2,
        Ziggs: 2,
        Sejuani: 1
      },
      bansAgainst: {
        Yone: 7,
        Skarner: 5,
        "K'Sante": 4,
        Aurora: 3,
        Poppy: 2,
        Vi: 2,
        LeBlanc: 1,
        Orianna: 1
      },
      firstPicks: {
        Ahri: 4,
        Vi: 2,
        Jinx: 1
      },
      lateGamePicks: {
        Ahri: 3,
        Jinx: 2,
        Vi: 2,
        Sion: 1,
        Thresh: 1
      },
      pickWins: {
        Ahri: 4,
        Jinx: 3,
        Vi: 3,
        Sion: 2,
        Thresh: 2,
        Azir: 2,
        Renekton: 1,
        "Kai'Sa": 1
      }
    },
    'Team Liquid Alienware': {
      games: 12,
      wins: 8,
      picks: {
        Ashe: 6,
        Sejuani: 5,
        Renekton: 5,
        Viktor: 4,
        Braum: 3,
        Corki: 3,
        Rakan: 2,
        Gnar: 2,
        Skarner: 1,
        Nautilus: 1
      },
      bans: {
        Yone: 7,
        Aurora: 6,
        Skarner: 5,
        "K'Sante": 4,
        Varus: 4,
        Kalista: 3,
        Ziggs: 2,
        Poppy: 2
      },
      bansAgainst: {
        Ashe: 7,
        Sejuani: 6,
        Renekton: 5,
        Viktor: 4,
        Azir: 3,
        Kalista: 2,
        Vi: 2,
        Jax: 1
      },
      firstPicks: {
        Ashe: 5,
        Sejuani: 2,
        Renekton: 1
      },
      lateGamePicks: {
        Ashe: 3,
        Sejuani: 3,
        Renekton: 2,
        Viktor: 2,
        Braum: 1
      },
      pickWins: {
        Ashe: 5,
        Sejuani: 4,
        Renekton: 4,
        Viktor: 3,
        Braum: 2,
        Corki: 2,
        Rakan: 1,
        Gnar: 1
      }
    }
  },
  champions: {
    Ahri: { picks: 8, bans: 4, wins: 6, presence: 12 },
    Ashe: { picks: 10, bans: 10, wins: 7, presence: 20 },
    Aurora: { picks: 6, bans: 12, wins: 4, presence: 18 },
    Azir: { picks: 7, bans: 5, wins: 4, presence: 12 },
    Braum: { picks: 4, bans: 2, wins: 3, presence: 6 },
    Corki: { picks: 5, bans: 3, wins: 3, presence: 8 },
    Gnar: { picks: 3, bans: 1, wins: 2, presence: 4 },
    Jax: { picks: 4, bans: 4, wins: 2, presence: 8 },
    Jinx: { picks: 6, bans: 2, wins: 4, presence: 8 },
    "Kai'Sa": { picks: 5, bans: 3, wins: 3, presence: 8 },
    Kalista: { picks: 4, bans: 14, wins: 2, presence: 18 },
    "K'Sante": { picks: 8, bans: 9, wins: 5, presence: 17 },
    LeBlanc: { picks: 2, bans: 3, wins: 1, presence: 5 },
    Leona: { picks: 4, bans: 2, wins: 2, presence: 6 },
    Nautilus: { picks: 3, bans: 2, wins: 2, presence: 5 },
    Orianna: { picks: 3, bans: 2, wins: 1, presence: 5 },
    Poppy: { picks: 4, bans: 4, wins: 2, presence: 8 },
    Rakan: { picks: 5, bans: 2, wins: 3, presence: 7 },
    Renekton: { picks: 9, bans: 6, wins: 6, presence: 15 },
    Rumble: { picks: 5, bans: 8, wins: 3, presence: 13 },
    Sejuani: { picks: 8, bans: 7, wins: 5, presence: 15 },
    Sion: { picks: 4, bans: 1, wins: 3, presence: 5 },
    Skarner: { picks: 7, bans: 11, wins: 4, presence: 18 },
    Thresh: { picks: 4, bans: 1, wins: 3, presence: 5 },
    Varus: { picks: 6, bans: 10, wins: 3, presence: 16 },
    Vi: { picks: 7, bans: 4, wins: 5, presence: 11 },
    Viktor: { picks: 6, bans: 4, wins: 4, presence: 10 },
    Yone: { picks: 6, bans: 15, wins: 4, presence: 21 },
    Ziggs: { picks: 3, bans: 5, wins: 1, presence: 8 }
  }
};
