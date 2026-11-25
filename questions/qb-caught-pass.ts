import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "qb-caught-pass",
  prompt: "Name a QB who caught a pass since 1999",
  category: "Oddities",
  note: "Regular season, 1999 to present.",
  candidates: () => gamesWhere(1999, (r) => r.position === "QB" && num(r.receptions) > 0),
});
