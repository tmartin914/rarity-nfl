/**
 * Builds public/data/questions/<id>.json from questions/<id>.ts.
 *
 *   npm run questions            # build every spec
 *   npm run questions -- a b     # build only these ids
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { nflverse, type Row } from "./lib/nflverse";
import { canonicalTitles, pageviews, titleForName, titlesForPfrIds } from "./lib/wiki";
import type { Candidate, QuestionSpec } from "./lib/spec";
import { NICKNAMES } from "./lib/nicknames";
import { normalize } from "../lib/match";
import type { Answer, PlayerEntry, Question, QuestionIndex, QuestionSummary } from "../lib/types";

const SPECS = join(process.cwd(), "questions");
const OUT = join(process.cwd(), "public", "data");
const INDEX = join(OUT, "index.json");

type Merged = Candidate & { details: string[]; aliasSet: Set<string> };

let playersByGsis: Map<string, Row> | null = null;
let playersByPfr: Map<string, Row> | null = null;

async function playerMaps() {
  if (!playersByGsis || !playersByPfr) {
    const rows = await nflverse.players();
    playersByGsis = new Map(rows.filter((r) => r.gsis_id).map((r) => [r.gsis_id, r]));
    playersByPfr = new Map(rows.filter((r) => r.pfr_id).map((r) => [r.pfr_id, r]));
  }
  return { byGsis: playersByGsis, byPfr: playersByPfr };
}

function nameVariants(p: Row): string[] {
  const out = [p.display_name];
  for (const first of [p.first_name, p.football_name, p.common_first_name]) {
    if (first && p.last_name) out.push(`${first} ${p.last_name}`);
  }
  return out.filter(Boolean);
}

async function merge(cands: Candidate[]): Promise<Merged[]> {
  const { byGsis, byPfr } = await playerMaps();
  const out = new Map<string, Merged>();

  for (const c of cands) {
    const player = (c.gsisId && byGsis.get(c.gsisId)) || (c.pfrId && byPfr.get(c.pfrId)) || undefined;
    const pfrId = c.pfrId || player?.pfr_id || undefined;
    const key = pfrId || c.gsisId || normalize(c.name);

    let m = out.get(key);
    if (!m) {
      m = { ...c, pfrId, details: [], aliasSet: new Set() };
      out.set(key, m);
    }
    if (c.detail && !m.details.includes(c.detail)) m.details.push(c.detail);
    const nicknames = NICKNAMES[c.name] ?? [];
    for (const a of [...(c.aliases ?? []), ...nicknames, ...(player ? nameVariants(player) : []), c.name]) m.aliasSet.add(a);
    m.wiki ||= c.wiki;
  }
  return [...out.values()];
}

async function resolveTitles(list: Merged[]): Promise<Map<Merged, string>> {
  const byPfr = await titlesForPfrIds(list.filter((m) => m.pfrId && !m.wiki).map((m) => m.pfrId!));
  const overrides = await canonicalTitles(list.filter((m) => m.wiki && m.wiki !== "none").map((m) => m.wiki!));
  const out = new Map<Merged, string>();
  const searched = new Map<Merged, string>();
  for (const m of list) {
    if (m.wiki === "none") continue;
    if (m.wiki && !overrides.get(m.wiki)) {
      console.log(`  ⚠ wiki "${m.wiki}" for ${m.name} is missing or a disambiguation page`);
    }
    const known = (m.wiki && overrides.get(m.wiki)) || (m.pfrId && byPfr.get(m.pfrId));
    if (known) out.set(m, known);
    else {
      const t = await titleForName(m.name);
      if (t) searched.set(m, t);
    }
  }

  const checked = await canonicalTitles([...searched.values()]);
  for (const [m, t] of searched) {
    const ok = checked.get(t);
    if (ok) {
      out.set(m, ok);
      if (ok !== m.name.replace(/ /g, "_")) console.log(`  ~ ${m.name} → ${ok} (search, check it's the right person)`);
    } else {
      console.log(`  ⚠ ${m.name}: search found "${t}", a disambiguation page. Add a wiki override.`);
    }
  }
  return out;
}

function score(list: { m: Merged; views: number }[]): Answer[] {
  const sorted = [...list].sort((a, b) => b.views - a.views);
  const total = sorted.reduce((s, x) => s + x.views, 0) || 1;
  const n = sorted.length;
  return sorted.map(({ m, views }) => {
    const morePopular = sorted.filter((x) => x.views > views).length;
    const name = m.name;
    return {
      name,
      ...(m.details.length ? { detail: m.details.join(", ") } : {}),
      aliases: [...m.aliasSet].filter((a) => normalize(a) !== normalize(name)),
      views,
      pct: Math.round((views / total) * 1000) / 10,
      score: 10 * (Math.floor((10 * morePopular) / n) + 1),
    };
  });
}

function report(q: Question, missing: string[]) {
  const fmt = (a: Answer) => `${a.name} (${a.pct}% · ${a.score}${a.detail ? ` · ${a.detail}` : ""})`;
  console.log(`\n✔ ${q.id}: ${q.answers.length} answers — "${q.prompt}"`);
  console.log(`  most popular: ${q.answers.slice(0, 8).map(fmt).join("; ")}`);
  console.log(`  rarest:       ${q.answers.slice(-6).map(fmt).join("; ")}`);
  if (missing.length) console.log(`  ⚠ no Wikipedia article (scored as rarest): ${missing.join(", ")}`);
}

async function build(spec: QuestionSpec): Promise<QuestionSummary> {
  console.log(`\n▶ ${spec.id}`);
  const merged = await merge(await spec.candidates(nflverse));
  for (const m of merged) m.wiki = spec.wiki?.[m.name] ?? m.wiki;
  if (!merged.length) throw new Error(`${spec.id}: no candidates`);

  const titles = await resolveTitles(merged);
  const formerTitles = Object.values(spec.formerTitles ?? {});
  const views = await pageviews([...titles.values(), ...formerTitles]);
  const missing = merged.filter((m) => !titles.has(m)).map((m) => m.name);
  const viewsOf = (m: Merged) => {
    const former = spec.formerTitles?.[m.name];
    return (views.get(titles.get(m) ?? "") ?? 0) + (former ? views.get(former) ?? 0 : 0);
  };

  const question: Question = {
    id: spec.id,
    prompt: spec.prompt,
    category: spec.category,
    ...(spec.note ? { note: spec.note } : {}),
    answers: score(merged.map((m) => ({ m, views: viewsOf(m) }))),
  };

  mkdirSync(join(OUT, "questions"), { recursive: true });
  writeFileSync(join(OUT, "questions", `${spec.id}.json`), JSON.stringify(question));
  report(question, missing);
  return { id: spec.id, prompt: spec.prompt, category: spec.category, answerCount: question.answers.length };
}

function localDate(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

async function main() {
  const only = process.argv.slice(2);
  const files = readdirSync(SPECS).filter((f) => f.endsWith(".ts"));
  const specs: QuestionSpec[] = [];
  for (const f of files) {
    const mod = await import(pathToFileURL(join(SPECS, f)).href);
    const spec: QuestionSpec = mod.default?.default ?? mod.default;
    if (spec.id !== f.replace(/\.ts$/, "")) throw new Error(`${f}: id must match file name`);
    if (!only.length || only.includes(spec.id)) specs.push(spec);
  }
  const unknown = only.filter((id) => !specs.some((s) => s.id === id));
  if (unknown.length) throw new Error(`No spec for: ${unknown.join(", ")}`);

  const index: QuestionIndex = existsSync(INDEX)
    ? JSON.parse(readFileSync(INDEX, "utf8"))
    : { launch: localDate(), questions: [] };

  for (const spec of specs) {
    const summary = await build(spec);
    const i = index.questions.findIndex((q) => q.id === summary.id);
    if (i >= 0) index.questions[i] = summary;
    else index.questions.push(summary);
  }

  const ids = new Set(files.map((f) => f.replace(/\.ts$/, "")));
  index.questions = index.questions.filter((q) => ids.has(q.id));
  writeFileSync(INDEX, JSON.stringify(index, null, 2) + "\n");
  console.log(`\nindex: ${index.questions.length} questions, daily #1 = ${index.launch}`);
  await writePlayerNames(index);
}

/**
 * Autocomplete list: every nflverse player, every head coach since 1999, plus every answer, so
 * suggestions fix spelling without revealing which names are valid. nflverse is thin before 1970,
 * hence the answers.
 */
async function writePlayerNames(index: QuestionIndex) {
  const players: PlayerEntry[] = [];
  const names = new Set<string>();
  const seen = new Set<string>();
  for (const p of await nflverse.players()) {
    const entry: PlayerEntry = [p.display_name, POSITION[p.position] ?? p.position, Number(p.rookie_season), Number(p.last_season)];
    const key = `${normalize(p.display_name)}|${entry.slice(1).join("|")}`;
    if (seen.has(key)) continue;
    seen.add(key);
    names.add(normalize(p.display_name));
    players.push(entry);
  }
  const coachYears = new Map<string, number[]>();
  for (const g of await nflverse.games()) {
    for (const coach of [g.home_coach, g.away_coach]) {
      if (coach) coachYears.set(coach, [...(coachYears.get(coach) ?? []), +g.season]);
    }
  }
  for (const [coach, years] of coachYears) {
    names.add(normalize(coach));
    players.push([coach, "HC", Math.min(...years), Math.max(...years)]);
  }
  const addBare = (name: string) => {
    const key = normalize(name);
    if (key && !names.has(key)) {
      names.add(key);
      players.push([name]);
    }
  };
  for (const nicknames of Object.values(NICKNAMES)) nicknames.forEach(addBare);
  for (const q of index.questions) {
    const question: Question = JSON.parse(readFileSync(join(OUT, "questions", `${q.id}.json`), "utf8"));
    for (const a of question.answers) addBare(a.name);
  }
  players.sort((a, b) => a[0].localeCompare(b[0]) || (a[2] ?? 0) - (b[2] ?? 0));
  writeFileSync(join(OUT, "players.json"), JSON.stringify(players));
  console.log(`players: ${players.length} entries for autocomplete`);
}

/** nflverse mixes old and new labels for the same spot. */
const POSITION: Record<string, string> = { SAF: "S", FS: "S", MLB: "ILB", OL: "G", DL: "DE" };

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
