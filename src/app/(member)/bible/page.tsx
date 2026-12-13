import Link from "next/link";
import { cookies } from "next/headers";
import { BOOKS, VERSIONS, isVersion, slug } from "@/lib/bible";

export const metadata = { title: "Bible" };

export default function BibleHome({ searchParams }: { searchParams: { v?: string } }) {
  const last = cookies().get("bible-last")?.value; // e.g. "KJV/john/3"
  const v = searchParams.v && isVersion(searchParams.v) ? searchParams.v : (last?.split("/")[0] && isVersion(last.split("/")[0]!) ? last.split("/")[0]! : "KJV");
  const [, lb, lc] = last?.split("/") ?? [];
  const lastBook = BOOKS.find((b) => slug(b) === lb);
  return (
    <div className="stack">
      <div className="row between">
        <h1 style={{ margin: 0 }}>Holy Bible</h1>
        <div className="tabs">{Object.keys(VERSIONS).map((k) => <Link key={k} href={`/bible?v=${k}`} className={k === v ? "on" : ""}>{k}</Link>)}</div>
      </div>
      <p className="muted small" style={{ marginTop: "-.5rem" }}>{VERSIONS[v as keyof typeof VERSIONS].name}</p>
      {lastBook && lc && <Link href={`/bible/${last}`} className="card row between" style={{ color: "var(--ink)" }}>
        <span><span className="muted small">Continue reading</span><br /><strong>{lastBook} {lc}</strong></span><span className="btn sm">Open</span></Link>}
      <form action="/bible/search" className="row"><input type="hidden" name="v" value={v} />
        <input name="q" placeholder="Search the Bible, e.g. faith, John 3:16" style={{ flex: 1 }} /><button className="btn">Search</button></form>
      <div><h2>Old Testament</h2><div className="books">{BOOKS.slice(0, 39).map((b) => <Link key={b} href={`/bible/${v}/${slug(b)}`}>{b}</Link>)}</div></div>
      <div><h2>New Testament</h2><div className="books">{BOOKS.slice(39).map((b) => <Link key={b} href={`/bible/${v}/${slug(b)}`}>{b}</Link>)}</div></div>
    </div>
  );
}
