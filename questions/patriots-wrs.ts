import { defineQuestion } from "../scripts/lib/spec";
import { num, playedForTeam } from "../scripts/lib/queries";

export default defineQuestion({
  id: "patriots-wrs",
  prompt: "Name a wide receiver who caught a pass for the Patriots since 1999",
  category: "Team",
  note: "Regular season, 1999 to present.",
  candidates: () => playedForTeam("NE", 1999, (r) => r.position === "WR" && num(r.receptions) > 0),
});
