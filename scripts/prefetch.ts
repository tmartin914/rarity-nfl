/**
 * Warms .cache/ with the Wikipedia article and pageviews of every nflverse player and head coach,
 * so future question builds rarely hit the slow pageviews API. Takes hours; safe to stop at any
 * time (Ctrl-C) and rerun, since every lookup is cached as soon as it's made.
 *
 *   npm run prefetch                  # PFR-matched articles, then name searches for the rest
 *   npm run prefetch -- --no-search   # skip the name searches
 */
import { nflverse } from "./lib/nflverse";
import { canonicalTitles, pageviews, titleForName, titlesForPfrIds } from "./lib/wiki";

async function main() {
  const players = (await nflverse.players()).sort((a, b) => Number(b.last_season) - Number(a.last_season));

  console.log(`1/3 Matching ${players.length} players to Wikipedia via Wikidata…`);
  const byPfr = await titlesForPfrIds(players.filter((p) => p.pfr_id).map((p) => p.pfr_id));
  const titles = [...new Set(players.map((p) => byPfr.get(p.pfr_id)).filter((t): t is string => !!t))];

  console.log(`2/3 Pageviews for ${titles.length} matched articles (newest players first)…`);
  await pageviews(titles);

  if (process.argv.includes("--no-search")) return;
  const coaches = new Set<string>();
  for (const g of await nflverse.games()) [g.home_coach, g.away_coach].forEach((c) => c && coaches.add(c));
  const names = [
    ...coaches,
    ...new Set(players.filter((p) => !byPfr.get(p.pfr_id)).map((p) => p.display_name)),
  ];
  console.log(`3/3 Searching Wikipedia for ${names.length} unmatched names, then their pageviews…`);
  for (let i = 0; i < names.length; i += 200) {
    const found: string[] = [];
    for (const name of names.slice(i, i + 200)) {
      const t = await titleForName(name);
      if (t) found.push(t);
    }
    const canonical = await canonicalTitles(found);
    await pageviews([...canonical.values()].filter((t): t is string => !!t));
    console.log(`  searched ${Math.min(i + 200, names.length)}/${names.length}`);
  }
  console.log("Done. Every player's pageviews are cached.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
