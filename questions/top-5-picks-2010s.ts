import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "top-5-picks-2010s",
  prompt: "Name a top-5 draft pick since 2010",
  category: "Draft",
  note: "Picks 1 through 5, 2010 draft to present.",
  candidates: () => draftPicks((r) => +r.season >= 2010 && +r.pick <= 5),
});
