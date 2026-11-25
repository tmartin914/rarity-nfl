import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "te-1000-yards",
  prompt: "Name a tight end with a 1,000-yard receiving season since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => r.position === "TE" && num(r.receiving_yards) >= 1000),
});
