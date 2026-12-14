"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import type { ActionState } from "@/components/ActionForm";

export async function postAnnouncement(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("announce");
  const title = String(fd.get("title") ?? "").trim(), body = String(fd.get("body") ?? "").trim();
  if (!title || !body) return { error: "Title and message are required" };
  const target = String(fd.get("target") ?? "ALL"); // ALL | dept:<id> | cell:<id>
  const wide = can(u.role, "moderate");
  let values: { audience: string; departmentId?: string; cellGroupId?: string } = { audience: "ALL" };
  if (target.startsWith("dept:")) {
    const [d] = await db.select().from(schema.departments).where(and(eq(schema.departments.id, target.slice(5)), wide ? undefined : eq(schema.departments.leaderId, u.id)));
    if (!d) return { error: "You can only post to units you lead" };
    values = { audience: "DEPARTMENT", departmentId: d.id };
  } else if (target.startsWith("cell:")) {
    const [c] = await db.select().from(schema.cellGroups).where(and(eq(schema.cellGroups.id, target.slice(5)), wide ? undefined : eq(schema.cellGroups.leaderId, u.id)));
    if (!c) return { error: "You can only post to fellowships you lead" };
    values = { audience: "CELL", cellGroupId: c.id };
  } else if (!wide) return { error: "Only pastors and media can post to the whole church" };
  await db.insert(schema.announcements).values({ ...values, title, body, pinned: wide && fd.get("pinned") === "on", authorId: u.id });
  await audit(u.id, "announcement.post", title);
  revalidatePath("/admin/announcements"); revalidatePath("/home"); revalidatePath("/announcements");
  return { ok: "Announcement posted" };
}

export async function deleteAnnouncement(fd: FormData) {
  const u = await requirePerm("announce");
  const id = String(fd.get("id"));
  await db.delete(schema.announcements).where(and(eq(schema.announcements.id, id), can(u.role, "moderate") ? undefined : eq(schema.announcements.authorId, u.id)));
  revalidatePath("/admin/announcements"); revalidatePath("/home");
}
