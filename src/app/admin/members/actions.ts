"use server";
import { revalidatePath } from "next/cache";
import { eq, sql } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import type { Role } from "@/db";

const ROLES = schema.roleEnum.enumValues;

export async function setStatus(fd: FormData) {
  const actor = await requirePerm("manageMembers");
  const id = String(fd.get("id"));
  const status = String(fd.get("status")) as "ACTIVE" | "SUSPENDED" | "PENDING";
  if (!["ACTIVE", "SUSPENDED", "PENDING"].includes(status) || id === actor.id) return;
  const [target] = await db.select().from(schema.users).where(eq(schema.users.id, id));
  if (!target) return;
  // Only a Super Admin may suspend another admin-level account.
  if (target.role === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") return;
  await db.update(schema.users).set({
    status,
    // suspending signs them out everywhere
    ...(status === "SUSPENDED" ? { tokenVersion: sql`${schema.users.tokenVersion} + 1` } : {}),
  }).where(eq(schema.users.id, id));
  await audit(actor.id, `member.${status.toLowerCase()}`, id);
  revalidatePath("/admin/members"); revalidatePath("/admin");
}

export async function setRole(fd: FormData) {
  const actor = await requirePerm("manageRoles");
  const id = String(fd.get("id"));
  const role = String(fd.get("role")) as Role;
  if (!ROLES.includes(role) || id === actor.id || !can(actor.role, "manageRoles")) return;
  await db.update(schema.users).set({ role }).where(eq(schema.users.id, id));
  await audit(actor.id, "member.role", id, { role });
  revalidatePath("/admin/members");
}
