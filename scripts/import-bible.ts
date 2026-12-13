// Loads KJV and WEB (both public domain) from data/bible into the database. Safe to re-run.
import { readFileSync } from "fs";
import path from "path";
import { sql } from "drizzle-orm";
import { db, schema } from "../src/db";

async function load(version: "KJV" | "WEB", file: string) {
  const { books, verses } = JSON.parse(readFileSync(path.join(__dirname, "..", "data", "bible", file), "utf8")) as
    { books: string[]; verses: [number, number, number, string][] };
  const [{ n }] = (await db.execute(sql`select count(*)::int as n from bible_verses where version = ${version}`)).rows as { n: number }[];
  if (n >= verses.length) { console.log(`${version}: already loaded (${n} verses)`); return; }
  await db.execute(sql`delete from bible_verses where version = ${version}`);
  for (let i = 0; i < verses.length; i += 2000) {
    await db.insert(schema.bibleVerses).values(verses.slice(i, i + 2000).map(([b, c, v, text]) =>
      ({ version, bookIndex: b, book: books[b - 1]!, chapter: c, verse: v, text })));
    process.stdout.write(`\r${version}: ${Math.min(i + 2000, verses.length)}/${verses.length}`);
  }
  console.log(" ✔");
}

load("KJV", "kjv.json").then(() => load("WEB", "web.json")).then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
