"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { buildMatcher } from "@/lib/match";
import type { Result } from "@/lib/results";
import { buildSuggester, careerSpan, positionGroup, type Suggester } from "@/lib/suggest";
import type { Question } from "@/lib/types";

let suggester: Promise<Suggester> | null = null;

function loadSuggester(): Promise<Suggester> {
  suggester ??= fetch("/data/players.json")
    .then((r) => (r.ok ? r.json() : []))
    .then(buildSuggester)
    .catch(() => buildSuggester([]));
  return suggester;
}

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

  const [suggest, setSuggest] = useState<Suggester | null>(null);
  useEffect(() => {
    loadSuggester().then((s) => setSuggest(() => s));
  }, []);
  const suggestions = useMemo(() => (suggest ? suggest(guess) : []), [suggest, guess]);

  const tryAnswer = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    const hit = match(text);
    setGuess("");
    if (!hit) return setMisses((m) => [text, ...m]);
    finish({ answer: hit.name, score: hit.score, pct: hit.pct, tries: misses.length + 1, gaveUp: false });
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    tryAnswer(guess);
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

      {suggestions.length > 0 && (
        <ul className="suggestions" aria-label="Player suggestions">
          {suggestions.map(([name, position, first, last]) => (
            <li key={`${name}|${position}|${first}`}>
              <button type="button" onPointerDown={(e) => e.preventDefault()} onClick={() => tryAnswer(name)}>
                <span className="suggestion-name">{name}</span>
                {position && <span className={`pos pos-${positionGroup(position)}`}>{position}</span>}
                <span className="suggestion-years">{careerSpan(first, last)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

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
