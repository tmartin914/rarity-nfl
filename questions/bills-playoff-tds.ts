import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, scoredTds } from "../scripts/lib/queries";

export default defineQuestion({
  id: "bills-playoff-tds",
  prompt: "Name a player who scored a playoff touchdown for the Bills since 1999",
  category: "Playoffs",
  note: "Any touchdown he scored himself, not touchdown passes. 1999 to present.",
  wiki: { "James Cook": "James_Cook_III" },
  formerTitles: { "James Cook": "James_Cook_(running_back)" },
  candidates: () => gamesWhere(1999, (r) => r.team === "BUF" && scoredTds(r) > 0, "POST"),
});
