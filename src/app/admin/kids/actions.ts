"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import { parseQuiz } from "@/lib/kids";
import type { ActionState } from "@/components/ActionForm";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function saveLesson(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("sundaySchool");
  const id = s(fd, "id");
  const lessonDate = s(fd, "lessonDate"), title = s(fd, "title"), memoryVerse = s(fd, "memoryVerse"), bibleText = s(fd, "bibleText"), story = s(fd, "story");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(lessonDate) || !title || !memoryVerse || !bibleText || !story) return { error: "Date, title, memory verse, Bible text and story are required" };
  const quizText = s(fd, "quiz");
  const quiz = quizText ? parseQuiz(quizText) : [];
  if (quizText && !quiz.length) return { error: "Quiz format not understood. Mark the correct option with * and others with -" };
  let audioUrl = s(fd, "currentAudio") || null;
  try { audioUrl = (await saveUpload(fd.get("audio") as File, "audio", 40, ["audio/mpeg", "audio/mp4"])) ?? audioUrl; }
  catch (e) { return { error: (e as Error).message }; }
  const values = { lessonDate, title, memoryVerse, bibleText, story, audioUrl, quiz: quiz.length ? quiz : null,
    classId: s(fd, "classId") || null, application: s(fd, "application") || null, activity: s(fd, "activity") || null,
    videoUrl: s(fd, "videoUrl") || null, published: fd.get("published") === "on" };
  if (id) await db.update(schema.lessons).set(values).where(eq(schema.lessons.id, id));
  else await db.insert(schema.lessons).values(values);
  await audit(u.id, id ? "lesson.update" : "lesson.create", title);
  revalidatePath("/kids");
  redirect("/admin/kids?saved=1");
}

export async function deleteLesson(fd: FormData) {
  await requirePerm("sundaySchool");
  await db.delete(schema.lessons).where(eq(schema.lessons.id, String(fd.get("id"))));
  redirect("/admin/kids");
}

export async function setTeacher(fd: FormData) {
  await requirePerm("sundaySchool");
  await db.update(schema.childClasses).set({ teacherId: String(fd.get("teacherId")) || null })
    .where(eq(schema.childClasses.id, String(fd.get("classId"))));
  revalidatePath("/admin/kids");
}
