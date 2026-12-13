"use server";
import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { audit, requireUser } from "@/lib/auth";
import { saveUpload } from "@/lib/uploads";
import type { ActionState } from "@/components/ActionForm";

export async function submitPayment(_: ActionState, fd: FormData): Promise<ActionState> {
  const u = await requireUser();
  const what = String(fd.get("what") ?? "");
  const amount = Number(String(fd.get("amount") ?? "").replace(/[,₦\s]/g, ""));
  if (!Number.isFinite(amount) || amount < 50) return { error: "Enter the amount you transferred (at least ₦50)" };
  if (amount > 100_000_000) return { error: "Amount looks too large — please check it" };
  let categoryId: string | null = null, projectId: string | null = null, forMonth: string | null = null;
  if (what.startsWith("cat:")) {
    const [c] = await db.select().from(schema.givingCategories).where(and(eq(schema.givingCategories.id, what.slice(4)), eq(schema.givingCategories.active, true)));
    if (!c) return { error: "Choose what you are giving for" };
    categoryId = c.id;
    if (c.type === "TITHE") {
      forMonth = String(fd.get("forMonth") ?? "");
      if (!/^\d{4}-\d{2}$/.test(forMonth)) return { error: "Choose the month this tithe is for" };
    }
  } else if (what.startsWith("proj:")) {
    const [p] = await db.select().from(schema.projects).where(and(eq(schema.projects.id, what.slice(5)), eq(schema.projects.status, "ACTIVE")));
    if (!p) return { error: "That project is not accepting donations" };
    projectId = p.id;
    const [pc] = await db.select().from(schema.givingCategories).where(eq(schema.givingCategories.type, "PROJECT")).limit(1);
    categoryId = pc?.id ?? null;
  } else return { error: "Choose what you are giving for" };

  const transferDate = String(fd.get("transferDate") ?? "");
  let slipUrl: string | null;
  try { slipUrl = await saveUpload(fd.get("slip") as File, "slips", 6, ["image/png", "image/jpeg", "image/webp", "application/pdf"]); }
  catch (e) { return { error: (e as Error).message }; }
  if (!slipUrl) return { error: "Upload your transfer receipt / screenshot" };

  await db.insert(schema.payments).values({
    userId: u.id, categoryId, projectId, forMonth, slipUrl, amount: amount.toFixed(2),
    senderName: String(fd.get("senderName") ?? "").trim() || u.fullName,
    transferDate: /^\d{4}-\d{2}-\d{2}$/.test(transferDate) ? transferDate : null,
    note: String(fd.get("note") ?? "").trim().slice(0, 300) || null,
  });
  await audit(u.id, "payment.submit", undefined, { amount, what });
  revalidatePath("/give");
  return { ok: "Thank you! Your giving has been submitted. The finance team will confirm it and your receipt will appear below. God bless you." };
}
