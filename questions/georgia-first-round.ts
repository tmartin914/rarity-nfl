import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "georgia-first-round",
  prompt: "Name a Georgia player drafted in the 1st round since 1980",
  category: "Draft",
  note: "NFL Draft, 1980 to present.",
  candidates: () => draftPicks((r) => r.college === "Georgia" && r.round === "1"),
});
