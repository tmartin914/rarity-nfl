"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dailyNumber, dailySet } from "@/lib/daily";
import { readDay, scoreEmoji, SECONDS_PER_QUESTION, type Result } from "@/lib/results";
import type { QuestionIndex } from "@/lib/types";

export function Home({ index }: { index: QuestionIndex }) {
  const [day, setDay] = useState<number | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  const count = dailySet(index).length;

  useEffect(() => {
    const n = dailyNumber(index);
    setDay(n);
    setResults(readDay(n));
  }, [index]);

  if (day === null) return null;

  const total = results.reduce((s, r) => s + r.score, 0);
  const done = results.length >= count;
  const started = results.length > 0;

  return (
    <section className="card daily-card">
      <p className="field-label">Daily #{day}</p>
      <h2>Today’s Set</h2>
      <p className="hint">
        {count} questions, {SECONDS_PER_QUESTION} seconds each. Name a valid answer nobody else would think of: rarer
        answers score more, up to 100 per question.
      </p>

      {started && (
        <div className="daily-status">
          <span className="emoji-row">
            {results.map(scoreEmoji).join(" ")}
            {" ○".repeat(count - results.length)}
          </span>
          <strong>
            {total} / {count * 100}
          </strong>
        </div>
      )}

      <Link href="/daily" className="btn primary block">
        {done ? "See Results" : started ? "Continue" : "Play Daily"}
      </Link>
      {!done && <p className="hint">The timer starts when you tap.</p>}
    </section>
  );
}
