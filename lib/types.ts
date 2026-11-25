export type Category = "Team" | "Awards" | "Draft" | "Stats";

export type Answer = {
  name: string;
  detail?: string;
  aliases: string[];
  views: number;
  /** Estimated share of people who would give this answer, 0–100. */
  pct: number;
  /** 1 (most obvious) to 100 (rarest). */
  score: number;
};

export type Question = {
  id: string;
  prompt: string;
  category: Category;
  note?: string;
  answers: Answer[];
};

export type QuestionSummary = {
  id: string;
  prompt: string;
  category: Category;
  answerCount: number;
};

export type QuestionIndex = {
  /** Local date (YYYY-MM-DD) of daily #1. */
  launch: string;
  /** Daily order: daily #n is questions[(n - 1) % length]. */
  questions: QuestionSummary[];
};
