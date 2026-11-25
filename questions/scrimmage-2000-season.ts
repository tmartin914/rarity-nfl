import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "scrimmage-2000-season",
  prompt: "Name a player with 2,000 scrimmage yards in a season since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => num(r.rushing_yards) + num(r.receiving_yards) >= 2000),
});
