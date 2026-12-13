"use client";
import { useState } from "react";
import type { QuizQ } from "@/lib/kids";
import { saveQuizScore } from "../actions";

export default function Quiz({ quiz, lessonId, childId, childName }: { quiz: QuizQ[]; lessonId: string; childId?: string; childName?: string }) {
  const [picked, setPicked] = useState<(number | null)[]>(quiz.map(() => null));
  const [saved, setSaved] = useState(false);
  const answered = picked.filter((p) => p !== null).length;
  const right = picked.filter((p, i) => p === quiz[i]!.answer).length;
  const finished = answered === quiz.length;
  const pick = async (qi: number, oi: number) => {
    if (picked[qi] !== null) return;
    const next = picked.map((p, i) => (i === qi ? oi : p)); setPicked(next);
    if (next.every((p) => p !== null) && childId && !saved) {
      const score = (next.filter((p, i) => p === quiz[i]!.answer).length / quiz.length) * 100;
      await saveQuizScore(childId, lessonId, score); setSaved(true);
    }
  };
  return (
    <section className="card">
      <h2>Quiz time! 🎉</h2>
      {quiz.map((q, qi) => (
        <div key={qi} style={{ marginBottom: "1rem" }}>
          <p><strong>{qi + 1}. {q.q}</strong></p>
          {q.options.map((o, oi) => {
            const p = picked[qi];
            const cls = p === null ? "" : oi === q.answer ? " right" : p === oi ? " wrong" : "";
            return <button key={oi} type="button" className={`quiz-opt${cls}`} onClick={() => pick(qi, oi)}>{o}</button>;
          })}
        </div>
      ))}
      {finished && <div className="alert ok" style={{ fontSize: "1.1rem" }}>
        {right === quiz.length ? "🏆 Perfect!" : right >= quiz.length / 2 ? "👏 Well done!" : "💪 Good try!"} {childName ? `${childName} got` : "You got"} {right} out of {quiz.length}.
        {saved && " Saved to your progress."}</div>}
    </section>
  );
}
