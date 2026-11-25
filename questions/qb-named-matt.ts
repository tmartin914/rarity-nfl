import { defineQuestion } from "../scripts/lib/spec";
import { startingQbs } from "../scripts/lib/queries";

export default defineQuestion({
  id: "qb-named-matt",
  prompt: "Name a QB named Matt who started a game since 1999",
  category: "Names",
  note: "Matt or Matthew. Regular season or playoffs, 1999 to present.",
  candidates: () => startingQbs((p) => /^Matt(hew)? /.test(p.display_name)),
});
