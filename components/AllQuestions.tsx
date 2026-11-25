"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { readPractice, type Result } from "@/lib/results";
import type { QuestionIndex } from "@/lib/types";

export function AllQuestions({ index }: { index: QuestionIndex }) {
  const [results, setResults] = useState<Record<string, Result>>({});

  useEffect(() => {
    setResults(readPractice());
  }, []);

  return (
    <>
      <p className="hint intro">Practice any question. These don’t count toward your daily score.</p>
      <ul className="question-list">
        {index.questions.map((q) => {
          const r = results[q.id];
          return (
            <li key={q.id}>
              <Link href={`/q/${q.id}`} className="card question-row">
                <div>
                  <p className="field-label">{q.category}</p>
                  <strong>{q.prompt}</strong>
                  <small className="muted">{q.answerCount} answers</small>
                </div>
                <span className={`badge ${r ? "on" : ""}`}>{r ? r.score : "Play"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </>
  );
}
