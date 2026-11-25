import { defineQuestion } from "../scripts/lib/spec";
import { num, playedForTeam } from "../scripts/lib/queries";

export default defineQuestion({
  id: "bears-qbs",
  prompt: "Name a QB who threw a pass for the Bears since 1999",
  category: "Team",
  note: "Regular season, 1999 to present.",
  wiki: { "Jim Miller": "Jim_Miller_(quarterback)" },
  candidates: () => playedForTeam("CHI", 1999, (r) => r.position === "QB" && num(r.attempts) > 0),
});
