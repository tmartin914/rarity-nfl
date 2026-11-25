import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "rushing-15-td-season",
  prompt: "Name a player with 15 rushing TDs in a season since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => num(r.rushing_tds) >= 15),
});
