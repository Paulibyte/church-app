import Link from "next/link";
import { and, desc, eq, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { lagosToday, fmtShort } from "@/lib/format";
import DevotionView from "@/components/DevotionView";
import Icon from "@/components/Icon";
import SermonRow from "@/components/SermonRow";

export const metadata = { title: "Devotion" };

export default async function Word() {
  const today = lagosToday();
  const d = schema.devotions;
  const [todays] = await db.select().from(d).where(and(eq(d.date, today), eq(d.published, true)));
  const recent = await db.select({ date: d.date, title: d.title, scriptureRef: d.scriptureRef }).from(d)
    .where(and(eq(d.published, true), lte(d.date, today))).orderBy(desc(d.date)).limit(8);
  const sermons = await db.select().from(schema.sermons).where(eq(schema.sermons.published, true))
    .orderBy(desc(schema.sermons.preachedOn)).limit(3);
  return (
    <div className="stack">
      <div className="tabs"><Link href="/word" className="on">Devotion</Link><Link href="/word/sermons">Sermons</Link><Link href="/live">Watch live</Link></div>
      {todays ? <DevotionView d={todays} /> : (
        <div className="card center"><h2>No devotion for today yet</h2><p className="muted">Please check back later, or read a recent devotion below.</p></div>
      )}
      <div>
        <h2>Recent devotions</h2>
        <div className="list">{recent.filter((r) => r.date !== today).map((r) => (
          <Link key={r.date} href={`/word/${r.date}`} className="list-item">
            <span className="thumb" style={{ width: 52, height: 52 }}><Icon name="sun" /></span>
            <span className="meta"><strong>{r.title}</strong><span className="muted small">{fmtShort(r.date)} · {r.scriptureRef}</span></span>
          </Link>))}
          {recent.length <= 1 && <p className="muted small">Older devotions will appear here.</p>}
        </div>
      </div>
      {sermons.length > 0 && <div>
        <div className="row between"><h2 style={{ margin: 0 }}>Latest sermons</h2><Link href="/word/sermons" className="small">See all →</Link></div>
        <div className="list" style={{ marginTop: ".5rem" }}>{sermons.map((s) => <SermonRow key={s.id} s={s} />)}</div>
      </div>}
    </div>
  );
}

