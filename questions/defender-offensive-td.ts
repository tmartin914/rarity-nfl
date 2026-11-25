import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "defender-offensive-td",
  prompt: "Name a defensive player who scored a rushing or receiving touchdown since 1999",
  category: "Oddities",
  note: "Defensive linemen, linebackers, and defensive backs. Regular season, 1999 to present.",
  candidates: () =>
    gamesWhere(1999, (r) => ["DL", "LB", "DB"].includes(r.position_group) && num(r.rushing_tds) + num(r.receiving_tds) > 0),
});
