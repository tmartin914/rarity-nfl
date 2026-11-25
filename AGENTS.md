# Rarity NFL

Mobile-first NFL trivia for a small friend group. Each question has many valid answers; you get one valid answer (unlimited retries on invalid ones) and score higher the rarer it is. Inspired by krillion.io.

## How it fits together

- `questions/<id>.ts` — one spec per question: prompt, category, note, and a `candidates()` function returning the valid answers. The file name must equal `id`.
- `npm run questions [-- id ...]` — builds `public/data/questions/<id>.json` and updates `public/data/index.json`. No args = rebuild everything.
- The Next.js app (`app/`, `components/`) only reads those JSON files. No backend, no database; results live in `localStorage`.

## Data sources

- **Answers:** [nflverse](https://github.com/nflverse/nflverse-data/releases) CSVs via `scripts/lib/nflverse.ts` (draft picks 1980+, players, season and weekly stats 1999+). Helpers in `scripts/lib/queries.ts`: `draftPicks(filter)`, `seasonsWhere(from, to, filter)`, `playedForTeam(team, from, filter)`. For things nflverse lacks (awards, pre-1999 stats), hand-write the list from a Wikipedia page and cite it in a comment, as in `questions/nfl-mvps.ts`.
- **Rarity:** total English Wikipedia pageviews since 2016. Player → article goes PFR ID → Wikidata (P3561) when we have an ID, otherwise a Wikipedia search. For ambiguous names, set `wiki: "Exact_Title"` on a hand-written candidate, or add `wiki: { "Jim Miller": "Jim_Miller_(quarterback)" }` to the spec for nflverse-generated answers.
- `pct` = share of total pageviews in the answer set; `score` = 1–100 rank percentile (100 = rarest).

## Adding a question

1. Write `questions/<id>.ts`. Prompts are sentences ("Name a ..."); notes are sentence-case help text stating the scope ("Regular season, 1999 to present.").
2. Run `npm run questions -- <id>` and read the report:
   - **most popular / rarest** should pass a gut check.
   - `~ Name → Title (search ...)` lines resolved by search; confirm it's the right person or add a `wiki` override.
   - `⚠` lines are missing articles or bad overrides; fix them.
3. New questions are appended to the daily rotation. Don't reorder `public/data/index.json`, or past daily numbers shift.

## Gotchas

- The Wikimedia pageviews API rate-limits hard (429 with ~45s Retry-After). The script goes one request per second and caches every result in `.cache/`, so a killed build resumes where it left off. A first build of a big question can take several minutes; don't pipe its output through `grep`/`tail`, or progress is hidden.
- Pageviews measure overall fame, not fame for this question. A backup QB who's famous for something else (Nick Foles on the Bears, Doug Pederson on the Browns) will look common. Fix with a `wiki` override only if the article is wrong; otherwise accept it.
- `next dev` needs to run outside the Cursor sandbox (it calls `os.networkInterfaces`).
- Don't use Python in this repo.

## UI conventions

Styling mirrors `../find-airbnbs`: plain CSS variables in `app/globals.css`, teal accent in light, cyan in dark, 10–14px radii, no animations. Title Case for labels, buttons, and tabs; sentence case for help text, messages, and `aria-label`s.
