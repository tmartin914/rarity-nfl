import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "wr-first-round-2010s",
  prompt: "Name a WR drafted in the 1st round in the 2010s",
  category: "Draft",
  note: "NFL Draft, 2010–2019.",
  candidates: () =>
    draftPicks((r) => r.round === "1" && r.position === "WR" && num(r.season) >= 2010 && num(r.season) <= 2019),
});
