import Link from "next/link";
import { and, desc, eq, inArray, isNull, lte, or } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { fmtShort, lagosToday } from "@/lib/format";
import { ageOn } from "@/lib/kids";
import ActionForm from "@/components/ActionForm";
import SubmitButton from "@/components/SubmitButton";
import { addChild, removeChild } from "./actions";

export const metadata = { title: "Kids Church" };
const COLORS = ["#FF6B6B", "#4ECDC4", "#6C5CE7", "#F39C12"];

export default async function Kids() {
  const u = await requireUser();
  const kids = await db.select({ c: schema.children, cls: schema.childClasses }).from(schema.children)
    .leftJoin(schema.childClasses, eq(schema.children.classId, schema.childClasses.id)).where(eq(schema.children.parentId, u.id));
  const classIds = kids.map((k) => k.c.classId).filter(Boolean) as string[];
  const L = schema.lessons;
  const lessons = await db.select().from(L).where(and(eq(L.published, true), lte(L.lessonDate, lagosToday()),
    classIds.length ? or(isNull(L.classId), inArray(L.classId, classIds)) : isNull(L.classId))).orderBy(desc(L.lessonDate)).limit(40);
  const done = kids.length ? await db.select().from(schema.lessonProgress).where(inArray(schema.lessonProgress.childId, kids.map((k) => k.c.id))) : [];
  return (
    <div className="stack kids">
      <section className="hero"><h1 className="serif">Kids Church 🌈</h1><p className="muted" style={{ margin: 0 }}>Sunday school lessons, memory verses and fun Bible quizzes.</p></section>
      {kids.map(({ c, cls }, i) => {
        const mine = lessons.filter((l) => !l.classId || l.classId === c.classId);
        return (
          <section key={c.id} className="card">
            <div className="kid-card row between" style={{ background: COLORS[i % 4] }}>
              <span>{c.fullName.split(" ")[0]} · {ageOn(c.dateOfBirth)} yrs</span><span className="small">{cls?.name ?? "No class"}</span></div>
            <div className="list" style={{ marginTop: ".75rem" }}>{mine.slice(0, 6).map((l) => {
              const p = done.find((d) => d.childId === c.id && d.lessonId === l.id);
              return <Link key={l.id} href={`/kids/${l.id}?child=${c.id}`} className="list-item">
                <span className="thumb" style={{ width: 44, height: 44, fontSize: "1.3rem" }}>{p ? "⭐" : "📖"}</span>
                <span className="meta"><strong>{l.title}</strong><span className="muted small">{fmtShort(l.lessonDate)}{p?.score != null ? ` · Quiz ${p.score}%` : ""}</span></span></Link>;
            })}{!mine.length && <p className="muted small">Lessons for this class will appear here.</p>}</div>
          </section>
        );
      })}
      <ActionForm action={addChild} className="card">
        <h2>{kids.length ? "Add another child" : "Add your child"}</h2>
        <p className="muted small">Your child is placed in the right Sunday school class by age.</p>
        <div className="grid2">
          <div className="field"><label>Child's full name</label><input name="fullName" required /></div>
          <div className="field"><label>Date of birth</label><input type="date" name="dateOfBirth" max={lagosToday()} required /></div>
        </div>
        <SubmitButton className="btn">Add child</SubmitButton>
      </ActionForm>
      {kids.length > 0 && <details className="small"><summary className="muted">Remove a child</summary>
        {kids.map(({ c }) => <form key={c.id} action={removeChild} className="row" style={{ marginTop: ".4rem" }}><input type="hidden" name="id" value={c.id} />
          <span>{c.fullName}</span><button className="btn danger sm">Remove</button></form>)}</details>}
    </div>
  );
}
