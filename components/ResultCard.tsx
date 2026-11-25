import type { Result } from "@/lib/results";
import type { Question } from "@/lib/types";
import { fmtPct } from "./AnswerList";

export function ResultCard({ question, result, children }: { question: Question; result: Result; children?: React.ReactNode }) {
  const common = question.answers
    .slice(0, 3)
    .map((a) => a.name)
    .join(", ");
  return (
    <section className="card">
      <p className="field-label">{question.prompt}</p>
      {result.gaveUp ? (
        <>
          <p className="score">0</p>
          <p>{result.timedOut ? "Time’s up." : "You gave up."}</p>
        </>
      ) : (
        <>
          <p className="score">
            +{result.score}
            <span className="muted"> / 100</span>
          </p>
          <p>
            <strong>{result.answer}</strong> · est. {fmtPct(result.pct)} of people would say this.
          </p>
        </>
      )}
      <p className="hint">Most common: {common}.</p>
      {children}
    </section>
  );
}
