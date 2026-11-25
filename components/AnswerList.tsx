import type { Answer } from "@/lib/types";

export const fmtPct = (p: number) => (p < 0.1 ? "<0.1%" : `${p}%`);

export function AnswerList({ answers, mine }: { answers: Answer[]; mine: string | null }) {
  return (
    <>
      <div className="list-head">
        <p className="field-label">All {answers.length} Answers</p>
        <p className="field-label">Est. % · Points</p>
      </div>
      <ol className="answers">
        {answers.map((a) => (
          <li key={a.name + a.detail} className={a.name === mine ? "mine" : ""}>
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
    </>
  );
}
