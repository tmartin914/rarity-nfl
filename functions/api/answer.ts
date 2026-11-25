type Env = { DB: D1Database };

type Body = {
  player: string;
  day: number;
  idx: number;
  questionId: string;
  answer: string | null;
  score: number;
  outcome: "answered" | "gave_up" | "timed_out";
  misses: string[];
};

const text = (v: unknown, max: number) => typeof v === "string" && v.length > 0 && v.length <= max;
const int = (v: unknown, min: number, max: number) => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

function valid(b: Partial<Body>): b is Body {
  return (
    text(b.player, 64) &&
    int(b.day, 1, 100_000) &&
    int(b.idx, 0, 6) &&
    text(b.questionId, 80) &&
    /^[a-z0-9-]+$/.test(b.questionId!) &&
    (b.answer === null || text(b.answer, 100)) &&
    int(b.score, 0, 100) &&
    b.score! % 10 === 0 &&
    ["answered", "gave_up", "timed_out"].includes(b.outcome!) &&
    Array.isArray(b.misses) &&
    b.misses.length <= 30 &&
    b.misses.every((m) => text(m, 100))
  );
}

/** Records one finished daily question. Repeats for the same player, day, and question are ignored. */
export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  let body: Partial<Body>;
  try {
    body = await request.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  if (!valid(body)) return new Response("Invalid answer", { status: 400 });

  await env.DB.prepare(
    `INSERT OR IGNORE INTO answers (player, day, idx, question_id, answer, score, outcome, misses)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  )
    .bind(body.player, body.day, body.idx, body.questionId, body.answer, body.score, body.outcome, JSON.stringify(body.misses))
    .run();
  return new Response(null, { status: 204 });
};
