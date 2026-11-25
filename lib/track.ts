import type { Result } from "./results";

const PLAYER_KEY = "rarity-nfl-player";

/** Anonymous ID for counting players across days. Not tied to any account or personal data. */
function playerId(): string {
  let id = localStorage.getItem(PLAYER_KEY);
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem(PLAYER_KEY, id);
  }
  return id;
}

/** Fire-and-forget: a failed send never affects the game. */
export function trackAnswer(day: number, idx: number, questionId: string, r: Result, misses: string[]) {
  try {
    void fetch("/api/answer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify({
        player: playerId(),
        day,
        idx,
        questionId,
        answer: r.answer,
        score: r.score,
        outcome: r.timedOut ? "timed_out" : r.gaveUp ? "gave_up" : "answered",
        misses: misses.slice(0, 30).map((m) => m.slice(0, 100)),
      }),
    }).catch(() => {});
  } catch {
    // Storage or fetch unavailable; skip tracking.
  }
}
