import Link from "next/link";
import { desc, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { naira, paras, fmtShort } from "@/lib/format";
import { projectTotals } from "@/lib/giving";

export const metadata = { title: "Church projects" };
export default async function Projects() {
  const [list, totals] = await Promise.all([
    db.select().from(schema.projects).where(ne(schema.projects.status, "PAUSED")).orderBy(desc(schema.projects.createdAt)),
    projectTotals(),
  ]);
  return (
    <div className="stack">
      <div className="tabs"><Link href="/give">Give</Link><Link href="/give/projects" className="on">Church projects</Link></div>
      {list.map((p) => {
        const t = totals.get(p.id) ?? { total: 0, givers: 0 };
        const pct = Math.min(100, Math.round((t.total / Number(p.targetAmount)) * 100));
        return (
          <article key={p.id} className="card">
            {p.imageUrl && <img src={p.imageUrl} alt="" style={{ width: "100%", borderRadius: 10, maxHeight: 220, objectFit: "cover", marginBottom: ".75rem" }} />}
            <div className="row between"><h2 style={{ margin: 0 }}>{p.title}</h2>{p.status === "COMPLETED" && <span className="pill ok">Completed 🎉</span>}</div>
            {paras(p.description).map((x, i) => <p key={i} className="muted" style={{ marginTop: ".4rem" }}>{x}</p>)}
            <div className="progress"><span style={{ width: `${pct}%` }} /></div>
            <div className="row between small" style={{ marginTop: ".4rem" }}>
              <span><strong>{naira(t.total)}</strong> raised of {naira(p.targetAmount)}</span><span>{pct}% · {t.givers} giver{t.givers === 1 ? "" : "s"}</span></div>
            {p.deadline && <p className="muted small">Target date: {fmtShort(p.deadline)}</p>}
            {p.status === "ACTIVE" && <Link href={`/give?project=${p.id}`} className="btn accent" style={{ marginTop: ".5rem" }}>Support this project</Link>}
          </article>
        );
      })}
      {!list.length && <p className="muted center">No active church projects right now.</p>}
    </div>
  );
}
