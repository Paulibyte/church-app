import Link from "next/link";
import { notFound } from "next/navigation";
import { BOOKS, CHAPTERS, bookFromSlug, isVersion } from "@/lib/bible";

export default function Chapters({ params }: { params: { version: string; book: string } }) {
  const b = bookFromSlug(params.book);
  if (!b || !isVersion(params.version)) notFound();
  return (
    <div className="stack">
      <Link href={`/bible?v=${params.version}`} className="small">← All books</Link>
      <h1>{BOOKS[b - 1]} <span className="pill">{params.version}</span></h1>
      <div className="chips">{Array.from({ length: CHAPTERS[b - 1]! }, (_, i) => i + 1).map((c) =>
        <Link key={c} href={`/bible/${params.version}/${params.book}/${c}`}>{c}</Link>)}</div>
    </div>
  );
}
