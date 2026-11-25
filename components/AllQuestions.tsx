"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dailyQuestion } from "@/lib/daily";
import { readResults, type Result } from "@/lib/results";
import type { QuestionIndex } from "@/lib/types";

export function AllQuestions({ index }: { index: QuestionIndex }) {
  const [results, setResults] = useState<Record<string, Result>>({});
  const [todayId, setTodayId] = useState<string | null>(null);

  useEffect(() => {
    setResults(readResults());
    setTodayId(dailyQuestion(index)?.id ?? null);
  }, [index]);

  return (
    <ul className="question-list">
      {index.questions.map((q) => {
        const r = results[q.id];
        return (
          <li key={q.id}>
            <Link href={`/q/${q.id}`} className="card question-row">
              <div>
                <p className="field-label">
                  {q.category}
                  {q.id === todayId ? " · Today" : ""}
                </p>
                <strong>{q.prompt}</strong>
                <small className="muted">{q.answerCount} answers</small>
              </div>
              <span className={`badge ${r ? "on" : ""}`}>{r ? (r.gaveUp ? "Gave Up" : `${r.score}`) : "Play"}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
