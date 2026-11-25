import { defineQuestion } from "../scripts/lib/spec";
import { nflverse } from "../scripts/lib/nflverse";

const IVY = ["Harvard", "Yale", "Princeton", "Penn", "Columbia", "Brown", "Cornell", "Dartmouth"];

export default defineQuestion({
  id: "ivy-league-players",
  prompt: "Name an Ivy League player who played in the NFL since 1999",
  category: "College",
  note: "Harvard, Yale, Princeton, Penn, Columbia, Brown, Cornell, or Dartmouth.",
  wiki: { "John Lovett": "John_Lovett", "Tom McCarthy": "none" },
  candidates: async () =>
    (await nflverse.players())
      .filter((p) => IVY.includes(p.college_name) && Number(p.last_season) >= 1999)
      .map((p) => ({ name: p.display_name, gsisId: p.gsis_id, detail: `${p.college_name} · ${p.position}` })),
});
