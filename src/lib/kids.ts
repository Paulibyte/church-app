export type QuizQ = { q: string; options: string[]; answer: number };

/** Parses teacher-friendly quiz text: blank line between questions, "- option", "* correct option". */
export function parseQuiz(text: string): QuizQ[] {
  return text.split(/\n\s*\n/).map((block) => {
    const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
    const q = lines.find((l) => !/^[-*]/.test(l)) ?? "";
    const opts = lines.filter((l) => /^[-*]/.test(l));
    return { q, options: opts.map((o) => o.slice(1).trim()), answer: opts.findIndex((o) => o.startsWith("*")) };
  }).filter((x) => x.q && x.options.length >= 2 && x.answer >= 0);
}
export const quizToText = (qs: QuizQ[] | null | undefined) =>
  (qs ?? []).map((x) => [x.q, ...x.options.map((o, i) => (i === x.answer ? "* " : "- ") + o)].join("\n")).join("\n\n");

export function ageOn(dob: string, on = new Date()) {
  const d = new Date(dob + "T12:00:00Z");
  let a = on.getUTCFullYear() - d.getUTCFullYear();
  if (on.getUTCMonth() < d.getUTCMonth() || (on.getUTCMonth() === d.getUTCMonth() && on.getUTCDate() < d.getUTCDate())) a--;
  return a;
}
