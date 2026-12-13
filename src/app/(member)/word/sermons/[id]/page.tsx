import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { fmtDate, paras, youtubeEmbed } from "@/lib/format";

export default async function Sermon({ params }: { params: { id: string } }) {
  const [s] = await db.select().from(schema.sermons).where(and(eq(schema.sermons.id, params.id), eq(schema.sermons.published, true)));
  if (!s) notFound();
  const embed = youtubeEmbed(s.videoUrl);
  return (
    <div className="stack">
      <Link href="/word/sermons" className="small">← Sermons</Link>
      {embed && <div className="video"><iframe src={embed} title={s.title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen /></div>}
      <article className="card">
        {s.series && <span className="pill accent">{s.series}</span>}
        <h1 className="serif" style={{ marginTop: ".4rem" }}>{s.title}</h1>
        <p className="muted small">{s.preacher} · {fmtDate(s.preachedOn)}{s.scriptureRef ? ` · ${s.scriptureRef}` : ""}</p>
        {s.audioUrl && <audio controls preload="none" src={s.audioUrl} />}
        {s.videoUrl && !embed && <a className="btn" href={s.videoUrl} target="_blank" rel="noopener">Watch video</a>}
        <div className="prose" style={{ marginTop: ".75rem" }}>{paras(s.summary).map((p, i) => <p key={i}>{p}</p>)}</div>
      </article>
    </div>
  );
}
