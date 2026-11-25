import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, scoredTds } from "../scripts/lib/queries";

export default defineQuestion({
  id: "hyphenated-names",
  prompt: "Name a player with a hyphenated last name who scored a touchdown since 1999",
  category: "Names",
  note: "Like Smith-Schuster. Regular season, 1999 to present.",
  wiki: { "Chris Fuamatu-Ma'afala": "Chris_Fuamatu-Maʻafala" },
  candidates: () => gamesWhere(1999, (r) => scoredTds(r) > 0 && /\S+-\S+$/.test(r.player_display_name.replace(/ (Jr\.|Sr\.|II|III|IV)$/, ""))),
});
