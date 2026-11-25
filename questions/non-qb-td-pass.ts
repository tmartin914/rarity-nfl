import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "non-qb-td-pass",
  prompt: "Name a non-QB who threw a touchdown pass since 1999",
  category: "Oddities",
  note: "Trick plays count. Regular season, 1999 to present.",
  candidates: () => gamesWhere(1999, (r) => r.position_group !== "QB" && num(r.passing_tds) > 0),
});
