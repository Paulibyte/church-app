import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { BOOKS, CHAPTERS, VERSIONS, bookFromSlug, isVersion, slug } from "@/lib/bible";
import ChapterReader from "./ChapterReader";

export async function generateMetadata({ params }: { params: { book: string; chapter: string } }) {
  const b = bookFromSlug(params.book);
  return { title: b ? `${BOOKS[b - 1]} ${params.chapter}` : "Bible" };
}

export default async function Chapter({ params }: { params: { version: string; book: string; chapter: string } }) {
  const b = bookFromSlug(params.book), c = Number(params.chapter);
  if (!b || !isVersion(params.version) || !Number.isInteger(c) || c < 1 || c > CHAPTERS[b - 1]!) notFound();
  const v = schema.bibleVerses;
  const verses = await db.select({ n: v.verse, t: v.text }).from(v)
    .where(and(eq(v.version, params.version), eq(v.bookIndex, b), eq(v.chapter, c))).orderBy(asc(v.verse));
  const prev = c > 1 ? `${params.book}/${c - 1}` : b > 1 ? `${slug(BOOKS[b - 2]!)}/${CHAPTERS[b - 2]}` : null;
  const next = c < CHAPTERS[b - 1]! ? `${params.book}/${c + 1}` : b < 66 ? `${slug(BOOKS[b]!)}/1` : null;
  const other = params.version === "KJV" ? "WEB" : "KJV";
  return (
    <div className="stack">
      <div className="row between">
        <Link href={`/bible/${params.version}/${params.book}`} className="small">← {BOOKS[b - 1]}</Link>
        <Link href={`/bible/${other}/${params.book}/${c}`} className="pill">Switch to {other}</Link>
      </div>
      <ChapterReader title={`${BOOKS[b - 1]} ${c}`} version={params.version} versionName={VERSIONS[params.version].name}
        path={`${params.version}/${params.book}/${c}`} verses={verses} />
      <div className="row between no-print">
        {prev ? <Link className="btn ghost" href={`/bible/${params.version}/${prev}`}>← Previous</Link> : <span />}
        {next ? <Link className="btn ghost" href={`/bible/${params.version}/${next}`}>Next →</Link> : <span />}
      </div>
    </div>
  );
}
