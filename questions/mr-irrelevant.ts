import { defineQuestion } from "../scripts/lib/spec";
import { draftPicks, num } from "../scripts/lib/queries";

export default defineQuestion({
  id: "mr-irrelevant",
  prompt: "Name a Mr. Irrelevant (last pick of the draft) since 1980",
  category: "Draft",
  note: "NFL Draft, 1980 to present.",
  candidates: () =>
    draftPicks((r, all) => {
      const last = Math.max(...all.filter((x) => x.season === r.season).map((x) => num(x.pick)));
      return num(r.pick) === last;
    }),
});
