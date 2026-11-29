#!/usr/bin/env python3
"""
GRID Data Ingest Script for Fearless Draft HQ.
Reads official GRID starter data (.jsonl.zst) and writes aggregate pick/ban statistics to JSON.
"""

import argparse
import csv
import io
import json
import os
from pathlib import Path
import zstandard


def parse_args():
    parser = argparse.ArgumentParser(description="Ingest GRID LoL starter dataset.")
    parser.add_argument(
        "--limit",
        type=int,
        default=None,
        help="Limit number of series to process (for quick testing).",
    )
    parser.add_argument(
        "--out",
        type=str,
        default=None,
        help="Path to output JSON file (default: data/tendencies.json).",
    )
    return parser.parse_args()


def get_data_dir(project_root: Path) -> Path:
    env_dir = os.environ.get("STL_DATA_DIR")
    if env_dir:
        return Path(env_dir).resolve()
    
    # Default to '../../grid-starter' relative to project root
    candidate1 = (project_root / "../../grid-starter").resolve()
    if candidate1.exists():
        return candidate1
    candidate2 = (project_root / "../grid-starter").resolve()
    if candidate2.exists():
        return candidate2
    return candidate1


def main():
    args = parse_args()
    project_root = Path(__file__).resolve().parent.parent

    data_dir = get_data_dir(project_root)
    series_csv_path = data_dir / "lol" / "series.csv"

    if not series_csv_path.exists():
        raise FileNotFoundError(f"Series CSV not found at {series_csv_path}")

    out_path = Path(args.out).resolve() if args.out else project_root / "data" / "tendencies.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)

    with open(series_csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        series_rows = list(reader)

    if args.limit is not None and args.limit > 0:
        series_rows = series_rows[: args.limit]

    dctx = zstandard.ZstdDecompressor()

    teams_data = {}
    champions_data = {}
    games_processed = 0
    series_processed = 0

    filter_keywords = [
        "picked-character",
        "banned-character",
        "won-game",
        "started-game",
        "started-feed",
    ]

    for row in series_rows:
        rel_file = row["file"]
        series_file_path = data_dir / rel_file
        if not series_file_path.exists():
            continue

        series_processed += 1
        game_number = 0
        current_picks = []  # list of (team_name, champ_name, side)
        current_bans = []  # list of (team_name, champ_name, side)
        current_teams = {}  # side -> team_name

        with open(series_file_path, "rb") as fh:
            stream_reader = dctx.stream_reader(fh)
            text_stream = io.TextIOWrapper(stream_reader, encoding="utf-8")

            for line in text_stream:
                if not any(k in line for k in filter_keywords):
                    continue

                if "grid-started-feed" in line:
                    game_number = 0
                    current_picks = []
                    current_bans = []
                    current_teams = {}

                try:
                    obj = json.loads(line)
                except Exception:
                    continue

                for ev in obj.get("events", []):
                    act = ev.get("action")
                    actor = ev.get("actor", {})
                    actor_type = actor.get("type")
                    target = ev.get("target", {})
                    target_type = target.get("type")
                    event_name = f"{actor_type}-{act}-{target_type}"

                    if event_name == "series-started-game":
                        game_number += 1
                    elif event_name == "series-!started-game":
                        game_number = max(0, game_number - 1)
                    elif event_name == "team-picked-character":
                        actor_state = actor.get("state", {})
                        team_name = actor_state.get("name")
                        side = actor_state.get("side")
                        if side and team_name:
                            current_teams[side] = team_name
                        champ_name = target.get("stateDelta", {}).get("name") or target.get(
                            "state", {}
                        ).get("name")
                        if team_name and champ_name:
                            current_picks.append((team_name, champ_name, side))
                    elif event_name == "team-banned-character":
                        actor_state = actor.get("state", {})
                        team_name = actor_state.get("name")
                        side = actor_state.get("side")
                        if side and team_name:
                            current_teams[side] = team_name
                        champ_name = target.get("stateDelta", {}).get("name") or target.get(
                            "state", {}
                        ).get("name")
                        if team_name and champ_name:
                            current_bans.append((team_name, champ_name, side))
                    elif event_name == "team-won-game":
                        winner_name = actor.get("state", {}).get("name")
                        if not winner_name:
                            continue

                        games_processed += 1

                        participating_teams = set()
                        for t, c, s in current_picks:
                            participating_teams.add(t)
                        for t, c, s in current_bans:
                            participating_teams.add(t)
                        participating_teams.add(winner_name)

                        for t in participating_teams:
                            if t not in teams_data:
                                teams_data[t] = {
                                    "games": 0,
                                    "wins": 0,
                                    "picks": {},
                                    "bans": {},
                                    "bansAgainst": {},
                                    "firstPicks": {},
                                    "lateGamePicks": {},
                                    "pickWins": {},
                                }
                            teams_data[t]["games"] += 1

                        if winner_name in teams_data:
                            teams_data[winner_name]["wins"] += 1

                        # First pick action in the game
                        if current_picks:
                            fp_team, fp_champ, _ = current_picks[0]
                            if fp_team in teams_data:
                                teams_data[fp_team]["firstPicks"][fp_champ] = (
                                    teams_data[fp_team]["firstPicks"].get(fp_champ, 0) + 1
                                )

                        # Process picks
                        winning_team_picks = set()
                        game_picked_champs = set()
                        for t, c, s in current_picks:
                            if t in teams_data:
                                teams_data[t]["picks"][c] = (
                                    teams_data[t]["picks"].get(c, 0) + 1
                                )
                                if game_number >= 3:
                                    teams_data[t]["lateGamePicks"][c] = (
                                        teams_data[t]["lateGamePicks"].get(c, 0) + 1
                                    )
                                if t == winner_name:
                                    teams_data[t]["pickWins"][c] = (
                                        teams_data[t]["pickWins"].get(c, 0) + 1
                                    )
                                    winning_team_picks.add(c)
                            game_picked_champs.add(c)

                        # Process bans & bansAgainst
                        other_team = {}
                        if len(participating_teams) == 2:
                            t1, t2 = list(participating_teams)
                            other_team[t1] = t2
                            other_team[t2] = t1

                        game_banned_champs = set()
                        for t, c, s in current_bans:
                            if t in teams_data:
                                teams_data[t]["bans"][c] = (
                                    teams_data[t]["bans"].get(c, 0) + 1
                                )
                            opp = other_team.get(t)
                            if not opp:
                                if s == "blue" and "red" in current_teams:
                                    opp = current_teams["red"]
                                elif s == "red" and "blue" in current_teams:
                                    opp = current_teams["blue"]
                            if opp and opp in teams_data:
                                teams_data[opp]["bansAgainst"][c] = (
                                    teams_data[opp]["bansAgainst"].get(c, 0) + 1
                                )
                            game_banned_champs.add(c)

                        # Global champion statistics
                        all_champs_in_game = game_picked_champs.union(game_banned_champs)
                        for c in all_champs_in_game:
                            if c not in champions_data:
                                champions_data[c] = {
                                    "picks": 0,
                                    "bans": 0,
                                    "wins": 0,
                                    "presence": 0,
                                }
                            champions_data[c]["presence"] += 1

                        for t, c, s in current_picks:
                            if c not in champions_data:
                                champions_data[c] = {
                                    "picks": 0,
                                    "bans": 0,
                                    "wins": 0,
                                    "presence": 0,
                                }
                            champions_data[c]["picks"] += 1

                        for t, c, s in current_bans:
                            if c not in champions_data:
                                champions_data[c] = {
                                    "picks": 0,
                                    "bans": 0,
                                    "wins": 0,
                                    "presence": 0,
                                }
                            champions_data[c]["bans"] += 1

                        for c in winning_team_picks:
                            if c in champions_data:
                                champions_data[c]["wins"] += 1

                        # Reset game buffer
                        current_picks = []
                        current_bans = []
                        current_teams = {}

    output = {
        "source": "GRID Sky's The Limit starter data (LoL)",
        "seriesProcessed": series_processed,
        "gamesProcessed": games_processed,
        "teams": teams_data,
        "champions": champions_data,
    }

    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2)

    print(f"Ingested {series_processed} series, {games_processed} games -> {out_path}")


if __name__ == "__main__":
    main()
