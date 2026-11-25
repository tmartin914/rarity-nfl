"use client";

import { useMemo, useState, type FormEvent } from "react";
import { buildMatcher } from "@/lib/match";
import type { Result } from "@/lib/results";
import type { Question } from "@/lib/types";

/** Prompt plus answer box. Calls onDone once with a valid answer or a give-up. */
export function QuestionCard({
  question,
  label,
  onDone,
}: {
  question: Question;
  label: string;
  onDone: (r: Result) => void;
}) {
  const match = useMemo(() => buildMatcher(question.answers), [question]);
  const [guess, setGuess] = useState("");
  const [misses, setMisses] = useState<string[]>([]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = guess.trim();
    if (!text) return;
    const hit = match(text);
    setGuess("");
    if (!hit) return setMisses((m) => [text, ...m]);
    onDone({ answer: hit.name, score: hit.score, pct: hit.pct, tries: misses.length + 1, gaveUp: false });
  };

  const giveUp = () => {
    if (!confirm("Give up on this question? It scores 0.")) return;
    onDone({ answer: null, score: 0, pct: 0, tries: misses.length, gaveUp: true });
  };

  return (
    <section className="card prompt-card">
      <p className="field-label">{label}</p>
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
