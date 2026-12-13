"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import type { ActionState } from "@/components/ActionForm";

export async function saveProject(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requirePerm("confirmPayments");
  const id = String(fd.get("id") ?? "");
  const title = String(fd.get("title") ?? "").trim(), description = String(fd.get("description") ?? "").trim();
  const target = Number(String(fd.get("targetAmount") ?? "").replace(/[,₦\s]/g, ""));
  if (!title || !description || !(target > 0)) return { error: "Title, description and target amount are required" };
  const deadline = String(fd.get("deadline") ?? "");
  let imageUrl: string | null = String(fd.get("currentImage") ?? "") || null;
  try { imageUrl = (await saveUpload(fd.get("image") as File, "projects", 4, ["image/png", "image/jpeg", "image/webp"])) ?? imageUrl; }
  catch (e) { return { error: (e as Error).message }; }
  const status = ["ACTIVE", "COMPLETED", "PAUSED"].includes(String(fd.get("status"))) ? String(fd.get("status")) : "ACTIVE";
  const values = { title, description, imageUrl, status, targetAmount: target.toFixed(2), deadline: /^\d{4}-\d{2}-\d{2}$/.test(deadline) ? deadline : null };
  if (id) await db.update(schema.projects).set(values).where(eq(schema.projects.id, id));
  else await db.insert(schema.projects).values(values);
  await audit(u.id, id ? "project.update" : "project.create", title);
  revalidatePath("/admin/projects"); revalidatePath("/give/projects");
  return { ok: "Project saved" };
}
