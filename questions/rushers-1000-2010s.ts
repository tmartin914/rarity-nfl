import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "rushers-1000-2010s",
  prompt: "Name a player with a 1,000-yard rushing season in the 2010s",
  category: "Stats",
  note: "Regular season, 2010–2019.",
  candidates: () => seasonsWhere(2010, 2019, (r) => num(r.rushing_yards) >= 1000),
});
