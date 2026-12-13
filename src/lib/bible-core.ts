import { and, asc, between, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { parseRef, type Version } from "./bible";

/** Returns verse text for a reference like "John 3:16-18" (null if not found). */
export async function passage(ref: string, version: Version = "KJV") {
  const r = parseRef(ref);
  if (!r) return null;
  const v = schema.bibleVerses;
  const rows = await db.select({ verse: v.verse, text: v.text }).from(v).where(and(
    eq(v.version, version), eq(v.bookIndex, r.bookIndex), eq(v.chapter, r.chapter),
    r.from ? between(v.verse, r.from, r.to ?? r.from) : undefined,
  )).orderBy(asc(v.verse)).limit(60);
  if (!rows.length) return null;
  return rows.map((x) => (rows.length > 1 ? `${x.verse} ` : "") + x.text.replace(/[[\]]/g, "")).join(" ");
}
