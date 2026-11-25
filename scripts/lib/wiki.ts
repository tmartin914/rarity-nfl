import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from "node:fs";
import { join } from "node:path";
import { CACHE_DIR } from "./nflverse";
import { normalize } from "../../lib/match";

const UA = "rarity-nfl/0.1 (https://github.com/tmartin914/rarity-nfl; personal trivia project)";
const headers = { "User-Agent": UA, "Api-User-Agent": UA };

/**
 * Pageviews are summed over this fixed window. It's pinned so the cache stays valid and played
 * questions keep their scores; moving VIEWS_TO refetches every player (about an hour).
 */
const VIEWS_FROM = "20160101";
const VIEWS_TO = "20261031";

function cacheFile<T>(name: string): { data: Record<string, T>; save: () => void } {
  mkdirSync(CACHE_DIR, { recursive: true });
  const path = join(CACHE_DIR, name);
  const data = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Record<string, T>) : {};
  // Write then rename, so killing a long run mid-save can't corrupt the cache.
  const save = () => {
    writeFileSync(`${path}.tmp`, JSON.stringify(data));
    renameSync(`${path}.tmp`, path);
  };
  return { data, save };
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getJson(url: string, tries = 10): Promise<any> {
  for (let i = 0; ; i++) {
    const res = await fetch(url, { headers });
    if (res.ok) return res.json();
    if (res.status === 404) return null;
    if (i >= tries - 1 || (res.status !== 429 && res.status < 500)) {
      throw new Error(`${res.status} ${url}`);
    }
    const wait = Math.max((Number(res.headers.get("retry-after")) || 0) * 1000, 2000 * 2 ** Math.min(i, 4));
    console.log(`  rate limited (${res.status}), waiting ${Math.round(wait / 1000)}s`);
    await sleep(wait);
  }
}

/** Pro Football Reference ID (e.g. BradTo00) → English Wikipedia title, via Wikidata P3561. */
export async function titlesForPfrIds(ids: string[]): Promise<Map<string, string>> {
  const cache = cacheFile<string | null>("wikidata-pfr.json");
  const missing = [...new Set(ids)].filter((id) => !(id in cache.data));

  for (let i = 0; i < missing.length; i += 150) {
    const batch = missing.slice(i, i + 150);
    const values = batch.map((id) => `"${id[0].toUpperCase()}/${id}"`).join(" ");
    const query = `SELECT ?pfr ?article WHERE {
      VALUES ?pfr { ${values} }
      ?item wdt:P3561 ?pfr .
      ?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/> .
    }`;
    const json = await getJson(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(query)}`);
    for (const id of batch) cache.data[id] = null;
    for (const b of json.results.bindings) {
      const id = String(b.pfr.value).split("/")[1];
      cache.data[id] = decodeURIComponent(String(b.article.value).split("/wiki/")[1]);
    }
    cache.save();
  }

  const out = new Map<string, string>();
  for (const id of ids) {
    const t = cache.data[id];
    if (t) out.set(id, t);
  }
  return out;
}

/** Fallback when there's no PFR ID: a Wikipedia search whose top football hit has the same name. */
export async function titleForName(name: string): Promise<string | null> {
  const cache = cacheFile<string | null>("wiki-search.json");
  if (name in cache.data) return cache.data[name];

  const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&format=json&srlimit=5&srsearch=${encodeURIComponent(`${name} American football`)}`;
  const json = await getJson(url);
  const want = normalize(name);
  const suffix = (s: string) => s.match(/\b(Jr|Sr|II|III|IV)\b/)?.[0] ?? "";
  const hit = (json?.query?.search ?? []).find(
    (r: { title: string }) =>
      !r.title.endsWith("(disambiguation)") &&
      suffix(r.title) === suffix(name) &&
      normalize(r.title.replace(/\s*\(.*\)$/, "")) === want,
  );
  const title = hit ? String(hit.title).replace(/ /g, "_") : null;
  cache.data[name] = title;
  cache.save();
  return title;
}

/** Follows redirects. Maps each title to its canonical title, or null if missing or a disambiguation page. */
export async function canonicalTitles(titles: string[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  for (let i = 0; i < titles.length; i += 50) {
    const batch = titles.slice(i, i + 50);
    const url = `https://en.wikipedia.org/w/api.php?action=query&format=json&redirects=1&prop=pageprops&ppprop=disambiguation&titles=${encodeURIComponent(batch.map((t) => t.replace(/_/g, " ")).join("|"))}`;
    const json = await getJson(url);
    const rename = new Map<string, string>();
    for (const r of [...(json.query.normalized ?? []), ...(json.query.redirects ?? [])]) rename.set(r.from, r.to);
    const pages = new Map<string, any>(Object.values(json.query.pages).map((p: any) => [p.title, p]));
    for (const t of batch) {
      let title = t.replace(/_/g, " ");
      while (rename.has(title)) title = rename.get(title)!;
      const page = pages.get(title);
      const ok = page && !("missing" in page) && !page.pageprops?.disambiguation;
      out.set(t, ok ? title.replace(/ /g, "_") : null);
    }
  }
  return out;
}

/** Total English Wikipedia pageviews (humans only) per title over the pinned window. */
export async function pageviews(titles: string[]): Promise<Map<string, number>> {
  const end = VIEWS_TO;
  const cache = cacheFile<number>(`pageviews-${VIEWS_FROM}-${end}.json`);
  const missing = [...new Set(titles)].filter((t) => !(t in cache.data));

  // The pageviews API throttles hard, so go one at a time and save after each so a rerun resumes.
  for (const [i, title] of missing.entries()) {
    const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/en.wikipedia/all-access/user/${encodeURIComponent(title)}/monthly/${VIEWS_FROM}/${end}`;
    const json = await getJson(url);
    cache.data[title] = (json?.items ?? []).reduce((s: number, it: { views: number }) => s + it.views, 0);
    cache.save();
    if ((i + 1) % 10 === 0 || i === missing.length - 1) console.log(`  pageviews ${i + 1}/${missing.length}`);
    await sleep(1000);
  }

  return new Map(titles.map((t) => [t, cache.data[t] ?? 0]));
}
