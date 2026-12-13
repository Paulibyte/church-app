"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { and, eq, ne } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import { passage } from "@/lib/bible-server";
import type { ActionState } from "@/components/ActionForm";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function saveDevotion(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("publishWord");
  const id = s(fd, "id");
  const date = s(fd, "date"), title = s(fd, "title"), scriptureRef = s(fd, "scriptureRef"), body = s(fd, "body");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Choose the date" };
  if (!title || !scriptureRef || body.length < 20) return { error: "Title, scripture reference and message are required" };
  const clash = await db.select({ id: schema.devotions.id }).from(schema.devotions)
    .where(and(eq(schema.devotions.date, date), id ? ne(schema.devotions.id, id) : undefined));
  if (clash.length) return { error: "There is already a devotion for that date" };
  let scriptureText = s(fd, "scriptureText") || null;
  if (!scriptureText) scriptureText = await passage(scriptureRef, (s(fd, "version") as "KJV" | "WEB") || "KJV");
  let audioUrl = fd.get("removeAudio") ? null : s(fd, "currentAudio") || null;
  try { audioUrl = (await saveUpload(fd.get("audio") as File, "audio", 40, ["audio/mpeg", "audio/mp4"])) ?? audioUrl; }
  catch (e) { return { error: (e as Error).message }; }
  const values = { date, title, scriptureRef, scriptureText, body, audioUrl,
    prayer: s(fd, "prayer") || null, confession: s(fd, "confession") || null, published: fd.get("published") === "on" };
  if (id) await db.update(schema.devotions).set(values).where(eq(schema.devotions.id, id));
  else await db.insert(schema.devotions).values({ ...values, authorId: u.id });
  await audit(u.id, id ? "devotion.update" : "devotion.create", date);
  revalidatePath("/word"); revalidatePath("/home");
  redirect("/admin/devotions?saved=1");
}

export async function deleteDevotion(fd: FormData) {
  const u = await requirePerm("publishWord");
  await db.delete(schema.devotions).where(eq(schema.devotions.id, String(fd.get("id"))));
  await audit(u.id, "devotion.delete", String(fd.get("id")));
  redirect("/admin/devotions");
}
