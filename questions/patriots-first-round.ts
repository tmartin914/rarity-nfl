import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks } from "../scripts/lib/queries";

export default defineQuestion({
  id: "patriots-first-round",
  prompt: "Name a Patriots 1st-round draft pick since 1980",
  category: "Draft",
  note: "NFL Draft, 1980 to present.",
  candidates: () => draftPicks((r) => r.team === "NWE" && r.round === "1"),
});
