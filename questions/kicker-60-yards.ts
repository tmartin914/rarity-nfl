import { defineQuestion } from "../scripts/lib/spec";
import { num, seasonsWhere } from "../scripts/lib/queries";

export default defineQuestion({
  id: "kicker-60-yards",
  prompt: "Name a kicker who made a 60-yard field goal since 1999",
  category: "Stats",
  note: "Regular season, 1999 to present.",
  candidates: () => seasonsWhere(1999, undefined, (r) => num(r.fg_made_60_) > 0),
});
