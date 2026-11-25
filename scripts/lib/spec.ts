import type { Category } from "../../lib/types";
import type { Nflverse } from "./nflverse";

export type Candidate = {
  name: string;
  /** Pro Football Reference ID, e.g. "BradTo00". Best way to find the Wikipedia article. */
  pfrId?: string;
  /** nflverse/NFL player ID, e.g. "00-0019596". Mapped to a PFR ID via players.csv. */
  gsisId?: string;
  /** Wikipedia title override, e.g. "Steve_Smith_Sr.". */
  wiki?: string;
  aliases?: string[];
  /** Shown in the answer list, e.g. "2012" or "2004 · Rd 1, Pick 1 · SD". Merged with ", " for duplicates. */
  detail?: string;
};

export type QuestionSpec = {
  id: string;
  prompt: string;
  category: Category;
  /** Sentence-case help text shown under the prompt, e.g. "Regular season, 1999–2025." */
  note?: string;
  /** Wikipedia title overrides by answer name, for when the automatic lookup picks the wrong person. */
  wiki?: Record<string, string>;
  candidates: (data: Nflverse) => Promise<Candidate[]> | Candidate[];
};

export const defineQuestion = (spec: QuestionSpec) => spec;
