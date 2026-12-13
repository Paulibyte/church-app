import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq, lte } from "drizzle-orm";
import { db, schema } from "@/db";
import { lagosToday } from "@/lib/format";
import DevotionView from "@/components/DevotionView";

export default async function DevotionPage({ params }: { params: { date: string } }) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(params.date)) notFound();
  const d = schema.devotions;
  const [dev] = await db.select().from(d).where(and(eq(d.date, params.date), eq(d.published, true), lte(d.date, lagosToday())));
  if (!dev) notFound();
  return <div className="stack"><Link href="/word" className="small">← Devotions</Link><DevotionView d={dev} /></div>;
}
