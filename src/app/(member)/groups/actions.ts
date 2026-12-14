"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { requireUser } from "@/lib/auth";

export async function joinDepartment(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("departmentId"));
  if (fd.get("leave")) await db.delete(schema.departmentMembers).where(and(eq(schema.departmentMembers.departmentId, id), eq(schema.departmentMembers.userId, u.id)));
  else await db.insert(schema.departmentMembers).values({ departmentId: id, userId: u.id }).onConflictDoNothing();
  revalidatePath("/groups");
}

export async function chooseCell(fd: FormData) {
  const u = await requireUser();
  const id = String(fd.get("cellGroupId") ?? "");
  const [c] = id ? await db.select().from(schema.cellGroups).where(eq(schema.cellGroups.id, id)) : [];
  await db.update(schema.users).set({ cellGroupId: c?.id ?? null }).where(eq(schema.users.id, u.id));
  revalidatePath("/groups");
}
