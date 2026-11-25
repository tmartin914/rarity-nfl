import { defineQuestion } from "../scripts/lib/spec";
import { gamesWhere, num, playersById, scoredTds } from "../scripts/lib/queries";

export default defineQuestion({
  id: "big-man-touchdowns",
  prompt: "Name a 300-pound player who scored a touchdown since 1999",
  category: "Oddities",
  note: "Listed at 300+ lbs. Any touchdown he scored himself, regular season, 1999 to present.",
  candidates: async () => {
    const players = await playersById();
    return gamesWhere(1999, (r) => scoredTds(r) > 0 && num(players.get(r.player_id)?.weight) >= 300);
  },
});
