"use client";

import { useEffect, useState } from "react";
import { readPractice, savePractice, type Result } from "@/lib/results";
import type { Question } from "@/lib/types";
import { AnswerList } from "./AnswerList";
import { QuestionCard } from "./QuestionCard";
import { ResultCard } from "./ResultCard";

/** Practice mode: one question, no effect on the daily score. */
export function Play({ question }: { question: Question }) {
  const [result, setResult] = useState<Result | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setResult(readPractice()[question.id] ?? null);
    setLoaded(true);
  }, [question.id]);

  if (!loaded) return null;

  if (!result) {
    return (
      <div className="play">
        <QuestionCard
          question={question}
          label={`Practice · ${question.category}`}
          onDone={(r) => {
            savePractice(question.id, r);
            setResult(r);
          }}
        />
      </div>
    );
  }

  return (
    <div className="play">
      <ResultCard question={question} result={result}>
        <button
          type="button"
          className="link"
          onClick={() => setResult(null)}
        >
          Play again
        </button>
      </ResultCard>
      <section className="card">
        <AnswerList answers={question.answers} mine={result.answer} />
      </section>
    </div>
  );
}
