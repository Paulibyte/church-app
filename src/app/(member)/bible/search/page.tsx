import Link from "next/link";
import { redirect } from "next/navigation";
import { and, asc, eq, ilike } from "drizzle-orm";
import { db, schema } from "@/db";
import { BOOKS, isVersion, parseRef, slug } from "@/lib/bible";

export const metadata = { title: "Bible search" };

export default async function Search({ searchParams }: { searchParams: { q?: string; v?: string } }) {
  const q = (searchParams.q ?? "").trim().slice(0, 80);
  const v = searchParams.v && isVersion(searchParams.v) ? searchParams.v : "KJV";
  const ref = q ? parseRef(q) : null;
  if (ref) redirect(`/bible/${v}/${slug(ref.book)}/${ref.chapter}`);
  const t = schema.bibleVerses;
  const rows = q.length >= 3 ? await db.select().from(t).where(and(eq(t.version, v), ilike(t.text, `%${q.replace(/[%_]/g, "")}%`)))
    .orderBy(asc(t.bookIndex), asc(t.chapter), asc(t.verse)).limit(100) : [];
  const mark = (s: string) => {
    const clean = s.replace(/[[\]]/g, ""), i = clean.toLowerCase().indexOf(q.toLowerCase());
    return i < 0 ? clean : <>{clean.slice(0, i)}<mark>{clean.slice(i, i + q.length)}</mark>{clean.slice(i + q.length)}</>;
  };
  return (
    <div className="stack">
      <Link href="/bible" className="small">← Bible</Link>
      <form className="row"><input type="hidden" name="v" value={v} /><input name="q" defaultValue={q} placeholder="Word, phrase or reference" style={{ flex: 1 }} autoFocus /><button className="btn">Search</button></form>
      {q && q.length < 3 && <p className="muted">Type at least 3 letters.</p>}
      {q.length >= 3 && <p className="muted small">{rows.length === 100 ? "First 100" : rows.length} results in {v}</p>}
      <div className="list">{rows.map((r) => (
        <Link key={r.id} href={`/bible/${v}/${slug(BOOKS[r.bookIndex - 1]!)}/${r.chapter}`} className="list-item" style={{ display: "block" }}>
          <strong className="small" style={{ color: "var(--primary)" }}>{r.book} {r.chapter}:{r.verse}</strong>
          <div className="serif">{mark(r.text)}</div></Link>))}</div>
    </div>
  );
}
