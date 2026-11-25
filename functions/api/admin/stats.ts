type Env = { DB: D1Database; ADMIN_KEY?: string };

async function authorized(request: Request, key: string | undefined): Promise<boolean> {
  const given = request.headers.get("Authorization")?.replace(/^Bearer /, "") ?? "";
  if (!key || !given) return false;
  const a = new TextEncoder().encode(given);
  const b = new TextEncoder().encode(key);
  return a.byteLength === b.byteLength && crypto.subtle.timingSafeEqual(a, b);
}

/** Read-only play stats for the admin page. `?day=N` picks the daily for the per-question breakdown. */
export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  if (!(await authorized(request, env.ADMIN_KEY))) return new Response("Unauthorized", { status: 401 });

  const url = new URL(request.url);
  const latest = await env.DB.prepare("SELECT MAX(day) AS day FROM answers").first<{ day: number | null }>();
  const day = Number(url.searchParams.get("day")) || latest?.day || 1;

  const [days, totals, questions, answers, misses] = await env.DB.batch([
    env.DB.prepare(
      `SELECT day, COUNT(*) AS players, SUM(n = 7) AS finished, ROUND(AVG(CASE WHEN n = 7 THEN total END)) AS avgTotal
       FROM (SELECT day, player, COUNT(*) AS n, SUM(score) AS total FROM answers GROUP BY day, player)
       GROUP BY day ORDER BY day DESC LIMIT 30`,
    ),
    env.DB.prepare(
      `SELECT COUNT(*) AS players, COALESCE(SUM(days > 1), 0) AS cameBack
       FROM (SELECT player, COUNT(DISTINCT day) AS days FROM answers GROUP BY player)`,
    ),
    env.DB.prepare(
      `SELECT idx, question_id AS questionId, COUNT(*) AS plays, ROUND(AVG(score)) AS avgScore,
              SUM(outcome = 'gave_up') AS gaveUp, SUM(outcome = 'timed_out') AS timedOut
       FROM answers WHERE day = ? GROUP BY idx, question_id ORDER BY idx`,
    ).bind(day),
    env.DB.prepare(
      `SELECT idx, answer, COUNT(*) AS n FROM answers
       WHERE day = ? AND answer IS NOT NULL GROUP BY idx, answer ORDER BY idx, n DESC`,
    ).bind(day),
    env.DB.prepare(
      `SELECT idx, j.value AS answer, COUNT(*) AS n FROM answers, json_each(answers.misses) AS j
       WHERE day = ? GROUP BY idx, j.value ORDER BY idx, n DESC`,
    ).bind(day),
  ]);

  return Response.json(
    { day, days: days.results, totals: totals.results[0], questions: questions.results, answers: answers.results, misses: misses.results },
    { headers: { "Cache-Control": "no-store" } },
  );
};
