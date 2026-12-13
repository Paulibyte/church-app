import Link from "next/link";
import { and, desc, eq, ilike, or, isNotNull } from "drizzle-orm";
import { db, schema } from "@/db";
import SermonRow from "@/components/SermonRow";

export const metadata = { title: "Sermons" };

export default async function Sermons({ searchParams }: { searchParams: { q?: string; series?: string } }) {
  const s = schema.sermons;
  const q = searchParams.q?.trim();
  const list = await db.select().from(s).where(and(eq(s.published, true),
    searchParams.series ? eq(s.series, searchParams.series) : undefined,
    q ? or(ilike(s.title, `%${q}%`), ilike(s.preacher, `%${q}%`), ilike(s.scriptureRef, `%${q}%`)) : undefined,
  )).orderBy(desc(s.preachedOn)).limit(100);
  const series = (await db.selectDistinct({ series: s.series }).from(s).where(and(eq(s.published, true), isNotNull(s.series)))).map((x) => x.series!);
  return (
    <div className="stack">
      <div className="tabs"><Link href="/word">Devotion</Link><Link href="/word/sermons" className="on">Sermons</Link><Link href="/live">Watch live</Link></div>
      <form className="row"><input name="q" defaultValue={q} placeholder="Search title, preacher or scripture" style={{ flex: 1 }} /><button className="btn">Search</button></form>
      {series.length > 0 && <div className="tabs">
        <Link href="/word/sermons" className={!searchParams.series ? "on" : ""}>All</Link>
        {series.map((x) => <Link key={x} href={`/word/sermons?series=${encodeURIComponent(x)}`} className={searchParams.series === x ? "on" : ""}>{x}</Link>)}
      </div>}
      <div className="list">{list.map((x) => <SermonRow key={x.id} s={x} />)}</div>
      {!list.length && <p className="muted center">No sermons yet.</p>}
    </div>
  );
}
