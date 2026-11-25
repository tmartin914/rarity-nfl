import { distance, normalize } from "./match";

export const MIN_CHARS = 3;
const LIMIT = 6;

type Entry = { name: string; full: string; words: string[] };

export type Suggester = (input: string) => string[];

/**
 * Ranks names: first- or last-name prefix, then every typed word starting some name word,
 * then near-miss spellings. The typo pass only runs when prefixes don't fill the list,
 * since it's the slow part on a phone.
 */
export function buildSuggester(names: string[]): Suggester {
  const entries: Entry[] = names.map((name) => {
    const full = normalize(name);
    return { name, full, words: full.split(" ") };
  });

  const top = (scored: { name: string; rank: number }[]) =>
    scored
      .sort((a, b) => a.rank - b.rank || a.name.length - b.name.length || a.name.localeCompare(b.name))
      .slice(0, LIMIT)
      .map((s) => s.name);

  return (input) => {
    const q = normalize(input);
    if (q.length < MIN_CHARS) return [];
    const qWords = q.split(" ");
    const scored: { name: string; rank: number }[] = [];

    for (const e of entries) {
      if (e.full.startsWith(q) || e.words[e.words.length - 1].startsWith(q)) scored.push({ name: e.name, rank: 0 });
      else if (qWords.every((w) => e.words.some((x) => x.startsWith(w)))) scored.push({ name: e.name, rank: 1 });
    }
    if (scored.length >= LIMIT) return top(scored);

    const typos = q.length >= 8 ? 2 : 1;
    const seen = new Set(scored.map((s) => s.name));
    for (const e of entries) {
      if (seen.has(e.name)) continue;
      const d = Math.min(distance(q, e.full.slice(0, q.length)), ...e.words.map((w) => distance(q, w)));
      if (d <= typos) scored.push({ name: e.name, rank: 2 + d });
    }
    return top(scored);
  };
}
