import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "passing-4500-season",
  prompt: "Name a QB with a 4,500-yard passing season since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => num(r.passing_yards) >= 4500),
});
