import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtShort, lagosToday } from "@/lib/format";

export const metadata = { title: "Devotions" };
export default async function Devotions({ searchParams }: { searchParams: { saved?: string } }) {
  await requirePerm("publishWord");
  const list = await db.select().from(schema.devotions).orderBy(desc(schema.devotions.date)).limit(120);
  const today = lagosToday();
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Daily devotions</h1><Link href="/admin/devotions/new" className="btn">+ New devotion</Link></div>
      {searchParams.saved && <div className="alert ok">Devotion saved.</div>}
      <p className="muted small">Tip: write devotions ahead of time. Each one appears to members automatically on its date.</p>
      <div className="card table-wrap"><table>
        <thead><tr><th>Date</th><th>Title</th><th>Scripture</th><th>Status</th><th></th></tr></thead>
        <tbody>{list.map((d) => (
          <tr key={d.id}><td>{fmtShort(d.date)}{d.date === today && <span className="pill accent" style={{ marginLeft: 6 }}>Today</span>}</td>
            <td><strong>{d.title}</strong></td><td className="muted">{d.scriptureRef}</td>
            <td>{!d.published ? <span className="pill bad">Draft</span> : d.date > today ? <span className="pill">Scheduled</span> : <span className="pill ok">Live</span>}</td>
            <td><Link href={`/admin/devotions/${d.id}`} className="btn ghost sm">Edit</Link></td></tr>))}
          {!list.length && <tr><td colSpan={5} className="muted center">No devotions yet.</td></tr>}
        </tbody></table></div>
    </div>
  );
}
