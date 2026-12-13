import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { requirePerm } from "@/lib/auth";
import { fmtShort } from "@/lib/format";
import { getSettings } from "@/lib/settings";

export const metadata = { title: "Sermons" };
export default async function Sermons({ searchParams }: { searchParams: { saved?: string } }) {
  await requirePerm("publishWord");
  const [list, st] = await Promise.all([db.select().from(schema.sermons).orderBy(desc(schema.sermons.preachedOn)).limit(200), getSettings()]);
  return (
    <div className="stack">
      <div className="row between"><h1 style={{ margin: 0 }}>Sermons</h1><Link href="/admin/sermons/new" className="btn">+ Add sermon</Link></div>
      {searchParams.saved && <div className="alert ok">Sermon saved.</div>}
      <div className="alert info">Live stream link: {st.livestreamUrl ?? "not set"}. Change it in <Link href="/admin/settings">Church settings</Link>
        {" "}(for Sunday service, paste that day's YouTube live link so it plays inside the app).</div>
      <div className="card table-wrap"><table>
        <thead><tr><th>Date</th><th>Title</th><th>Preacher</th><th>Media</th><th></th></tr></thead>
        <tbody>{list.map((s) => (
          <tr key={s.id}><td>{fmtShort(s.preachedOn)}</td><td><strong>{s.title}</strong>{s.series && <div className="muted small">{s.series}</div>}</td>
            <td>{s.preacher}</td><td className="small">{[s.videoUrl && "Video", s.audioUrl && "Audio"].filter(Boolean).join(" + ")}{!s.published && <span className="pill bad" style={{ marginLeft: 6 }}>Hidden</span>}</td>
            <td><Link href={`/admin/sermons/${s.id}`} className="btn ghost sm">Edit</Link></td></tr>))}
          {!list.length && <tr><td colSpan={5} className="muted center">No sermons yet.</td></tr>}
        </tbody></table></div>
    </div>
  );
}
