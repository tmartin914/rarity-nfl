import { distance, normalize } from "./match";
import type { PlayerEntry } from "./types";

export const MIN_CHARS = 3;
const LIMIT = 6;

type Entry = { player: PlayerEntry; full: string; words: string[] };

export type Suggester = (input: string) => PlayerEntry[];

/**
 * Ranks players: first- or last-name prefix, then every typed word starting some name word,
 * then near-miss spellings. The typo pass only runs when prefixes don't fill the list,
 * since it's the slow part on a phone.
 */
export function buildSuggester(players: PlayerEntry[]): Suggester {
  const entries: Entry[] = players.map((player) => {
    const full = normalize(player[0]);
    return { player, full, words: full.split(" ") };
  });

  const top = (scored: { e: Entry; rank: number }[]) =>
    scored
      .sort(
        (a, b) =>
          a.rank - b.rank ||
          a.e.player[0].length - b.e.player[0].length ||
          a.e.player[0].localeCompare(b.e.player[0]) ||
          (b.e.player[3] ?? 0) - (a.e.player[3] ?? 0),
      )
      .slice(0, LIMIT)
      .map((s) => s.e.player);

  return (input) => {
    const q = normalize(input);
    if (q.length < MIN_CHARS) return [];
    const qWords = q.split(" ");
    const scored: { e: Entry; rank: number }[] = [];

    for (const e of entries) {
      if (e.full.startsWith(q) || e.words[e.words.length - 1].startsWith(q)) scored.push({ e, rank: 0 });
      else if (qWords.every((w) => e.words.some((x) => x.startsWith(w)))) scored.push({ e, rank: 1 });
    }
    if (scored.length >= LIMIT) return top(scored);

    const typos = q.length >= 8 ? 2 : 1;
    const seen = new Set(scored.map((s) => s.e));
    for (const e of entries) {
      if (seen.has(e)) continue;
      const d = Math.min(distance(q, e.full.slice(0, q.length)), ...e.words.map((w) => distance(q, w)));
      if (d <= typos) scored.push({ e, rank: 2 + d });
    }
    return top(scored);
  };
}

/** Color family for a position badge. */
export function positionGroup(position: string): string {
  if (["QB", "RB", "FB", "WR", "TE"].includes(position)) return position === "FB" ? "rb" : position.toLowerCase();
  if (["OT", "G", "C"].includes(position)) return "ol";
  if (["DE", "DT", "NT"].includes(position)) return "dl";
  if (["LB", "OLB", "ILB"].includes(position)) return "lb";
  if (["DB", "CB", "S"].includes(position)) return "db";
  if (position === "HC") return "hc";
  return "st";
}

export function careerSpan(first?: number, last?: number): string {
  if (!first) return "";
  return !last || last === first ? String(first) : `${first}–${last}`;
}
