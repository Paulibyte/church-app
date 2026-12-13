import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, lagosToday, paras, youtubeEmbed } from "@/lib/format";
import type { QuizQ } from "@/lib/kids";
import ReadAloud from "@/components/ReadAloud";
import Quiz from "./Quiz";

export default async function Lesson({ params, searchParams }: { params: { lessonId: string }; searchParams: { child?: string } }) {
  const u = await requireUser();
  const [l] = await db.select().from(schema.lessons).where(and(eq(schema.lessons.id, params.lessonId), eq(schema.lessons.published, true), lte(schema.lessons.lessonDate, lagosToday())));
  if (!l) notFound();
  const [child] = searchParams.child ? await db.select().from(schema.children)
    .where(and(eq(schema.children.id, searchParams.child), eq(schema.children.parentId, u.id))) : [];
  const embed = youtubeEmbed(l.videoUrl);
  const quiz = (l.quiz as QuizQ[] | null) ?? [];
  return (
    <div className="stack kids">
      <Link href="/kids" className="small">← Kids Church</Link>
      <section className="hero"><p className="muted small" style={{ margin: 0 }}>{fmtDate(l.lessonDate)}</p><h1 className="serif">{l.title}</h1>
        <p className="muted" style={{ margin: 0 }}>Bible text: {l.bibleText}</p></section>
      <div className="memory-verse"><div className="small" style={{ fontFamily: "system-ui", fontWeight: 700 }}>⭐ MEMORY VERSE</div>{l.memoryVerse}</div>
      {embed && <div className="video"><iframe src={embed} title={l.title} allowFullScreen /></div>}
      <article className="card">
        {l.audioUrl ? <audio controls src={l.audioUrl} /> : <ReadAloud text={`${l.title}. ${l.story}. ${l.application ?? ""}`} label="Read me the story" />}
        <div className="section-title">Bible story</div>
        <div className="prose">{paras(l.story).map((p, i) => <p key={i}>{p}</p>)}</div>
        {l.application && <><div className="section-title">What this means for me</div><p className="prose">{l.application}</p></>}
        {l.activity && <><div className="section-title">Activity</div><p>{l.activity}</p></>}
      </article>
      {quiz.length > 0 && <Quiz quiz={quiz} lessonId={l.id} childId={child?.id} childName={child?.fullName.split(" ")[0]} />}
    </div>
  );
}
