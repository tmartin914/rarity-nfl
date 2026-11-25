import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "first-overall-picks",
  prompt: "Name a No. 1 overall draft pick since 1980",
  category: "Draft",
  note: "NFL Draft, 1980 to present.",
  candidates: () => draftPicks((r) => r.round === "1" && r.pick === "1"),
});
