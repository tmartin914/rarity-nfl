import type { Answer } from "./types";

const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "v"]);

export function normalize(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.'’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w && !SUFFIXES.has(w))
    .join(" ");
}

function lastName(normalized: string): string {
  const parts = normalized.split(" ");
  return parts[parts.length - 1];
}

export function distance(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 3;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = prev[j];
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + (a[i - 1] === b[j - 1] ? 0 : 1));
      diag = tmp;
    }
  }
  return prev[b.length];
}

function allowedTypos(len: number): number {
  if (len >= 10) return 2;
  if (len >= 5) return 1;
  return 0;
}

export type Matcher = (input: string) => Answer | null;

/**
 * Matches full names and aliases, unique last names, and small typos.
 * When a name is shared (two Steve Smiths), the more popular answer wins.
 */
export function buildMatcher(answers: Answer[]): Matcher {
  const byKey = new Map<string, Answer>();
  const add = (key: string, a: Answer) => {
    const prev = byKey.get(key);
    if (!key || (prev && prev.views >= a.views)) return;
    byKey.set(key, a);
  };

  for (const a of answers) {
    for (const n of [a.name, ...a.aliases]) add(normalize(n), a);
  }

  const lastNames = new Map<string, Answer[]>();
  for (const a of answers) {
    const ln = lastName(normalize(a.name));
    if (ln.length < 3) continue;
    lastNames.set(ln, [...(lastNames.get(ln) ?? []), a]);
  }
  const lastOnly = new Map<string, Answer>();
  for (const [ln, list] of lastNames) {
    if (list.length === 1 && !byKey.has(ln)) lastOnly.set(ln, list[0]);
  }

  // Typos only count against full names; a fuzzy last name turns "Peyton" into Walter Payton.
  const keys = [...byKey.keys()];

  return (input) => {
    const q = normalize(input);
    if (!q) return null;
    const exact = byKey.get(q) ?? lastOnly.get(q);
    if (exact) return exact;

    const max = allowedTypos(q.length);
    if (max === 0) return null;
    let best: Answer | null = null;
    let bestDist = max + 1;
    let tie = false;
    for (const k of keys) {
      const d = distance(q, k);
      if (d > max) continue;
      const a = byKey.get(k)!;
      if (d < bestDist) {
        best = a;
        bestDist = d;
        tie = false;
      } else if (d === bestDist && a !== best) {
        tie = true;
      }
    }
    return tie ? null : best;
  };
}
