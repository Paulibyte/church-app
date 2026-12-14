import { fmtShort, paras } from "@/lib/format";
type Row = { a: { id: string; title: string; body: string; pinned: boolean; publishedAt: Date; audience: string }; dept: string | null; cell: string | null };
export default function AnnouncementCard({ r, short = false }: { r: Row; short?: boolean }) {
  const ps = paras(r.a.body);
  return (
    <article className="card" style={r.a.pinned ? { borderLeft: "4px solid var(--accent)" } : undefined}>
      <div className="row between"><strong>{r.a.pinned && "📌 "}{r.a.title}</strong>
        <span className="pill">{r.dept ?? r.cell ?? "Whole church"}</span></div>
      <div className="muted small">{fmtShort(r.a.publishedAt)}</div>
      {(short ? ps.slice(0, 1) : ps).map((p, i) => <p key={i} style={{ margin: ".4rem 0 0", whiteSpace: "pre-wrap" }}>{short && p.length > 180 ? p.slice(0, 180) + "…" : p}</p>)}
    </article>
  );
}
