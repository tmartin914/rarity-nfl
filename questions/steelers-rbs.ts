import { defineQuestion } from "../scripts/lib/spec";
import { num, playedForTeam } from "../scripts/lib/queries";

export default defineQuestion({
  id: "steelers-rbs",
  prompt: "Name a running back who had a carry for the Steelers since 1999",
  category: "Team",
  note: "Regular season, 1999 to present.",
  wiki: { "Chris Fuamatu-Ma'afala": "Chris_Fuamatu-Maʻafala" },
  candidates: () => playedForTeam("PIT", 1999, (r) => r.position === "RB" && num(r.carries) > 0),
});
