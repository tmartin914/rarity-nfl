"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { dailyNumber } from "@/lib/daily";
import type { QuestionIndex } from "@/lib/types";

const KEY = "rarity-nfl-admin-key";

type Stats = {
  day: number;
  days: { day: number; players: number; finished: number; avgTotal: number | null }[];
  totals: { players: number; cameBack: number };
  questions: { idx: number; questionId: string; plays: number; avgScore: number; gaveUp: number; timedOut: number }[];
  answers: { idx: number; answer: string; n: number }[];
  misses: { idx: number; answer: string; n: number }[];
};

const pct = (n: number, of: number) => (of ? `${Math.round((100 * n) / of)}%` : "–");

export function Admin({ index }: { index: QuestionIndex }) {
  /** undefined until localStorage has been read, so the sign-in form doesn't flash for saved keys. */
  const [key, setKey] = useState<string | null | undefined>(undefined);
  const [draft, setDraft] = useState("");
  const [day, setDay] = useState<number | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const prompts = new Map(index.questions.map((q) => [q.id, q.prompt]));
  const today = dailyNumber(index);

  useEffect(() => {
    setKey(localStorage.getItem(KEY));
    setDay(dailyNumber(index));
  }, [index]);

  const load = useCallback(async () => {
    if (!key || day === null) return;
    setError(null);
    const res = await fetch(`/api/admin/stats?day=${day}`, { headers: { Authorization: `Bearer ${key}` } }).catch(() => null);
    if (!res) return setError("Couldn’t reach the server.");
    if (res.status === 401) {
      localStorage.removeItem(KEY);
      setKey(null);
      return setError("Wrong admin key.");
    }
    if (!res.ok) return setError(`Stats failed (HTTP ${res.status}).`);
    setStats(await res.json());
  }, [key, day]);

  useEffect(() => {
    load();
  }, [load]);

  const signIn = (e: FormEvent) => {
    e.preventDefault();
    const k = draft.trim();
    if (!k) return;
    localStorage.setItem(KEY, k);
    setKey(k);
    setDraft("");
  };

  if (key === undefined) return null;
  if (!key) {
    return (
      <section className="card">
        <p className="field-label">Admin</p>
        <form onSubmit={signIn} className="guess-form">
          <input
            type="password"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Admin key"
            autoComplete="current-password"
            aria-label="Admin key"
          />
          <button type="submit" className="btn primary" disabled={!draft.trim()}>
            Open
          </button>
        </form>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  if (error) return <p className="error">{error}</p>;
  if (!stats || day === null) return <p className="hint">Loading…</p>;

  const todayRow = stats.days.find((d) => d.day === today);
  const dayRow = stats.days.find((d) => d.day === day);

  return (
    <div className="play">
      <section className="card">
        <div className="card-top">
          <p className="field-label">Overview</p>
          <button type="button" className="link" onClick={load}>
            Refresh
          </button>
        </div>
        <div className="stat-grid">
          <Stat label="Played Today" value={todayRow?.players ?? 0} />
          <Stat label="Finished Today" value={todayRow?.finished ?? 0} />
          <Stat label="All-Time Players" value={stats.totals.players} />
          <Stat label="Came Back" value={stats.totals.cameBack} sub={pct(stats.totals.cameBack, stats.totals.players)} />
        </div>
      </section>

      <section className="card">
        <p className="field-label">By Day</p>
        {stats.days.length === 0 ? (
          <p className="hint">No plays yet.</p>
        ) : (
          <table className="stats-table">
            <thead>
              <tr>
                <th>Daily</th>
                <th>Players</th>
                <th>Finished</th>
                <th>Avg Total</th>
              </tr>
            </thead>
            <tbody>
              {stats.days.map((d) => (
                <tr key={d.day} className={d.day === day ? "on" : ""} onClick={() => setDay(d.day)}>
                  <td>#{d.day}</td>
                  <td>{d.players}</td>
                  <td>
                    {d.finished} <span className="muted">({pct(d.finished, d.players)})</span>
                  </td>
                  <td>{d.avgTotal ?? "–"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <div className="card-top">
        <button type="button" className="link" onClick={() => setDay(day - 1)} disabled={day <= 1}>
          ← Previous
        </button>
        <strong>
          Daily #{day} · {dayRow?.players ?? 0} players
        </strong>
        <button type="button" className="link" onClick={() => setDay(day + 1)} disabled={day >= today}>
          Next →
        </button>
      </div>

      {stats.questions.length === 0 && <p className="hint">No plays for this daily.</p>}
      {stats.questions.map((q) => {
        const top = stats.answers.filter((a) => a.idx === q.idx).slice(0, 8);
        const wrong = stats.misses.filter((m) => m.idx === q.idx).slice(0, 8);
        return (
          <details key={q.idx} className="card recap">
            <summary>
              <div>
                <small className="muted">Question {q.idx + 1}</small>
                <strong>{prompts.get(q.questionId) ?? q.questionId}</strong>
              </div>
              <span className="nums">{q.plays} plays</span>
            </summary>
            <p className="hint">
              Avg score {q.avgScore} · gave up {pct(q.gaveUp, q.plays)} · timed out {pct(q.timedOut, q.plays)}
            </p>
            <AnswerCounts title="Top Answers" rows={top} total={q.plays} />
            <AnswerCounts title="Wrong Guesses" rows={wrong} />
          </details>
        );
      })}
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: number; sub?: string }) {
  return (
    <div className="stat">
      <span className="stat-value">{value}</span>
      <small className="muted">
        {label}
        {sub ? ` · ${sub}` : ""}
      </small>
    </div>
  );
}

function AnswerCounts({ title, rows, total }: { title: string; rows: { answer: string; n: number }[]; total?: number }) {
  if (!rows.length) return null;
  return (
    <>
      <p className="field-label stats-subhead">{title}</p>
      <ul className="answers">
        {rows.map((r) => (
          <li key={r.answer}>
            <span>{r.answer}</span>
            <span className="nums">{total ? `${r.n} · ${pct(r.n, total)}` : r.n}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
