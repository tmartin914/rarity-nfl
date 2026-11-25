import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Question, QuestionIndex } from "./types";

const DIR = join(process.cwd(), "public", "data");

export function readIndex(): QuestionIndex {
  const path = join(DIR, "index.json");
  if (!existsSync(path)) return { launch: "2026-11-24", questions: [] };
  return JSON.parse(readFileSync(path, "utf8"));
}

export function readQuestion(id: string): Question | null {
  const path = join(DIR, "questions", `${id}.json`);
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : null;
}
