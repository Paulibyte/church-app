"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";
import { ageOn } from "@/lib/kids";
import type { ActionState } from "@/components/ActionForm";

export async function addChild(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const fullName = String(fd.get("fullName") ?? "").trim(), dob = String(fd.get("dateOfBirth") ?? "");
  if (fullName.length < 2 || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) return { error: "Enter the child's name and date of birth" };
  const age = ageOn(dob);
  if (age < 1 || age > 17) return { error: "Kids Church is for children aged 1–17" };
  const classes = await db.select().from(schema.childClasses);
  const cls = classes.find((c) => age >= c.minAge && age <= c.maxAge) ?? null;
  await db.insert(schema.children).values({ parentId: u.id, fullName, dateOfBirth: dob, classId: cls?.id ?? null });
  revalidatePath("/kids");
  return { ok: `${fullName} added${cls ? ` to the ${cls.name} class` : ""}.` };
}

export async function removeChild(fd: FormData) {
  const u = await requireUser();
  await db.delete(schema.children).where(and(eq(schema.children.id, String(fd.get("id"))), eq(schema.children.parentId, u.id)));
  revalidatePath("/kids");
}

export async function saveQuizScore(childId: string, lessonId: string, score: number) {
  const u = await requireUser();
  const [c] = await db.select().from(schema.children).where(and(eq(schema.children.id, childId), eq(schema.children.parentId, u.id)));
  if (!c) return;
  const s = Math.max(0, Math.min(100, Math.round(score)));
  await db.insert(schema.lessonProgress).values({ childId, lessonId, score: s })
    .onConflictDoUpdate({ target: [schema.lessonProgress.childId, schema.lessonProgress.lessonId], set: { score: s, completedAt: new Date() } });
  revalidatePath("/kids");
}
