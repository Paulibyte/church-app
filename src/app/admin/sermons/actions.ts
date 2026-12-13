"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import type { ActionState } from "@/components/ActionForm";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function saveSermon(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("publishWord");
  const id = s(fd, "id");
  const title = s(fd, "title"), preacher = s(fd, "preacher"), preachedOn = s(fd, "preachedOn");
  if (!title || !preacher || !/^\d{4}-\d{2}-\d{2}$/.test(preachedOn)) return { error: "Title, preacher and date are required" };
  const videoUrl = s(fd, "videoUrl") || null;
  if (videoUrl && !/^https:\/\//.test(videoUrl)) return { error: "Video link must start with https://" };
  let audioUrl = fd.get("removeAudio") ? null : s(fd, "currentAudio") || null;
  try { audioUrl = (await saveUpload(fd.get("audio") as File, "audio", 120, ["audio/mpeg", "audio/mp4"])) ?? audioUrl; }
  catch (e) { return { error: (e as Error).message }; }
  if (!audioUrl && !videoUrl) return { error: "Add an audio file or a YouTube/Facebook video link" };
  const values = { title, preacher, preachedOn, videoUrl, audioUrl,
    series: s(fd, "series") || null, scriptureRef: s(fd, "scriptureRef") || null, summary: s(fd, "summary") || null,
    published: fd.get("published") === "on" };
  if (id) await db.update(schema.sermons).set(values).where(eq(schema.sermons.id, id));
  else await db.insert(schema.sermons).values(values);
  await audit(u.id, id ? "sermon.update" : "sermon.create", title);
  revalidatePath("/word/sermons"); revalidatePath("/home");
  redirect("/admin/sermons?saved=1");
}

export async function deleteSermon(fd: FormData) {
  const u = await requirePerm("publishWord");
  await db.delete(schema.sermons).where(eq(schema.sermons.id, String(fd.get("id"))));
  await audit(u.id, "sermon.delete", String(fd.get("id")));
  redirect("/admin/sermons");
}
