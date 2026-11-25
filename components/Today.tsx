"use client";

import { useEffect, useState } from "react";
import { dailyNumber, dailyQuestion } from "@/lib/daily";
import type { Question, QuestionIndex } from "@/lib/types";
import { Play } from "./Play";

export function Today({ index }: { index: QuestionIndex }) {
  const [state, setState] = useState<{ question: Question; daily: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const summary = dailyQuestion(index);
    if (!summary) return setError("No questions yet.");
    fetch(`/data/questions/${summary.id}.json`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((question: Question) => setState({ question, daily: dailyNumber(index) }))
      .catch((e) => setError(`Couldn’t load today’s question (${e.message}).`));
  }, [index]);

  if (error) return <p className="error">{error}</p>;
  if (!state) return <p className="hint">Loading…</p>;
  return <Play question={state.question} daily={state.daily} />;
}
