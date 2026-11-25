"use client";

import { useEffect, useMemo, useState } from "react";
import { dailyNumber, dailySet } from "@/lib/daily";
import {
  dayShareText,
  questionStart,
  readDay,
  readReviewing,
  saveDay,
  saveReviewing,
  scoreEmoji,
  SECONDS_PER_QUESTION,
  type Result,
} from "@/lib/results";
import { trackAnswer } from "@/lib/track";
import type { Question, QuestionIndex } from "@/lib/types";
import { AnswerList } from "./AnswerList";
import { QuestionCard } from "./QuestionCard";
import { ResultCard } from "./ResultCard";

export function Today({ index }: { index: QuestionIndex }) {
  const [day, setDay] = useState(0);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [results, setResults] = useState<Result[]>([]);
  /** Index of the result card being shown before moving on, or null while answering. */
  const [reviewing, setReviewing] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const n = dailyNumber(index);
    const set = dailySet(index);
    if (!set.length) return setError("No questions yet.");
    const saved = readDay(n);
    const review = readReviewing(n);
    setDay(n);
    setResults(saved);
    setReviewing(review !== null && review < saved.length ? review : null);
    Promise.all(
      set.map((s) => fetch(`/data/questions/${s.id}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))),
    )
      .then(setQuestions)
      .catch((e) => setError(`Couldn’t load today’s questions (${e.message}).`));
  }, [index]);

  const current = results.length;
  const deadline = useMemo(
    () =>
      questions && reviewing === null && current < questions.length
        ? questionStart(day, current) + SECONDS_PER_QUESTION * 1000
        : undefined,
    [questions, reviewing, current, day],
  );

  if (error) return <p className="error">{error}</p>;
  if (!questions) return <p className="hint">Loading…</p>;

  const total = results.reduce((s, r) => s + r.score, 0);
  const max = questions.length * 100;

  const answer = (r: Result) => {
    let misses: string[] = [];
    try {
      misses = JSON.parse(localStorage.getItem(`rarity-nfl-day-${day}-misses-${current}`) ?? "[]");
    } catch {}
    trackAnswer(day, current, questions[current].id, r, misses);
    const next = [...results, r];
    saveDay(day, next);
    saveReviewing(day, current);
    setResults(next);
    setReviewing(current);
  };

  const moveOn = () => {
    saveReviewing(day, null);
    setReviewing(null);
  };

  const share = async () => {
    const text = dayShareText(day, results, max, location.origin);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Dismissed or unsupported; copy instead.
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
  };

  const progress = (
    <div className="progress">
      <span>
        Daily #{day} · {results.map(scoreEmoji).join("")}
        {"○".repeat(questions.length - results.length)}
      </span>
      <strong>{total} pts</strong>
    </div>
  );

  if (reviewing !== null) {
    const last = reviewing === questions.length - 1;
    return (
      <div className="play">
        {progress}
        <ResultCard question={questions[reviewing]} result={results[reviewing]}>
          <button type="button" className="btn primary block" onClick={moveOn}>
            {last ? "See Total" : "Next Question"}
          </button>
        </ResultCard>
      </div>
    );
  }

  if (current < questions.length) {
    return (
      <div className="play">
        {progress}
        <QuestionCard
          key={questions[current].id}
          question={questions[current]}
          label={`Question ${current + 1} of ${questions.length} · ${questions[current].category}`}
          deadline={deadline}
          missesKey={`rarity-nfl-day-${day}-misses-${current}`}
          onDone={answer}
        />
      </div>
    );
  }

  return (
    <div className="play">
      <section className="card total-card">
        <p className="field-label">Daily #{day} · Final Score</p>
        <p className="score">
          {total}
          <span className="muted"> / {max}</span>
        </p>
        <p className="emoji-row">{results.map(scoreEmoji).join(" ")}</p>
        <button type="button" className="btn primary block" onClick={share}>
          {copied ? "Copied!" : "Share Result"}
        </button>
        <p className="hint">Come back tomorrow for a new set. Tap a question to see every answer.</p>
      </section>

      {questions.map((q, i) => {
        const r = results[i];
        return (
          <details key={q.id} className="card recap">
            <summary>
              <div>
                <small className="muted">{q.prompt}</small>
                <strong>{r.timedOut ? "Time’s up" : r.gaveUp ? "Gave up" : r.answer}</strong>
              </div>
              <span className="badge on">{r.score}</span>
            </summary>
            <AnswerList answers={q.answers} mine={r.answer} />
          </details>
        );
      })}
    </div>
  );
}
