import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "qb-rush-600-season",
  prompt: "Name a QB with a 600-yard rushing season since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => r.position === "QB" && num(r.rushing_yards) >= 600),
});
