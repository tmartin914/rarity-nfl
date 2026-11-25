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
  const bySeason = new Map<string, { name: string; years: number[] }>();
  for (const s of seasons(from)) {
    for (const r of await nflverse.weeklyStats(s)) {
      if (!r.player_id || r.team !== team || r.season_type !== "REG" || !filter(r)) continue;
      const p = bySeason.get(r.player_id) ?? { name: r.player_display_name, years: [] };
      if (!p.years.includes(s)) p.years.push(s);
      bySeason.set(r.player_id, p);
    }
  }
  return [...bySeason].map(([gsisId, p]) => ({ name: p.name, gsisId, detail: yearSpan(p.years) }));
}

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
