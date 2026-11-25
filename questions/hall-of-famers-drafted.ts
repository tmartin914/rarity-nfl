import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "hall-of-famers-drafted",
  prompt: "Name a Pro Football Hall of Famer drafted since 1980",
  category: "Awards",
  note: "Players only, any round. Undrafted inductees don’t count.",
  candidates: () => draftPicks((r) => r.hof === "TRUE"),
});
