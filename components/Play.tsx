"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { buildMatcher } from "@/lib/match";
import { readResults, saveResult, shareText, type Result } from "@/lib/results";
import { today } from "@/lib/daily";
import type { Question } from "@/lib/types";

const fmtPct = (p: number) => (p < 0.1 ? "<0.1%" : `${p}%`);

export function Play({ question, daily }: { question: Question; daily?: number }) {
  const match = useMemo(() => buildMatcher(question.answers), [question]);
  const [result, setResult] = useState<Result | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [guess, setGuess] = useState("");
  const [misses, setMisses] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setResult(readResults()[question.id] ?? null);
    setLoaded(true);
  }, [question.id]);

  const finish = (r: Result) => {
    saveResult(question.id, r);
    setResult(r);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = guess.trim();
    if (!text) return;
    const hit = match(text);
    if (!hit) {
      setMisses((m) => [text, ...m]);
      setGuess("");
      return;
    }
    finish({ answer: hit.name, score: hit.score, pct: hit.pct, tries: misses.length + 1, gaveUp: false, daily, date: today() });
  };

  const giveUp = () => {
    if (!confirm("Give up and see every answer?")) return;
    finish({ answer: null, score: 0, pct: 0, tries: misses.length, gaveUp: true, daily, date: today() });
  };

  const share = async () => {
    if (!result) return;
    const text = shareText(question.prompt, result, `${location.origin}/q/${question.id}`);
    if (navigator.share) {
      try {
        await navigator.share({ text });
        return;
      } catch {
        // Fall through to copying when the share sheet is dismissed or unavailable.
      }
    }
    await navigator.clipboard.writeText(text);
    setCopied(true);
  };

  return (
    <div className="play">
      <section className="card prompt-card">
        <p className="field-label">
          {daily ? `Daily #${daily} · ` : ""}
          {question.category}
        </p>
        <h2>{question.prompt}</h2>
        {question.note && <p className="hint">{question.note}</p>}

        {loaded && !result && (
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
        )}

        {!result && misses.length > 0 && (
          <div className="misses">
            <p className="error">“{misses[0]}” isn’t on the list. Try again.</p>
            {misses.length > 1 && <p className="hint">Also not on the list: {misses.slice(1).join(", ")}</p>}
          </div>
        )}

        {loaded && !result && (
          <button type="button" className="link" onClick={giveUp}>
            Give up and show answers
          </button>
        )}

        {result && (
          <div className="result">
            {result.gaveUp ? (
              <p className="score">Gave Up</p>
            ) : (
              <>
                <p className="score">
                  {result.score}
                  <span className="muted"> / 100</span>
                </p>
                <p>
                  <strong>{result.answer}</strong> · est. {fmtPct(result.pct)} of people would say this.
                </p>
                <p className="hint">
                  {result.tries} {result.tries === 1 ? "try" : "tries"}. Higher scores mean rarer answers.
                </p>
              </>
            )}
            <button type="button" className="btn primary block" onClick={share}>
              {copied ? "Copied!" : "Share Result"}
            </button>
          </div>
        )}
      </section>

      {result && (
        <section className="card">
          <div className="list-head">
            <p className="field-label">All {question.answers.length} Answers</p>
            <p className="field-label">Est. % · Score</p>
          </div>
          <ol className="answers">
            {question.answers.map((a) => (
              <li key={a.name + a.detail} className={a.name === result.answer ? "mine" : ""}>
                <div>
                  <strong>{a.name}</strong>
                  {a.detail && <small>{a.detail}</small>}
                </div>
                <span className="nums">
                  {fmtPct(a.pct)} · {a.score}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
