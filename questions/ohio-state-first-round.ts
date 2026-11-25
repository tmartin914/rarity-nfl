import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "ohio-state-first-round",
  prompt: "Name an Ohio State player drafted in the 1st round since 1980",
  category: "Draft",
  note: "NFL Draft, 1980 to present.",
  candidates: () => draftPicks((r) => r.college === "Ohio St." && r.round === "1"),
});
