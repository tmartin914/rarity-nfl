export type Result = {
  answer: string | null;
  /** 10–100, or 0 when the player gave up. */
  score: number;
  pct: number;
  tries: number;
  gaveUp: boolean;
  timedOut?: boolean;
};

export const SECONDS_PER_QUESTION = 30;

/** Which result card daily #n is showing, so a refresh lands back on it instead of skipping ahead. */
export function readReviewing(n: number): number | null {
  const v = localStorage.getItem(`rarity-nfl-day-${n}-reviewing`);
  return v === null ? null : Number(v);
}

export function saveReviewing(n: number, i: number | null) {
  const key = `rarity-nfl-day-${n}-reviewing`;
  if (i === null) localStorage.removeItem(key);
  else localStorage.setItem(key, String(i));
}

/** When question i of daily #n was first shown, so reloading doesn't reset the clock. */
export function questionStart(n: number, i: number): number {
  const key = `rarity-nfl-day-${n}-start-${i}`;
  const saved = Number(localStorage.getItem(key));
  if (saved) return saved;
  const now = Date.now();
  localStorage.setItem(key, String(now));
  return now;
}

const PRACTICE_KEY = "rarity-nfl-practice";
const dayKey = (n: number) => `rarity-nfl-day-${n}`;

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

export const readPractice = () => read<Record<string, Result>>(PRACTICE_KEY, {});

export function savePractice(id: string, r: Result) {
  localStorage.setItem(PRACTICE_KEY, JSON.stringify({ ...readPractice(), [id]: r }));
}

/** Results for daily #n, in question order. */
export const readDay = (n: number) => read<Result[]>(dayKey(n), []);

export function saveDay(n: number, results: Result[]) {
  localStorage.setItem(dayKey(n), JSON.stringify(results));
}

export function scoreEmoji(r: Result): string {
  if (r.timedOut) return "⏱️";
  if (r.gaveUp) return "❌";
  if (r.score >= 90) return "🟣";
  if (r.score >= 70) return "🟢";
  if (r.score >= 40) return "🟡";
  return "⚪";
}

export function dayShareText(n: number, results: Result[], max: number, url: string): string {
  const total = results.reduce((s, r) => s + r.score, 0);
  return `Rarity NFL #${n} 🏈\n${total} / ${max}\n${results.map(scoreEmoji).join("")}\n${url}`;
}
