import { defineQuestion } from "../scripts/lib/spec";
import { num, startingQbs } from "../scripts/lib/queries";

export default defineQuestion({
  id: "short-qbs",
  prompt: "Name a QB 6 feet or shorter who started a game since 1999",
  category: "Oddities",
  note: "Listed height 6'0\" or less. Regular season or playoffs, 1999 to present.",
  candidates: () => startingQbs((p) => num(p.height) > 0 && num(p.height) <= 72),
});
