"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { buildMatcher } from "@/lib/match";
import type { Result } from "@/lib/results";
import type { Question } from "@/lib/types";

/** Prompt plus answer box. Calls onDone once with a valid answer, a give-up, or a timeout. */
export function QuestionCard({
  question,
  label,
  deadline,
  missesKey,
  onDone,
}: {
  question: Question;
  label: string;
  /** Epoch ms when time runs out. No timer if omitted. */
  deadline?: number;
  /** localStorage key that keeps wrong guesses across refreshes. */
  missesKey?: string;
  onDone: (r: Result) => void;
}) {
  const match = useMemo(() => buildMatcher(question.answers), [question]);
  const [guess, setGuess] = useState("");
  const [misses, setMisses] = useState<string[]>(() => {
    if (!missesKey) return [];
    try {
      return JSON.parse(localStorage.getItem(missesKey) ?? "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    if (missesKey) localStorage.setItem(missesKey, JSON.stringify(misses));
  }, [missesKey, misses]);
  const [now, setNow] = useState(() => Date.now());
  const done = useRef(false);

  const finish = (r: Result) => {
    if (done.current) return;
    done.current = true;
    onDone(r);
  };

  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;

  useEffect(() => {
    if (!deadline) return;
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [deadline]);

  useEffect(() => {
    if (left === 0) finish({ answer: null, score: 0, pct: 0, tries: misses.length, gaveUp: true, timedOut: true });
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = guess.trim();
    if (!text) return;
    const hit = match(text);
    setGuess("");
    if (!hit) return setMisses((m) => [text, ...m]);
    finish({ answer: hit.name, score: hit.score, pct: hit.pct, tries: misses.length + 1, gaveUp: false });
  };

  const giveUp = () => {
    if (!confirm("Give up on this question? It scores 0.")) return;
    finish({ answer: null, score: 0, pct: 0, tries: misses.length, gaveUp: true });
  };

  return (
    <section className="card prompt-card">
      <div className="card-top">
        <p className="field-label">{label}</p>
        {left !== null && (
          <span className={`timer ${left <= 5 ? "low" : ""}`} aria-label={`${left} seconds left`}>
            0:{String(left).padStart(2, "0")}
          </span>
        )}
      </div>
      <h2>{question.prompt}</h2>
      {question.note && <p className="hint">{question.note}</p>}

      <form onSubmit={submit} className="guess-form">
        <input
          type="text"
          value={guess}
          onChange={(e) => setGuess(e.target.value)}
          placeholder="Type a player"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="words"
          spellCheck={false}
          enterKeyHint="go"
          autoFocus
          aria-label="Your answer"
        />
        <button type="submit" className="btn primary" disabled={!guess.trim()}>
          Submit
        </button>
      </form>

      {misses.length > 0 && (
        <div className="misses">
          <p className="error">“{misses[0]}” isn’t on the list. Try again.</p>
          {misses.length > 1 && <p className="hint">Also not on the list: {misses.slice(1).join(", ")}</p>}
        </div>
      )}

      <button type="button" className="link" onClick={giveUp}>
        Give up
      </button>
    </section>
  );
}
