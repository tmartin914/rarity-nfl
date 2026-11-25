import type { QuestionIndex, QuestionSummary } from "./types";

export const SET_SIZE = 7;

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

/** Daily #n plays the next SET_SIZE questions in index order, wrapping around. */
export function dailySet(index: QuestionIndex, date = today()): QuestionSummary[] {
  const qs = index.questions;
  if (!qs.length) return [];
  const start = ((dailyNumber(index, date) - 1) * SET_SIZE) % qs.length;
  return Array.from({ length: Math.min(SET_SIZE, qs.length) }, (_, i) => qs[(start + i) % qs.length]);
}
