import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "qb-first-round",
  prompt: "Name a QB drafted in the 1st round since 2000",
  category: "Draft",
  note: "NFL Draft, 2000 to present.",
  candidates: () => draftPicks((r) => num(r.season) >= 2000 && r.round === "1" && r.position === "QB"),
});
