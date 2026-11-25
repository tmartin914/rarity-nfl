import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "rb-first-round-2000s",
  prompt: "Name a running back drafted in the 1st round in the 2000s",
  category: "Draft",
  note: "NFL Draft, 2000 to 2009.",
  candidates: () => draftPicks((r) => r.position === "RB" && r.round === "1" && +r.season >= 2000 && +r.season <= 2009),
});
