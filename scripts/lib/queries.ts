import { nflverse, num, seasons, type Row } from "./nflverse";
import type { Candidate } from "./spec";

export const commas = (n: number) => n.toLocaleString("en-US");

export async function draftPicks(filter: (r: Row, all: Row[]) => boolean): Promise<Candidate[]> {
  const rows = await nflverse.draftPicks();
  return rows.filter((r) => filter(r, rows)).map((r) => ({
    name: r.pfr_player_name,
    pfrId: r.pfr_player_id || undefined,
    gsisId: r.gsis_id || undefined,
    detail: `${r.season} · Rd ${r.round}, Pick ${r.pick} · ${r.team}`,
  }));
}

/** Players with a regular season matching `filter`. Detail lists the qualifying seasons. */
export async function seasonsWhere(
  from: number,
  to: number | undefined,
  filter: (r: Row) => boolean,
  detail: (r: Row) => string = (r) => r.season,
): Promise<Candidate[]> {
  const out: Candidate[] = [];
  for (const s of seasons(from, to)) {
    for (const r of await nflverse.seasonStats(s)) {
      if (r.player_id && filter(r)) out.push({ name: r.player_display_name, gsisId: r.player_id, detail: detail(r) });
    }
  }
  return out;
}

/** Players who recorded a regular-season game for `team` matching `filter`, e.g. QBs who threw a pass. */
export async function playedForTeam(team: string, from: number, filter: (r: Row) => boolean): Promise<Candidate[]> {
  return gamesWhere(from, (r) => r.team === team && filter(r));
}

/** Players with a weekly stat row (1999+) matching `filter`. Detail is the span of seasons it happened. */
export async function gamesWhere(
  from: number,
  filter: (r: Row) => boolean,
  seasonType: "REG" | "POST" = "REG",
): Promise<Candidate[]> {
  const byPlayer = new Map<string, { name: string; years: number[] }>();
  for (const s of seasons(from)) {
    for (const r of await nflverse.weeklyStats(s)) {
      if (!r.player_id || r.season_type !== seasonType || !filter(r)) continue;
      const p = byPlayer.get(r.player_id) ?? { name: r.player_display_name, years: [] };
      if (!p.years.includes(s)) p.years.push(s);
      byPlayer.set(r.player_id, p);
    }
  }
  return [...byPlayer].map(([gsisId, p]) => ({ name: p.name, gsisId, detail: yearSpan(p.years) }));
}

/** Players with a regular-season stat for both teams since `from`. */
export async function playedForBoth(a: string, b: string, from: number): Promise<Candidate[]> {
  const byPlayer = new Map<string, { name: string; teams: Map<string, number[]> }>();
  for (const s of seasons(from)) {
    for (const r of await nflverse.weeklyStats(s)) {
      if (!r.player_id || r.season_type !== "REG" || (r.team !== a && r.team !== b)) continue;
      const p = byPlayer.get(r.player_id) ?? { name: r.player_display_name, teams: new Map() };
      const years = p.teams.get(r.team) ?? [];
      if (!years.includes(s)) years.push(s);
      p.teams.set(r.team, years);
      byPlayer.set(r.player_id, p);
    }
  }
  return [...byPlayer]
    .filter(([, p]) => p.teams.has(a) && p.teams.has(b))
    .map(([gsisId, p]) => ({
      name: p.name,
      gsisId,
      detail: [a, b].map((t) => `${t} ${yearSpan(p.teams.get(t)!)}`).join(" · "),
    }));
}

/** players.csv rows by gsis ID, for height, weight, college, and first name. */
export async function playersById(): Promise<Map<string, Row>> {
  return new Map((await nflverse.players()).map((p) => [p.gsis_id, p]));
}

/** Starting QBs since 1999 (regular season and playoffs), from the schedule. */
export async function startingQbs(filter: (p: Row) => boolean): Promise<Candidate[]> {
  const players = await playersById();
  const byPlayer = new Map<string, { name: string; years: number[] }>();
  for (const g of await nflverse.games()) {
    for (const side of ["home", "away"]) {
      const id = g[`${side}_qb_id`];
      const p = players.get(id);
      if (!id || !p || !filter(p)) continue;
      const entry = byPlayer.get(id) ?? { name: p.display_name, years: [] };
      if (!entry.years.includes(+g.season)) entry.years.push(+g.season);
      byPlayer.set(id, entry);
    }
  }
  return [...byPlayer].map(([gsisId, p]) => ({ name: p.name, gsisId, detail: yearSpan(p.years.sort((x, y) => x - y)) }));
}

/** Head coaches (including interim) of any of `teams` since 1999. Raiders need ["OAK", "LV"]. */
export async function headCoaches(teams: string[]): Promise<Candidate[]> {
  const byCoach = new Map<string, number[]>();
  for (const g of await nflverse.games()) {
    for (const side of ["home", "away"]) {
      const coach = g[`${side}_coach`];
      if (!coach || !teams.includes(g[`${side}_team`])) continue;
      const years = byCoach.get(coach) ?? [];
      if (!years.includes(+g.season)) years.push(+g.season);
      byCoach.set(coach, years);
    }
  }
  return [...byCoach].map(([name, years]) => ({ name, detail: yearSpan(years.sort((x, y) => x - y)) }));
}

/** Any touchdown a player scored himself: rushing, receiving, defensive, special teams, or fumble recovery. */
export const scoredTds = (r: Row) =>
  num(r.rushing_tds) + num(r.receiving_tds) + num(r.def_tds) + num(r.special_teams_tds) + num(r.fumble_recovery_tds);

/** Hand-written award lists: one "YYYY Name" per line. Repeat winners merge into one answer. */
export function yearList(text: string): Candidate[] {
  return text
    .trim()
    .split("\n")
    .map((line) => {
      const [, year, name] = line.trim().match(/^(\d{4})\s+(.+)$/)!;
      return { name, detail: year };
    });
}

function yearSpan(years: number[]): string {
  const parts: string[] = [];
  let start = years[0];
  for (let i = 1; i <= years.length; i++) {
    if (years[i] !== years[i - 1] + 1) {
      parts.push(start === years[i - 1] ? `${start}` : `${start}–${years[i - 1]}`);
      start = years[i];
    }
  }
  return parts.join(", ");
}

export { num };
