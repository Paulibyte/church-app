"use server";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requirePerm } from "@/lib/auth";

export async function setPrayerStatus(fd: FormData) {
  const u = await requirePerm("moderate");
  const status = ["OPEN", "ANSWERED", "ARCHIVED"].includes(String(fd.get("status"))) ? String(fd.get("status")) : "ARCHIVED";
  await db.update(schema.prayerRequests).set({ status }).where(eq(schema.prayerRequests.id, String(fd.get("id"))));
  await audit(u.id, `prayer.${status.toLowerCase()}`, String(fd.get("id")));
  revalidatePath("/admin/prayer"); revalidatePath("/prayer");
}

export async function setTestimonyStatus(fd: FormData) {
  const u = await requirePerm("moderate");
  const status = String(fd.get("status")) === "APPROVED" ? "APPROVED" : "REJECTED";
  await db.update(schema.testimonies).set({ status }).where(eq(schema.testimonies.id, String(fd.get("id"))));
  await audit(u.id, `testimony.${status.toLowerCase()}`, String(fd.get("id")));
  revalidatePath("/admin/prayer"); revalidatePath("/testimonies");
}
