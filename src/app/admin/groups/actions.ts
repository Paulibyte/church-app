"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import type { ActionState } from "@/components/ActionForm";

const s = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();

export async function saveDepartment(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("manageMembers");
  const id = s(fd, "id"), name = s(fd, "name");
  if (!name) return { error: "Name is required" };
  const values = { name, description: s(fd, "description") || null, leaderId: s(fd, "leaderId") || null };
  try {
    if (id) await db.update(schema.departments).set(values).where(eq(schema.departments.id, id));
    else await db.insert(schema.departments).values(values);
  } catch { return { error: "A department with that name already exists" }; }
  if (values.leaderId) await db.insert(schema.departmentMembers).values({ departmentId: id || (await db.select().from(schema.departments).where(eq(schema.departments.name, name)))[0]!.id, userId: values.leaderId, title: "Leader" }).onConflictDoNothing();
  await audit(u.id, "department.save", name);
  revalidatePath("/admin/groups");
  return { ok: `${name} saved` };
}

export async function saveCell(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("manageMembers");
  const id = s(fd, "id"), name = s(fd, "name");
  if (!name) return { error: "Name is required" };
  const values = { name, area: s(fd, "area") || null, meetingDay: s(fd, "meetingDay") || null, leaderId: s(fd, "leaderId") || null };
  try {
    if (id) await db.update(schema.cellGroups).set(values).where(eq(schema.cellGroups.id, id));
    else await db.insert(schema.cellGroups).values(values);
  } catch { return { error: "A fellowship with that name already exists" }; }
  await audit(u.id, "cell.save", name);
  revalidatePath("/admin/groups");
  return { ok: `${name} saved` };
}

export async function deleteGroup(fd: FormData) {
  await requirePerm("manageMembers");
  const id = String(fd.get("id"));
  if (fd.get("kind") === "cell") await db.delete(schema.cellGroups).where(eq(schema.cellGroups.id, id));
  else await db.delete(schema.departments).where(eq(schema.departments.id, id));
  revalidatePath("/admin/groups");
}
