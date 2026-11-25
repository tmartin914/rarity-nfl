export type Category =
  | "Team"
  | "Awards"
  | "Draft"
  | "Stats"
  | "Oddities"
  | "Names"
  | "College"
  | "Playoffs"
  | "Coaches"
  | "Pop Culture";

export type Answer = {
  name: string;
  detail?: string;
  aliases: string[];
  views: number;
  /** Estimated share of people who would give this answer, 0–100. */
  pct: number;
  /** Popularity decile: 10 for the most obvious tenth of answers, up to 100 for the rarest tenth. */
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

/** Autocomplete row in players.json. Names known only from hand-written answers have no position or years. */
export type PlayerEntry = [name: string, position?: string, firstSeason?: number, lastSeason?: number];

export type QuestionIndex = {
  /** Local date (YYYY-MM-DD) of daily #1. */
  launch: string;
  /** Daily order: daily #n plays the next 7 questions, wrapping around. */
  questions: QuestionSummary[];
};
