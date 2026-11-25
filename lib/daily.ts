import type { QuestionIndex, QuestionSummary } from "./types";

function dayValue(ymd: string): number {
  const [y, m, d] = ymd.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / 86_400_000;
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Daily #1 is the launch date, in the player's local time zone. */
export function dailyNumber(index: QuestionIndex, date = today()): number {
  return Math.max(1, dayValue(date) - dayValue(index.launch) + 1);
}

export function dailyQuestion(index: QuestionIndex, date = today()): QuestionSummary | null {
  if (!index.questions.length) return null;
  return index.questions[(dailyNumber(index, date) - 1) % index.questions.length];
}
