import Link from "next/link";
import { asc, count, desc, eq, inArray } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtShort, lagosToday } from "@/lib/format";
import { ageOn } from "@/lib/kids";
import { setTeacher } from "./actions";

export const metadata = { title: "Sunday school" };
export default async function KidsAdmin({ searchParams }: { searchParams: { saved?: string; cls?: string } }) {
  await requirePerm("sundaySchool");
  const classes = await db.select().from(schema.childClasses).orderBy(asc(schema.childClasses.minAge));
  const teachers = await db.select({ id: schema.users.id, name: schema.users.fullName }).from(schema.users)
    .where(inArray(schema.users.role, ["TEACHER", "PASTOR", "SUPER_ADMIN"])).orderBy(asc(schema.users.fullName));
  const counts = new Map((await db.select({ id: schema.children.classId, n: count() }).from(schema.children).groupBy(schema.children.classId)).map((r) => [r.id, r.n]));
  const lessons = await db.select().from(schema.lessons).orderBy(desc(schema.lessons.lessonDate)).limit(60);
  const cls = classes.find((c) => c.id === searchParams.cls);
  const roster = cls ? await db.select({ c: schema.children, parent: schema.users.fullName, phone: schema.users.phone }).from(schema.children)
    .innerJoin(schema.users, eq(schema.children.parentId, schema.users.id)).where(eq(schema.children.classId, cls.id)).orderBy(asc(schema.children.fullName)) : [];
  const today = lagosToday();
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Children's Sunday school</h1><Link href="/admin/kids/lessons/new" className="btn">+ New lesson</Link></div>
      {searchParams.saved && <div className="alert ok">Lesson saved.</div>}
      <div className="card table-wrap"><table>
        <thead><tr><th>Class</th><th>Ages</th><th>Children</th><th>Teacher</th></tr></thead>
        <tbody>{classes.map((c) => (
          <tr key={c.id}><td><Link href={`/admin/kids?cls=${c.id}`}><strong>{c.name}</strong></Link></td><td>{c.minAge}–{c.maxAge}</td><td>{counts.get(c.id) ?? 0}</td>
            <td><form action={setTeacher} className="row" style={{ gap: ".3rem", flexWrap: "nowrap" }}><input type="hidden" name="classId" value={c.id} />
              <select name="teacherId" defaultValue={c.teacherId ?? ""} style={{ width: "auto", padding: ".35rem" }}><option value="">—</option>
                {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select><button className="btn ghost sm">Set</button></form></td></tr>))}
        </tbody></table>
        <p className="muted small">Give someone the "Sunday School Teacher" role in Members to list them here.</p></div>
      {cls && <div className="card"><h2>{cls.name} class register</h2><div className="table-wrap"><table>
        <thead><tr><th>Child</th><th>Age</th><th>Parent</th><th>Phone</th></tr></thead>
        <tbody>{roster.map(({ c, parent, phone }) => <tr key={c.id}><td>{c.fullName}</td><td>{ageOn(c.dateOfBirth)}</td><td>{parent}</td><td>{phone}</td></tr>)}
          {!roster.length && <tr><td colSpan={4} className="muted center">No children yet. Parents add them from Kids Church in the app.</td></tr>}</tbody></table></div></div>}
      <div className="card table-wrap"><h2>Lessons</h2><table>
        <thead><tr><th>Date</th><th>Title</th><th>Class</th><th>Quiz</th><th></th></tr></thead>
        <tbody>{lessons.map((l) => (
          <tr key={l.id}><td>{fmtShort(l.lessonDate)}{l.lessonDate > today && <span className="pill" style={{ marginLeft: 6 }}>Scheduled</span>}</td>
            <td><strong>{l.title}</strong>{!l.published && <span className="pill bad" style={{ marginLeft: 6 }}>Draft</span>}</td>
            <td>{classes.find((c) => c.id === l.classId)?.name ?? "All classes"}</td>
            <td>{Array.isArray(l.quiz) ? `${(l.quiz as unknown[]).length} Qs` : "—"}</td>
            <td><Link href={`/admin/kids/lessons/${l.id}`} className="btn ghost sm">Edit</Link></td></tr>))}
          {!lessons.length && <tr><td colSpan={5} className="muted center">No lessons yet.</td></tr>}</tbody></table></div>
    </div>
  );
}
