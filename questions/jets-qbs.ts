import { defineQuestion } from "../scripts/lib/spec";
import { num, playedForTeam } from "../scripts/lib/queries";

export default defineQuestion({
  id: "jets-qbs",
  prompt: "Name a QB who threw a pass for the Jets since 1999",
  category: "Team",
  note: "Regular season, 1999 to present.",
  candidates: () => playedForTeam("NYJ", 1999, (r) => r.position === "QB" && num(r.attempts) > 0),
});
