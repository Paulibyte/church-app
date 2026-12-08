import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

/** One settings row (id=1); created with defaults on first access. */
export const getSettings = cache(async () => {
  const [s] = await db.select().from(schema.churchSettings).where(eq(schema.churchSettings.id, 1));
  if (s) return s;
  const [created] = await db.insert(schema.churchSettings).values({ id: 1 }).onConflictDoNothing().returning();
  return created ?? (await db.select().from(schema.churchSettings).where(eq(schema.churchSettings.id, 1)))[0];
});
