import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "csv-parse/sync";

export const CACHE_DIR = join(process.cwd(), ".cache");
const BASE = "https://github.com/nflverse/nflverse-data/releases/download";

export type Row = Record<string, string>;

const memo = new Map<string, Row[]>();

const loadCsv = (tag: string, file: string) => loadUrl(`${BASE}/${tag}/${file}`, file);

async function loadUrl(url: string, file: string): Promise<Row[]> {
  const hit = memo.get(file);
  if (hit) return hit;

  mkdirSync(CACHE_DIR, { recursive: true });
  const path = join(CACHE_DIR, file);
  if (!existsSync(path)) {
    process.stdout.write(`  downloading ${file}\n`);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`nflverse ${file}: HTTP ${res.status}`);
    writeFileSync(path, await res.text());
  }
  const rows = parse(readFileSync(path, "utf8"), { columns: true, skip_empty_lines: true }) as Row[];
  memo.set(file, rows);
  return rows;
}

/** Last season with nflverse stats; the current season's file exists once it has started. */
export const LATEST_SEASON = new Date().getMonth() >= 8 ? new Date().getFullYear() : new Date().getFullYear() - 1;

export function seasons(from: number, to = LATEST_SEASON): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

export const num = (v: string | undefined) => (v ? Number(v) || 0 : 0);

export const nflverse = {
  /** One row per draft pick since 1980. Columns: season, round, pick, team, pfr_player_id, pfr_player_name, position, college, hof, allpro, probowls, ... */
  draftPicks: () => loadCsv("draft_picks", "draft_picks.csv"),

  /** Every player nflverse knows about. Columns: gsis_id, pfr_id, display_name, first_name, last_name, football_name, position, ... */
  players: () => loadCsv("players", "players.csv"),

  /** Regular-season totals, one row per player per season (1999+). Team is `recent_team`. */
  seasonStats: (season: number) => loadCsv("stats_player", `stats_player_reg_${season}.csv`),

  /** One row per player per game (1999+), with `team` and `season_type` (REG/POST). Use for team-specific questions. */
  weeklyStats: (season: number) => loadCsv("stats_player", `stats_player_week_${season}.csv`),

  /** One row per game since 1999 (REG and playoffs): teams, scores, starting QBs, head coaches, stadium. Raiders are OAK then LV. */
  games: () => loadUrl("https://raw.githubusercontent.com/nflverse/nfldata/master/data/games.csv", "games.csv"),
};

export type Nflverse = typeof nflverse;
