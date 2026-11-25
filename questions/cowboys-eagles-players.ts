import { defineQuestion } from "../scripts/lib/spec";
import { playedForBoth } from "../scripts/lib/queries";

export default defineQuestion({
  id: "cowboys-eagles-players",
  prompt: "Name a player who played for both the Cowboys and the Eagles since 1999",
  category: "Team",
  note: "Regular season, 1999 to present. Needs a recorded stat for each team, so most offensive linemen don’t count.",
  candidates: () => playedForBoth("DAL", "PHI", 1999),
});
