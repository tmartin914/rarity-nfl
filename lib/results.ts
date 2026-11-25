const KEY = "rarity-nfl-results";

export type Result = {
  answer: string | null;
  score: number;
  pct: number;
  tries: number;
  gaveUp: boolean;
  /** Daily number if played as the daily question. */
  daily?: number;
  date: string;
};

export function readResults(): Record<string, Result> {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function saveResult(id: string, r: Result) {
  localStorage.setItem(KEY, JSON.stringify({ ...readResults(), [id]: r }));
}

export function shareText(prompt: string, r: Result, url: string): string {
  const filled = r.gaveUp ? 0 : Math.max(1, Math.round(r.score / 20));
  const bar = "🟩".repeat(filled) + "⬜".repeat(5 - filled);
  const title = r.daily ? `Rarity NFL #${r.daily} 🏈` : "Rarity NFL 🏈";
  const line = r.gaveUp ? `${bar} Gave up` : `${bar} ${r.score}/100 · ${r.tries} ${r.tries === 1 ? "try" : "tries"}`;
  return `${title}\n${prompt}\n${line}\n${url}`;
}
