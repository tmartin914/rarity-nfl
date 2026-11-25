/** Prints play counts from the production database. Needs `wrangler login` and Node 22 (`nvm use`). */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const sql = readFileSync("db/stats.sql", "utf8");
const titles = [...sql.matchAll(/^-- (.+)$/gm)].map((m) => m[1]);
const out = execFileSync("npx", ["wrangler", "d1", "execute", "rarity-nfl", "--remote", "--json", `--command=${sql}`], {
  encoding: "utf8",
});
const results: { results: Record<string, unknown>[] }[] = JSON.parse(out);
results.forEach((r, i) => {
  console.log(`\n${titles[i] ?? `Query ${i + 1}`}`);
  console.table(r.results);
});
